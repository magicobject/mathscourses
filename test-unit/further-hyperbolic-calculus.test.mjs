// Checks for the Further Pure "Calculus of hyperbolic functions" page (src/pages/courses/further-pure/hyperbolic-calculus.html)
// that a general test cannot make.
//
// Every typed answer is worked out again here from the function or integral PRINTED in the question, by a small calculator written for
// this file (it reads the page's maths shorthand), and never by a rule the page teaches:
//   - sinh, cosh and tanh are built from e^x; sinh^-1, cosh^-1 and tanh^-1 are found by SEARCHING for the input that gives a value,
//     so a wrong derivative or a wrong logarithm form cannot agree with itself;
//   - a derivative answer is compared with the numerical derivative of the printed function, at many points;
//   - an integral answer is differentiated numerically and compared with the printed integrand;
//   - a definite integral is added up by Simpson's rule, then rounded to 3 decimal places (or turned into the N of ln(N));
//   - each named slip (a missing factor, a lost sign, the wrong function) is written out here as its own number or function, and must
//     be what the wrong answer on the page says it is.
// No wrong answer is also a right one, every formula multiple-choice question has exactly one true option and no two options are the
// same function, and every claim in "Spot the mistake" is true.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { matches } from '../public/js/book-answer.mjs';
import { withoutPushIt } from './support/further-push-it.mjs';

const ROOT = join(import.meta.dirname, '..');
const SOURCE = withoutPushIt(readFileSync(join(ROOT, 'src', 'pages', 'courses', 'further-pure', 'hyperbolic-calculus.html'), 'utf8')); // the optional "Push it!" questions are checked in further-push-it.test.mjs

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
    wrongs: [...(/<ul class="wrong">([\s\S]*?)<\/ul>/.exec(block)?.[1] ?? '').matchAll(/<li data-if="([^"]*)">([\s\S]*?)<\/li>/g)].flatMap((found) => decode(found[1]).split(';').map((value) => ({ value: value.trim(), message: plain(found[2]) })).filter((wrong) => wrong.value)),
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

// ---- sinh, cosh and tanh built from e^x; their inverses found by searching, never from a logarithm form ----
const sinh = (x) => (Math.exp(x) - Math.exp(-x)) / 2;
const cosh = (x) => (Math.exp(x) + Math.exp(-x)) / 2;
const tanh = (x) => sinh(x) / cosh(x);
/** The input in [low, high] that a rising function turns into `value`, by halving the interval; NaN when the value is out of reach. */
const searchInverse = (rising, low, high) => (value) => {
  if (!(value >= rising(low) && value <= rising(high))) return Number.NaN;
  let from = low;
  let to = high;
  for (let round = 0; round < 200; round += 1) { const middle = (from + to) / 2; if (rising(middle) < value) from = middle; else to = middle; }
  return (from + to) / 2;
};
const arsinh = searchInverse(sinh, -30, 30);
const arcosh = searchInverse(cosh, 0, 30); // cosh cut down to x >= 0
const artanh = searchInverse(tanh, -18, 18);

// ---- a small calculator for the page's maths shorthand and for typed answers ----
const NAMES = ['arcsin', 'arccos', 'arctan', 'arsinh', 'arcosh', 'artanh', 'cosech', 'sinh', 'cosh', 'tanh', 'sech', 'coth', 'sqrt', 'frac', 'ln', 'abs', 'pi'];
const FUNCTIONS = { arcsin: Math.asin, arccos: Math.acos, arctan: Math.atan, arsinh, arcosh, artanh, sinh, cosh, tanh, sech: (x) => 1 / cosh(x), sqrt: Math.sqrt, ln: Math.log, abs: Math.abs };
const WITHOUT_BRACKET = new Set(['arsinh', 'arcosh', 'artanh', 'sinh', 'cosh', 'tanh', 'sech', 'ln']);
/** A typed key may write an inverse as sinh^-1 or arcsinh: read them as arsinh (the checker does the same). */
const normaliseKey = (key) => key.replace(/arc(sinh|cosh|tanh)/g, 'ar$1').replace(/(sinh|cosh|tanh)\^\(?-1\)?/g, 'ar$1');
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
        if (name) { tokens.push({ kind: 'name', value: name }); remaining = remaining.slice(name.length); } else if (remaining[0] === 'x' || remaining[0] === 'e') { tokens.push({ kind: 'name', value: remaining[0] }); remaining = remaining.slice(1); } else throw new Error(`unreadable "${remaining}" in ${source}`);
      }
      at += word[0].length;
      continue;
    }
    if ('+-*/^(),'.includes(rest[0])) { tokens.push({ kind: 'symbol', value: rest[0] }); at += 1; continue; }
    throw new Error(`unreadable "${rest.slice(0, 6)}" in ${source}`);
  }
  return tokens;
}
/** Turns the shorthand into a function of x. */
function compile(rawSource) {
  const source = normaliseKey(rawSource);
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
  // "ln 2" or "cosh x": a function with no bracket takes the number or the letter that follows it
  function bareArgument() {
    const parts = [];
    while (peek()?.kind === 'number' || (peek()?.kind === 'name' && peek().value === 'x')) parts.push(atom());
    assert.ok(parts.length > 0, `a function with no argument in ${source}`);
    return (x) => parts.reduce((total, part) => total * part(x), 1);
  }
  function atom() {
    const token = tokens[position];
    position += 1;
    assert.ok(token, `the expression ends too soon: ${source}`);
    if (token.kind === 'number') return () => token.value;
    if (token.kind === 'symbol' && token.value === '(') { const inner = expression(); expectSymbol(')'); return inner; }
    assert.equal(token.kind, 'name', `unexpected "${token.value}" in ${source}`);
    if (token.value === 'x') return (x) => x;
    if (token.value === 'pi') return () => Math.PI;
    if (token.value === 'e') return () => Math.E;
    if (token.value === 'frac') {
      expectSymbol('(');
      const numerator = expression();
      expectSymbol(',');
      const denominator = expression();
      expectSymbol(')');
      return (x) => numerator(x) / denominator(x);
    }
    const apply = FUNCTIONS[token.value];
    assert.ok(apply, `unknown function ${token.value} in ${source}`);
    let power = () => 1;
    if (isSymbol('^')) { position += 1; power = exponentAtom(); }
    let argument;
    if (isSymbol('(')) { expectSymbol('('); argument = expression(); expectSymbol(')'); } else { assert.ok(WITHOUT_BRACKET.has(token.value), `${token.value} needs a bracket: ${source}`); argument = bareArgument(); }
    return (x) => apply(argument(x)) ** power(x);
  }
  const whole = expression();
  assert.equal(position, tokens.length, `unread tokens in ${source}`);
  return whole;
}
const asFunction = (source) => compile(source);
const constant = (source) => compile(source)(Number.NaN);
const derivativeAt = (fn, x) => { const step = 1e-5; return (fn(x + step) - fn(x - step)) / (2 * step); };
const simpson = (fn, low, high) => {
  const steps = 20000;
  const width = (high - low) / steps;
  let total = fn(low) + fn(high);
  for (let index = 1; index < steps; index += 1) total += fn(low + index * width) * (index % 2 === 1 ? 4 : 2);
  return (total * width) / 3;
};
const SAMPLE_POINTS = [-0.55, -0.4, -0.25, -0.2, -0.15, -0.1, 0.05, 0.1, 0.15, 0.2, 0.35, 0.5, 0.6, 0.9, 1.3, 2.2, 3.5, 4.2, 5.5, 6.5, 8, 11, 15, 20, 35, 45, 55, 60, 75, 90];
const close = (a, b, tolerance = 1e-6) => Math.abs(a - b) <= tolerance * (1 + Math.abs(a) + Math.abs(b));
/** The sample points where every function is defined, with a defined derivative. */
const usablePoints = (...fns) => SAMPLE_POINTS.filter((x) => fns.every((fn) => Number.isFinite(fn(x)) && Number.isFinite(derivativeAt(fn, x))));
const roundTo3 = (value) => Math.round(value * 1000) / 1000;
/** The N in "= ln(N)" for a value. */
const asLnArgument = (value) => Math.exp(value);
/** The value, as a number, of a key such as "4", "-5/6" or "0.285". */
const keyNumber = (key) => { const found = /^(-?[\d.]+)(?:\/(\d+))?$/.exec(key); assert.ok(found, `not a plain number or fraction: ${key}`); return Number(found[1]) / Number(found[2] ?? 1); };

/** The shorthand inside the integral "int(LOW, HIGH)BODY dx" (or "int()BODY dx"). */
function readIntegral(mathText) {
  assert.ok(mathText.startsWith('int('), mathText);
  let depth = 0;
  let closeAt = -1;
  for (let at = 3; at < mathText.length; at += 1) {
    if (mathText[at] === '(') depth += 1;
    else if (mathText[at] === ')') { depth -= 1; if (depth === 0) { closeAt = at; break; } }
  }
  assert.ok(closeAt > 0, mathText);
  const limitText = mathText.slice(4, closeAt);
  const rest = mathText.slice(closeAt + 1).trim();
  assert.ok(rest.endsWith('dx'), `an integral in x: ${mathText}`);
  const limits = [];
  if (limitText.trim() !== '') {
    let nesting = 0;
    let startAt = 0;
    for (let at = 0; at < limitText.length; at += 1) {
      if (limitText[at] === '(') nesting += 1;
      else if (limitText[at] === ')') nesting -= 1;
      else if (limitText[at] === ',' && nesting === 0) { limits.push(limitText.slice(startAt, at)); startAt = at + 1; }
    }
    limits.push(limitText.slice(startAt));
    assert.equal(limits.length, 2, mathText);
  }
  return { low: limits[0], high: limits[1], body: rest.slice(0, -2) };
}
const definiteValue = (mathText) => {
  const { low, high, body } = readIntegral(mathText);
  assert.ok(low !== undefined, `definite integral: ${mathText}`);
  const lowValue = constant(low);
  const highValue = constant(high);
  const fn = asFunction(body);
  assert.ok(Number.isFinite(fn(lowValue)) && Number.isFinite(fn(highValue)), `finite at both limits: ${mathText}`);
  return simpson(fn, lowValue, highValue);
};
/** The value of printed maths: a definite integral, or a plain expression. */
const valueOfPrinted = (mathText) => (mathText.startsWith('int(') ? definiteValue(mathText) : constant(mathText));
/** The root of a function in (low, high) where it changes sign once, by halving. */
const singleRoot = (fn, low, high) => {
  assert.ok(fn(low) * fn(high) < 0, 'a sign change between the ends');
  let from = low;
  let to = high;
  for (let round = 0; round < 200; round += 1) { const middle = (from + to) / 2; if (fn(from) * fn(middle) <= 0) to = middle; else from = middle; }
  return (from + to) / 2;
};

// ---- the kinds of typed question ----
const DERIVATIVE = /^Differentiate \{m:(.+?)\} with respect to \{m:x\}\. Type your answer on one line, like TYPED\.$/;
const GRADIENT = /^Find the gradient of the curve \{m:y=(.+?)\} at the point where \{m:x=(.+?)\}\. /;
const VALUE_OF_DERIVATIVE = /^\{m:y=(.+?)\}\. Find the value of \{m:frac\(dy, dx\)\} when \{m:x=(.+?)\}\. Type only the number\.$/;
const INDEFINITE = /^Find \{m:(int\(\).+?)\}(?: as a logarithm| for \{m:x>\d+\})?\. Leave out the \{m:\+c\}\. Type your answer on one line, like TYPED\.$/;
const DECIMAL_INTEGRAL = /^(?:Work out|Hence work out) \{m:(int\([^{}]*)\}.*?to 3 decimal places\.$/;
// "Let f(x) = ... Hence work out the integral of f(x)": the integral is read back with f written out, because the page keeps each line of maths short
const DECIMAL_INTEGRAL_OF_NAMED_FUNCTION = /^Let \{m:f\(x\)=(.+?)\}\. Use parts \(a\) and \(b\) to work out \{m:int\((.+?)\)f\(x\)dx\}.*?to 3 decimal places\.$/;
const FRACTION_VALUE = /^Work out \{m:(.+?)\}\. Type it as a fraction, like TYPED\.$/;
const LN_OF_PRINTED = /^\{m:([^{}]+?)=ln\(N\)\}\. Find \{m:N\}\./;
const COMPLETE_THE_SQUARE = /^\{m:(.+?)=\(x([+-])(\d+)\)\^2\+k\}\. Find \{m:k\}\. Type only the number\.$/;
const STATIONARY_DECIMAL = /^\{m:y=(.+?)\}\. Find the value of \{m:x\} at which \{m:frac\(dy, dx\)=0\}, to 3 decimal places\.$/;
const STATIONARY_K = /^\{m:y=(.+?)\}\. The stationary point has \{m:x=frac\(1, 2\)ln\(N\)\}\. Find \{m:N\}\. /;
const COSH_FROM_SINH = /^\{m:sinh\(x\)=frac\((\d+), (\d+)\)\} and \{m:x>0\}\. Find \{m:cosh\(x\)\}\. /;
const SINH_SUBSTITUTION = /^With \{m:x=(\d+)sinh\(u\)\}, \{m:sqrt\(x\^2\+(\d+)\)=k cosh\(u\)\}\. Find \{m:k\}\. Type only the number\.$/;
const CURVE_THROUGH_POINT = /^A curve has gradient \{m:frac\(dy, dx\)=(.+?)\} and passes through the point \{m:\((.+?), (.+?)\)\}\. Find \{m:y\} in terms of \{m:x\}\. /;
const FLIP_LN = /^\{m:f'\(x\)=(.+?)\} and \{m:f\(0\)=0\}\. Then \{m:f\((\d+)\)=ln\(N\)\}\. Find \{m:N\}\./;
const FLIP_VALUE = /^\{m:f'\(x\)=(.+?)\} and \{m:f\(0\)=(\d+)\}\. Find \{m:f\((.+?)\)\}\. /;
const CURVE_LN = /^\{m:frac\(dy, dx\)=(.+?)\} for \{m:x>\d+\}, and the curve passes through \{m:\((\d+), ln (\d+)\)\}\. When \{m:x=(.+?)\}, \{m:y=ln\(N\)\}\. Find \{m:N\}\./;
const CURVE_VALUE = /^\{m:frac\(dy, dx\)=(.+?)\} and the curve passes through \{m:\((\d+), (\d+)\)\}\. Find \{m:y\} when \{m:x=(.+?)\}\. /;
const EXAM_STATIONARY_K = /^\[2 marks\] The stationary point has|^The stationary point has \{m:x=frac\(1, 2\)ln\(N\)\}\. Find \{m:N\}\. Type only the number\.$/;
const EXAM_VALUE_AT_STATIONARY = /^Find the value of \{m:y\} at the stationary point, to 3 decimal places\.$/;
const EXAM_GRADIENT = /^Find the gradient of the curve at the point where \{m:x=ln 2\}\. /;
const EXAM_LIMIT = /^With \{m:x=2cosh\(u\)\}, the limit \{m:x=frac\(29, 10\)\} becomes \{m:u=ln\(N\)\}\. Find \{m:N\}\. /;
const LIMIT_FROM_VALUE = /^\{m:int\(0, b\)(.+?)dx=ln (\d+)\}\. Find \{m:b\}\. /;
const COEFFICIENT_FROM_STATIONARY = /^The curve \{m:y=a cosh\(x\)-(\d+)sinh\(x\)\} has its stationary point at \{m:x=(.+?)\}\. Find \{m:a\}\. /;

const KIND_TESTS = [
  ['derivative', DERIVATIVE], ['gradient', GRADIENT], ['gradient', VALUE_OF_DERIVATIVE], ['indefinite', INDEFINITE], ['decimal-integral', DECIMAL_INTEGRAL], ['decimal-integral', DECIMAL_INTEGRAL_OF_NAMED_FUNCTION],
  ['fraction-value', FRACTION_VALUE], ['ln-of-printed', LN_OF_PRINTED], ['complete-the-square', COMPLETE_THE_SQUARE], ['stationary-decimal', STATIONARY_DECIMAL],
  ['stationary-k', STATIONARY_K], ['cosh-from-sinh', COSH_FROM_SINH], ['sinh-substitution', SINH_SUBSTITUTION], ['curve-through-point', CURVE_THROUGH_POINT],
  ['flip-ln', FLIP_LN], ['flip-value', FLIP_VALUE], ['curve-ln', CURVE_LN], ['curve-value', CURVE_VALUE], ['exam-stationary-k', EXAM_STATIONARY_K],
  ['exam-value-at-stationary', EXAM_VALUE_AT_STATIONARY], ['exam-gradient', EXAM_GRADIENT], ['exam-limit', EXAM_LIMIT],
  ['limit-from-value', LIMIT_FROM_VALUE], ['coefficient-from-stationary', COEFFICIENT_FROM_STATIONARY],
];
const kindOf = (question) => KIND_TESTS.find(([, pattern]) => pattern.test(readableText(question)))?.[0] ?? 'other';
const KINDS = new Map(typed.map((question) => [question, kindOf(question)]));
const ofKind = (kind) => typed.filter((question) => KINDS.get(question) === kind);
const EXAM_CURVE = 'y=4cosh(x)-3sinh(x)';

test('every typed question is of a kind this file can recompute', () => {
  const unknown = typed.filter((question) => KINDS.get(question) === 'other').map((question) => readableText(question).slice(0, 80));
  assert.deepEqual(unknown, [], 'typed questions with no recomputed answer');
  assert.ok(SOURCE.includes(`{m:${EXAM_CURVE}}`), 'the exam curve is printed once, before its parts');
});

// ---- every typed answer, recomputed from the printed question ----
test('every derivative answer is the numerical derivative of the printed function, in each accepted form', () => {
  const questions = ofKind('derivative');
  assert.ok(questions.length >= 13, `${questions.length} derivative questions`);
  for (const question of questions) {
    const printed = asFunction(DERIVATIVE.exec(readableText(question))[1]);
    for (const key of question.keys) {
      const keyFunction = asFunction(key);
      const points = usablePoints(printed, keyFunction);
      assert.ok(points.length >= 4, `${key}: only ${points.length} usable points`);
      for (const x of points) assert.ok(close(derivativeAt(printed, x), keyFunction(x)), `${readableText(question)}: key ${key} at x = ${x}`);
    }
  }
});

test('every integral answer has the printed integrand as its derivative, in each accepted form', () => {
  const questions = ofKind('indefinite');
  assert.ok(questions.length >= 17, `${questions.length} integral questions`);
  for (const question of questions) {
    const integrand = asFunction(readIntegral(INDEFINITE.exec(readableText(question))[1]).body);
    for (const key of question.keys) {
      const antiderivative = asFunction(key);
      const points = usablePoints(integrand, antiderivative);
      assert.ok(points.length >= 4, `${key}: only ${points.length} usable points`);
      for (const x of points) assert.ok(close(derivativeAt(antiderivative, x), integrand(x)), `${readableText(question)}: key ${key} at x = ${x}`);
    }
  }
});

test('every gradient answer is the numerical gradient of the printed curve at the printed point', () => {
  const questions = ofKind('gradient');
  assert.ok(questions.length >= 6, `${questions.length} gradient questions`);
  for (const question of questions) {
    const text = readableText(question);
    const [, curve, at] = GRADIENT.exec(text) ?? VALUE_OF_DERIVATIVE.exec(text);
    const gradient = derivativeAt(asFunction(curve), constant(at));
    assert.equal(question.keys.length, 1);
    assert.ok(close(gradient, keyNumber(question.keys[0]), 1e-6), `${text}: key ${question.keys[0]}, gradient ${gradient}`);
  }
});

test('every decimal integral is the printed definite integral added up by Simpson\'s rule and rounded to 3 decimal places, never near a rounding edge', () => {
  const questions = ofKind('decimal-integral');
  assert.ok(questions.length >= 9, `${questions.length} decimal integrals`);
  for (const question of questions) {
    const text = readableText(question);
    const named = DECIMAL_INTEGRAL_OF_NAMED_FUNCTION.exec(text);
    const value = definiteValue(named ? `int(${named[2]})(${named[1]})dx` : DECIMAL_INTEGRAL.exec(text)[1]);
    assert.equal(question.keys.length, 1);
    assert.ok(Math.abs(Number(question.keys[0]) - roundTo3(value)) < 1e-9, `${readableText(question)}: key ${question.keys[0]}, value ${value}`);
    assert.ok(Math.abs(((value * 1000) % 1) - 0.5) > 0.02, `${readableText(question)}: ${value} is too close to a rounding edge`);
  }
});

test('every exact value asked as a fraction is the printed expression or integral worked out numerically', () => {
  const questions = ofKind('fraction-value');
  assert.ok(questions.length >= 3, `${questions.length} fraction values`);
  for (const question of questions) assert.ok(close(valueOfPrinted(FRACTION_VALUE.exec(readableText(question))[1]), keyNumber(question.keys[0]), 1e-7), readableText(question));
});

test('every "ln(N)" answer is the number N whose logarithm is the printed value or integral', () => {
  const questions = ofKind('ln-of-printed');
  assert.ok(questions.length >= 6, `${questions.length} ln(N) questions`);
  for (const question of questions) {
    const k = asLnArgument(valueOfPrinted(LN_OF_PRINTED.exec(readableText(question))[1]));
    assert.equal(question.keys.length, 1);
    assert.ok(close(k, keyNumber(question.keys[0]), 1e-6), `${readableText(question)}: k is ${k}`);
  }
});

test('a completed square: the key is what is left over, for every x', () => {
  const questions = ofKind('complete-the-square');
  assert.equal(questions.length, 2);
  for (const question of questions) {
    const [, quadratic, sign, shift] = COMPLETE_THE_SQUARE.exec(readableText(question));
    const shifted = sign === '+' ? Number(shift) : -Number(shift);
    for (const x of [0, 1, 2.5, -3]) assert.ok(close(asFunction(quadratic)(x) - (x + shifted) ** 2, keyNumber(question.keys[0])), readableText(question));
  }
});

test('the stationary points are found where the printed gradient changes sign', () => {
  const [decimal] = ofKind('stationary-decimal');
  const curve = asFunction(STATIONARY_DECIMAL.exec(readableText(decimal))[1]);
  assert.equal(roundTo3(singleRoot((x) => derivativeAt(curve, x), 0.01, 5)), Number(decimal.keys[0]));
  const [mixedReview] = ofKind('stationary-k');
  const mixedCurve = asFunction(STATIONARY_K.exec(readableText(mixedReview))[1]);
  assert.ok(close(asLnArgument(2 * singleRoot((x) => derivativeAt(mixedCurve, x), -5, 5)), keyNumber(mixedReview.keys[0]), 1e-6));
  const [exam] = ofKind('exam-stationary-k');
  const examCurve = asFunction(EXAM_CURVE.slice(2));
  const stationary = singleRoot((x) => derivativeAt(examCurve, x), 0.01, 5);
  assert.ok(close(asLnArgument(2 * stationary), keyNumber(exam.keys[0]), 1e-6));
  assert.ok(close(tanh(stationary), 3 / 4, 1e-6), 'the stationary point is where tanh(x) = 3/4');
  const [value] = ofKind('exam-value-at-stationary');
  assert.equal(roundTo3(examCurve(stationary)), Number(value.keys[0]));
  assert.ok(Math.abs(((examCurve(stationary) * 1000) % 1) - 0.5) > 0.02);
  const [gradient] = ofKind('exam-gradient');
  assert.ok(close(derivativeAt(examCurve, Math.log(2)), keyNumber(gradient.keys[0]), 1e-6));
  // the second derivative of 4cosh(x) - 3sinh(x) is the function itself, so the stationary point is a minimum
  assert.ok(close(derivativeAt((x) => derivativeAt(examCurve, x), stationary), examCurve(stationary), 1e-4) && examCurve(stationary) > 0);
});

test('cosh from sinh, the sinh substitution and the cosh limit are right for every angle', () => {
  const [coshQuestion] = ofKind('cosh-from-sinh');
  const [, numerator, denominator] = COSH_FROM_SINH.exec(readableText(coshQuestion)).map(Number);
  assert.ok(close(cosh(arsinh(numerator / denominator)), keyNumber(coshQuestion.keys[0]), 1e-7));
  const [substitution] = ofKind('sinh-substitution');
  const [, factor, number] = SINH_SUBSTITUTION.exec(readableText(substitution)).map(Number);
  for (const u of [0.2, 0.9, 1.7]) assert.ok(close(Math.sqrt((factor * sinh(u)) ** 2 + number) / cosh(u), keyNumber(substitution.keys[0]), 1e-9));
  const [limit] = ofKind('exam-limit');
  assert.ok(close(2 * cosh(Math.log(keyNumber(limit.keys[0]))), 29 / 10, 1e-9), 'x = 2cosh(ln N) = 29/10');
  assert.ok(Math.log(keyNumber(limit.keys[0])) >= 0, 'u is not negative on the inverse cosh branch');
});

test('the two reverse questions: the limit gives the printed integral, and the number in front gives the printed stationary point', () => {
  const [limit] = ofKind('limit-from-value');
  const [, integrand, argument] = LIMIT_FROM_VALUE.exec(readableText(limit));
  assert.ok(close(simpson(asFunction(integrand), 0, keyNumber(limit.keys[0])), Math.log(Number(argument)), 1e-6));
  const [coefficient] = ofKind('coefficient-from-stationary');
  const [, sinhCoefficient, at] = COEFFICIENT_FROM_STATIONARY.exec(readableText(coefficient));
  const curve = (x) => keyNumber(coefficient.keys[0]) * cosh(x) - Number(sinhCoefficient) * sinh(x);
  assert.ok(close(singleRoot((x) => derivativeAt(curve, x), -5, 5), constant(at), 1e-6));
});

test('a curve through a point: the key has the printed gradient and passes through the printed point, and a curve through a second point is built from its integral', () => {
  const [curveThroughPoint] = ofKind('curve-through-point');
  const [, gradientText, xText, yText] = CURVE_THROUGH_POINT.exec(readableText(curveThroughPoint));
  const gradient = asFunction(gradientText);
  for (const key of curveThroughPoint.keys) {
    const curve = asFunction(key);
    for (const x of usablePoints(gradient, curve)) assert.ok(close(derivativeAt(curve, x), gradient(x)), `${key} at ${x}`);
    assert.ok(close(curve(constant(xText)), constant(yText)), `${key} passes through (${xText}, ${yText})`);
  }
  // the wrong answer has the right gradient and misses the point: it is the key without its constant
  const miss = curveThroughPoint.wrongs[0].value;
  assert.ok(close(derivativeAt(asFunction(miss), 0.3), gradient(0.3)) && !close(asFunction(miss)(0), constant(yText)), 'the slip: right gradient, wrong constant');
  assert.match(curveThroughPoint.wrongs[0].message, /left out the constant/);
  // f(x) = f(0) + the integral of f'
  const [flipLn] = ofKind('flip-ln');
  const [, derivativeText, upper] = FLIP_LN.exec(readableText(flipLn));
  assert.ok(close(asLnArgument(simpson(asFunction(derivativeText), 0, Number(upper))), keyNumber(flipLn.keys[0]), 1e-6));
  const [flipValue] = ofKind('flip-value');
  const [, flipDerivative, start, point] = FLIP_VALUE.exec(readableText(flipValue));
  assert.ok(close(Number(start) + simpson(asFunction(flipDerivative), 0, constant(point)), keyNumber(flipValue.keys[0]), 1e-6));
  // a curve through (17, ln 2): y at 39 is ln 2 plus the integral from 17 to 39 of the gradient
  const [curveLn] = ofKind('curve-ln');
  const [, lnGradient, startX, startLn, endX] = CURVE_LN.exec(readableText(curveLn));
  assert.ok(close(asLnArgument(Math.log(Number(startLn)) + simpson(asFunction(lnGradient), Number(startX), constant(endX))), keyNumber(curveLn.keys[0]), 1e-6));
  const [curveValue] = ofKind('curve-value');
  const [, valueGradient, valueX, valueY, valueEnd] = CURVE_VALUE.exec(readableText(curveValue));
  assert.ok(close(Number(valueY) + simpson(asFunction(valueGradient), Number(valueX), constant(valueEnd)), keyNumber(curveValue.keys[0]), 1e-6));
});

// ---- the format example is never the answer, every key is accepted, no wrong answer is also right ----
test('every accepted answer is accepted by the checker, in the mode the question names', () => {
  for (const question of typed) for (const key of question.keys) assert.ok(matches(key, question.keys, question.mode), `${readableText(question)}: ${key}`);
});

test('every accepted spelling of an inverse hyperbolic function is accepted, and a different inverse is not', () => {
  const question = find('Find {m:int()frac(1, sqrt(x^2+4))dx}');
  for (const spelling of ['sinh^-1(x/2)', 'sinh^(-1)(x/2)', 'arsinh(x/2)', 'arcsinh(x/2)']) assert.ok(matches(spelling, question.keys, question.mode), spelling);
  for (const other of ['cosh^-1(x/2)', 'sinh^-1(x)', 'sinh(x/2)', 'arcsin(x/2)']) assert.ok(!matches(other, question.keys, question.mode), other);
  const tangent = find('Differentiate {m:tanh(3x)}');
  for (const spelling of ['3/cosh^2(3x)', '3sech^2(3x)', '3/(cosh(3x))^2']) assert.ok(matches(spelling, tangent.keys, tangent.mode), spelling);
});

test('a typed format example ("like 2/9") is never the answer to its own question, and no typed example is a key anywhere', () => {
  const allKeys = new Set(typed.flatMap((question) => question.keys));
  for (const question of typed) {
    for (const found of question.text.matchAll(/<span class="typed">([^<]*)<\/span>/g)) {
      assert.ok(!matches(found[1], question.keys, question.mode), `${readableText(question)}: the example ${found[1]} is the answer`);
      if (question.mode === 'exact') assert.ok(!allKeys.has(found[1]), `the example ${found[1]} is a key elsewhere`);
    }
  }
});

test('no wrong answer is also a right one, every wrong answer has a message of its own, and every message gives the number or formula the slip produces', () => {
  let checked = 0;
  for (const question of typed) {
    const seen = new Set();
    for (const wrong of question.wrongs) {
      assert.ok(!matches(wrong.value, question.keys, question.mode), `${readableText(question)}: ${wrong.value} is also a right answer`);
      assert.ok(!seen.has(wrong.value), `${wrong.value} is listed twice`);
      seen.add(wrong.value);
      assert.ok(wrong.message.length >= 40, `${wrong.value}: the message is too short`);
      const html = question.block.slice(question.block.indexOf(`data-if="${wrong.value}"`)).split('</li>')[0];
      assert.ok(/\{m:|\d/.test(html), `${wrong.value}: the message names no value`);
      checked += 1;
    }
  }
  assert.ok(checked >= 120, `${checked} wrong answers checked`);
});

// ---- every wrong answer is what its named slip gives ----
// A wrong formula that is not the key times a constant: the slip written out as a function. `disjoint` marks a slip that is defined
// nowhere the key is, so the two cannot be compared at a common point (the slip function is still checked against the wrong answer).
const FORMULA_SLIPS = [
  // derivatives
  { find: 'Differentiate {m:sinh(4x)}', wrong: 'cosh(4x)', slip: (x) => Math.cosh(4 * x), word: /forgot the factor/ },
  { find: 'Differentiate {m:sinh(4x)}', wrong: '4cosh(x)', slip: (x) => 4 * Math.cosh(x), word: /changed the inside/ },
  { find: 'Differentiate {m:cosh(5x)}', wrong: '-5sinh(5x)', slip: (x) => -5 * Math.sinh(5 * x), word: /minus sign that belongs to/ },
  { find: 'Differentiate {m:cosh(5x)}', wrong: 'sinh(5x)', slip: (x) => Math.sinh(5 * x), word: /forgot the factor/ },
  { find: 'Differentiate {m:tanh(3x)}', wrong: '1/cosh^2(3x)', slip: (x) => 1 / Math.cosh(3 * x) ** 2, word: /forgot the factor/ },
  { find: 'Differentiate {m:tanh(3x)}', wrong: '3/cosh(3x)', slip: (x) => 3 / Math.cosh(3 * x), word: /squared/ },
  { find: 'Differentiate {m:x^2 cosh(x)}', wrong: '2xsinh(x)', slip: (x) => 2 * x * Math.sinh(x), word: /multiplied them/ },
  { find: 'Differentiate {m:x^2 cosh(x)}', wrong: '2xcosh(x)', slip: (x) => 2 * x * Math.cosh(x), word: /only one term/ },
  { find: 'Differentiate {m:sinh(x^3)}', wrong: 'cosh(x^3)', slip: (x) => Math.cosh(x ** 3), word: /forgot the factor/ },
  { find: 'Differentiate {m:sinh(x^3)}', wrong: '3x^2cosh(3x^2)', slip: (x) => 3 * x * x * Math.cosh(3 * x * x), word: /differentiated the inside as well/ },
  { find: 'Differentiate {m:sinh^(-1)(5x)}', wrong: '1/sqrt(1+25x^2)', slip: (x) => 1 / Math.sqrt(1 + 25 * x * x), word: /forgot the factor/ },
  { find: 'Differentiate {m:sinh^(-1)(5x)}', wrong: '5/sqrt(1+5x^2)', slip: (x) => 5 / Math.sqrt(1 + 5 * x * x), word: /squared as well/ },
  { find: 'Differentiate {m:cosh^(-1)(3x)}', wrong: '3/sqrt(1-9x^2)', slip: (x) => 3 / Math.sqrt(1 - 9 * x * x), word: /swapped the order/, disjoint: true },
  { find: 'Differentiate {m:cosh^(-1)(3x)}', wrong: '3/sqrt(9x^2+1)', slip: (x) => 3 / Math.sqrt(9 * x * x + 1), word: /plus sign/ },
  { find: 'Differentiate {m:tanh^(-1)(4x)}', wrong: '4/(1+16x^2)', slip: (x) => 4 / (1 + 16 * x * x), word: /plus sign/ },
  { find: 'Differentiate {m:tanh^(-1)(4x)}', wrong: '1/(1-16x^2)', slip: (x) => 1 / (1 - 16 * x * x), word: /forgot the factor/ },
  { find: 'Differentiate {m:sinh^(-1)(frac(x, 6))}', wrong: '1/sqrt(1+x^2/36)', slip: (x) => 1 / Math.sqrt(1 + x * x / 36), word: /forgot the factor/ },
  { find: 'Differentiate {m:sinh^(-1)(frac(x, 6))}', wrong: '1/(6sqrt(1+x^2))', slip: (x) => 1 / (6 * Math.sqrt(1 + x * x)), word: /did not divide/ },
  { find: 'Differentiate {m:sinh^(-1)(x^2)}', wrong: '1/sqrt(1+x^4)', slip: (x) => 1 / Math.sqrt(1 + x ** 4), word: /forgot the factor/ },
  { find: 'Differentiate {m:sinh^(-1)(x^2)}', wrong: '2x/sqrt(1+x^2)', slip: (x) => (2 * x) / Math.sqrt(1 + x * x), word: /not \{m:x\^2\}/ },
  { find: 'Differentiate {m:ln(cosh(x))}', wrong: '1/cosh(x)', slip: (x) => 1 / Math.cosh(x), word: /forgot to multiply/ },
  { find: 'Differentiate {m:ln(cosh(x))}', wrong: 'cosh(x)/sinh(x)', slip: (x) => Math.cosh(x) / Math.sinh(x), word: /differentiated \{m:ln\(sinh/ },
  { find: 'Differentiate {m:cosh^2(x)}', wrong: '2cosh(x)', slip: (x) => 2 * Math.cosh(x), word: /forgot the chain rule/ },
  { find: 'Differentiate {m:cosh^(-1)(x^2)}', wrong: '1/sqrt(x^4-1)', slip: (x) => 1 / Math.sqrt(x ** 4 - 1), word: /forgot the factor/ },
  { find: 'Differentiate {m:cosh^(-1)(x^2)}', wrong: '2x/sqrt(x^2-1)', slip: (x) => (2 * x) / Math.sqrt(x * x - 1), word: /not \{m:x\^2\}/ },
  // integrals
  { find: 'Find {m:int()frac(1, sqrt(4-x^2))dx}', wrong: 'arcsin(x)', slip: (x) => Math.asin(x), word: /forgot the 2/ },
  { find: 'Find {m:int()frac(1, sqrt(4-x^2))dx}', wrong: 'arcsin(x/4)', slip: (x) => Math.asin(x / 4), word: /instead of \{m:a=2\}/ },
  { find: 'Find {m:int()sinh(8x)dx}', wrong: '8cosh(8x)', slip: (x) => 8 * Math.cosh(8 * x), word: /multiplied by 8/ },
  { find: 'Find {m:int()sinh(8x)dx}', wrong: 'cosh(8x)', slip: (x) => Math.cosh(8 * x), word: /forgot the/ },
  { find: 'Find {m:int()sinh(8x)dx}', wrong: '-cosh(8x)/8', slip: (x) => -Math.cosh(8 * x) / 8, word: /minus sign that belongs/ },
  { find: 'Find {m:int()cosh(frac(x, 2))dx}', wrong: 'sinh(x/2)/2', slip: (x) => Math.sinh(x / 2) / 2, word: /divided by 2/ },
  { find: 'Find {m:int()cosh(frac(x, 2))dx}', wrong: 'sinh(x/2)', slip: (x) => Math.sinh(x / 2), word: /forgot the factor 2/ },
  { find: 'Find {m:int()frac(1, cosh^2(2x))dx}', wrong: 'tanh(2x)', slip: (x) => Math.tanh(2 * x), word: /forgot the/ },
  { find: 'Find {m:int()frac(1, cosh^2(2x))dx}', wrong: '2tanh(2x)', slip: (x) => 2 * Math.tanh(2 * x), word: /multiplied by 2/ },
  { find: 'Find {m:int()tanh(6x)dx}', wrong: 'ln(cosh(6x))', slip: (x) => Math.log(Math.cosh(6 * x)), word: /forgot the/ },
  { find: 'Find {m:int()tanh(6x)dx}', wrong: 'ln(sinh(6x))/6', slip: (x) => Math.log(Math.sinh(6 * x)) / 6, word: /put \{m:sinh\} inside/ },
  { find: 'Find {m:int()tanh(6x)dx}', wrong: '6/cosh^2(6x)', slip: (x) => 6 / Math.cosh(6 * x) ** 2, word: /differentiated instead/ },
  { find: 'Find {m:int()sinh(x)cosh^2(x)dx}', wrong: 'cosh^3(x)', slip: (x) => Math.cosh(x) ** 3, word: /forgot the/ },
  { find: 'Find {m:int()sinh(x)cosh^2(x)dx}', wrong: 'sinh^3(x)/3', slip: (x) => Math.sinh(x) ** 3 / 3, word: /wrong function/ },
  { find: 'Find {m:int()frac(1, sqrt(x^2+4))dx}', wrong: 'sinh^-1(x)', slip: (x) => Math.asinh(x), word: /forgot the 2/ },
  { find: 'Find {m:int()frac(1, sqrt(x^2+4))dx}', wrong: 'sinh^-1(x/4)', slip: (x) => Math.asinh(x / 4), word: /instead of \{m:a=2\}/ },
  { find: 'Find {m:int()frac(1, sqrt(x^2-36))dx}', wrong: 'cosh^-1(x/36)', slip: (x) => Math.acosh(x / 36), word: /instead of \{m:a=6\}/ },
  { find: 'Find {m:int()frac(1, sqrt(x^2-36))dx}', wrong: 'sinh^-1(x/6)', slip: (x) => Math.asinh(x / 6), word: /sign inside the root/ },
  { find: 'Find {m:int()frac(5, sqrt(x^2+1))dx}', wrong: 'sinh^-1(5x)', slip: (x) => Math.asinh(5 * x), word: /put the 5 inside/ },
  { find: 'Find {m:int()frac(5, sqrt(x^2+1))dx}', wrong: 'sinh^-1(x)', slip: (x) => Math.asinh(x), word: /dropped the 5/ },
  { find: 'Find {m:int()frac(1, sqrt(9x^2+16))dx}', wrong: 'sinh^-1(3x/4)', slip: (x) => Math.asinh((3 * x) / 4), word: /forgot the factor/ },
  { find: 'Find {m:int()frac(1, sqrt(9x^2+16))dx}', wrong: '(1/4)sinh^-1(3x/4)', slip: (x) => Math.asinh((3 * x) / 4) / 4, word: /instead of/ },
  { find: 'Find {m:int()frac(1, sqrt(x^2+25))dx} as a logarithm', wrong: 'ln(x+5)', slip: (x) => Math.log(x + 5), word: /added/ },
  { find: 'Find {m:int()frac(1, sqrt(x^2+25))dx} as a logarithm', wrong: 'ln(x^2+25)', slip: (x) => Math.log(x * x + 25), word: /numerator is the derivative/ },
  { find: 'Find {m:int()frac(1, sqrt(x^2+2x+10))dx}', wrong: 'sinh^-1(x+1)', slip: (x) => Math.asinh(x + 1), word: /forgot the 3/ },
  { find: 'Find {m:int()frac(1, sqrt(x^2+2x+10))dx}', wrong: 'sinh^-1((x+1)/9)', slip: (x) => Math.asinh((x + 1) / 9), word: /instead of \{m:a=3\}/ },
  { find: 'Find {m:int()frac(1, sqrt(x^2-4x-5))dx}', wrong: 'cosh^-1((x+2)/3)', slip: (x) => Math.acosh((x + 2) / 3), word: /changed the sign/ },
  { find: 'Find {m:int()frac(1, sqrt(x^2-4x-5))dx}', wrong: 'sinh^-1((x-2)/3)', slip: (x) => Math.asinh((x - 2) / 3), word: /means inverse cosh/ },
  { find: 'Find {m:int()frac(x, sqrt(x^2-4))dx}', wrong: 'cosh^-1(x/2)', slip: (x) => Math.acosh(x / 2), word: /numerator here is/ },
  { find: 'Find {m:int()frac(x, sqrt(x^2-4))dx}', wrong: 'sqrt(x^2-4)/2', slip: (x) => Math.sqrt(x * x - 4) / 2, word: /cancel/ },
  { find: 'Find {m:int()frac(2x+6, sqrt(x^2+6x+2))dx}', wrong: 'sqrt(x^2+6x+2)', slip: (x) => Math.sqrt(x * x + 6 * x + 2), word: /missed the 2/ },
  { find: 'Find {m:int()frac(2x+6, sqrt(x^2+6x+2))dx}', wrong: '4sqrt(x^2+6x+2)', slip: (x) => 4 * Math.sqrt(x * x + 6 * x + 2), word: /doubled twice/ },
  { find: 'Find {m:int()frac(1, sqrt(x^2+10x+34))dx}', wrong: 'sinh^-1(x+5)', slip: (x) => Math.asinh(x + 5), word: /forgot the 3/ },
  { find: 'Find {m:int()frac(1, sqrt(x^2+10x+34))dx}', wrong: 'sinh^-1((x+5)/9)', slip: (x) => Math.asinh((x + 5) / 9), word: /instead of \{m:a=3\}/ },
  { find: 'Find {m:int()frac(1, sqrt(x^2-8x+7))dx}', wrong: 'cosh^-1(x-4)', slip: (x) => Math.acosh(x - 4), word: /forgot the 3/ },
  { find: 'Find {m:int()frac(1, sqrt(x^2-8x+7))dx}', wrong: 'sinh^-1((x-4)/3)', slip: (x) => Math.asinh((x - 4) / 3), word: /means inverse cosh/ },
];
test('every wrong formula is the key times a missing factor or a lost sign, or is a slip written out here, and its message names it', () => {
  let checked = 0;
  for (const question of [...ofKind('derivative'), ...ofKind('indefinite')]) {
    const text = readableText(question);
    const isDerivative = KINDS.get(question) === 'derivative';
    const reference = isDerivative ? asFunction(DERIVATIVE.exec(text)[1]) : asFunction(readIntegral(INDEFINITE.exec(text)[1]).body);
    const target = isDerivative ? (x) => derivativeAt(reference, x) : reference; // what the wrong formula, or its derivative, should be compared with
    for (const wrong of question.wrongs) {
      const slip = FORMULA_SLIPS.find((entry) => text.includes(entry.find) && entry.wrong === wrong.value);
      assert.ok(slip, `${text}: ${wrong.value} has no slip written out in FORMULA_SLIPS`);
      const formula = asFunction(wrong.value);
      for (const x of usablePoints(formula)) assert.ok(close(formula(x), slip.slip(x)), `${wrong.value}: the slip as a function at ${x}`);
      assert.match(wrong.message, slip.word, `${wrong.value}: message ${wrong.message}`);
      const comparable = isDerivative ? formula : (x) => derivativeAt(formula, x);
      const points = usablePoints(target, comparable).filter((x) => Math.abs(target(x)) > 1e-3 && Math.abs(comparable(x)) > 1e-3);
      if (slip.disjoint) assert.ok(points.length < 4, `${wrong.value} is marked as defined nowhere the key is`);
      else {
        assert.ok(points.length >= 4, `${wrong.value}: usable points`);
        assert.ok(points.some((x) => !close(comparable(x), target(x))), `${text}: ${wrong.value} equals the right answer`);
      }
      checked += 1;
    }
  }
  assert.ok(checked >= 55, `${checked} wrong formulas checked`);
  const used = new Set();
  for (const question of [...ofKind('derivative'), ...ofKind('indefinite')]) for (const wrong of question.wrongs) used.add(FORMULA_SLIPS.findIndex((entry) => readableText(question).includes(entry.find) && entry.wrong === wrong.value));
  assert.equal(used.size, FORMULA_SLIPS.length, 'every slip written out in this file belongs to a wrong answer on the page');
});

// Wrong numbers: the slip's value worked out here from the printed numbers.
const NUMERIC_SLIPS = [
  // fragment of the question, the wrong answer, the value the slip gives
  ['{m:y=e^(3x)}', '1', () => Math.exp(0)],
  ['Work out {m:cosh(ln 2)}', '5/2', () => 2 + 1 / 2],
  ['Work out {m:cosh(ln 2)}', '3/4', () => sinh(Math.log(2))],
  ['{m:sinh^(-1)(frac(3, 4))=ln(N)}', '3/4', () => 3 / 4],
  ['{m:sinh^(-1)(frac(3, 4))=ln(N)}', '1/2', () => asLnArgument(arsinh(-3 / 4))],
  ['{m:x^2-6x+13=(x-3)^2+k}', '13', () => 13],
  ['{m:x^2-6x+13=(x-3)^2+k}', '22', () => 13 + 9],
  ['{m:sinh(x)=frac(3, 4)} and', '7/4', () => 1 + 3 / 4],
  ['{m:sinh(x)=frac(3, 4)} and', '25/16', () => 1 + (3 / 4) ** 2],
  ['{m:y=cosh(2x)} at the point', '4/3', () => sinh(Math.log(3))],
  ['{m:y=cosh(2x)} at the point', '10/3', () => 2 * cosh(Math.log(3))],
  ['{m:y=2cosh(x)-3x}', '1.5', () => 1.5],
  ['{m:y=2cosh(x)-3x}', '0.405', () => Math.log(1.5)],
  ['{m:y=cosh^(-1)(x)} at the point', '4/3', () => Math.sqrt((5 / 3) ** 2 - 1)],
  ['{m:y=cosh^(-1)(x)} at the point', '9/16', () => 1 / ((5 / 3) ** 2 - 1)],
  ['{m:y=tanh^(-1)(x)} at the point', '4/5', () => 1 / (1 + 1 / 4)],
  ['{m:y=tanh^(-1)(x)} at the point', '2', () => 1 / (1 - 1 / 2)],
  ['{m:int(0, 1)cosh(2x)dx}', '3.627', () => sinh(2)],
  ['{m:int(0, 1)cosh(2x)dx}', '3.762', () => cosh(2)],
  ['{m:int(0, ln 3)sinh(x)dx}', '5/3', () => cosh(Math.log(3))],
  ['{m:int(0, ln 3)sinh(x)dx}', '4/3', () => sinh(Math.log(3))],
  ['{m:int(0, 1)sinh^2(x)dx}', '0.907', () => sinh(2) / 4],
  ['{m:int(0, 1)sinh^2(x)dx}', '1.407', () => sinh(2) / 4 + 0.5],
  ['{m:int(0, 8)frac(1, sqrt(x^2+225))dx=ln(N)}', '8/15', () => 8 / 15],
  ['{m:int(0, 8)frac(1, sqrt(x^2+225))dx=ln(N)}', '17/15', () => Math.sqrt((8 / 15) ** 2 + 1)],
  ['{m:int(13, 15)frac(1, sqrt(x^2-144))dx=ln(N)}', '2', () => asLnArgument(arcosh(15 / 12))],
  ['{m:int(13, 15)frac(1, sqrt(x^2-144))dx=ln(N)}', '15/13', () => 15 / 13],
  ['{m:int(5, 10)frac(1, sqrt(x^2-16))dx}', '1.567', () => arcosh(10 / 4)],
  ['{m:int(5, 10)frac(1, sqrt(x^2-16))dx}', '0.693', () => arcosh(5 / 4)],
  ['{m:x^2+2x+10=(x+1)^2+k}', '10', () => 10],
  ['{m:x^2+2x+10=(x+1)^2+k}', '11', () => 10 + 1],
  ['{m:int(-3, 2)frac(1, sqrt(x^2+6x+153))dx=ln(N)}', '5/12', () => 5 / 12],
  ['{m:int(-3, 2)frac(1, sqrt(x^2+6x+153))dx=ln(N)}', '13/12', () => Math.sqrt((5 / 12) ** 2 + 1)],
  ['{m:int(0, frac(8, 3))sqrt(x^2+4)dx}', '3.321', () => Math.log(3) + 20 / 9],
  ['{m:int(0, frac(8, 3))sqrt(x^2+4)dx}', '108.895', () => 2 * (8 / 3) + sinh(16 / 3)],
  ['{m:int(3, frac(51, 8))sqrt(x^2-9)dx}', '3.897', () => 3 * (sinh(2 * Math.log(4)) / 4 - Math.log(4) / 2)],
  ['{m:int(3, frac(51, 8))sqrt(x^2-9)dx}', '24.168', () => 9 * (sinh(2 * Math.log(4)) / 4 + Math.log(4) / 2)],
  ['{m:x=3sinh(u)}', '9', () => 9],
  ['{m:f\'(x)=frac(1, sqrt(x^2+81))}', '40/9', () => 40 / 9],
  ['{m:f\'(x)=frac(1, sqrt(x^2+81))}', '41/9', () => Math.sqrt((40 / 9) ** 2 + 1)],
  ['{m:f\'(x)=frac(6, cosh^2(2x))}', '12/5', () => 3 * tanh(Math.log(3))],
  ['{m:f\'(x)=frac(6, cosh^2(2x))}', '4/5', () => tanh(Math.log(3))],
  ['{m:frac(dy, dx)=frac(1, sqrt(x^2-225))}', '5', () => asLnArgument(arcosh(39 / 15))],
  ['{m:frac(dy, dx)=frac(1, sqrt(x^2-225))}', '10', () => 2 * asLnArgument(arcosh(39 / 15))],
  ['{m:frac(dy, dx)=4cosh(4x)}', '15/8', () => sinh(Math.log(4))],
  ['{m:frac(dy, dx)=4cosh(4x)}', '33/8', () => cosh(Math.log(4)) + 2],
  ['{m:y=3tanh(x)}', '12/5', () => 3 / cosh(Math.log(2))],
  ['{m:y=3tanh(x)}', '75/16', () => 3 * cosh(Math.log(2)) ** 2],
  ['{m:int(0, 1)sinh(2x)dx}', '2.762', () => cosh(2) - 1],
  ['{m:int(0, 1)sinh(2x)dx}', '1.813', () => sinh(2) / 2],
  ['{m:int(0, 15)frac(1, sqrt(x^2+64))dx=ln(N)}', '15/8', () => 15 / 8],
  ['{m:int(0, 15)frac(1, sqrt(x^2+64))dx=ln(N)}', '17/8', () => Math.sqrt((15 / 8) ** 2 + 1)],
  ['{m:y=5cosh(x)+3sinh(x)}', '-3/5', () => -3 / 5],
  ['{m:y=5cosh(x)+3sinh(x)}', '4', () => asLnArgument(2 * artanh(3 / 5))],
  ['{m:y=cosh^(-1)(frac(x, 5))} at the point', '5/12', () => 1 / Math.sqrt(169 / 25 - 1)],
  ['{m:y=cosh^(-1)(frac(x, 5))} at the point', '1/60', () => (1 / 5) / 12],
  ['The stationary point has', '7/4', () => 1 + 3 / 4],
  ['The stationary point has', '1/7', () => asLnArgument(-2 * artanh(3 / 4))],
  ['Find the value of {m:y} at the stationary point', '4', () => 4 * cosh(0) - 3 * sinh(0)],
  ['Find the value of {m:y} at the stationary point', '1.75', () => 4 - 3 * (3 / 4)],
  ['Find the gradient of the curve at the point where {m:x=ln 2}', '27/4', () => 3 + 15 / 4],
  ['Find the gradient of the curve at the point where {m:x=ln 2}', '3/4', () => 3 / 4],
  ['{m:int(0, ln 3)sinh(x)cosh(x)dx}', '16/9', () => sinh(Math.log(3)) ** 2],
  ['{m:int(0, ln 3)sinh(x)cosh(x)dx}', '25/18', () => cosh(Math.log(3)) ** 2 / 2],
  ['{m:int(0, ln 3)f(x)dx}', '2', () => 10 / 9 + 8 / 9],
  ['{m:int(0, ln 3)f(x)dx}', '0.772', () => Math.log(3) / 2 + 10 / 9 - 8 / 9],
  ['{m:int(0, 20)frac(1, sqrt(x^2+441))dx=ln(N)}', '20/21', () => 20 / 21],
  ['{m:int(0, 20)frac(1, sqrt(x^2+441))dx=ln(N)}', '29/21', () => Math.sqrt((20 / 21) ** 2 + 1)],
  ['{m:int(-2, 4)frac(1, sqrt(x^2+4x+8))dx}', '1.099', () => Math.log(3)],
  ['{m:int(-2, 4)frac(1, sqrt(x^2+4x+8))dx}', '1.763', () => arcosh(3)],
  ['the limit {m:x=frac(29, 10)}', '29/20', () => 29 / 20],
  ['the limit {m:x=frac(29, 10)}', '2/5', () => asLnArgument(-arcosh(29 / 20))],
  ['{m:int(2, frac(29, 10))sqrt(x^2-4)dx}', '0.606', () => 0.5 * (sinh(2 * Math.log(2.5)) - 2 * Math.log(2.5))],
  ['{m:int(2, frac(29, 10))sqrt(x^2-4)dx}', '4.878', () => sinh(2 * Math.log(2.5)) + 2 * Math.log(2.5)],
  ['{m:int(0, b)frac(1, sqrt(x^2+16))dx=ln 3}', '4/3', () => sinh(Math.log(3))],
  ['{m:int(0, b)frac(1, sqrt(x^2+16))dx=ln 3}', '12', () => 4 * 3],
  ['{m:y=a cosh(x)-5sinh(x)}', '4', () => 5 * tanh(Math.log(3))],
  ['{m:y=a cosh(x)-5sinh(x)}', '4/5', () => tanh(Math.log(3))],
  // exam question 4: integration by parts. x sinh(x) with the wrong sign, or with cosh(x) integrated as cosh(x); x^2 cosh(x) stopped early, or with x sinh(x) integrated with the wrong sign; and part (a) alone, or with the second integral subtracted
  ['{m:int(0, ln 2)x sinh(x)dx}', '1.616', () => cosh(Math.log(2)) * Math.log(2) + sinh(Math.log(2))],
  ['{m:int(0, ln 2)x sinh(x)dx}', '0.616', () => Math.log(2) * cosh(Math.log(2)) - (cosh(Math.log(2)) - cosh(0))],
  ['{m:int(0, 1)x^2cosh(x)dx}', '1.175', () => sinh(1)],
  ['{m:int(0, 1)x^2cosh(x)dx}', '-4.261', () => sinh(1) - 2 * (1 * cosh(1) + sinh(1))],
  ['{m:int(0, ln 2)(x cosh(x)+sinh(x))dx}', '0.270', () => Math.log(2) * sinh(Math.log(2)) - cosh(Math.log(2)) + 1],
  ['{m:int(0, ln 2)(x cosh(x)+sinh(x))dx}', '0.020', () => Math.log(2) * sinh(Math.log(2)) - cosh(Math.log(2)) + 1 - (cosh(Math.log(2)) - 1)],
];
test('every wrong number in a numerical question is the value its named slip gives, and differs from the key', () => {
  let checked = 0;
  const unmatched = [];
  const used = new Set();
  const formulaKinds = new Set(['derivative', 'indefinite', 'curve-through-point']);
  for (const question of typed.filter((candidate) => !formulaKinds.has(KINDS.get(candidate)))) {
    const text = plain(question.text);
    for (const wrong of question.wrongs) {
      const index = NUMERIC_SLIPS.findIndex(([fragment, value]) => text.includes(fragment) && value === wrong.value);
      if (index < 0) { unmatched.push(`${readableText(question).slice(0, 70)} -> ${wrong.value}`); continue; }
      used.add(index);
      const slipValue = NUMERIC_SLIPS[index][2]();
      if (wrong.value.includes('.')) assert.ok(Math.abs(slipValue - Number(wrong.value)) <= 0.0006, `${wrong.value}: the slip gives ${slipValue}`);
      else assert.ok(close(slipValue, keyNumber(wrong.value), 1e-9), `${wrong.value}: the slip gives ${slipValue}`);
      assert.notEqual(keyNumber(wrong.value), keyNumber(question.keys[0]), `${readableText(question)}: ${wrong.value} is the key`);
      checked += 1;
    }
  }
  assert.deepEqual(unmatched, [], 'a wrong number with no slip written out in NUMERIC_SLIPS');
  assert.deepEqual(NUMERIC_SLIPS.map((_, index) => index).filter((index) => !used.has(index)).map((index) => NUMERIC_SLIPS[index].slice(0, 2)), [], 'a slip written out here that no wrong answer on the page uses');
  assert.ok(checked >= 70, `${checked} wrong numbers checked against their slips`);
});

// ---- multiple choice ----
const FIRST_MATH = /\{m:(.+?)\}/;
const optionFunction = (option) => asFunction(FIRST_MATH.exec(option.html)[1]);
const FORMULA_CHOICES = [
  { pattern: /^Which of these is the derivative of \{m:(.+?)\}\?$/, rule: (printed, option, points) => points.every((x) => close(derivativeAt(printed, x), option(x))) },
  { pattern: /^Which of these functions has derivative \{m:(.+?)\}\?$/, rule: (printed, option, points) => points.every((x) => close(derivativeAt(option, x), printed(x))) },
  { pattern: /^Which of these is \{m:int\(\)(.+?)dx\}(?: for \{m:x>frac\(3, 4\)\})?\?$/, rule: (printed, option, points) => points.every((x) => close(derivativeAt(option, x), printed(x))) },
];
test('in each formula multiple-choice question exactly the right option is true, checked numerically, and no two options are the same function', () => {
  let formulaQuestions = 0;
  for (const question of choices) {
    const text = readableText(question);
    const kind = FORMULA_CHOICES.find((candidate) => candidate.pattern.test(text));
    if (!kind) continue;
    formulaQuestions += 1;
    const printed = asFunction(kind.pattern.exec(text)[1]);
    const functions = question.options.map(optionFunction);
    const points = usablePoints(printed, ...functions);
    assert.ok(points.length >= 4, `${text}: usable points`);
    question.options.forEach((option, index) => assert.equal(kind.rule(printed, functions[index], points), option.isCorrect, `${text}: option ${index + 1} (${FIRST_MATH.exec(option.html)[1]})`));
    // no two options are secretly the same function (compare the options themselves, and their derivatives, so a constant does not hide a difference)
    for (let first = 0; first < functions.length; first += 1) {
      for (let second = first + 1; second < functions.length; second += 1) {
        assert.ok(points.some((x) => !close(derivativeAt(functions[first], x), derivativeAt(functions[second], x))), `${text}: options ${first + 1} and ${second + 1} are the same`);
      }
    }
  }
  assert.equal(formulaQuestions, 10, `${formulaQuestions} formula multiple-choice questions`);
});

test('the facts the other multiple-choice questions and the spot-the-mistake claims rely on are true', () => {
  // x = 4cosh(u) makes the root of x^2 - 16 a multiple of sinh(u); x = 4sinh(u) does not, and x = 4sin(u) makes x^2 - 16 negative
  for (const u of [0.3, 0.9, 1.8]) {
    assert.ok(close(Math.sqrt((4 * cosh(u)) ** 2 - 16), 4 * sinh(u)));
    assert.ok(!close(Math.sqrt((4 * sinh(u)) ** 2 - 16), 4 * cosh(u)) && !close(Math.sqrt((4 * sinh(u)) ** 2 - 16), 4 * sinh(u)));
    assert.ok(Number.isNaN(Math.sqrt((4 * Math.sin(u)) ** 2 - 16)));
  }
  // the three look-alikes: arcsin for 9 - x^2, inverse sinh for x^2 + 9 and inverse cosh for x^2 - 9
  for (const x of [0.4, 1.1, 2.3]) assert.ok(close(derivativeAt(Math.asin, x / 3) / 3, 1 / Math.sqrt(9 - x * x)));
  for (const x of [0.4, 1.1, 2.3]) assert.ok(close(derivativeAt((value) => arsinh(value / 3), x), 1 / Math.sqrt(x * x + 9)));
  for (const x of [3.4, 5.1, 8.3]) assert.ok(close(derivativeAt((value) => arcosh(value / 3), x), 1 / Math.sqrt(x * x - 9)));
  assert.ok(roundTo3(cosh(1)) === 1.543 && roundTo3(1 / cosh(1) ** 2) === 0.42);
});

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
  }
});

// ---- spot the mistake ----
test('each spot-the-mistake claim is true: the wrong working fails a check, and the correction passes', () => {
  const spotSection = SOURCE.split('<h2>Spot the mistake</h2>')[1].split('</section>')[0];
  for (const name of ['Ana', 'Ben', 'Cleo', 'Dan', 'Eve', 'Faye']) assert.equal((spotSection.match(new RegExp(`<b>${name} says:</b>`, 'g')) ?? []).length, 1, name);
  assert.equal((spotSection.match(/<div class="q"/g) ?? []).length, 6, 'six spot-the-mistake questions');
  const wrongDerivative = (name, claimed, corrected, curve) => {
    const printed = asFunction(curve);
    const points = usablePoints(printed, asFunction(claimed), asFunction(corrected));
    assert.ok(points.length >= 3, `${name}: points`);
    assert.ok(points.some((x) => !close(derivativeAt(printed, x), asFunction(claimed)(x))), `${name}: the claim is wrong`);
    for (const x of points) assert.ok(close(derivativeAt(printed, x), asFunction(corrected)(x)), `${name}: the correction is right at ${x}`);
  };
  const wrongIntegral = (name, claimed, corrected, integrand) => {
    const printed = asFunction(integrand);
    const points = usablePoints(printed, asFunction(claimed), asFunction(corrected));
    assert.ok(points.length >= 3, `${name}: points`);
    assert.ok(points.some((x) => !close(derivativeAt(asFunction(claimed), x), printed(x))), `${name}: the claim is wrong`);
    for (const x of points) assert.ok(close(derivativeAt(asFunction(corrected), x), printed(x)), `${name}: the correction is right at ${x}`);
  };
  wrongDerivative('Ana', '-2sinh(2x)', '2sinh(2x)', 'cosh(2x)');
  assert.ok(derivativeAt(asFunction('cosh(2x)'), 1) > 0 && roundTo3(2 * sinh(2)) === 7.254);
  wrongIntegral('Ben', 'sinh^-1(x)', 'sinh^-1(x/3)', 'frac(1, sqrt(x^2+9))');
  wrongDerivative('Cleo', '1/cosh(x)', '1/cosh^2(x)', 'tanh(x)');
  assert.ok(roundTo3(derivativeAt(tanh, 1)) === 0.42 && roundTo3(1 / cosh(1)) === 0.648);
  wrongIntegral('Dan', 'sinh^-1(x/2)', 'sqrt(x^2+4)', 'frac(x, sqrt(x^2+4))');
  // Eve: x^2 + 4x + 9 = (x + 2)^2 + 5, not + 9
  for (const x of [-3, 0, 1.5, 7]) assert.ok(close(x * x + 4 * x + 9, (x + 2) ** 2 + 5) && !close(x * x + 4 * x + 9, (x + 2) ** 2 + 9));
  wrongIntegral('Eve', 'sinh^-1((x+2)/3)', 'sinh^-1((x+2)/sqrt(5))', 'frac(1, sqrt(x^2+4x+9))');
  wrongDerivative('Faye', '1/sqrt(1+4x^2)', '2/sqrt(1+4x^2)', 'sinh^-1(2x)');
  assert.ok(close(derivativeAt((x) => arsinh(2 * x), 0), 2));
});

// ---- the results the lessons state ----
test('the derivative results of lessons 1 and 2 hold for many values of x, for every a and k', () => {
  const at = [-0.7, -0.3, 0.1, 0.4, 0.8];
  for (const x of at) {
    assert.ok(close(derivativeAt(sinh, x), cosh(x)) && close(derivativeAt(cosh, x), sinh(x)) && close(derivativeAt(tanh, x), 1 / cosh(x) ** 2));
    assert.ok(close(derivativeAt(arsinh, x), 1 / Math.sqrt(x * x + 1)) && close(derivativeAt(artanh, x), 1 / (1 - x * x)));
    assert.ok(close(1 / cosh(x) ** 2, 1 - tanh(x) ** 2) && close(cosh(x) ** 2 - sinh(x) ** 2, 1));
    // the minus sign of cos is not there
    assert.ok(derivativeAt(cosh, Math.abs(x) + 0.5) > 0 && derivativeAt(Math.cos, 0.5) < 0);
  }
  for (const x of [1.2, 2, 5.5]) assert.ok(close(derivativeAt(arcosh, x), 1 / Math.sqrt(x * x - 1)));
  for (const k of [2, 3, 5, 7]) for (const x of at) assert.ok(close(derivativeAt((value) => sinh(k * value), x), k * cosh(k * x)) && close(derivativeAt((value) => cosh(k * value), x), k * sinh(k * x)) && close(derivativeAt((value) => tanh(k * value), x), k / cosh(k * x) ** 2));
  for (const a of [1, 2, 3, 4, 5, 8]) {
    for (const x of [0.4, 1.1, 2.3]) assert.ok(close(derivativeAt((value) => arsinh(value / a), x), 1 / Math.sqrt(x * x + a * a)), `sinh^-1(x/${a})`);
    for (const x of [a + 0.4, a + 1.1, a + 3.3]) assert.ok(close(derivativeAt((value) => arcosh(value / a), x), 1 / Math.sqrt(x * x - a * a)), `cosh^-1(x/${a})`);
  }
  for (const a of [2, 5]) for (const x of at) assert.ok(close(derivativeAt((value) => artanh(value / a), x), a / (a * a - x * x)), `the proof: tanh^-1(x/${a})`);
  for (const x of at) assert.ok(close(derivativeAt((value) => 1 / cosh(value), x), -tanh(x) / cosh(x)), 'the proof: sech(x)');
  // the worked derivatives and gradients
  for (const x of at) {
    assert.ok(close(derivativeAt((value) => value * sinh(value), x), sinh(x) + x * cosh(x)));
    assert.ok(close(derivativeAt((value) => cosh(value * value), x), 2 * x * sinh(x * x)));
    assert.ok(close(derivativeAt((value) => arsinh(3 * value), x), 3 / Math.sqrt(9 * x * x + 1)));
    assert.ok(close(derivativeAt((value) => artanh(value * value), x), (2 * x) / (1 - x ** 4)));
    assert.ok(close(derivativeAt((value) => value * arsinh(value), x), arsinh(x) + x / Math.sqrt(x * x + 1)));
    assert.ok(close(derivativeAt((value) => Math.log(value + Math.sqrt(value * value + 1)), x), 1 / Math.sqrt(x * x + 1)));
    assert.ok(close(derivativeAt((value) => Math.log(cosh(value)), x), tanh(x)));
  }
  assert.ok(close(derivativeAt((x) => arcosh(2 * x), 1.3), 2 / Math.sqrt(4 * 1.3 * 1.3 - 1)));
  assert.ok(close(derivativeAt((x) => sinh(2 * x), Math.log(2) / 2), 5 / 2));
  assert.ok(close(derivativeAt((x) => cosh(x) - 2 * x, arsinh(2)), 0, 1e-5) && roundTo3(arsinh(2)) === 1.444 && close(arsinh(2), Math.log(2 + Math.sqrt(5))));
  assert.ok(close(derivativeAt((x) => arcosh(x / 4), 5), 1 / 3));
});

test('the integral results of lessons 3 to 5 hold, and the definite integrals the lessons work out have the exact values the page gives', () => {
  const near = (value, expected, tolerance = 1e-5) => assert.ok(Math.abs(value - expected) < tolerance, `${value} against ${expected}`);
  const at = [-0.8, -0.2, 0.3, 0.9];
  for (const x of at) {
    assert.ok(close(derivativeAt((value) => cosh(2 * value) / 2, x), sinh(2 * x)) && close(derivativeAt((value) => 3 * sinh(value / 3), x), cosh(x / 3)));
    assert.ok(close(derivativeAt((value) => 2 * tanh(5 * value), x), 10 / cosh(5 * x) ** 2));
    assert.ok(close(derivativeAt((value) => (value / 2) * cosh(2 * value) - sinh(2 * value) / 4, x), x * sinh(2 * x)), 'the worked integration by parts');
    assert.ok(close(derivativeAt((value) => sinh(value) ** 4 / 4, x), cosh(x) * sinh(x) ** 3));
    assert.ok(close(derivativeAt((value) => value / 2 + sinh(2 * value) / 4, x), cosh(x) ** 2) && close(derivativeAt((value) => sinh(2 * value) / 4 - value / 2, x), sinh(x) ** 2));
    assert.ok(close(cosh(x) ** 2, (1 + cosh(2 * x)) / 2) && close(sinh(x) ** 2, (cosh(2 * x) - 1) / 2) && close(cosh(2 * x), 2 * cosh(x) ** 2 - 1) && close(cosh(2 * x), 1 + 2 * sinh(x) ** 2));
    assert.ok(close(derivativeAt((value) => sinh(value) ** 2 / 2, x), sinh(x) * cosh(x)) && close(derivativeAt((value) => cosh(value) ** 3 / 3, x), sinh(x) * cosh(x) ** 2));
    // lesson 4 and 5: the standard forms with a number in front and with a shift
    assert.ok(close(derivativeAt((value) => arsinh((2 * value) / 3) / 2, x), 1 / Math.sqrt(4 * x * x + 9)));
    assert.ok(close(derivativeAt((value) => arsinh((3 * value) / 4) / 3, x), 1 / Math.sqrt(9 * x * x + 16)));
    assert.ok(close(derivativeAt((value) => arsinh((value + 2) / 3), x), 1 / Math.sqrt(x * x + 4 * x + 13)));
    assert.ok(close(derivativeAt((value) => arsinh((value + 1) / 2) / Math.sqrt(2), x), 1 / Math.sqrt(2 * x * x + 4 * x + 10)));
    assert.ok(close(derivativeAt((value) => Math.sqrt(value * value + 4 * value + 13) + 3 * arsinh((value + 2) / 3), x), (x + 5) / Math.sqrt(x * x + 4 * x + 13)));
    assert.ok(close(derivativeAt((value) => Math.asin((value + 2) / 3), x), 1 / Math.sqrt(5 - 4 * x - x * x)));
    assert.ok(close(derivativeAt((value) => Math.sqrt(value * value + 9), x), x / Math.sqrt(x * x + 9)));
    assert.ok(close(x * x + 4 * x + 13, (x + 2) ** 2 + 9) && close(5 - 4 * x - x * x, 9 - (x + 2) ** 2) && close(2 * x * x + 4 * x + 10, 2 * ((x + 1) ** 2 + 4)));
    assert.ok(close(x * x + 2 * x + 17, (x + 1) ** 2 + 16) && close(x * x - 4 * x - 5, (x - 2) ** 2 - 9) && close(x * x - 6 * x + 5, (x - 3) ** 2 - 4) && close(x * x - 8 * x + 7, (x - 4) ** 2 - 9));
  }
  for (const x of [5.5, 6, 9.5]) assert.ok(close(derivativeAt((value) => arcosh((value - 3) / 2), x), 1 / Math.sqrt(x * x - 6 * x + 5)) && close(derivativeAt((value) => Math.sqrt(value * value - 4), x), x / Math.sqrt(x * x - 4)));
  for (const x of [0.6, 1.4, 4]) assert.ok(close(derivativeAt((value) => arcosh((value * 4) / 3) / 4, x), 1 / Math.sqrt(16 * x * x - 9)) || x < 0.75);
  // the logarithm forms differ from the inverse function by a constant: ln(3)
  for (const x of [0.5, 2, 7]) assert.ok(close(arsinh(x / 3), Math.log(x + Math.sqrt(x * x + 9)) - Math.log(3)));
  for (const x of [5.5, 8]) assert.ok(close(arcosh(x / 5), Math.log(x + Math.sqrt(x * x - 25)) - Math.log(5)));
  // the definite integrals
  near(simpson(cosh, 0, Math.log(2)), 3 / 4);
  near(simpson((x) => sinh(x / 2), 0, 2), 2 * cosh(1) - 2);
  near(simpson((x) => cosh(x) ** 2, 0, Math.log(2)), Math.log(2) / 2 + 15 / 32);
  near(simpson((x) => cosh(5 * x), 0, Math.log(6) / 5), 7 / 12);
  assert.ok(close(sinh(Math.log(6)), 35 / 12));
  near(simpson(asFunction('frac(1, sqrt(x^2+9))'), 0, 4), Math.log(3));
  near(simpson(asFunction('frac(1, sqrt(x^2-9))'), 15 / 4, 5), Math.log(3 / 2));
  near(simpson(asFunction('frac(1, sqrt(x^2+49))'), 0, 24), Math.log(7));
  near(simpson(asFunction('frac(1, sqrt(x^2+4x+13))'), -2, 1), Math.log(1 + Math.SQRT2));
  near(simpson(asFunction('sqrt(1+x^2)'), 0, 3 / 4), Math.log(2) / 2 + 15 / 32);
  near(simpson(asFunction('sqrt(x^2-1)'), 1, 5 / 3), 10 / 9 - Math.log(3) / 2);
  assert.ok(close(sinh(Math.log(2)), 3 / 4) && close(cosh(Math.log(2)), 5 / 4) && close(sinh(2 * Math.log(2)), 15 / 8) && close(sinh(2 * Math.log(3)), 40 / 9) && close(arsinh(4 / 3), Math.log(3)) && close(arsinh(3 / 4), Math.log(2)));
  assert.ok(close(arcosh(5 / 3), Math.log(3)) && close(arcosh(5 / 4), Math.log(2)) && close(arsinh(24 / 7), Math.log(7)) && close(cosh(Math.log(3)), 5 / 3) && close(cosh(0), 1));
  // the substitutions: x = sinh(u) and x = cosh(u) remove the root, and the limits change as the page says
  for (const u of [0.2, 0.9, 1.6]) assert.ok(close(Math.sqrt(1 + sinh(u) ** 2), cosh(u)) && close(Math.sqrt(cosh(u) ** 2 - 1), sinh(u)) && close(Math.sqrt((2 * sinh(u)) ** 2 + 4), 2 * cosh(u)));
  assert.ok(close(arsinh(3 / 4), Math.log(2)) && close(arcosh(5 / 3), Math.log(3)) && close(arcosh(5 / 4), Math.log(2)) && close(arsinh(3 / 4), arcosh(5 / 4)));
  // the proofs
  for (const x of [0.3, 1.7]) assert.ok(close(simpson(asFunction('sinh(x)^2'.replace('sinh(x)^2', 'sinh^2(x)')), 0, x), sinh(2 * x) / 4 - x / 2));
  near(simpson(asFunction('sinh^2(x)'), 0, Math.log(2)), 15 / 32 - Math.log(2) / 2);
  // the exam answers
  near(simpson(asFunction('cosh^2(x)'), 0, Math.log(3)), Math.log(3) / 2 + 10 / 9);
  near(simpson(asFunction('sinh(x)cosh(x)'), 0, Math.log(3)), 8 / 9);
  near(simpson(asFunction('frac(1, sqrt(x^2+4x+8))'), -2, 4), arsinh(3));
  near(simpson(asFunction('sqrt(x^2-4)'), 2, 29 / 10), (25 / 4 - 4 / 25) / 2 - 2 * Math.log(5 / 2));
  near(simpson(asFunction('frac(1, sqrt(x^2+441))'), 0, 20), Math.log(7 / 3));
  near(simpson(asFunction('frac(1, sqrt(x^2+1))'), 0, 7 / 24), Math.log(4 / 3));
  // exam question 4: the by-parts antiderivatives, each checked by differentiating, and the exact value of part (a) and its follow-ups
  for (const x of at) {
    assert.ok(close(derivativeAt((value) => value * sinh(value) - cosh(value), x), x * cosh(x)) && close(derivativeAt((value) => value * cosh(value) - sinh(value), x), x * sinh(x)));
    assert.ok(close(derivativeAt((value) => value * value * sinh(value) - 2 * value * cosh(value) + 2 * sinh(value), x), x * x * cosh(x)));
  }
  near(simpson(asFunction('x cosh(x)'), 0, Math.log(2)), (3 / 4) * Math.log(2) - 1 / 4);
  near(simpson(asFunction('x sinh(x)'), 0, Math.log(2)), (5 / 4) * Math.log(2) - 3 / 4);
  near(simpson(asFunction('x^2cosh(x)'), 0, 1), 3 * sinh(1) - 2 * cosh(1));
  near(simpson(asFunction('x cosh(x)+sinh(x)'), 0, Math.log(2)), (3 / 4) * Math.log(2));
  assert.ok(close(sinh(Math.log(2)), 3 / 4) && close(cosh(Math.log(2)), 5 / 4) && close(cosh(Math.log(2)) - cosh(0), 1 / 4));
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
  assert.ok(QUESTIONS.length >= 85, `${QUESTIONS.length} questions`);
  assert.ok((SOURCE.match(/<h2>Check your knowledge:/g) ?? []).length >= 8);
  for (const heading of ['Warm-up: what do you remember?', 'Check your knowledge: prove it', 'Flip it: from the gradient back to the curve', 'Spot the mistake', 'Check your knowledge: mixed review', 'Exam style', 'Why it works', 'Common traps', 'I can&hellip;']) {
    assert.ok(SOURCE.includes(`<h2>${heading}</h2>`), heading);
  }
  const examSection = SOURCE.split('<section class="exam-section">')[1].split('</section>')[0];
  const examQuestions = examSection.match(/<div class="q"/g) ?? [];
  assert.ok(examQuestions.length >= 16, `${examQuestions.length} exam-style parts`);
  assert.equal((examSection.match(/<ul class="markscheme">/g) ?? []).length, examQuestions.length, 'every exam part has a mark scheme');
  assert.ok(typed.length >= 60 && choices.length >= 15 && written.length >= 8, `${typed.length} typed, ${choices.length} multiple-choice, ${written.length} written`);
  const mixedSection = SOURCE.split('<h2>Check your knowledge: mixed review</h2>')[1].split('</section>')[0];
  assert.ok((mixedSection.match(/<div class="q"/g) ?? []).length >= 12, 'twelve mixed-review questions');
  const flipSection = SOURCE.split('<section class="flip-section">')[1].split('</section>')[0];
  assert.match(flipSection, /class="flip-grid"/);
  assert.equal((SOURCE.match(/class="flip-section"/g) ?? []).length, 1);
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

test('the owner rules for wording: numerator and denominator, never the top or bottom of a fraction', () => {
  const words = plain(SOURCE.replace(/\{m:[^{}]*\}/g, ' '));
  assert.doesNotMatch(words, /\b(?:top|bottom|upstairs|downstairs)\b/i, 'say numerator and denominator');
  assert.match(words, /\bnumerator\b/);
  assert.match(words, /\bdenominator\b/);
});

test('the maths shorthand follows the repo rules: an integral with no limits is int(), a definite one has two limits, and no factorial is drawn as not-equal', () => {
  const shorthand = [...SOURCE.matchAll(/\{m:([^{}]*)\}/g)].map((found) => found[1]);
  assert.ok(shorthand.length > 900, `${shorthand.length} equations`);
  for (const text of shorthand) {
    assert.doesNotMatch(text, /\d!=/, `a factorial drawn as not-equal: ${text}`);
    assert.doesNotMatch(text, /!=/, `not-equal is not used on this page: ${text}`);
    assert.doesNotMatch(text, /[\^_]\(?infinity/, `a power or subscript that starts with infinity: ${text}`);
    assert.doesNotMatch(text, /\bint\(\s*\)\s*$/, `an integral with nothing after it: ${text}`);
    // an indefinite integral has the empty brackets, and a definite one has two limits
    for (const found of text.matchAll(/\bint\(/g)) {
      const rest = text.slice(found.index);
      assert.ok(/^int\(\)/.test(rest) || /^int\([^()]+(?:\([^()]*(?:\([^()]*\))*[^()]*\))*[^()]*,/.test(rest), `an integral with one limit: ${text}`);
    }
  }
});

test('the maths is split so it can wrap at 320px: no single piece of shorthand is a very long line', () => {
  const tooLong = [...SOURCE.matchAll(/\{m:([^{}]*)\}/g)].map((found) => found[1]).filter((text) => text.length > 110);
  assert.deepEqual(tooLong, []);
});

test('the first Key box links the topics the page builds on, and each exists', () => {
  const firstKey = /<div class="key">([\s\S]*?)<\/div>/.exec(SOURCE)[1];
  const links = [...firstKey.matchAll(/href="([^"]+)"/g)].map((found) => found[1]);
  assert.deepEqual(links, ['hyperbolic-functions.html', 'inverse-hyperbolic.html', 'inverse-trig-calculus.html', '../a-level/differentiation-implicit-param.html', '../a-level/integration-parts.html']);
  for (const link of links) assert.ok(readFileSync(join(ROOT, 'src', 'pages', 'courses', 'further-pure', link), 'utf8').length > 0, link);
});

test('the five lessons each have a Key idea, a worked example, a "Now you finish it" example and a check set, and the page covers what the syllabus lists', () => {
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
  for (const word of ['sinh^(-1)', 'cosh^(-1)', 'tanh^(-1)', 'sech', 'chain rule', 'product rule', 'quotient rule', 'completing the square', 'complete the square', 'substitution', 'logarithm', 'exact', 'stationary']) assert.ok(words.toLowerCase().includes(word.toLowerCase()) || SOURCE.toLowerCase().includes(word.toLowerCase()), word);
  assert.ok(SOURCE.includes('href="#s-1-differentiating-sinh-cosh-and-tanh"') && SOURCE.includes('<h2>1. Differentiating sinh, cosh and tanh</h2>'), 'the skip link goes to the first lesson heading');
});

test('no maths is equated to itself, and the other names for the inverses appear only where they are introduced', () => {
  const again = SOURCE.match(/\{m:([^{}]+)\}\s*(is|=)\s*\{m:\1\}/);
  assert.equal(again, null, `a piece of maths equated to itself: ${again?.[0]}`);
  for (const [, piece] of SOURCE.matchAll(/\{m:([^{}]*)\}/g)) {
    const sides = piece.split(/(?<![<>!])=(?!=)/).map((side) => side.trim());
    assert.equal(new Set(sides).size, sides.length, `the same expression twice in one chain of equalities: ${piece}`);
  }
  const outsideIntroductions = SOURCE.replace(/ data-answers="[^"]*"/g, '').replace(/<p><b>Names\.<\/b>[\s\S]*?<\/p>/, '');
  assert.equal(outsideIntroductions.match(/\bar(sinh|cosh|tanh)\b|\barc(sinh|cosh|tanh)\b/), null, 'arsinh, arcosh or artanh outside the Names paragraph and the answer lists');
});
