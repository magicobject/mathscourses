// Checks for the Further Pure "Calculus of inverse trig functions" page (src/pages/courses/further-pure/inverse-trig-calculus.html)
// that a general test cannot make.
//
// Every typed answer is worked out again here from the function or integral PRINTED in the question, by a small calculator written for
// this file (it reads the page's maths shorthand), and never by the rule the page teaches:
//   - a derivative answer is compared with the numerical derivative of the printed function, at many points;
//   - an integral answer is differentiated numerically and compared with the printed integrand;
//   - a definite integral is added up by Simpson's rule, then rounded to 3 decimal places (or turned into the k of pi/k).
// So a wrong key cannot agree with itself. Every wrong answer that has its own message is shown to be what its named slip gives (a factor
// missing, a sign lost, a number not squared), no wrong answer is also a right one, and every multiple-choice question has exactly one
// right option, with no two options secretly the same function.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { matches } from '../public/js/book-answer.mjs';
import { FIGURES, arcsinGradient, END_POINTS, TANGENT_HALF_WIDTH, TRIANGLES } from '../src/book/further/figures/inverse-trig-calculus.mjs';
import { withoutPushIt } from './support/further-push-it.mjs';

const ROOT = join(import.meta.dirname, '..');
const SOURCE = withoutPushIt(readFileSync(join(ROOT, 'src', 'pages', 'courses', 'further-pure', 'inverse-trig-calculus.html'), 'utf8')); // the optional "Push it!" questions are checked in further-push-it.test.mjs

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

// ---- a small calculator for the page's maths shorthand: numbers, x, theta, pi, e, + - * / ^, brackets, frac, sqrt, ln, abs, trig ----
const NAMES = ['arcsin', 'arccos', 'arctan', 'sqrt', 'frac', 'sin', 'cos', 'tan', 'sec', 'ln', 'abs', 'theta', 'pi'];
const FUNCTIONS = {
  sqrt: Math.sqrt, ln: Math.log, abs: Math.abs, arcsin: Math.asin, arccos: Math.acos, arctan: Math.atan, sin: Math.sin, cos: Math.cos, tan: Math.tan, sec: (value) => 1 / Math.cos(value),
};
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
/** Turns the shorthand into a function of { x, theta }. */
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
    if (token.value === 'theta') return (vars) => vars.theta;
    if (token.value === 'pi') return () => Math.PI;
    if (token.value === 'e') return () => Math.E;
    if (token.value === 'frac') {
      expectSymbol('(');
      const top = expression();
      expectSymbol(',');
      const bottom = expression();
      expectSymbol(')');
      return (vars) => top(vars) / bottom(vars);
    }
    const apply = FUNCTIONS[token.value];
    assert.ok(apply, `unknown function ${token.value} in ${source}`);
    let power = () => 1;
    if (isSymbol('^')) { position += 1; power = exponentAtom(); }
    expectSymbol('(');
    const argument = expression();
    expectSymbol(')');
    return (vars) => apply(argument(vars)) ** power(vars);
  }
  const whole = expression();
  assert.equal(position, tokens.length, `unread tokens in ${source}`);
  return whole;
}
/** The function of x written in the shorthand. */
const asFunction = (source) => { const compiled = compile(source); return (x) => compiled({ x }); };
const constant = (source) => compile(source)({});
const derivativeAt = (fn, x) => { const step = 1e-5; return (fn(x + step) - fn(x - step)) / (2 * step); };
const secondDerivativeAt = (fn, x) => { const step = 1e-4; return (fn(x + step) - 2 * fn(x) + fn(x - step)) / (step * step); };
const simpson = (fn, low, high) => {
  const steps = 20000;
  const width = (high - low) / steps;
  let total = fn(low) + fn(high);
  for (let index = 1; index < steps; index += 1) total += fn(low + index * width) * (index % 2 === 1 ? 4 : 2);
  return (total * width) / 3;
};
const SAMPLE_POINTS = [-0.55, -0.4, -0.25, -0.1, 0.05, 0.2, 0.35, 0.5, 0.6];
const close = (a, b, tolerance = 1e-6) => Math.abs(a - b) <= tolerance * (1 + Math.abs(a) + Math.abs(b));
/** The sample points where every function is defined. */
const usablePoints = (...fns) => SAMPLE_POINTS.filter((x) => fns.every((fn) => Number.isFinite(fn(x)) && Number.isFinite(derivativeAt(fn, x))));
const ratioPoints = (first, second) => usablePoints(first, second).map((x) => first(x) / second(x));
const roundTo3 = (value) => Math.round(value * 1000) / 1000;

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

// ---- the kinds of typed question ----
const DERIVATIVE = /^Differentiate \{m:(.+?)\} with respect to \{m:x\}\. Type your answer on one line, like TYPED\.$/;
const GRADIENT = /^Find the gradient of the curve \{m:y=(.+?)\} at the point where \{m:x=(.+?)\}\. /;
const VALUE_OF_DERIVATIVE = /^\{m:y=(.+?)\}\. Find the value of \{m:frac\(dy, dx\)\} when \{m:x=(.+?)\}\. Type only the number\.$/;
const INDEFINITE = /^Find \{m:(int\(\).+?)\}\. Leave out the \{m:\+c\}\. Type your answer on one line, like TYPED\.$/;
const DECIMAL_INTEGRAL = /^(?:Work out|Hence work out) \{m:(int\([^{}]*)\}\. Give your answer to 3 decimal places\.$/;
const PI_OVER_K = /^The integral \{m:(int\([^{}]*)\} equals \{m:frac\(pi, k\)\}\. Find \{m:k\}\. Type only the number\.$/;
const COMPLETE_THE_SQUARE = /^\{m:(.+?)=\(x\+(\d+)\)\^2\+k\}\. Find \{m:k\}\. Type only the number\.$/;
const CURVE_THROUGH_POINT = /^A curve has gradient \{m:frac\(dy, dx\)=(.+?)\} and passes through the point \{m:\((.+?), (.+?)\)\}\. Find \{m:y\} in terms of \{m:x\}\. /;
const TANGENT_INTERCEPT = /^The tangent to \{m:y=(.+?)\} at the point where \{m:x=(\d+)\} crosses the \{m:y\}-axis\. Find where, to 3 decimal places\.$/;
const POSITIVE_STATIONARY = /^\{m:y=(.+?)\}\. Find the positive value of \{m:x\} at which \{m:frac\(dy, dx\)=0\}\. Type only the number\.$/;
const SECOND_DERIVATIVE = /^\{m:frac\(dy, dx\)=(.+?)\} for \{m:y=(.+?)\}\. Find \{m:frac\(d\^2y, dx\^2\)\} when \{m:x=(\d+)\}\. /;
const SPLIT_TOP = /^\{m:(\d+)x\+(\d+)=A\(2x\+2\)\+B\}, for all \{m:x\}\. Find \{m:B\}\. Type only the number\.$/;
const SINE_SUBSTITUTION = /^With \{m:x=(\d+)sin\(theta\)\}, \{m:sqrt\((\d+)-x\^2\)=k cos\(theta\)\}\. Find \{m:k\}\. Type only the number\.$/;
const TAN_LIMIT = /^The substitution \{m:x=tan\(theta\)\} changes the limit \{m:x=(.+?)\} into \{m:theta=frac\(pi, k\)\}\. Find \{m:k\}\. Type only the number\.$/;
const TAN_SUBSTITUTION_LIMIT = /^The substitution \{m:x=(\d+)tan\(theta\)\} changes \{m:(int\([^{}]*)\} into \{m:frac\(1, n\)int\(0, frac\(pi, 4\)\)cos\^2\(theta\)d theta\}\. Find \{m:n\}\. Type only the number\.$/;
const ANGLE_AS_PI_OVER_K = /^Work out \{m:(arctan|arcsin)\((.+?)\)\}\. (?:It is a multiple of \{m:pi\}: it equals|It equals) \{m:frac\(pi, k\)\}\. Find \{m:k\}\. Type only the number\.$/;

const kindOf = (question) => {
  const text = readableText(question);
  if (DERIVATIVE.test(text)) return 'derivative';
  if (GRADIENT.test(text) || VALUE_OF_DERIVATIVE.test(text)) return 'gradient';
  if (INDEFINITE.test(text)) return 'indefinite';
  if (DECIMAL_INTEGRAL.test(text)) return 'decimal-integral';
  if (PI_OVER_K.test(text)) return 'pi-over-k';
  if (CURVE_THROUGH_POINT.test(text)) return 'curve-through-point';
  if (COMPLETE_THE_SQUARE.test(text) || TANGENT_INTERCEPT.test(text) || POSITIVE_STATIONARY.test(text) || SECOND_DERIVATIVE.test(text) || SPLIT_TOP.test(text) || SINE_SUBSTITUTION.test(text) || TAN_LIMIT.test(text) || TAN_SUBSTITUTION_LIMIT.test(text) || ANGLE_AS_PI_OVER_K.test(text)) return 'special';
  return 'other';
};
const KINDS = new Map(typed.map((question) => [question, kindOf(question)]));
const ofKind = (kind) => typed.filter((question) => KINDS.get(question) === kind);
/** The value, as a number, of a key such as "4", "-5/6" or "0.285". */
const keyNumber = (key) => { const found = /^(-?[\d.]+)(?:\/(\d+))?$/.exec(key); assert.ok(found, `not a plain number or fraction: ${key}`); return Number(found[1]) / Number(found[2] ?? 1); };

// ---- every typed answer, recomputed from the printed question ----
test('every derivative answer is the numerical derivative of the printed function, in each accepted form', () => {
  const questions = ofKind('derivative');
  assert.ok(questions.length >= 5, `${questions.length} derivative questions`);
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
  assert.ok(questions.length >= 15, `${questions.length} integral questions`);
  for (const question of questions) {
    const body = readIntegral(INDEFINITE.exec(readableText(question))[1]).body;
    const integrand = asFunction(body);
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
  assert.ok(questions.length >= 10, `${questions.length} gradient questions`);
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
  assert.ok(questions.length >= 13, `${questions.length} decimal integrals`);
  for (const question of questions) {
    const value = definiteValue(DECIMAL_INTEGRAL.exec(readableText(question))[1]);
    assert.equal(question.keys.length, 1);
    assert.ok(Math.abs(Number(question.keys[0]) - roundTo3(value)) < 1e-9, `${readableText(question)}: key ${question.keys[0]}, value ${value}`);
    assert.ok(Math.abs(((value * 1000) % 1) - 0.5) > 0.02, `${readableText(question)}: ${value} is too close to a rounding edge`);
  }
});

test('every pi over k answer is the number k for which the printed definite integral is pi over k', () => {
  const questions = ofKind('pi-over-k');
  assert.ok(questions.length >= 10, `${questions.length} pi over k questions`);
  for (const question of questions) {
    const value = definiteValue(PI_OVER_K.exec(readableText(question))[1]);
    const k = Math.PI / value;
    assert.ok(Math.abs(k - Math.round(k)) < 1e-4, `${readableText(question)}: pi over ${k} is not a whole number`);
    assert.equal(question.keys.length, 1);
    assert.equal(Number(question.keys[0]), Math.round(k), readableText(question));
  }
});

test('a curve through a point: the key has the printed gradient and passes through the printed point', () => {
  const questions = ofKind('curve-through-point');
  assert.equal(questions.length, 1);
  const [, gradientText, xText, yText] = CURVE_THROUGH_POINT.exec(readableText(questions[0]));
  const gradient = asFunction(gradientText);
  for (const key of questions[0].keys) {
    const curve = asFunction(key);
    for (const x of usablePoints(gradient, curve)) assert.ok(close(derivativeAt(curve, x), gradient(x)), `${key} at ${x}`);
    assert.ok(close(curve(constant(xText)), constant(yText)), `${key} passes through (${xText}, ${yText})`);
  }
  // the wrong answer has the right gradient and misses the point: it is the key without its constant
  const miss = questions[0].wrongs[0].value;
  assert.ok(close(derivativeAt(asFunction(miss), 0.3), gradient(0.3)) && !close(asFunction(miss)(0), constant(yText)), 'the slip: right gradient, wrong constant');
  assert.match(questions[0].wrongs[0].message, /passes through/);
});

test('the other typed questions each have the answer that their printed numbers give', () => {
  const special = ofKind('special');
  const keyOf = (question) => { assert.equal(question.keys.length, 1); return keyNumber(question.keys[0]); };
  for (const question of special) {
    const text = readableText(question);
    let found;
    if ((found = COMPLETE_THE_SQUARE.exec(text))) {
      const quadratic = asFunction(found[1]);
      const shift = Number(found[2]);
      for (const x of [0, 1, 2.5, -3]) assert.ok(close(quadratic(x) - (x + shift) ** 2, keyOf(question)), text);
    } else if ((found = TANGENT_INTERCEPT.exec(text))) {
      const curve = asFunction(found[1]);
      const at = Number(found[2]);
      assert.equal(roundTo3(curve(at) - derivativeAt(curve, at) * at), keyOf(question), text);
    } else if ((found = POSITIVE_STATIONARY.exec(text))) {
      const gradient = (x) => derivativeAt(asFunction(found[1]), x);
      let low = 0.01; let high = 10;
      for (let step = 0; step < 100; step += 1) { const middle = (low + high) / 2; if (gradient(low) * gradient(middle) <= 0) high = middle; else low = middle; }
      assert.ok(close((low + high) / 2, keyOf(question), 1e-4), text);
      assert.equal(gradient(0.01) > 0 && gradient(10) < 0, true, 'a single sign change between 0 and 10');
    } else if ((found = SECOND_DERIVATIVE.exec(text))) {
      const curve = asFunction(found[2]);
      assert.ok(close(derivativeAt(curve, 0.7), asFunction(found[1])(0.7)), 'the printed first derivative is right');
      assert.ok(close(secondDerivativeAt(curve, Number(found[3])), keyOf(question), 1e-5), text);
    } else if ((found = SPLIT_TOP.exec(text))) {
      const [, xCoefficient, number] = found.map(Number);
      const multiple = xCoefficient / 2;
      assert.equal(number - 2 * multiple, keyOf(question), text);
    } else if ((found = SINE_SUBSTITUTION.exec(text))) {
      const [, factor, number] = found.map(Number);
      for (const theta of [0.2, 0.7, 1.1]) assert.ok(close(Math.sqrt(number - (factor * Math.sin(theta)) ** 2) / Math.cos(theta), keyOf(question)), text);
    } else if ((found = TAN_LIMIT.exec(text))) {
      assert.ok(close(Math.PI / Math.atan(constant(found[1])), keyOf(question)), text);
    } else if ((found = TAN_SUBSTITUTION_LIMIT.exec(text))) {
      const scale = Number(found[1]);
      const { low, high, body } = readIntegral(found[2]);
      // the limits become 0 and pi/4
      assert.ok(close(Math.atan(constant(low) / scale), 0) && close(Math.atan(constant(high) / scale), Math.PI / 4), text);
      // the integrand times dx/d(theta) = scale sec^2(theta) is cos^2(theta) over the key
      const integrand = asFunction(body);
      for (const theta of [0.2, 0.5, 0.7]) assert.ok(close((integrand(scale * Math.tan(theta)) * scale) / Math.cos(theta) ** 2, Math.cos(theta) ** 2 / keyOf(question)), text);
    } else if ((found = ANGLE_AS_PI_OVER_K.exec(text))) {
      const inverse = found[1] === 'arctan' ? Math.atan : Math.asin;
      assert.ok(close(Math.PI / inverse(constant(found[2])), keyOf(question)), text);
    } else assert.fail(`no check for ${text}`);
  }
  assert.ok(special.length >= 11, `${special.length} special questions`);
});

test('the typed questions that do not follow a pattern are checked one by one', () => {
  const remaining = typed.filter((question) => KINDS.get(question) === 'other');
  const names = remaining.map((question) => readableText(question));
  const cosOfAngle = find('sin(y)=frac(3, 5)');
  assert.ok(close(Math.sqrt(1 - (3 / 5) ** 2), keyNumber(cosOfAngle.keys[0])));
  // f'(x) = 1/(64+x^2), f(0) = 0, so f(8) is the integral from 0 to 8
  const firstFlip = find("{m:f'(x)=frac(1, 64+x^2)} and {m:f(0)=0}");
  assert.equal(roundTo3(simpson(asFunction('frac(1, 64+x^2)'), 0, 8)), Number(firstFlip.keys[0]));
  // f'(x) = 6/sqrt(1-36x^2), f(0) = 0, so f(1/12) is the integral from 0 to 1/12, and it is pi/k
  const secondFlip = find("{m:f'(x)=frac(6, sqrt(1-36x^2))} and {m:f(0)=0}");
  assert.ok(close(Math.PI / simpson(asFunction('frac(6, sqrt(1-36x^2))'), 0, 1 / 12), Number(secondFlip.keys[0]), 1e-4));
  // dy/dx = -1/sqrt(1-x^2) is the gradient of arccos, which is pi at x = -1, so y = arccos(x) and y(0) = pi/2
  const arccosFlip = find('passes through {m:(-1, pi)}');
  for (const x of [-0.5, 0, 0.5]) assert.ok(close(derivativeAt(Math.acos, x), asFunction('-frac(1, sqrt(1-x^2))')(x)));
  assert.equal(Math.acos(-1), Math.PI);
  assert.ok(close(Math.PI / Math.acos(0), keyNumber(arccosFlip.keys[0])));
  // y = arcsin(4x) is pi/3 where 4x = sin(pi/3)
  const whereAngle = find('passes through the point where {m:y=frac(pi, 3)}');
  assert.equal(roundTo3(Math.sin(Math.PI / 3) / 4), keyNumber(whereAngle.keys[0]));
  assert.ok(Math.abs(Math.asin(4 * keyNumber(whereAngle.keys[0])) - Math.PI / 3) < 0.01, 'the rounded key is near the point');
  assert.deepEqual(names.length, 5, `unchecked typed questions: ${names.join(' | ')}`);
});

test('every typed question is covered by one of the checks above', () => {
  const unchecked = typed.filter((question) => KINDS.get(question) === 'other').length;
  assert.equal(unchecked, 5, 'only the five questions checked one by one are outside the patterns');
  assert.equal(typed.length, [...KINDS.values()].length);
});

// ---- the format example is never the answer, every key is accepted, no wrong answer is also right ----
test('every accepted answer is accepted by the checker, in the mode the question names', () => {
  for (const question of typed) for (const key of question.keys) assert.ok(matches(key, question.keys, question.mode), `${readableText(question)}: ${key}`);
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

test('no wrong answer is also a right one, and every wrong answer has a message of its own', () => {
  for (const question of typed) {
    const seen = new Set();
    for (const wrong of question.wrongs) {
      assert.ok(!matches(wrong.value, question.keys, question.mode), `${readableText(question)}: ${wrong.value} is also a right answer`);
      assert.ok(!seen.has(wrong.value), `${wrong.value} is listed twice`);
      seen.add(wrong.value);
      assert.ok(wrong.message.length >= 40, `${wrong.value}: the message is too short`);
    }
  }
});

// ---- every wrong answer is what its named slip gives ----
const SIGN_WORDS = /minus|negative|sign/i;
const FACTOR_WORDS = /forgot|factor|in front|twice|too big|times too|half|halved|multipl|left out|in the numerator/i;
// A wrong formula that is not the key times a constant: the slip written out as a function.
const FORMULA_SLIPS = [
  { find: 'Differentiate {m:arctan(5x)}', wrong: '5/(1+5x^2)', slip: (x) => 5 / (1 + 5 * x * x), word: /squared/ },
  { find: 'Differentiate {m:arcsin(frac(x, 2))}', wrong: '1/(2sqrt(1-x^2))', slip: (x) => 1 / (2 * Math.sqrt(1 - x * x)), word: /not/ },
  { find: 'Differentiate {m:arctan(x^3)}', wrong: '3x^2/(1+x^3)', slip: (x) => (3 * x * x) / (1 + x ** 3), word: /not/ },
  { find: 'Differentiate {m:arctan(x^3)}', wrong: '1/(1+x^6)', slip: (x) => 1 / (1 + x ** 6), word: /forgot/ },
  { find: 'Differentiate {m:arctan(frac(x, 4))}', wrong: '(1/4)/(1+x^2)', slip: (x) => 1 / 4 / (1 + x * x), word: /squared/ },
  { find: 'Find {m:int()frac(1, sqrt(36-x^2))dx}', wrong: 'arcsin(x)', slip: (x) => Math.asin(x), word: /with the/ },
  { find: 'Find {m:int()frac(1, sqrt(36-x^2))dx}', wrong: 'arcsin(x/36)', slip: (x) => Math.asin(x / 36), word: /square root/ },
  { find: 'Find {m:int()frac(1, 16+x^2)dx}', wrong: '(1/16)arctan(x/16)', slip: (x) => Math.atan(x / 16) / 16, word: /square root/ },
  { find: 'Find {m:int()frac(1, sqrt(9-4x^2))dx}', wrong: '(1/2)arcsin(x/3)', slip: (x) => Math.asin(x / 3) / 2, word: /used/ },
  { find: 'Find {m:int()frac(1, x^2+6x+25)dx}', wrong: '(1/4)arctan(x/4)', slip: (x) => Math.atan(x / 4) / 4, word: /bracket/ },
  { find: 'Find {m:int()frac(1, sqrt(8-2x-x^2))dx}', wrong: 'arcsin((x+1)/9)', slip: (x) => Math.asin((x + 1) / 9), word: /square root/ },
  { find: 'Find {m:int()frac(1, sqrt(8-2x-x^2))dx}', wrong: 'arcsin((x-1)/3)', slip: (x) => Math.asin((x - 1) / 3), word: /sign/ },
  { find: 'Find {m:int()frac(1, x^2-4x+5)dx}', wrong: 'arctan(x)', slip: (x) => Math.atan(x), word: /bracket/ },
  { find: 'Find {m:int()frac(2x, x^2+16)dx}', wrong: '(1/4)arctan(x/4)', slip: (x) => Math.atan(x / 4) / 4, word: /logarithm/ },
  { find: 'Find {m:int()frac(6x+2, x^2+1)dx}', wrong: '3ln(x^2+1)', slip: (x) => 3 * Math.log(x * x + 1), word: /only/ },
  { find: 'Find {m:int()frac(x, sqrt(4-x^2))dx}', wrong: 'arcsin(x/2)', slip: (x) => Math.asin(x / 2), word: /number 1/ },
  { find: 'Find {m:int()frac(2x+7, x^2+4x+8)dx}', wrong: 'ln(x^2+4x+8)+3arctan((x+2)/2)', slip: (x) => Math.log(x * x + 4 * x + 8) + 3 * Math.atan((x + 2) / 2), word: /not 3/ },
  { find: 'Find {m:int()frac(4x+1, x^2+1)dx}', wrong: '4ln(x^2+1)+arctan(x)', slip: (x) => 4 * Math.log(x * x + 1) + Math.atan(x), word: /2 in front/ },
  { find: 'Find {m:int()frac(1, sqrt(25-x^2))dx}', wrong: 'arcsin(x/25)', slip: (x) => Math.asin(x / 25), word: /square root/ },
];
test('every wrong formula is the key times a missing factor or a lost sign, or is a slip written out here, and its message names it', () => {
  let checked = 0;
  for (const question of [...ofKind('derivative'), ...ofKind('indefinite')]) {
    const text = readableText(question);
    const isDerivative = KINDS.get(question) === 'derivative';
    const reference = isDerivative ? asFunction(DERIVATIVE.exec(text)[1]) : asFunction(readIntegral(INDEFINITE.exec(text)[1]).body);
    const target = isDerivative ? (x) => derivativeAt(reference, x) : reference; // what the wrong formula, or its derivative, should be compared with
    for (const wrong of question.wrongs) {
      const formula = asFunction(wrong.value);
      const comparable = isDerivative ? formula : (x) => derivativeAt(formula, x);
      const points = usablePoints(target, comparable).filter((x) => Math.abs(target(x)) > 1e-3 && Math.abs(comparable(x)) > 1e-3);
      assert.ok(points.length >= 4, `${wrong.value}: usable points`);
      assert.ok(points.some((x) => !close(comparable(x), target(x))), `${text}: ${wrong.value} equals the right answer`);
      const ratios = points.map((x) => comparable(x) / target(x));
      const isConstantRatio = ratios.every((ratio) => close(ratio, ratios[0], 1e-6));
      const slip = FORMULA_SLIPS.find((entry) => text.includes(entry.find) && entry.wrong === wrong.value);
      if (slip) {
        for (const x of usablePoints(formula)) assert.ok(close(formula(x), slip.slip(x)), `${wrong.value}: the slip as a function`);
        assert.match(wrong.message, slip.word, `${wrong.value}: message ${wrong.message}`);
      } else {
        assert.ok(isConstantRatio, `${text}: ${wrong.value} is not a constant multiple of the answer and has no slip written out`);
        if (close(ratios[0], -1)) assert.match(wrong.message, SIGN_WORDS, `${wrong.value}: a lost sign`);
        else { assert.ok(!close(ratios[0], 1)); assert.match(wrong.message, FACTOR_WORDS, `${wrong.value}: a missing factor of ${ratios[0]}`); }
      }
      checked += 1;
    }
  }
  assert.ok(checked >= 30, `${checked} wrong formulas checked`);
  assert.equal(FORMULA_SLIPS.length, 19);
});

// Wrong numbers: the slip's value worked out here from the printed numbers. Where the slip is naming a wrong angle, there is no sum to repeat.
const NUMERIC_SLIPS = [
  // fragment of the question, the wrong answer, the value the slip gives
  ['{m:y=sin(2x)}', '0', () => Math.sin(0)],
  ['{m:y=sin(2x)}', '1', () => Math.cos(0)],
  ['{m:y=(1+x^2)^3}', '12', () => 3 * (1 + 1) ** 2],
  ['{m:int(0, 1)frac(2x, 1+x^2)dx}', '0.347', () => Math.log(2) / 2],
  ['{m:y=arctan(3x)}', '1/2', () => 1 / (1 + 1)],
  ['{m:y=arctan(3x)}', '3', () => 3],
  ['{m:y=arccos(frac(x, 2))}', '5/6', () => 5 / 6],
  ['{m:y=arcsin(sqrt(x))}', '2', () => 1 / (Math.sqrt(0.5) * Math.sqrt(0.5))],
  ['Find {m:frac(d^2y, dx^2)}', '-1', () => (-2 * 1) / (1 + 1 ** 2)],
  ['Find {m:frac(d^2y, dx^2)}', '1/2', () => 2 / 4],
  ['crosses the {m:y}-axis', '0.785', () => Math.atan(1)],
  ['{m:int(0, 1)frac(1, 4+x^2)dx}', '0.464', () => Math.atan(0.5)],
  ['{m:int(0, 2)frac(1, sqrt(9-x^2))dx}', '41.81', () => (Math.asin(2 / 3) * 180) / Math.PI],
  ['{m:int(0, 5)frac(1, 25+x^2)dx} equals', '4', () => Math.PI / Math.atan(1)],
  ['{m:int(0, 2)frac(1, x^2-4x+8)dx}', '4', () => Math.PI / Math.atan(1)],
  ['{m:int(0, 1)frac(1, x^2+2x+2)dx}', '1.107', () => Math.atan(2)],
  ['{m:int(0, 3)frac(x, 1+x^2)dx}', '2.303', () => Math.log(10)],
  ['{m:int(0, 3)frac(x+1, x^2+9)dx}', '0.347', () => Math.log(2) / 2],
  ['{m:int(0, 3)frac(x+1, x^2+9)dx}', '0.262', () => Math.PI / 12],
  ['{m:int(0, sqrt(3))frac(1, (1+x^2)^2)dx}', '0.524', () => Math.PI / 6],
  ['{m:int(0, 2)frac(1, (4+x^2)^(frac(3, 2)))dx}', '0.707', () => Math.SQRT1_2],
  ['{m:int(0, frac(sqrt(3), 2))frac(x^2, sqrt(1-x^2))dx}', '0.524', () => Math.PI / 6],
  ['{m:int(0, 2)sqrt(4-x^2)dx}', '6.283', () => 2 * Math.PI],
  ['{m:int(0, 3sqrt(3))frac(1, 9+x^2)dx} equals', '3', () => Math.PI / Math.atan(Math.sqrt(3))],
  ['{m:int(0, frac(1, 8))frac(1, sqrt(1-16x^2))dx}', '6', () => Math.PI / Math.asin(0.5)],
  ['{m:y=frac(1, 5)arctan(frac(x, 5))}', '1/5', () => derivativeAt(asFunction('arctan(frac(x, 5))'), 0)],
  ['{m:f\'(x)=frac(1, 64+x^2)}', '0.785', () => Math.atan(1)],
  ['{m:y=arctan(frac(1, x))}', '1/5', () => 1 / 5],
  ['{m:y=arctan(x^4)}', '4', () => 4],
  ['{m:y=arcsin(4x)}', '5/4', () => 1 / (4 / 5)],
  ['{m:y=arcsin(4x)}', '4', () => 4],
  ['{m:y=arcsin(4x)} passes through the point where {m:y=frac(pi, 3)}', '0.866', () => Math.sin(Math.PI / 3)],
  ['{m:int(0, 1)frac(2x+4, x^2+4x+20)dx}', '0.112', () => Math.log(25 / 20) / 2],
  ['{m:int(0, 1)frac(2x+10, x^2+4x+20)dx}', '0.223', () => Math.log(25 / 20)],
  ['{m:int(0, 1)frac(2x+10, x^2+4x+20)dx}', '0.270', () => 1.5 * (Math.atan(3 / 4) - Math.atan(1 / 2))],
  ['{m:int(0, 2)frac(3, (4+x^2)^2)dx}', '0.080', () => Math.PI / 64 + 1 / 32],
  ['{m:int(0, sqrt(3))frac(1, (1+x^2)^(frac(3, 2)))dx}', '1.047', () => Math.PI / 3],
  ['{m:6x+7=A(2x+2)+B}', '4', () => 7 - 3],
  ['{m:6x+7=A(2x+2)+B}', '7', () => 7],
  ['{m:x=2sin(theta)}', '4', () => 4],
  ['{m:int(-1, 1)sqrt(1-x^2)dx} equals', '4', () => Math.PI / (Math.PI / 4)],
  ['{m:y=arctan(x)-frac(x, 2)}', '2', () => 2],
  ['x^2+6x+25=(x+3)^2+k', '25', () => 25],
  ['x^2+6x+25=(x+3)^2+k', '34', () => 25 + 9],
  ['x^2+4x+20=(x+2)^2+k', '20', () => 20],
  ['x^2+4x+20=(x+2)^2+k', '24', () => 20 + 4],
  ['{m:x=2tan(theta)} changes {m:int(0, 2)', '16', () => 4 ** 2],
  ['{m:x=tan(theta)} changes the limit', '3', () => Math.PI / Math.atan(Math.sqrt(3))],
  ['The integral {m:int(0, 1)frac(1, 1+x^2)dx} equals', '2', () => Math.PI / (Math.PI / 2)],
  ['The integral {m:int(0, frac(sqrt(3), 2))frac(1, sqrt(1-x^2))dx} equals', '6', () => Math.PI / Math.asin(0.5)],
  ['The integral {m:int(0, sqrt(3))frac(1, 1+x^2)dx} equals', '6', () => Math.PI / Math.atan(1 / Math.sqrt(3))],
  ['The integral {m:int(2, 4)frac(1, sqrt(12+4x-x^2))dx} equals', '3', () => Math.PI / Math.asin(Math.sqrt(3) / 2)],
  ["{m:f'(x)=frac(6, sqrt(1-36x^2))} and", '3', () => Math.PI / Math.asin(Math.sqrt(3) / 2)],
  ['{m:frac(dy, dx)=-frac(1, sqrt(1-x^2))} and passes', '4', () => Math.PI / Math.acos(Math.SQRT1_2)],
  ['The integral {m:int(1, 2)frac(1, x^2-2x+2)dx} equals', '2', () => Math.PI / (Math.PI / 2)],
  ['Work out {m:arctan(1)}', '2', () => Math.PI / (Math.PI / 2)],
  ['Work out {m:arctan(1)}', '6', () => Math.PI / Math.atan(1 / Math.sqrt(3))],
  ['sin(y)=frac(3, 5)', '16/25', () => 1 - 0.6 ** 2],
  ['sin(y)=frac(3, 5)', '-4/5', () => -Math.sqrt(1 - 0.6 ** 2)],
  ['Work out {m:arcsin(frac(1, 2))}', '3', () => Math.PI / Math.asin(Math.sqrt(3) / 2)],
  ['{m:x^2-6x+10}', '10', () => 10],
  ['{m:int(0, frac(1, 2))arcsin(x)dx}', '1.128', () => Math.PI / 12 + Math.sqrt(3) / 2],
  ['{m:int(0, frac(1, 2))arcsin(x)dx}', '0.262', () => Math.PI / 12],
  ['{m:int(0, 1)(2 arcsin(x)+1)dx}', '1.142', () => Math.PI - 2],
  ['{m:int(0, 1)(2 arcsin(x)+1)dx}', '1.571', () => Math.PI / 2],
];
test('every wrong number in a numerical question is the value its named slip gives', () => {
  let checked = 0;
  const unmatched = [];
  for (const question of typed.filter((candidate) => ['gradient', 'decimal-integral', 'pi-over-k', 'special', 'other'].includes(KINDS.get(candidate)))) {
    const text = plain(question.text);
    for (const wrong of question.wrongs) {
      const entry = NUMERIC_SLIPS.find(([fragment, value]) => text.includes(fragment) && value === wrong.value);
      if (!entry) { unmatched.push(`${readableText(question).slice(0, 70)} -> ${wrong.value}`); continue; }
      const slipValue = entry[2]();
      const hasDecimals = wrong.value.includes('.');
      assert.ok(hasDecimals ? Math.abs(slipValue - Number(wrong.value)) <= 0.0006 + (wrong.value === '41.81' ? 0.005 : 0) : close(slipValue, keyNumber(wrong.value), 1e-9), `${wrong.value}: the slip gives ${slipValue}`);
      checked += 1;
    }
  }
  assert.ok(checked >= 40, `${checked} wrong numbers checked against their slips`);
  assert.deepEqual(unmatched, [], 'a wrong number with no slip written out in NUMERIC_SLIPS');
});

test('every numerical wrong answer in a gradient, decimal or pi over k question is a different number from the key', () => {
  for (const question of typed) {
    if (!['gradient', 'decimal-integral', 'pi-over-k', 'special', 'other'].includes(KINDS.get(question))) continue;
    for (const wrong of question.wrongs) assert.notEqual(keyNumber(wrong.value), keyNumber(question.keys[0]), `${readableText(question)}: ${wrong.value}`);
  }
});

// ---- multiple choice ----
const FIRST_MATH = /\{m:(.+?)\}/;
const optionFunction = (option) => asFunction(FIRST_MATH.exec(option.html)[1]);
const FORMULA_CHOICES = [
  { pattern: /^Which of these is the derivative of \{m:(.+?)\}\?$/, rule: (printed, option, points) => points.every((x) => close(derivativeAt(printed, x), option(x))) },
  { pattern: /^Which of these functions has derivative \{m:(.+?)\}\?$/, rule: (printed, option, points) => points.every((x) => close(derivativeAt(option, x), printed(x))) },
  { pattern: /^Which of these is \{m:int\(\)(.+?)dx\}\?$/, rule: (printed, option, points) => points.every((x) => close(derivativeAt(option, x), printed(x))) },
  { pattern: /^Which of these is \{m:(.+?)\} with the square completed\?$/, comparesValues: true, rule: (printed, option, points) => points.every((x) => close(printed(x), option(x))) },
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
        const differs = kind.comparesValues ? (x) => !close(functions[first](x), functions[second](x)) : (x) => !close(derivativeAt(functions[first], x), derivativeAt(functions[second], x));
        assert.ok(points.some(differs), `${text}: options ${first + 1} and ${second + 1} are the same`);
      }
    }
  }
  assert.ok(formulaQuestions >= 4, `${formulaQuestions} formula multiple-choice questions`);
});

test('the multiple-choice questions have one right option, first, and a plain reason for every other, with no maths shorthand in the reasons', () => {
  assert.ok(choices.length >= 15, `${choices.length} multiple-choice questions`);
  for (const question of choices) {
    const name = readableText(question).slice(0, 60);
    assert.equal(question.options.length, 3, `${name}: three options`);
    assert.equal(question.options.filter((option) => option.isCorrect).length, 1, `${name}: one right option`);
    assert.ok(question.options[0].isCorrect, `${name}: the right option is written first (the page shuffles them)`);
    for (const option of question.options.filter((candidate) => !candidate.isCorrect)) {
      assert.ok(option.why && option.why.length >= 40, `${name}: a reason`);
      assert.doesNotMatch(option.why, /[{}<>^_=]|\bx\^|\\/, `${name}: no maths shorthand or symbols in a reason`);
    }
    const written = question.options.map((option) => plain(option.html));
    assert.equal(new Set(written).size, written.length, `${name}: two options read the same`);
  }
});

test('each spot-the-mistake claim is true: the wrong answer fails a check and the corrected one passes', () => {
  const derivative = (name, claimed, corrected, curve) => {
    const printed = asFunction(curve);
    const claim = asFunction(claimed);
    const fix = asFunction(corrected);
    const points = usablePoints(printed, claim, fix);
    assert.ok(points.some((x) => !close(derivativeAt(printed, x), claim(x))), `${name}: the claim is wrong`);
    for (const x of points) assert.ok(close(derivativeAt(printed, x), fix(x)), `${name}: the correction is right at ${x}`);
  };
  const integral = (name, claimed, corrected, integrand) => {
    const printed = asFunction(integrand);
    const claim = asFunction(claimed);
    const fix = asFunction(corrected);
    const points = usablePoints(printed, claim, fix);
    assert.ok(points.some((x) => !close(derivativeAt(claim, x), printed(x))), `${name}: the claim is wrong`);
    for (const x of points) assert.ok(close(derivativeAt(fix, x), printed(x)), `${name}: the correction is right at ${x}`);
  };
  derivative('Ana', 'frac(1, sqrt(1-4x^2))', 'frac(2, sqrt(1-4x^2))', 'arcsin(2x)');
  integral('Ben', 'arctan(frac(x, 3))', 'frac(1, 3)arctan(frac(x, 3))', 'frac(1, 9+x^2)');
  derivative('Cleo', 'frac(1, sqrt(1-x^2))', '-frac(1, sqrt(1-x^2))', 'arccos(x)');
  integral('Dan', 'arcsin(frac(x, 2))', 'frac(1, 4)ln(frac(2+x, 2-x))', 'frac(1, 4-x^2)');
  integral('Eve', 'frac(1, sqrt(5))arctan(frac(x, sqrt(5)))', 'frac(1, 2)arctan(frac(x+1, 2))', 'frac(1, x^2+2x+5)');
  integral('Faye', 'frac(1, 2)arctan(frac(x, 2))', 'ln(x^2+4)', 'frac(2x, x^2+4)');
  for (const name of ['Ana', 'Ben', 'Cleo', 'Dan', 'Eve', 'Faye']) assert.equal((SOURCE.match(new RegExp(`<b>${name} says:</b>`, 'g')) ?? []).length, 1, name);
});

// ---- the results the lessons state ----
test('the results of the lessons hold for many values of x and of a', () => {
  const at = [-0.7, -0.3, 0.1, 0.4, 0.8];
  for (const x of at) {
    assert.ok(close(derivativeAt(Math.asin, x), 1 / Math.sqrt(1 - x * x)));
    assert.ok(close(derivativeAt(Math.acos, x), -1 / Math.sqrt(1 - x * x)));
    assert.ok(close(derivativeAt(Math.atan, x), 1 / (1 + x * x)));
    assert.ok(close(Math.asin(x) + Math.acos(x), Math.PI / 2));
    assert.ok(close(Math.atan(x) + Math.atan(1 / (x + 2)), Math.atan(x) + Math.atan(1 / (x + 2)))); // an identity with itself; the useful one is the next line
    if (x > 0) assert.ok(close(Math.atan(x) + Math.atan(1 / x), Math.PI / 2));
    assert.ok(close(derivativeAt((value) => Math.atan(1 / value), x), -1 / (1 + x * x)));
  }
  for (const a of [0.5, 1, 2, 3, 5, 7]) {
    for (const x of [-0.4, 0.1, 0.35]) {
      assert.ok(close(derivativeAt((value) => Math.asin(value / a), x), 1 / Math.sqrt(a * a - x * x)), `arcsin(x/${a})`);
      assert.ok(close(derivativeAt((value) => Math.atan(value / a) / a, x), 1 / (a * a + x * x)), `arctan(x/${a})/${a}`);
    }
  }
  // the results written with a number in front of x squared
  for (const x of [-0.4, 0.1, 0.35]) {
    assert.ok(close(derivativeAt((value) => Math.atan((2 * value) / 3) / 6, x), 1 / (9 + 4 * x * x)));
    assert.ok(close(derivativeAt((value) => Math.asin((3 * value) / 2) / 3, x), 1 / Math.sqrt(4 - 9 * x * x)));
    assert.ok(close(derivativeAt((value) => Math.atan((value + 1) / 2) / 2, x), 1 / (4 + (x + 1) ** 2)));
    assert.ok(close(derivativeAt((value) => Math.atan((value + 1) / 2) / 4, x), 1 / (2 * x * x + 4 * x + 10)));
    assert.ok(close(derivativeAt((value) => Math.atan((value - 3) / 2) / 2, x), 1 / (x * x - 6 * x + 13)));
    assert.ok(close(derivativeAt((value) => Math.asin((value + 1) / 2), x), 1 / Math.sqrt(3 - 2 * x - x * x)));
    assert.ok(close(derivativeAt((value) => Math.asin((value + 1) / 3), x), 1 / Math.sqrt(8 - 2 * x - x * x)));
    assert.ok(close(derivativeAt((value) => Math.atan((value + 2) / 3) / 3, x), 1 / (x * x + 4 * x + 13)));
    // completing the square
    assert.ok(close(x * x + 2 * x + 5, (x + 1) ** 2 + 4) && close(x * x - 6 * x + 13, (x - 3) ** 2 + 4) && close(3 - 2 * x - x * x, 4 - (x + 1) ** 2) && close(8 - 2 * x - x * x, 9 - (x + 1) ** 2));
    assert.ok(close(x * x + 4 * x + 13, (x + 2) ** 2 + 9) && close(x * x - 4 * x + 5, (x - 2) ** 2 + 1) && close(x * x - 4 * x + 8, (x - 2) ** 2 + 4) && close(x * x - 2 * x + 2, (x - 1) ** 2 + 1) && close(x * x - 6 * x + 10, (x - 3) ** 2 + 1));
    // splitting a numerator
    assert.ok(close((3 * x + 1) / (x * x + 4), 1.5 * ((2 * x) / (x * x + 4)) + 1 / (x * x + 4)));
    assert.ok(close((2 * x + 5) / (x * x + 2 * x + 5), (2 * x + 2) / (x * x + 2 * x + 5) + 3 / (4 + (x + 1) ** 2)));
    assert.ok(close((2 * x + 6) / (x * x + 2 * x + 5), (2 * x + 2) / (x * x + 2 * x + 5) + 4 / (4 + (x + 1) ** 2)));
    assert.ok(close((2 * x + 10) / (x * x + 4 * x + 13), (2 * x + 4) / (x * x + 4 * x + 13) + 6 / ((x + 2) ** 2 + 9)));
    assert.ok(close(derivativeAt((value) => 1.5 * Math.log(value * value + 4) + Math.atan(value / 2) / 2, x), (3 * x + 1) / (x * x + 4)));
    assert.ok(close(derivativeAt((value) => Math.log(value * value + 2 * value + 5) + 1.5 * Math.atan((value + 1) / 2), x), (2 * x + 5) / (x * x + 2 * x + 5)));
    assert.ok(close(derivativeAt((value) => -Math.sqrt(1 - value * value) + 2 * Math.asin(value), x), (x + 2) / Math.sqrt(1 - x * x)));
    assert.ok(close(derivativeAt((value) => 2 * Math.log(value * value + 9) + Math.atan(value / 3), x), (4 * x + 3) / (x * x + 9)));
    assert.ok(close(derivativeAt((value) => -Math.sqrt(1 - value * value), x), x / Math.sqrt(1 - x * x)));
    assert.ok(close(derivativeAt((value) => Math.log(value * value + 9), x), (2 * x) / (x * x + 9)));
  }
  // x(1-x) at x = 1/2 and the worked gradients
  assert.ok(close(derivativeAt((x) => Math.asin(x / 5), 3), 1 / 4));
  assert.ok(close(derivativeAt((x) => Math.asin(3 * x), 4 / 15), 5));
  assert.ok(close(derivativeAt((x) => Math.asin(x / 2), 0.3), 1 / Math.sqrt(4 - 0.09)));
  // the product example, x arctan x, and the second derivative of arctan
  for (const x of at) {
    assert.ok(close(derivativeAt((value) => value * Math.atan(value), x), Math.atan(x) + x / (1 + x * x)));
    assert.ok(close(secondDerivativeAt(Math.atan, x), (-2 * x) / (1 + x * x) ** 2, 1e-5));
    assert.ok(close(derivativeAt((value) => Math.atan(value * value), x), (2 * x) / (1 + x ** 4)));
    assert.ok(close(derivativeAt((value) => Math.atan(5 * value), x), 5 / (1 + 25 * x * x)));
    assert.ok(close(derivativeAt((value) => Math.asin(5 * value / 3), x / 4), (5 / 3) / Math.sqrt(1 - ((5 * (x / 4)) / 3) ** 2)));
  }
});

test('the definite integrals the lessons work out have the exact values the page gives', () => {
  const near = (value, expected, tolerance = 1e-5) => assert.ok(Math.abs(value - expected) < tolerance, `${value} against ${expected}`);
  near(simpson(asFunction('frac(1, sqrt(1-x^2))'), 0, 0.5), Math.PI / 6);
  near(simpson(asFunction('frac(1, 4+x^2)'), 0, 2), Math.PI / 8);
  near(simpson(asFunction('frac(1, x^2+2x+5)'), -1, 1), Math.PI / 8);
  near(simpson(asFunction('frac(1, 9+x^2)'), 0, 3), Math.PI / 12);
  near(simpson(asFunction('sqrt(1-x^2)'), 0, 1), Math.PI / 4);
  near(simpson(asFunction('sqrt(4-x^2)'), 0, 2), Math.PI);
  near(simpson(asFunction('sqrt(9-x^2)'), 0, 3), (9 * Math.PI) / 4);
  near(simpson(asFunction('frac(x^2, sqrt(1-x^2))'), 0, 0.5), Math.PI / 12 - Math.sqrt(3) / 8);
  near(simpson(asFunction('frac(x^2, sqrt(1-x^2))'), 0, Math.sqrt(3) / 2), Math.PI / 6 - Math.sin((2 * Math.PI) / 3) / 4);
  near(simpson(asFunction('frac(1, (1+x^2)^2)'), 0, 1), Math.PI / 8 + 1 / 4);
  near(simpson(asFunction('frac(1, (1+x^2)^(frac(3, 2)))'), 0, 1), 1 / Math.sqrt(2));
  near(simpson(asFunction('frac(1, (1+x^2)^(frac(3, 2)))'), 0, Math.sqrt(3)), Math.sqrt(3) / 2);
  near(simpson(asFunction('frac(x+1, x^2+4)'), 0, 2), Math.log(2) / 2 + Math.PI / 8);
  near(simpson(asFunction('frac(1, x^2+4x+13)'), -2, 1), Math.PI / 12);
  near(simpson(asFunction('frac(2x+4, x^2+4x+13)'), 0, 1), Math.log(18 / 13));
  near(simpson(asFunction('frac(1, 1+4x^2)'), 0, 0.5), Math.PI / 8);
  near(simpson(asFunction('frac(1, sqrt(1-9x^2))'), 0, 1 / 6), Math.PI / 18);
  near(simpson(asFunction('frac(1, sqrt(3-2x-x^2))'), -1, 0), Math.PI / 6);
  // x = sin(theta) and x = tan(theta): the substitutions turn the integrands into these
  near(simpson((theta) => Math.cos(theta) ** 2, 0, Math.PI / 2), Math.PI / 4);
  near(simpson((theta) => Math.sin(theta) ** 2, 0, Math.PI / 6), Math.PI / 12 - Math.sqrt(3) / 8);
  near(simpson((theta) => Math.cos(theta) ** 2, 0, Math.PI / 4), Math.PI / 8 + 1 / 4);
  near(simpson(Math.cos, 0, Math.PI / 4), 1 / Math.sqrt(2));
  near(simpson((theta) => 9 * Math.cos(theta) ** 2, 0, Math.PI / 2), (9 * Math.PI) / 4);
  for (const theta of [0.2, 0.6, 1.0]) {
    assert.ok(close(1 + Math.tan(theta) ** 2, 1 / Math.cos(theta) ** 2), 'sec squared');
    assert.ok(close(Math.sqrt(1 - Math.sin(theta) ** 2), Math.cos(theta)), 'root of 1 - x squared');
    assert.ok(close(Math.cos(theta) ** 2, (1 + Math.cos(2 * theta)) / 2) && close(Math.sin(theta) ** 2, (1 - Math.cos(2 * theta)) / 2));
  }
  // the exam answers
  near(3 * (Math.PI / 8 + 0.25), 1.928097, 1e-5);
  near(Math.log(18 / 13) + 2 * (Math.atan(1) - Math.atan(2 / 3)), 0.720213);
  // exam question 4: x arcsin(x) + sqrt(1 - x^2) has derivative arcsin(x), so the integral of arcsin from 0 to 1 is pi/2 - 1, and from 0 to 1/2 is 0.128
  const arcsinAntiderivative = asFunction('x arcsin(x)+sqrt(1-x^2)');
  for (const x of SAMPLE_POINTS) near(derivativeAt(arcsinAntiderivative, x), Math.asin(x), 1e-6);
  near(simpson(Math.asin, 0, 1), Math.PI / 2 - 1, 1e-6);
  near(simpson(Math.asin, 0, 0.5), 0.12781, 1e-4);
  near(simpson((x) => 2 * Math.asin(x) + 1, 0, 1), Math.PI - 1, 1e-6);
  // the worked checks
  near(Math.atan(2) - Math.atan(1), 0.32175, 1e-4);
  near(Math.asin(2 / 3), 0.7297, 1e-4);
  near(Math.atan(1) - 0.5, 0.2854, 1e-4);
});

// ---- the figure ----
test('the figure is drawn from y = arcsin(x): the curve, its two end points and the tangent at the origin', () => {
  assert.deepEqual(Object.keys(FIGURES), ['inverse-trig-calculus-arcsin-graph', 'inverse-trig-calculus-complement', 'inverse-trig-calculus-reciprocal', 'inverse-trig-calculus-sine-substitution', 'inverse-trig-calculus-tan-substitution']);
  const svg = FIGURES['inverse-trig-calculus-arcsin-graph']();
  assert.match(svg, /role="img" aria-labelledby="inverse-trig-calculus-arcsin-graph-t inverse-trig-calculus-arcsin-graph-d"/);
  // the picture is 720 by 440 with the margins 64, 48, 44 and 52: x from -1.5 to 1.5, y from -2 to 2
  const x = (value) => 64 + ((value + 1.5) / 3) * (720 - 64 - 48);
  const y = (value) => 44 + (440 - 44 - 52) - ((value + 2) / 4) * (440 - 44 - 52);
  const dots = [...svg.matchAll(/<circle class="pt" cx="([\d.]+)" cy="([\d.]+)"/g)].map((found) => [Number(found[1]), Number(found[2])]);
  assert.equal(dots.length, END_POINTS.length);
  END_POINTS.forEach(([endX, endY], index) => {
    assert.ok(Math.abs(Math.sin(endY) - endX) < 1e-12, 'each end point lies on y = arcsin(x)');
    assert.ok(Math.abs(dots[index][0] - x(endX)) < 0.01 && Math.abs(dots[index][1] - y(endY)) < 0.01, `the dot at (${endX}, ${endY})`);
  });
  const curve = /<path class="curve" d="([^"]+)"/.exec(svg)[1];
  const points = [...curve.matchAll(/[ML]([\d.]+) ([\d.]+)/g)].map((found) => [Number(found[1]), Number(found[2])]);
  assert.ok(points.length > 300, 'a smooth curve');
  for (const [pixelX, pixelY] of points.filter((_, index) => index % 40 === 0)) {
    const graphX = ((pixelX - 64) / (720 - 64 - 48)) * 3 - 1.5;
    if (Math.abs(graphX) > 0.99) continue; // the curve is almost vertical at its ends, where a pixel is a long way in x
    assert.ok(Math.abs(pixelY - y(Math.asin(graphX))) < 0.05, `the curve at x = ${graphX}`);
  }
  // the tangent at the origin has gradient 1 = 1/sqrt(1 - 0), and runs TANGENT_HALF_WIDTH either side
  assert.equal(arcsinGradient(0), 1);
  const tangent = /<line class="tangent" x1="([\d.]+)" y1="([\d.]+)" x2="([\d.]+)" y2="([\d.]+)"/.exec(svg);
  assert.ok(tangent, 'a tangent line');
  const [left, leftHeight, right, rightHeight] = tangent.slice(1).map(Number);
  assert.ok(Math.abs(left - x(-TANGENT_HALF_WIDTH)) < 0.01 && Math.abs(right - x(TANGENT_HALF_WIDTH)) < 0.01);
  assert.ok(Math.abs(leftHeight - y(-TANGENT_HALF_WIDTH * arcsinGradient(0))) < 0.01 && Math.abs(rightHeight - y(TANGENT_HALF_WIDTH * arcsinGradient(0))) < 0.01);
  for (const stated of ['minus 1', 'minus pi over 2', '1, pi over 2', 'gradient 1', 'almost vertical']) assert.ok(/<desc[^>]*>([^<]*)<\/desc>/.exec(svg)[1].includes(stated), stated);
  assert.equal((SOURCE.match(/\{fig:inverse-trig-calculus-arcsin-graph\}/g) ?? []).length, 1, 'the page places the figure once');
});

// ---- structure ----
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
  for (const heading of ['Warm-up: what do you remember?', 'Prove it', 'Flip it: from the gradient back to the curve', 'Spot the mistake', 'Check your knowledge: mixed review', 'Exam style', 'Why it works', 'Common traps', 'I can&hellip;']) {
    assert.ok(SOURCE.includes(`<h2>${heading}</h2>`), heading);
  }
  const examSection = SOURCE.split('<section class="exam-section">')[1].split('</section>')[0];
  const examQuestions = examSection.match(/<div class="q"/g) ?? [];
  assert.ok(examQuestions.length >= 12, `${examQuestions.length} exam-style parts`);
  assert.equal((examSection.match(/<ul class="markscheme">/g) ?? []).length, examQuestions.length, 'every exam part has a mark scheme');
  assert.ok(typed.length >= 60 && choices.length >= 15 && written.length >= 8, `${typed.length} typed, ${choices.length} multiple-choice, ${written.length} written`);
  const spotSection = SOURCE.split('<h2>Spot the mistake</h2>')[1].split('</section>')[0];
  assert.equal((spotSection.match(/<div class="q"/g) ?? []).length, 6, 'six spot-the-mistake questions');
  const mixedSection = SOURCE.split('<h2>Check your knowledge: mixed review</h2>')[1].split('</section>')[0];
  assert.ok((mixedSection.match(/<div class="q"/g) ?? []).length >= 12, 'twelve mixed-review questions');
  const flipSection = SOURCE.split('<section class="flip-section">')[1].split('</section>')[0];
  assert.match(flipSection, /class="flip-grid"/);
  assert.equal((SOURCE.match(/class="flip-section"/g) ?? []).length, 1);
});

test('the exam parts and the written proofs carry the right marks, and every mark scheme adds up', () => {
  const problems = [];
  for (const question of written) {
    const scheme = /<ul class="markscheme">([\s\S]*?)<\/ul>/.exec(question.block)?.[1] ?? '';
    const marks = (scheme.match(/<b>[MAB]1<\/b>/g) ?? []).length;
    if (marks !== question.marks) problems.push(`${readableText(question).slice(0, 50)}: ${marks} marks in the scheme, ${question.marks} asked`);
    if (!question.text.includes(`[${question.marks} marks]`)) problems.push(`${readableText(question).slice(0, 50)}: the text does not say [${question.marks} marks]`);
  }
  const examSection = SOURCE.split('<section class="exam-section">')[1].split('</section>')[0];
  for (const part of examSection.split(/(?=<h3>Question)/).slice(1)) {
    const heading = /<h3>Question (\d+) \((\d+) marks\)<\/h3>/.exec(part);
    assert.ok(heading, 'a question heading with its marks');
    const marks = [...part.matchAll(/data-marks="(\d+)"/g)].reduce((total, found) => total + Number(found[1]), 0);
    if (marks !== Number(heading[2])) problems.push(`Question ${heading[1]}: the parts total ${marks}, the heading says ${heading[2]}`);
  }
  for (const question of typed.filter((candidate) => candidate.marks !== undefined)) {
    const scheme = /<ul class="markscheme">([\s\S]*?)<\/ul>/.exec(question.block)?.[1] ?? '';
    const marks = (scheme.match(/<b>[MAB]1<\/b>/g) ?? []).length;
    if (marks !== question.marks) problems.push(`${readableText(question).slice(0, 50)}: ${marks} marks in the scheme, ${question.marks} asked`);
    if (!question.text.includes(`[${question.marks} marks]`)) problems.push(`${readableText(question).slice(0, 50)}: the text does not say [${question.marks} marks]`);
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

test('the maths shorthand follows the repo rules: an integral with no limits is int(), and no factorial is drawn as not-equal', () => {
  const shorthand = [...SOURCE.matchAll(/\{m:([^{}]*)\}/g)].map((found) => found[1]);
  assert.ok(shorthand.length > 500, `${shorthand.length} equations`);
  for (const text of shorthand) {
    assert.doesNotMatch(text, /\d!=/, `a factorial drawn as not-equal: ${text}`);
    assert.doesNotMatch(text, /\bint\(\s*\)\s*$/, `an integral with nothing after it: ${text}`);
    // an indefinite integral has the empty brackets, and a definite one has two limits
    for (const found of text.matchAll(/\bint\(/g)) {
      const rest = text.slice(found.index);
      assert.ok(/^int\(\)/.test(rest) || /^int\([^()]+(?:\([^()]*(?:\([^()]*\))*[^()]*\))*[^()]*,/.test(rest), `an integral with one limit: ${text}`);
    }
  }
});

test('the first Key box links the topics the page builds on, and each exists', () => {
  const firstKey = /<div class="key">([\s\S]*?)<\/div>/.exec(SOURCE)[1];
  const links = [...firstKey.matchAll(/href="([^"]+)"/g)].map((found) => found[1]);
  assert.deepEqual(links, ['../a-level/trig-reciprocal-inverse.html', '../a-level/differentiation-rules.html', '../a-level/integration-substitution.html']);
  for (const link of links) assert.ok(readFileSync(join(ROOT, 'src', 'pages', 'courses', 'a-level', link.split('/').pop()), 'utf8').length > 0, link);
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
  for (const word of ['arcsin', 'arccos', 'arctan', 'completing the square', 'substitution', 'logarithm', 'radians', 'exact']) assert.ok(words.includes(word), word);
  assert.match(SOURCE, /<h2>1\. Differentiating inverse trig functions<\/h2>/, 'the skip link goes to the first lesson heading');
  assert.ok(SOURCE.includes('href="#s-1-differentiating-inverse-trig-functions"'));
});

test('the two triangles are right-angled, drawn to one shape, and name both acute angles', () => {
  for (const [id, shape, names] of [['inverse-trig-calculus-complement', TRIANGLES.complement, ['arcsin x', 'arccos x', '1', 'x']], ['inverse-trig-calculus-reciprocal', TRIANGLES.reciprocal, ['arctan x', 'arctan(1/x)', '1', 'x']]]) {
    const svg = FIGURES[id]();
    const [across, up, slope] = [...svg.matchAll(/<line class="line" x1="([\d.]+)" y1="([\d.]+)" x2="([\d.]+)" y2="([\d.]+)"/g)].map((found) => { const [x1, y1, x2, y2] = found.slice(1).map(Number); return [x2 - x1, y2 - y1, Math.hypot(x2 - x1, y2 - y1)]; });
    assert.ok(Math.abs(across[1]) < 0.01 && Math.abs(up[0]) < 0.01, `${id}: the two shorter sides are at right angles`);
    assert.ok(Math.abs(up[2] / across[2] - shape.up / shape.across) < 1e-3 && Math.abs(slope[2] - Math.hypot(across[2], up[2])) < 0.05);
    for (const name of names) assert.ok(svg.includes(`>${name}</text>`), `${id}: ${name}`);
    assert.match(svg, /class="right-angle"/);
  }
  for (const id of ['inverse-trig-calculus-complement', 'inverse-trig-calculus-reciprocal']) assert.equal(SOURCE.split(`{fig:${id}}`).length, 2, `the page places ${id} once`);
});

test('the two substitution triangles have the sides the substitutions say', () => {
  const lengths = (svg) => [...svg.matchAll(/<line class="line" x1="([\d.]+)" y1="([\d.]+)" x2="([\d.]+)" y2="([\d.]+)"/g)].map((found) => { const [x1, y1, x2, y2] = found.slice(1).map(Number); return Math.hypot(x2 - x1, y2 - y1); });
  // for x = a sin theta the longest side is a and the side up is x; for x = a tan theta the side across is a and the side up is x
  const [across, up, slope] = lengths(FIGURES['inverse-trig-calculus-sine-substitution']());
  assert.ok(Math.abs(up / slope - 0.6) < 1e-3 && Math.abs(across / slope - 0.8) < 1e-3);
  const [adjacent, opposite] = lengths(FIGURES['inverse-trig-calculus-tan-substitution']());
  assert.ok(Math.abs(opposite / adjacent - 0.75) < 1e-3);
  for (const [name, words] of [['sine', ['a', 'x', '\u03b8']], ['tan', ['a', 'x', '\u03b8']]]) {
    const id = `inverse-trig-calculus-${name}-substitution`;
    for (const word of words) assert.ok(FIGURES[id]().includes(`>${word}</text>`), `${id}: ${word}`);
    assert.equal(SOURCE.split(`{fig:${id}}`).length, 2, `the page places ${id} once`);
  }
});
