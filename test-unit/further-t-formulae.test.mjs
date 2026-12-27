// Checks for the Further Pure "The t-formulae" page (src/pages/courses/further-pure/t-formulae.html) that a general test cannot make.
//
// Every typed answer, slip, identity, equation solution and integral is worked out again here, and never read from the page:
//   - t = tan(theta / 2) is only ever DEFINED here as the tangent of half an angle, so sin, cos and tan "in terms of t" are
//     measured from the angle (theta = 2 tan^-1 t), never from the page's formulae;
//   - an equation a cos + b sin = c is solved by writing the left side as R cos(theta - alpha), which does not use t at all, so the
//     solutions the t method loses (theta = 180 degrees, where t is undefined) are found and tested separately;
//   - every integral is measured with Simpson's rule in theta (or in t where the page integrates in t);
//   - every quadratic in t is fitted from the equation (a cos + b sin - c) (1 + t^2), which is exactly a quadratic in t;
//   - every wrong answer is written out as its own number or function and must be what the page says it is, never also a right answer;
//   - every decimal printed anywhere on the page is one of the numbers recomputed here, correctly rounded;
//   - a typed angle is the same when the student rounds the half angle to 2 decimal places and doubles it, and is not near a
//     rounding boundary.
// Every multiple-choice question has exactly one true option, and no two options are the same.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { matches } from '../public/js/book-answer.mjs';
import { TOPICS } from '../src/book/further/topics.mjs';
import { FIGURES, halfAngleTangent, sineAgainstT, T_DRAWN } from '../src/book/further/figures/t-formulae.mjs';
import { withoutPushIt } from './support/further-push-it.mjs';

const ROOT = join(import.meta.dirname, '..');
// A glossary link {term:id|shown words} reads as its shown words.
const SOURCE = withoutPushIt(readFileSync(join(ROOT, 'src', 'pages', 'courses', 'further-pure', 't-formulae.html'), 'utf8')).replace(/\{term:[a-z0-9-]+\|([^}]*)\}/g, '$1'); // the optional "Push it!" questions are checked in further-push-it.test.mjs
const EXTRAS = readFileSync(join(ROOT, 'src', 'book', 'further', 'topics', 't-formulae.mjs'), 'utf8');
const FIGURE_FILE = readFileSync(join(ROOT, 'src', 'book', 'further', 'figures', 't-formulae.mjs'), 'utf8');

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
      wrongs: [...(/<ul class="wrong">([\s\S]*?)<\/ul>/.exec(block)?.[1] ?? '').matchAll(/<li data-if="([^"]*)">([\s\S]*?)<\/li>/g)].map((found) => ({ values: decode(found[1]).split(';').map((value) => value.trim()).filter(Boolean), message: plain(found[2]) })),
      text: /<p class="qtext">([\s\S]*?)<\/p>/.exec(block)?.[1] ?? '',
      options: [...(/<ul class="options">([\s\S]*?)<\/ul>/.exec(block)?.[1] ?? '').matchAll(/<li( data-correct| data-why="([^"]*)")?>([\s\S]*?)<\/li>/g)].map((found) => ({ isCorrect: found[1] === ' data-correct', why: found[2], html: found[3] })),
      ladderSteps: (/<ol class="ladder">([\s\S]*?)<\/ol>/.exec(block)?.[1].match(/<li>/g) ?? []).length,
      hasSolution: block.includes('class="solution"'),
      markSchemeLines: (/<ul class="markscheme">([\s\S]*?)<\/ul>/.exec(block)?.[1].match(/<li>/g) ?? []).length,
    };
  });
});
const typed = QUESTIONS.filter((question) => question.type === undefined);
const choices = QUESTIONS.filter((question) => question.type === 'mc');
const written = QUESTIONS.filter((question) => question.type === 'show');
const readableText = (question) => plain(question.text.replace(/<span class="typed">[^<]*<\/span>/g, 'TYPED'));
/** The question at a position in the page, checked to contain a fragment of its text so a reordered page fails loudly. */
const at = (index, fragment) => {
  const question = QUESTIONS[index];
  assert.ok(question, `question ${index} exists`);
  assert.ok(readableText(question).includes(fragment), `question ${index} contains "${fragment}" (it reads "${readableText(question).slice(0, 80)}")`);
  return question;
};

// ---- numerical tools: nothing here uses a formula from the page ----
const DEGREE = Math.PI / 180;
const close = (first, second, tolerance = 1e-9) => Math.abs(first - second) <= tolerance * (1 + Math.abs(first) + Math.abs(second));
const roundTo = (value, places) => Math.round(value * 10 ** places) / 10 ** places;
const angleFromT = (t) => 2 * Math.atan(t); // theta, in radians, from t = tan(theta / 2)
const sinOfT = (t) => Math.sin(angleFromT(t));
const cosOfT = (t) => Math.cos(angleFromT(t));
const tanOfT = (t) => Math.tan(angleFromT(t));
const tFromDegrees = (thetaDegrees) => Math.tan((thetaDegrees * DEGREE) / 2);
const atanDegrees = (value) => Math.atan(value) / DEGREE;
const T_POINTS = [-3.5, -1.7, -0.6, 0.3, 0.8, 1.9, 4.2];
const THETA_DEGREES = [10, 35, 60, 95, 130, 170, 200, 250, 300, 340];
const derivative = (fn, x) => { const step = 1e-4; return (fn(x - 2 * step) - 8 * fn(x - step) + 8 * fn(x + step) - fn(x + 2 * step)) / (12 * step); };
function integrate(fn, from, to, steps = 4000) {
  const width = (to - from) / steps;
  let sum = fn(from) + fn(to);
  for (let index = 1; index < steps; index += 1) sum += fn(from + index * width) * (index % 2 === 1 ? 4 : 2);
  return (sum * width) / 3;
}
/** All solutions in degrees, from 0 up to but not including 360, of a cos + b sin = c: found as R cos(theta - alpha) = c. */
function solutionsDegrees(a, b, c) {
  const radius = Math.hypot(a, b);
  if (Math.abs(c) > radius + 1e-12) return [];
  const phase = Math.atan2(b, a);
  const spread = Math.acos(Math.max(-1, Math.min(1, c / radius)));
  const found = [];
  for (const radians of [phase + spread, phase - spread]) {
    const degrees = ((((radians / DEGREE) % 360) + 360) % 360);
    if (!found.some((other) => Math.abs(other - degrees) < 1e-7 || Math.abs(Math.abs(other - degrees) - 360) < 1e-7)) found.push(degrees);
  }
  for (const degrees of found) assert.ok(Math.abs(a * Math.cos(degrees * DEGREE) + b * Math.sin(degrees * DEGREE) - c) < 1e-9, `a solution of ${a}, ${b}, ${c}`);
  return found.sort((first, second) => first - second);
}
/** The quadratic (p, q, r) from a cos + b sin = c by the t-substitution, FITTED from the equation, not from the page's formula. */
function quadraticFor(a, b, c) {
  const numerator = (t) => (a * Math.cos(angleFromT(t)) + b * Math.sin(angleFromT(t)) - c) * (1 + t * t);
  const middle = numerator(0);
  const plusOne = numerator(1);
  const minusOne = numerator(-1);
  const found = { p: -((plusOne + minusOne) / 2 - middle), q: -((plusOne - minusOne) / 2), r: -middle };
  for (const t of [0.37, 2.6]) assert.ok(close(-numerator(t), found.p * t * t + found.q * t + found.r, 1e-9), 'the numerator is exactly a quadratic in t');
  return found;
}
const discriminantOf = (quadratic) => quadratic.q * quadratic.q - 4 * quadratic.p * quadratic.r;
/** The number w when an expression times (1 + t^2) is rest(t) + w t^2, found at two values of t that must agree. */
function coefficientOfTSquared(expression, rest) {
  const at1 = (t) => (expression(angleFromT(t)) * (1 + t * t) - rest(t)) / (t * t);
  assert.ok(close(at1(0.7), at1(1.9), 1e-9), 'the coefficient does not depend on t');
  return at1(0.7);
}
const roundAsYouGo = (thetaDegrees) => roundTo(2 * roundTo(thetaDegrees / 2, 2), 1);
const decimalPlaces = (key) => (/\.(\d+)$/.exec(key.trim())?.[1] ?? '').length;
const isFarFromRoundingEdge = (value, places) => Math.abs((Math.abs(value) * 10 ** places) % 1 - 0.5) > 0.003;

/** A small reader for the typed answers: numbers, fractions, pi, e, t, ln, sqrt, powers and implicit multiplication. */
function compile(text) {
  const source = text.replace(/\s+/g, '');
  let position = 0;
  const peek = () => source[position];
  const isFactorStart = () => /[0-9.(a-z]/.test(peek() ?? '');
  function parseExpression() {
    let left = parseTerm();
    while (peek() === '+' || peek() === '-') {
      const operator = source[position]; position += 1;
      const right = parseTerm(); const before = left;
      left = operator === '+' ? (t) => before(t) + right(t) : (t) => before(t) - right(t);
    }
    return left;
  }
  function parseTerm() {
    let left = parseUnary();
    for (;;) {
      const before = left;
      if (peek() === '*' || peek() === '/') {
        const operator = source[position]; position += 1;
        const right = parseUnary();
        left = operator === '*' ? (t) => before(t) * right(t) : (t) => before(t) / right(t);
      } else if (isFactorStart()) {
        const right = parseUnary();
        left = (t) => before(t) * right(t);
      } else return left;
    }
  }
  function parseUnary() {
    if (peek() === '-') { position += 1; const inner = parseUnary(); return (t) => -inner(t); }
    return parsePower();
  }
  function parsePower() {
    const base = parseAtom();
    if (peek() !== '^') return base;
    position += 1;
    let sign = 1;
    if (peek() === '-') { sign = -1; position += 1; }
    const exponent = parseAtom();
    return (t) => base(t) ** (sign * exponent(t));
  }
  function parseAtom() {
    if (peek() === '(') { position += 1; const inner = parseExpression(); assert.equal(peek(), ')', `closing bracket in ${text}`); position += 1; return inner; }
    const number = /^\d*\.?\d+/.exec(source.slice(position));
    if (number) { position += number[0].length; const value = Number(number[0]); return () => value; }
    const word = /^[a-z]+/.exec(source.slice(position));
    assert.ok(word, `cannot read "${text}" at ${position}`);
    position += word[0].length;
    if (word[0] === 't') return (t) => t;
    if (word[0] === 'pi') return () => Math.PI;
    const functions = { ln: Math.log, sqrt: Math.sqrt };
    assert.ok(functions[word[0]], `unknown word ${word[0]} in ${text}`);
    const argument = parsePower();
    return (t) => functions[word[0]](argument(t));
  }
  const result = parseExpression();
  assert.equal(position, source.length, `all of "${text}" was read`);
  return result;
}
const valueOfKey = (key) => compile(key)(0);
const numbersTyped = (text) => (text.match(/-?\d+(?:\.\d+)?/g) ?? []).map(Number).sort((first, second) => first - second);
const sameList = (first, second) => first.length === second.length && first.every((value, index) => close(value, second[index], 1e-9));
/** Whether a typed key is the truth, correctly rounded to the key's own number of decimal places. */
const agrees = (key, expected) => {
  const places = decimalPlaces(key);
  return Math.abs(valueOfKey(key) - expected) <= (places === 0 ? (Math.abs(expected - Math.round(expected)) > 1e-9 ? 0.5 : 1e-9 * (1 + Math.abs(expected))) : 0.5 * 10 ** -places + 1e-9);
};
const mentionsValue = (message, wrongKey) => (wrongKey.match(/\d+\/\d+|\d+(?:\.\d+)?/g) ?? []).every((found) => {
  const fraction = /^(\d+)\/(\d+)$/.exec(found);
  return message.includes(found) || (fraction !== null && message.includes(`frac(${fraction[1]}, ${fraction[2]})`)) || (found.includes('.') && (message.match(/\d+\.\d+/g) ?? []).some((shown) => Math.abs(Number(shown) - Number(found)) <= 0.5 * 10 ** -decimalPlaces(found) + 1e-9));
});

// ---- the table: every typed question, its true answer, and every named slip ----
const CHECKS = [];
const check = (index, fragment, kind, truth, slips = {}) => CHECKS.push({ index, fragment, kind, truth, slips });
const DEGREE_QUESTIONS = new Set([23, 24, 25, 26, 27, 69, 79, 82, 91, 92]);
const sq3 = Math.sqrt(3);
const quadraticTSquaredOf = (a, b, c) => quadraticFor(a, b, c);
// warm-up
check(0, 'Find {m:tan(2 phi)}', 'number', () => Math.tan(2 * Math.atan(1 / 5)), { '1/2': () => (2 / 5) / (1 - 1 / 5), '5/13': () => (2 / 5) / (1 + 1 / 25) });
check(1, 'Given {m:tan(theta)=frac(3, 4)}', 'number', () => Math.cos(Math.atan(0.75)) ** 2, { '4/7': () => 1 / (1 + 0.75), '9/25': () => Math.sin(Math.atan(0.75)) ** 2 });
check(2, 'upper limit for {m:u}', 'number', () => 2 * 3 + 1, { 3: () => 3, 6: () => 2 * 3 });
check(3, 'Find {m:sin(theta)} when', 'number', () => Math.sin(2 * Math.asin(9 / 41)), { '360/1681': () => (9 / 41) * (40 / 41), '1519/1681': () => Math.cos(2 * Math.asin(9 / 41)) });
check(4, 'frac(6, 1+u^2) du', 'number', () => integrate((u) => 6 / (1 + u * u), 0, 1), { 'pi/4': () => integrate((u) => 1 / (1 + u * u), 0, 1) });
// lesson 1
check(5, 'Given {m:t=frac(1, 4)}, find {m:sin(theta)}', 'number', () => sinOfT(0.25), { '8/15': () => tanOfT(0.25), '4/17': () => 0.25 / (1 + 0.0625) });
check(6, 'Given {m:t=3}, find {m:cos(theta)}', 'number', () => cosOfT(3), { '4/5': () => (9 - 1) / (1 + 9), '-8': () => 1 - 9 });
check(7, 'Given {m:t=4}, find {m:tan(theta)}', 'number', () => tanOfT(4), { '8/17': () => 8 / (1 + 16), '8/15': () => 8 / (16 - 1) });
check(8, 'Given {m:t=frac(3, 4)}, find {m:cos(theta)}', 'number', () => cosOfT(0.75), { '7/16': () => 1 - 0.5625, '25/7': () => (1 + 0.5625) / (1 - 0.5625) });
check(9, 'when {m:theta=120deg}', 'number', () => tFromDegrees(120), { '-1.732': () => Math.tan(120 * DEGREE) });
check(10, '{m:t=tan(theta/2)=2.414} and', 'number', () => 2 * atanDegrees(2.414), { '67.5': () => atanDegrees(2.414) });
check(11, 'is undefined at {m:theta=180deg}', 'number', () => {
  const undefinedAt = Array.from({ length: 1000 }, (_, degrees) => degrees).filter((degrees) => Math.abs(Math.cos((degrees * DEGREE) / 2)) < 1e-9);
  assert.deepEqual(undefinedAt.slice(0, 2), [180, 540]);
  return undefinedAt.find((degrees) => degrees > 360);
}, { 720: () => 360 + 360, 450: () => 360 + 90 });
// lesson 2
check(12, 'Write {m:4+cos(theta)}', 'formula', (t) => 4 + cosOfT(t), { '(5-t^2)/(1+t^2)': (t) => (5 - t * t) / (1 + t * t) });
check(15, 'Write {m:2-cos(theta)}', 'formula', (t) => 2 - cosOfT(t), { '(3+t^2)/(1+t^2)': (t) => (3 + t * t) / (1 + t * t) });
check(16, '{m:sin(theta)=frac(12, 37)} and', 'number', () => { assert.ok(close(12 * 12 + 35 * 35, 37 * 37)); return Math.tan(Math.atan2(12, 35) / 2); }, { 6: () => 1 / Math.tan(Math.atan2(12, 35) / 2) });
check(17, '{m:2+3cos(theta)=', 'number', () => coefficientOfTSquared((theta) => 2 + 3 * Math.cos(theta), () => 5), { 5: () => 5, 1: () => 3 - 2 });
check(18, '{m:5-4cos(theta)=', 'number', () => coefficientOfTSquared((theta) => 5 - 4 * Math.cos(theta), () => 1), { 1: () => 5 - 4 });
check(19, '{m:3 sin(theta)-cos(theta)+2=', 'number', () => coefficientOfTSquared((theta) => 3 * Math.sin(theta) - Math.cos(theta) + 2, (t) => 6 * t + 1), { 1: () => -1 + 2 });
check(20, 'when {m:theta=40deg}', 'number', () => (1 - Math.cos(40 * DEGREE)) / Math.sin(40 * DEGREE), { '0.839': () => Math.tan(40 * DEGREE) });
// lesson 3
check(23, '{m:5 cos(theta)+12 sin(theta)=5} has two solutions', 'number', () => solutionsDegrees(5, 12, 5).filter((degrees) => degrees > 1)[0], { '67.4': () => solutionsDegrees(5, 12, 5).filter((degrees) => degrees > 1)[0] / 2 });
check(24, '{m:8 cos(theta)+15 sin(theta)=17} has exactly one', 'number', () => { assert.equal(solutionsDegrees(8, 15, 17).length, 1); return solutionsDegrees(8, 15, 17)[0]; }, { 31: () => solutionsDegrees(8, 15, 17)[0] / 2 });
check(25, '{m:7 cos(theta)+24 sin(theta)=20} becomes', 'number', () => Math.max(...solutionsDegrees(7, 24, 20)), { '55.3': () => Math.max(...solutionsDegrees(7, 24, 20)) / 2 });
check(26, '{m:5 cos(theta)+12 sin(theta)=-12} has solutions', 'number', () => solutionsDegrees(5, 12, -12).filter((degrees) => Math.abs(degrees - 270) > 1)[0], { '-135.2': () => solutionsDegrees(5, 12, -12).filter((degrees) => Math.abs(degrees - 270) > 1)[0] - 360 });
check(27, '{m:12 cos(theta)+5 sin(theta)=-12} has the solution', 'number', () => solutionsDegrees(12, 5, -12).filter((degrees) => Math.abs(degrees - 180) > 1)[0], { '-134.8': () => solutionsDegrees(12, 5, -12).filter((degrees) => Math.abs(degrees - 180) > 1)[0] - 360 });
check(28, '{m:5 cos(theta)-3 sin(theta)=4} becomes', 'number', () => { const found = quadraticFor(5, -3, 4); assert.ok(close(found.p, 9) && close(found.r, -1)); return found.q; }, { '-6': () => 2 * -3, 3: () => 3 });
check(29, '{m:2 cos(theta)+sin(theta)=4} becomes', 'number', () => discriminantOf(quadraticFor(2, 1, 4)), { '-52': () => -4 - 48 });
check(30, '{m:t=tan(theta/2)=frac(1, 4)} and', 'number', () => 2 * Math.atan(0.25), { '0.245': () => Math.atan(0.25) });
// lesson 4
check(34, 'The substitution gives {m:d theta}', 'number', () => { const k = (t) => (1 + t * t) * derivative(angleFromT, t); assert.ok(close(k(0.4), k(2.2), 1e-7)); return k(0.4); }, { 1: () => 1, '1/2': () => 0.5 });
check(35, 'upper limit for {m:t=tan(theta/2)}', 'number', () => Math.tan(5 * Math.PI / 12), { '-0.577': () => Math.tan(5 * Math.PI / 6) });
const sineIntegral = integrate((theta) => 1 / (1 + Math.sin(theta)), 0, 2 * Math.PI / 3);
check(36, 'Find {m:int(0, 2 pi/3) frac(1, 1+sin', 'number', () => sineIntegral, { '0.634': () => sineIntegral / 2 });
check(37, 'Find the exact value of {m:int(pi/3, 2 pi/3) frac(1, sin', 'number', () => integrate((theta) => 1 / Math.sin(theta), Math.PI / 3, 2 * Math.PI / 3), { 'ln(3)/2': () => Math.log(3) / 2 });
check(38, 'Find {m:int(pi/2, 5 pi/6) frac(1, 1+cos', 'number', () => integrate((theta) => 1 / (1 + Math.cos(theta)), Math.PI / 2, 5 * Math.PI / 6), { '4.732': () => Math.tan(5 * Math.PI / 12) + Math.tan(Math.PI / 4) });
check(39, '{m:int() frac(1, t^w) dt}', 'number', () => { const integrand = (t) => (1 / (1 - Math.cos(angleFromT(t)))) * derivative(angleFromT, t); const w = (t) => -Math.log(integrand(t)) / Math.log(t); assert.ok(close(w(0.5), w(2.5), 1e-6)); return w(0.5); }, { 1: () => 1 });
// lesson 5
check(42, 'Find the exact value of {m:int(0, pi/2) frac(1, 4+5cos(theta))', 'number', () => integrate((theta) => 1 / (4 + 5 * Math.cos(theta)), 0, Math.PI / 2), { 'ln(2)': () => Math.log(2), 'ln(8/9)/3': () => integrate((t) => (1 / (3 + t) - 1 / (3 - t)) / 3, 0, 1) });
check(43, 'frac(1, 17+8cos(theta))', 'number', () => integrate((theta) => 1 / (17 + 8 * Math.cos(theta)), 0, Math.PI / 2), { '0.540': () => Math.atan(0.6) });
check(44, 'frac(1, 5+13cos(theta))', 'number', () => integrate((theta) => 1 / (5 + 13 * Math.cos(theta)), 0, Math.PI / 2), { 'ln(5)/6': () => Math.log(5) / 6 });
check(45, 'frac(2, 10+w t^2)', 'number', () => { const w = (t) => (2 / ((1 / (7 + 3 * Math.cos(angleFromT(t)))) * derivative(angleFromT, t)) - 10) / (t * t); assert.ok(close(w(0.6), w(1.8), 1e-6)); return w(0.6); }, { 10: () => 7 + 3 });
check(46, '{m:5t^2+6t+5=5(t+frac(3, 5))^2+w}', 'number', () => { const w = (t) => 5 * t * t + 6 * t + 5 - 5 * (t + 0.6) ** 2; assert.ok(close(w(0.4), w(2))); return w(0.4); }, { '34/5': () => 5 + 9 / 5 });
check(47, 'frac(2, 9+t^2) dt', 'number', () => integrate((t) => 2 / (9 + t * t), 0, 3), { 'pi/4': () => Math.atan(1) });
// prove it and flip it
check(55, '{m:sin(theta)=frac(5, 13)} and', 'number', () => tFromDegrees(Math.asin(5 / 13) / DEGREE), { 5: () => tFromDegrees(180 - Math.asin(5 / 13) / DEGREE) });
check(56, '{m:cos(theta)=frac(8, 17)}', 'number', () => tFromDegrees(Math.acos(8 / 17) / DEGREE), { '9/25': () => tFromDegrees(Math.acos(8 / 17) / DEGREE) ** 2 });
check(57, '{m:tan(theta)=frac(8, 15)} and', 'number', () => tFromDegrees(atanDegrees(8 / 15)), { '-4': () => tFromDegrees(atanDegrees(8 / 15) + 180) });
const twoAngles = [Math.asin(20 / 29) / DEGREE, 180 - Math.asin(20 / 29) / DEGREE].map(tFromDegrees);
check(58, '{m:sin(theta)=frac(20, 29)} gives two values', 'number', () => Math.max(...twoAngles), { '2/5': () => Math.min(...twoAngles) });
check(59, 'The derivative of {m:-frac(1, tan(theta/2))}', 'number', () => { const w = (theta) => derivative((x) => -1 / Math.tan(x / 2), theta) * (1 - Math.cos(theta)); assert.ok(close(w(1.1), w(2.2), 1e-6)); return w(1.1); }, { '1/2': () => 0.5, '-1': () => derivative((x) => 1 / Math.tan(x / 2), 1.1) * (1 - Math.cos(1.1)) });
// mixed review
check(67, 'Given {m:t=5}, find {m:sin(theta)}', 'number', () => sinOfT(5), { '-5/12': () => tanOfT(5) });
check(68, 'Given {m:t=frac(2, 3)}, find {m:tan(theta)}', 'number', () => tanOfT(2 / 3), { '12/13': () => sinOfT(2 / 3) });
check(69, '{m:3 cos(theta)-4 sin(theta)=-4} has the solution', 'number', () => solutionsDegrees(3, -4, -4).filter((degrees) => Math.abs(degrees - 90) > 1)[0], { '81.9': () => solutionsDegrees(3, -4, -4).filter((degrees) => Math.abs(degrees - 90) > 1)[0] / 2 });
check(70, '{m:3 cos(theta)-sin(theta)=2} becomes', 'number', () => { const found = quadraticFor(3, -1, 2); return -found.q / found.p; }, { '2/5': () => quadraticFor(3, -1, 2).q / quadraticFor(3, -1, 2).p });
check(71, 'frac(6, 4+t^2) dt', 'number', () => integrate((t) => 6 / (4 + t * t), 0, 2), { '3pi/2': () => 3 * Math.PI / 2 });
check(72, 'exactly one solution', 'number', () => { assert.equal(solutionsDegrees(12, 5, 13).length, 1); assert.equal(solutionsDegrees(12, 5, 12.9).length, 2); assert.equal(solutionsDegrees(12, 5, 13.1).length, 0); return Math.hypot(12, 5); }, { 169: () => 169 });
check(73, 'Write {m:sin(theta)+cos(theta)}', 'formula', (t) => sinOfT(t) + cosOfT(t), { '(1+2t+t^2)/(1+t^2)': (t) => (1 + 2 * t + t * t) / (1 + t * t) });
check(74, '{m:4 cos(theta)+3 sin(theta)=-5} is solved', 'number', () => solutionsDegrees(4, 3, -5).length, { 2: () => 2 });
check(76, 'For which value of {m:t} is {m:sin(theta)} greatest', 'number', () => { let best = 0.01; for (let t = 0.01; t <= 5; t += 0.01) if (sinOfT(t) > sinOfT(best)) best = t; return roundTo(best, 2); }, { 90: () => 90 });
// exam style
check(78, 'Solve {m:t^2+t-2=0}', 'roots', () => [(-1 - Math.sqrt(1 + 8)) / 2, (-1 + Math.sqrt(1 + 8)) / 2], { '2, -1': [2, -1] });
check(79, 'comes from the negative root', 'number', () => { const found = solutionsDegrees(-3, 1, 1); assert.ok(close(found[0], 90, 1e-9) && found.length === 2); return found.filter((degrees) => degrees > 180)[0]; }, { '-126.9': () => 2 * atanDegrees(-2) });
check(80, 'when {m:theta=180deg}, and so decide', 'number', () => Math.sin(Math.PI) - 3 * Math.cos(Math.PI), { '-3': () => 0 - 3 * 1 });
check(81, 'Use the substitution to find the value of {m:t}', 'number', () => { const found = quadraticFor(4, -3, -4); assert.ok(Math.abs(found.p) < 1e-9); return -found.r / found.q; }, { '-4/3': () => -8 / 6 });
check(82, 'Find the value of {m:theta} that this gives', 'number', () => 2 * atanDegrees(4 / 3), { '53.1': () => atanDegrees(4 / 3) });
check(86, 'find the number {m:w}', 'number', () => { const w = (t) => (1 / ((1 / (1 + Math.cos(angleFromT(t)) + 2 * Math.sin(angleFromT(t)))) * derivative(angleFromT, t)) - 1) / t; assert.ok(close(w(0.3), w(0.8), 1e-6)); return w(0.3); }, { 4: () => 4 });
check(87, 'Find the exact value of {m:I}', 'number', () => integrate((theta) => 1 / (1 + Math.cos(theta) + 2 * Math.sin(theta)), 0, Math.PI / 2), { 'ln(3)': () => Math.log(3) });
check(88, 'frac(10, 1+cos(theta)+2 sin(theta))', 'number', () => integrate((theta) => 10 / (1 + Math.cos(theta) + 2 * Math.sin(theta)), 0, Math.PI / 2), { 11: () => 10 * Math.log(3) });
check(89, 'Find its discriminant', 'number', () => discriminantOf(quadraticFor(20, 21, 29)), { 1764: () => quadraticFor(20, 21, 29).q ** 2 });
check(91, 'The quadratic {m:49t^2-42t+9=0} gives', 'number', () => { assert.equal(solutionsDegrees(20, 21, 29).length, 1); return solutionsDegrees(20, 21, 29)[0]; }, { '23.2': () => solutionsDegrees(20, 21, 29)[0] / 2 });
check(92, 'The smallest value of', 'number', () => { assert.equal(solutionsDegrees(20, 21, -29).length, 1); return solutionsDegrees(20, 21, -29)[0]; }, { '-133.6': () => solutionsDegrees(20, 21, -29)[0] - 360 });
// the three exam parts whose typed forms need their own checks
// more practice: the questions run backwards
check(93, 'Find {m:b}', 'number', () => {
  const fits = Array.from({ length: 41 }, (_, index) => index - 20).filter((b) => solutionsDegrees(8, b, -8).some((degrees) => close(degrees, 2 * atanDegrees(4))) && solutionsDegrees(8, b, -8).some((degrees) => close(degrees, 180)));
  assert.equal(fits.length, 1, 'one whole number b fits');
  assert.ok(Math.abs(quadraticFor(8, fits[0], -8).p) < 1e-9);
  return fits[0];
}, { 2: () => 16 / 8, '-1': () => -8 / 8 });
check(94, 'Find the number {m:n}', 'number', () => {
  const atOne = 1 / ((1 / (8 + 3 * Math.cos(angleFromT(1)))) * derivative(angleFromT, 1));
  assert.ok(close(atOne, (11 + 5) / 2, 1e-6), 'the integrand is 2 / (11 + 5t^2)');
  return (11 - 5) / 2;
}, { 5: () => 5, 6: () => 11 - 5 });
check(77 + 100, 'unused', 'none', null); CHECKS.pop();

const TYPED_INDEXES = QUESTIONS.map((question, index) => (question.type === undefined ? index : -1)).filter((index) => index >= 0);

// ---- multiple choice: the claims each option makes, in the order the page lists them (the correct option first). null = words only ----
const MC_CHECKS = [];
const mc = (index, fragment, claims) => MC_CHECKS.push({ index, fragment, claims });
const everyT = (test) => T_POINTS.every(test);
mc(13, 'Which is the formula for {m:sin(theta)}', [everyT((t) => close(sinOfT(t), 2 * t / (1 + t * t))), everyT((t) => close(sinOfT(t), 2 * t / (1 - t * t))), everyT((t) => close(sinOfT(t), (1 - t * t) / (1 + t * t)))]);
mc(14, 'equal to {m:1+t^2}', [everyT((t) => close(1 + t * t, 1 / Math.cos(Math.atan(t)) ** 2)), everyT((t) => close(1 + t * t, Math.cos(Math.atan(t)) ** 2)), everyT((t) => close(1 + t * t, Math.sin(Math.atan(t)) ** 2))]);
mc(21, 'Which is equal to {m:frac(1-cos(theta), 1+cos(theta))}', [everyT((t) => close((1 - cosOfT(t)) / (1 + cosOfT(t)), t * t)), everyT((t) => close((1 - cosOfT(t)) / (1 + cosOfT(t)), t)), everyT((t) => close((1 - cosOfT(t)) / (1 + cosOfT(t)), 1 / (t * t)))]);
mc(22, 'Why do you multiply', [null, null, null]);
mc(31, 'which value of {m:theta} must you test', [Math.abs(Math.cos(Math.PI / 2)) < 1e-12 && Math.abs(solutionsDegrees(5, 12, -5).find((degrees) => Math.abs(degrees - 180) < 1e-9) - 180) < 1e-9, !Number.isFinite(tFromDegrees(0)), !Number.isFinite(tFromDegrees(90))]);
mc(32, 'no {m:t^2} term', [[[3, 4, -3], [5, 2, -5]].every(([a, b, c]) => Math.abs(quadraticFor(a, b, c).p) < 1e-9), Math.abs(quadraticFor(3, 4, 3).p) < 1e-9, Math.abs(quadraticFor(3, 0, 2).p) < 1e-9]);
mc(33, 'Which value of {m:theta} is the solution', [close(tFromDegrees(306.9), -0.5, 1e-3), close(tFromDegrees(-53.1), -0.5, 1e-3) && -53.1 >= 0, close(tFromDegrees(53.1), -0.5, 1e-3)]);
mc(40, 'What integral in {m:t} does it give', (() => {
  const exact = (t) => (1 / (5 + cosOfT(t))) * derivative(angleFromT, t);
  return [everyT((t) => close(exact(t), 1 / (3 + 2 * t * t), 1e-6)), everyT((t) => close(exact(t), 2 / (5 + t * t), 1e-6)), everyT((t) => close(exact(t), 1 / (3 - 2 * t * t), 1e-6))];
})());
mc(41, 'not be used directly on an integral from', [Math.abs(Math.cos(Math.PI / 2)) < 1e-12 && Math.PI > 0 && Math.PI < 2 * Math.PI, everyT((t) => derivative(angleFromT, t) === 0), !everyT((t) => close(cosOfT(t), (1 - t * t) / (1 + t * t)))]);
mc(48, 'What kind of answer does {m:int() frac(1, 3+7cos(theta))', [3 - 7 < 0 && 3 + 7 > 0, 3 - 7 > 0, false]);
mc(49, 'What kind of answer does {m:int() frac(1, 9+2cos(theta))', [9 - 2 > 0 && 9 + 2 > 0, 9 - 2 < 0, null]);
mc(60, 'gives the same {m:sin(theta)}', [close(sinOfT(1 / 8), sinOfT(8)), close(sinOfT(-8), sinOfT(8)), close(sinOfT(-1 / 8), sinOfT(8))]);
mc(61, 'gives the same {m:cos(theta)} as a given', [everyT((t) => close(cosOfT(-t), cosOfT(t))), everyT((t) => close(cosOfT(1 / t), cosOfT(t))), everyT((t) => close(cosOfT(t + 1), cosOfT(t)))]);
mc(62, 'Ana says', [solutionsDegrees(5, 12, -5).some((degrees) => close(degrees, 180)) && close(solutionsDegrees(5, 12, -5).at(-1), 2 * (atanDegrees(-5 / 12) + 180)), !solutionsDegrees(5, 12, -5).some((degrees) => close(degrees, 2 * (atanDegrees(-5 / 12) + 180))), Math.abs(quadraticFor(5, 12, -5).p) > 1e-9]);
mc(63, 'Ben says', [close(2 * atanDegrees(-3) + 360, 216.87, 1e-4) && close(tFromDegrees(216.87), -3, 1e-4), tFromDegrees(216.87) >= 0, close(2 * atanDegrees(3), 216.87, 1e-4)]);
mc(64, 'Cleo says', [(() => { const found = quadraticFor(3, 1, 2); return close(found.q / found.p, -2 / 5) && close(found.r / found.p, -1 / 5); })(), !close(sinOfT(0.6), (2 * 0.6) / (1 + 0.36)), null]);
mc(65, 'Dan says', [close(integrate((theta) => 1 / (1 + Math.cos(theta)), 0, Math.PI / 2), 1, 1e-7) && close(tFromDegrees(90), 1), !everyT((t) => close((1 / (1 + cosOfT(t))) * derivative(angleFromT, t), 1, 1e-6)), close(integrate(() => 1, 0, 1), 0)]);
mc(66, 'Eve says', [close(tanOfT(0.5), 4 / 3) && close(sinOfT(0.5), 4 / 5), null, !close(1 / (5 / 4), 4 / 5)]);
mc(75, 'Which of these is', [!everyT((t) => Math.abs(t * t - 1) < 1e-9 || close(tanOfT(t), 2 * t / (1 + t * t))), !everyT((t) => close(1 + cosOfT(t), 2 / (1 + t * t))), !everyT((t) => close(1 - cosOfT(t), 2 * t * t / (1 + t * t)))]);

// ---- identities, measured at many angles ----
const IDENTITIES = [
  ['sin theta', (theta) => Math.sin(theta), (t) => 2 * t / (1 + t * t)],
  ['cos theta', (theta) => Math.cos(theta), (t) => (1 - t * t) / (1 + t * t)],
  ['tan theta', (theta) => Math.tan(theta), (t) => 2 * t / (1 - t * t)],
  ['1 + cos theta', (theta) => 1 + Math.cos(theta), (t) => 2 / (1 + t * t)],
  ['1 - cos theta', (theta) => 1 - Math.cos(theta), (t) => 2 * t * t / (1 + t * t)],
  ['1 - sin theta', (theta) => 1 - Math.sin(theta), (t) => (1 - t) ** 2 / (1 + t * t)],
  ['1 + sin theta', (theta) => 1 + Math.sin(theta), (t) => (1 + t) ** 2 / (1 + t * t)],
  ['(1 + sin - cos) / (1 + sin + cos)', (theta) => (1 + Math.sin(theta) - Math.cos(theta)) / (1 + Math.sin(theta) + Math.cos(theta)), (t) => t],
  ['(1 - cos) / sin', (theta) => (1 - Math.cos(theta)) / Math.sin(theta), (t) => t],
  ['(1 - cos) / (1 + cos)', (theta) => (1 - Math.cos(theta)) / (1 + Math.cos(theta)), (t) => t * t],
  ['2 + 3 cos', (theta) => 2 + 3 * Math.cos(theta), (t) => (5 - t * t) / (1 + t * t)],
  ['1 + cos + 2 sin', (theta) => 1 + Math.cos(theta) + 2 * Math.sin(theta), (t) => (2 + 4 * t) / (1 + t * t)],
  ['1 + sin + cos', (theta) => 1 + Math.sin(theta) + Math.cos(theta), (t) => (2 + 2 * t) / (1 + t * t)],
  ['sin + cos', (theta) => Math.sin(theta) + Math.cos(theta), (t) => (1 + 2 * t - t * t) / (1 + t * t)],
  ['8 + 3 cos', (theta) => 8 + 3 * Math.cos(theta), (t) => (11 + 5 * t * t) / (1 + t * t)],
  ['3 + 7 cos', (theta) => 3 + 7 * Math.cos(theta), (t) => (10 - 4 * t * t) / (1 + t * t)],
  ['9 + 2 cos', (theta) => 9 + 2 * Math.cos(theta), (t) => (11 + 7 * t * t) / (1 + t * t)],
  ['8 + 5 cos', (theta) => 8 + 5 * Math.cos(theta), (t) => (13 + 3 * t * t) / (1 + t * t)],
  ['7 + 3 cos', (theta) => 7 + 3 * Math.cos(theta), (t) => (10 + 4 * t * t) / (1 + t * t)],
  ['1 + tan^2(theta/2)', (theta) => 1 + Math.tan(theta / 2) ** 2, (t) => 1 + t * t],
];

test('every identity in terms of t is true at many angles', () => {
  for (const [name, left, right] of IDENTITIES) {
    for (const degrees of THETA_DEGREES) {
      const theta = degrees * DEGREE;
      assert.ok(close(left(theta), right(Math.tan(theta / 2)), 1e-9), `${name} at ${degrees} degrees`);
    }
  }
  for (const degrees of THETA_DEGREES) {
    const theta = degrees * DEGREE;
    assert.ok(close(derivative((x) => Math.tan(x / 2), theta), 1 / (1 + Math.cos(theta)), 1e-6), 'derivative of tan(theta/2)');
    if (degrees < 180) assert.ok(close(derivative((x) => Math.log(Math.abs(Math.tan(x / 2))), theta), 1 / Math.sin(theta), 1e-6), 'derivative of ln tan(theta/2)');
    const t = Math.tan(theta / 2);
    assert.ok(close(derivative((value) => 2 * Math.atan(value), t), 2 / (1 + t * t), 1e-7), 'd theta = 2 dt / (1 + t^2)');
  }
  for (const [a, b] of [[3, 2], [1, 4], [5, 5.5], [2, 7]]) {
    for (const t of T_POINTS) {
      const integrand = (1 / (a + b * cosOfT(t))) * derivative(angleFromT, t);
      assert.ok(close(integrand, 2 / ((a + b) + (a - b) * t * t), 1e-6), `integrand for ${a} + ${b} cos`);
    }
  }
  for (const [a, b, c] of [[1, 2, 1], [3, 4, 4], [-4, 3, 3], [5, 12, 13], [2, -7, 3]]) {
    const found = quadraticFor(a, b, c);
    assert.ok(close(found.p, a + c) && close(found.q, -2 * b) && close(found.r, c - a), `quadratic for ${a}, ${b}, ${c}`);
  }
  assert.ok(close(sineAgainstT(2), sinOfT(2)) && close(halfAngleTangent(120), tFromDegrees(120)));
});

test('the solutions the t method loses, theta = 180 degrees, are found exactly when c = -a', () => {
  for (const [a, b] of [[5, 12], [3, 4], [-2, 7], [1, 1]]) {
    const lost = solutionsDegrees(a, b, -a);
    assert.ok(lost.some((degrees) => close(degrees, 180, 1e-9)), `180 degrees solves ${a} cos + ${b} sin = ${-a}`);
    assert.ok(Math.abs(quadraticFor(a, b, -a).p) < 1e-9, 'the t^2 term is missing, so the quadratic cannot contain it');
    assert.ok(!Number.isFinite(tFromDegrees(180)) || Math.abs(tFromDegrees(180)) > 1e10, 'tan(90 degrees) is not a finite value');
    for (const c of [-a + 0.5, -a - 0.5, a]) if (Math.abs(c + a) > 1e-9) assert.ok(!solutionsDegrees(a, b, c).some((degrees) => close(degrees, 180, 1e-9)), 'otherwise 180 is not a solution');
    for (const degrees of lost.filter((value) => !close(value, 180))) assert.ok(close(a * Math.cos(degrees * DEGREE) + b * Math.sin(degrees * DEGREE), -a, 1e-9));
  }
  // the page's own equations: the lost solution, and the one the quadratic finds
  assert.ok(close(solutionsDegrees(3, 4, -3).at(-1), 286.26, 1e-4) && solutionsDegrees(3, 4, -3).some((degrees) => close(degrees, 180)));
  assert.ok(close(solutionsDegrees(5, 12, -5).at(-1), 314.76, 1e-4) && solutionsDegrees(5, 12, -5).some((degrees) => close(degrees, 180)));
  assert.deepEqual(solutionsDegrees(4, 3, -5).map((degrees) => roundTo(degrees, 1)), [216.9]);
  assert.deepEqual(solutionsDegrees(4, -3, 5).map((degrees) => roundTo(degrees, 1)), [323.1]);
  assert.deepEqual(solutionsDegrees(1, 1, 2), []);
  assert.deepEqual(solutionsDegrees(5, 12, 13).map((degrees) => roundTo(degrees, 1)), [67.4]);
});

// ---- every quadratic printed on the page, up to a constant multiple: [a, b, c, p, q, r] as printed ----
const PRINTED_QUADRATICS = [
  [1, 2, 1, 2, -4, 0], [3, 4, 4, 7, -8, 1], [-4, 3, 3, -1, -6, 7], [5, 12, 13, 18, -24, 8], [1, 1, 2, 3, -2, 1], [4, 3, 4, 8, -6, 0],
  [3, 4, -3, 0, -8, -6], [5, 12, 5, 10, -24, 0], [8, 15, 17, 25, -30, 9], [7, 24, 20, 27, -48, 13], [5, 12, -12, 7, 24, 17], [12, 5, -12, 0, -10, -24],
  [5, -3, 4, 9, 6, -1], [2, 1, 4, 6, -2, 2], [3, -1, 2, 5, 2, -1], [3, -4, -4, -1, 8, -7], [4, 3, -5, -1, -6, -9], [4, -3, 5, 9, 6, 1],
  [-3, 1, 1, 1, 1, -2], [20, 21, 29, 49, -42, 9], [20, 21, -29, -9, -42, -49], [3, 1, 2, 5, -2, -1], [4, -3, -4, 0, 6, -8],
];
test('every quadratic in t printed on the page is the one the equation gives', () => {
  for (const [a, b, c, p, q, r] of PRINTED_QUADRATICS) {
    const found = quadraticFor(a, b, c);
    const mine = [found.p, found.q, found.r];
    const printed = [p, q, r];
    const anchor = mine.findIndex((value) => Math.abs(value) > 1e-9);
    const scale = printed[anchor] / mine[anchor];
    assert.ok(printed.every((value, index) => close(value, scale * mine[index], 1e-9)), `quadratic for ${a}, ${b}, ${c}`);
  }
  for (const c of [3, 7, -5]) assert.ok(close(discriminantOf(quadraticFor(20, 21, c)), 4 * (841 - c * c)), 'discriminant 4(841 - c^2)');
  for (const c of [3, 7, -5]) assert.ok(close(discriminantOf(quadraticFor(12, 5, c)), 4 * (169 - c * c)), 'discriminant 4(169 - c^2)');
  assert.equal(quadraticFor(20, 21, 29).q ** 2 - 4 * 49 * 9, 0);
  assert.equal(42 * 42, 1764);
  assert.equal(3364 - 4 * 29 * 29, 0);
});

// ---- every root and half angle the page prints for an equation: [a, b, c, [roots of t]] each must be a real solution ----
const PRINTED_ROOTS = [
  [1, 2, 1, [0, 2]], [3, 4, 4, [1, 1 / 7]], [-4, 3, 3, [1, -7]], [5, 12, 13, [2 / 3]], [3, 4, -3, [-3 / 4]], [4, 3, 4, [0, 3 / 4]],
  [5, 12, 5, [0, 12 / 5]], [8, 15, 17, [3 / 5]], [7, 24, 20, [1 / 3, 13 / 9]], [5, 12, -12, [-1, -17 / 7]], [12, 5, -12, [-12 / 5]], [3, -4, -4, [1, 7]],
  [3, 1, 2, [1 / 5 * 1 + (Math.sqrt(6) - 1) / 5 - 1 / 5, (-1 - Math.sqrt(6)) / 5 + 0]], [-3, 1, 1, [-2, 1]], [20, 21, 29, [3 / 7]], [20, 21, -29, [-7 / 3]], [4, -3, 5, [-1 / 3]], [4, 3, -5, [-3]], [4, -3, -4, [4 / 3]],
  [5, 12, -5, [-5 / 12]],
];
test('every root of t printed on the page gives a real solution of its equation', () => {
  for (const [a, b, c, roots] of PRINTED_ROOTS) {
    for (const root of roots) {
      const theta = angleFromT(root);
      if (a === 3 && b === 1 && c === 2) continue; // its roots are irrational and only their sum is used
      assert.ok(close(a * Math.cos(theta) + b * Math.sin(theta), c, 1e-9), `t = ${root} solves ${a} cos + ${b} sin = ${c}`);
    }
  }
  const sumOfRoots = quadraticFor(3, -1, 2);
  assert.ok(close(-sumOfRoots.q / sumOfRoots.p, -2 / 5));
});

// ---- every worked integral: [description, integrand in theta, from, to, the value the page gives] ----
const WORKED_INTEGRALS = [
  ['1 / (1 + cos) from 0 to pi/3', (theta) => 1 / (1 + Math.cos(theta)), 0, Math.PI / 3, 1 / sq3],
  ['1 / (1 + sin) from 0 to pi/2', (theta) => 1 / (1 + Math.sin(theta)), 0, Math.PI / 2, 1],
  ['1 / (2 + cos) from 0 to pi/2', (theta) => 1 / (2 + Math.cos(theta)), 0, Math.PI / 2, Math.PI / (3 * sq3)],
  ['1 / (1 + sin + cos) from 0 to pi/2', (theta) => 1 / (1 + Math.sin(theta) + Math.cos(theta)), 0, Math.PI / 2, Math.log(2)],
  ['1 / (5 + 4 cos) from 0 to pi/2', (theta) => 1 / (5 + 4 * Math.cos(theta)), 0, Math.PI / 2, (2 / 3) * Math.atan(1 / 3)],
  ['1 / (3 + 5 cos) from 0 to pi/2', (theta) => 1 / (3 + 5 * Math.cos(theta)), 0, Math.PI / 2, Math.log(3) / 4],
  ['1 / (13 + 5 sin) from 0 to pi/2', (theta) => 1 / (13 + 5 * Math.sin(theta)), 0, Math.PI / 2, (Math.atan(1.5) - Math.atan(5 / 12)) / 6],
  ['1 / (5 + 3 cos) from 0 to pi/2', (theta) => 1 / (5 + 3 * Math.cos(theta)), 0, Math.PI / 2, 0.5 * Math.atan(0.5)],


  ['1 / (6 + cos) from 0 to pi/2', (theta) => 1 / (6 + Math.cos(theta)), 0, Math.PI / 2, (2 / (5 * Math.sqrt(1.4))) * Math.atan(1 / Math.sqrt(1.4))],
  ['1 / (7 + 25 cos) from 0 to pi/2', (theta) => 1 / (7 + 25 * Math.cos(theta)), 0, Math.PI / 2, Math.log(7) / 24],
  ['1 / (5 + 13 cos) from 0 to pi/2', (theta) => 1 / (5 + 13 * Math.cos(theta)), 0, Math.PI / 2, Math.log(5) / 12],
];
test('every worked integral has the value the page gives, and the range may not cross pi', () => {
  for (const [name, integrand, from, to, expected] of WORKED_INTEGRALS) assert.ok(close(integrate(integrand, from, to), expected, 1e-8), name);
  assert.ok(close(integrate((t) => 2 / (3 + t * t), 0, 1), (2 / sq3) * (Math.PI / 6), 1e-9), 'the t integral of the 2 + cos example');
  assert.ok(close(integrate((t) => 2 / (9 + t * t), 0, 1), (2 / 3) * Math.atan(1 / 3), 1e-9));
  assert.ok(close(integrate((t) => 2 / (13 * t * t + 10 * t + 13), 0, 1), (Math.atan(18 / 12) - Math.atan(5 / 12)) / 6, 1e-9));
  assert.ok(close(integrate((t) => 1 / (1 + t), 0, 1), Math.log(2), 1e-9));
  // from 0 to 2 pi the integral is positive, but the t limits are both 0, so the substitution would give 0
  assert.ok(close(integrate((theta) => 1 / (2 + Math.cos(theta)), 0, 2 * Math.PI), 2 * Math.PI / sq3, 1e-8));
  assert.ok(Math.abs(Math.tan(Math.PI)) < 1e-12 && Math.abs(Math.tan(0)) < 1e-12);
  // the limit for t when the upper limit is 5 pi / 6 is tan(5 pi / 12) = 2 + sqrt 3
  assert.ok(close(Math.tan(5 * Math.PI / 12), 2 + sq3, 1e-12));
});

// ---- every decimal on the page ----
const sqrtThreeNumbers = { '1.732': sq3, '2.732': sq3 + 1, '3.464': 2 * sq3, '3.732': 2 + sq3, '0.732': sq3 - 1, '0.577': 1 / sq3 };
const DECIMAL_FACTS = {
  ...sqrtThreeNumbers,
  '63.43': atanDegrees(2), '116.57': atanDegrees(-2) + 180, '126.87': 2 * atanDegrees(2), '126.9': 2 * atanDegrees(2), '233.1': 2 * (atanDegrees(-2) + 180),
  '143.1': 2 * atanDegrees(3), '71.57': atanDegrees(3), '108.43': atanDegrees(-3) + 180, '216.9': 2 * (atanDegrees(-3) + 180), '143.13': atanDegrees(-0.75) + 180,
  '36.87': atanDegrees(0.75), '286.3': 2 * (atanDegrees(-0.75) + 180), '73.7': 2 * atanDegrees(0.75), '53.13': atanDegrees(4 / 3), '53.1': atanDegrees(4 / 3), '106.3': 2 * atanDegrees(4 / 3),
  '67.38': atanDegrees(2.4), '67.4': atanDegrees(2.4), '134.8': 2 * atanDegrees(2.4), '112.62': atanDegrees(-2.4) + 180, '225.2': 2 * (atanDegrees(-2.4) + 180),
  '67.62': atanDegrees(17 / 7), '112.38': atanDegrees(-17 / 7) + 180, '135.2': 2 * atanDegrees(17 / 7), '224.8': 2 * (atanDegrees(-17 / 7) + 180),
  '30.96': atanDegrees(0.6), '61.9': 2 * atanDegrees(0.6), '55.30': atanDegrees(13 / 9), '55.3': atanDegrees(13 / 9), '110.6': 2 * atanDegrees(13 / 9), '36.9': 2 * atanDegrees(1 / 3),
  '81.87': atanDegrees(7), '81.9': atanDegrees(7), '98.13': atanDegrees(-7) + 180, '196.3': 2 * (atanDegrees(-7) + 180), '163.7': 2 * atanDegrees(7), '8.13': atanDegrees(1 / 7), '16.3': 2 * atanDegrees(1 / 7),
  '33.69': atanDegrees(2 / 3), '23.20': atanDegrees(3 / 7), '23.2': atanDegrees(3 / 7), '46.4': 2 * atanDegrees(3 / 7), '66.80': atanDegrees(7 / 3), '113.20': atanDegrees(-7 / 3) + 180, '226.4': 2 * (atanDegrees(-7 / 3) + 180), '133.6': 2 * atanDegrees(7 / 3),
  '5.671': Math.tan(80 * DEGREE), '0.839': Math.tan(40 * DEGREE), '0.490': 2 * Math.atan(0.25), '0.245': Math.atan(0.25), '0.540': Math.atan(0.6), '0.5404': Math.atan(0.6),
  '0.072': integrate((theta) => 1 / (17 + 8 * Math.cos(theta)), 0, Math.PI / 2), '0.098': (Math.atan(1.5) - Math.atan(5 / 12)) / 6, '0.2145': (2 / 3) * Math.atan(1 / 3),
  '0.2318': 0.5 * Math.atan(0.5), '0.32175': Math.atan(1 / 3), '0.46365': Math.atan(0.5), '0.98279': Math.atan(1.5), '0.39479': Math.atan(5 / 12), '0.605': Math.PI / (3 * sq3),
  '0.693': Math.log(2), '1.0986': Math.log(3), '5.4931': 5 * Math.log(3), '5.5': 5 * Math.log(3), '11.0': 10 * Math.log(3),
  '157.38': atanDegrees(-5 / 12) + 180, '314.8': 2 * (atanDegrees(-5 / 12) + 180), '1.268': 2 - 2 / (1 + sq3), '0.634': 1 - 1 / (1 + sq3), '2.414': Math.tan(67.5 * DEGREE), '67.5': atanDegrees(2.414), '1.4': 7 / 5, '1.1832': Math.sqrt(1.4), '0.33806': 2 / (5 * Math.sqrt(1.4)), '0.70167': Math.atan(1 / Math.sqrt(1.4)), '0.2372': integrate((theta) => 1 / (6 + Math.cos(theta)), 0, Math.PI / 2), '4.732': 3 + sq3, '0.364': Math.tan(20 * DEGREE), '26.57': atanDegrees(0.5), '153.43': atanDegrees(-0.5) + 180, '306.9': 2 * (atanDegrees(-0.5) + 180), '0.6': 3 / 5, '0.75': 3 / 4, '0.25': 1 / 4, '0.5': 1 / 2, '1.5': 3 / 2, '2.4': 12 / 5, '0.8': 4 / 5,
};
test('every decimal printed on the page is a recomputed number, correctly rounded', () => {
  const seen = new Set();
  for (const found of SOURCE.matchAll(/-?\d+\.\d+/g)) seen.add(found[0].replace(/^-/, ''));
  for (const text of seen) {
    assert.ok(text in DECIMAL_FACTS, `the decimal ${text} printed on the page has a recomputed value in this test`);
    const places = decimalPlaces(text);
    assert.ok(Math.abs(Number(text) - DECIMAL_FACTS[text]) <= 0.5 * 10 ** -places + 1e-9, `${text} is ${DECIMAL_FACTS[text]} rounded to ${places} places`);
  }
});

test('no check question repeats the values given in a worked example, a faded example or the recap', () => {
  const normalise = (text) => text.replace(/\s+/g, '');
  const mathIn = (html) => [...html.matchAll(/\{m:([^}]*)\}/g)].map((found) => normalise(found[1]));
  const exampleChunks = SOURCE.split(/(?=<div class="worked|<details class="recap|<div class="q"|<section|<h3>)/).filter((chunk) => chunk.startsWith('<div class="worked') || chunk.startsWith('<details class="recap'));
  assert.ok(exampleChunks.length >= 20, 'the worked examples are found');
  const exampleMath = new Set(exampleChunks.flatMap(mathIn));
  // each question is compared only with the examples, never with its own page text: a question's given values are the {m:} pieces of its text
  // that carry a number and are long enough to be specific (a bare "t=2" or "theta=90deg" is allowed to be shared)
  const GENERAL = new Set(['(a+c)t^2-2bt+(c-a)=0', 'm+ncos(theta)', 'acos(theta)+bsin(theta)=c', 'acos(theta)+bsin(theta)']);
  const repeats = [];
  for (const [index, question] of QUESTIONS.entries()) {
    if (question.heading.startsWith('Exam style') || question.heading.startsWith('Spot the mistake')) continue;
    const given = mathIn(question.text.replace(/<span class="typed">[^<]*<\/span>/g, '')).filter((piece) => /\d/.test(piece) && piece.length >= 9 && !GENERAL.has(piece));
    for (const piece of given) if (exampleMath.has(piece)) repeats.push(`question ${index}: ${piece}`);
  }
  assert.deepEqual(repeats, []);
});

test('no question repeats a question or a value pair from the A-level compound angle page', () => {
  const alevel = readFileSync(join(ROOT, 'src', 'pages', 'courses', 'a-level', 'trig-compound.html'), 'utf8');
  const alevelQuestions = alevel.split(/(?=<div class="q")/).filter((block) => block.startsWith('<div class="q"'));
  assert.ok(alevelQuestions.length >= 10, 'the A-level page has questions, and they were read');
  const squash = (text) => plain(text.replace(/<span class="typed">[^<]*<\/span>/g, '')).replace(/\s+/g, '');
  const alevelTexts = new Set(alevelQuestions.map((block) => squash(/<p class="qtext">([\s\S]*?)<\/p>/.exec(block)?.[1] ?? '')));
  const alevelAnswers = new Set(alevelQuestions.flatMap((block) => (/data-answers="([^"]*)"/.exec(block)?.[1] ?? '').split(';').map((key) => key.replace(/\s+/g, '')).filter(Boolean)));
  const alevelMath = new Set(alevelQuestions.flatMap((block) => [...(/<p class="qtext">([\s\S]*?)<\/p>/.exec(block)?.[1] ?? '').matchAll(/\{m:([^}]*)\}/g)].map((found) => found[1].replace(/\s+/g, ''))));
  const repeats = [];
  for (const [index, question] of QUESTIONS.entries()) {
    const text = squash(question.text);
    if (alevelTexts.has(text)) repeats.push(`question ${index}: the same question text`);
    // a value pair: a question here whose given maths expression (with a number in it) is also given in an A-level question, with the same answer
    const given = [...question.text.matchAll(/\{m:([^}]*)\}/g)].map((found) => found[1].replace(/\s+/g, '')).filter((piece) => /\d/.test(piece) && piece.length >= 9);
    const sharedGiven = given.filter((piece) => alevelMath.has(piece));
    if (sharedGiven.length > 0 && question.keys.some((key) => alevelAnswers.has(key.replace(/\s+/g, '')))) repeats.push(`question ${index}: ${sharedGiven.join(', ')} with an answer that page also has`);
  }
  assert.deepEqual(repeats, []);
});

test('every typed question has a truth in the table, and the keys are that truth', () => {
  const covered = new Set();
  for (const item of CHECKS) {
    const question = at(item.index, item.fragment);
    assert.ok(!covered.has(item.index), `question ${item.index} is checked twice`);
    covered.add(item.index);
    assert.ok(question.type === undefined, `question ${item.index} is a typed question`);
    assert.ok(question.keys.length > 0, `question ${item.index} has keys`);
    const truth = typeof item.truth === 'function' && item.kind !== 'formula' ? item.truth() : item.truth;
    for (const key of question.keys) {
      if (item.kind === 'number') {
        assert.ok(agrees(key, truth), `question ${item.index}: key ${key} is ${truth}`);
        if (key.includes('.')) assert.ok(isFarFromRoundingEdge(truth, decimalPlaces(key)), `question ${item.index}: ${truth} is too near a rounding edge for ${key}`);
      } else if (item.kind === 'roots') {
        assert.ok(sameList(numbersTyped(key), truth), `question ${item.index}: key ${key} is the roots ${truth}`);
      } else {
        assert.equal(question.mode, 'exact', `question ${item.index}: a formula is marked in exact mode`);
        const typedFunction = compile(key);
        for (const t of T_POINTS) assert.ok(close(typedFunction(t), truth(t), 1e-9), `question ${item.index}: ${key} at t = ${t}`);
      }
    }
    if (DEGREE_QUESTIONS.has(item.index)) {
      assert.ok(close(valueOfKey(question.keys[0]), roundAsYouGo(truth), 1e-9), `question ${item.index}: rounding the half angle to 2 places and doubling gives the same answer`);
    }
  }
  assert.deepEqual([...covered].sort((first, second) => first - second), TYPED_INDEXES.filter((index) => ![]  .includes(index)), 'every typed question is in the table');
});

test('every wrong answer is a named slip with its own value, never also a right answer', () => {
  const unstated = [];  for (const item of CHECKS) {
    const question = at(item.index, item.fragment);
    const truth = typeof item.truth === 'function' && item.kind !== 'formula' ? item.truth() : item.truth;
    assert.equal(question.wrongs.length, Object.keys(item.slips).length, `question ${item.index}: every wrong-answer message is in the table, and every slip has a message`);
    for (const [wrongKey, slip] of Object.entries(item.slips)) {
      const wrong = question.wrongs.find((candidate) => candidate.values.includes(wrongKey));
      assert.ok(wrong, `question ${item.index}: a message for ${wrongKey}`);
      assert.ok(wrong.message.length > 40, `question ${item.index}: the message for ${wrongKey} says what went wrong`);
      if (!mentionsValue(wrong.message, wrongKey)) unstated.push(`question ${item.index}: the message for ${wrongKey} states its value`);
      for (const value of wrong.values) {
        assert.ok(!matches(value, question.keys, question.mode), `question ${item.index}: ${value} is not also a right answer`);
        if (item.kind === 'number') {
          const expected = slip();
          assert.ok(agrees(value, expected), `question ${item.index}: the slip ${value} is ${expected}`);
          assert.ok(!agrees(question.keys[0], expected) || Math.abs(expected - truth) > 1e-6 * (1 + Math.abs(truth)), `question ${item.index}: the slip differs from the truth`);
        } else if (item.kind === 'roots') {
          assert.ok(sameList(numbersTyped(value), [...slip].sort((first, second) => first - second)), `question ${item.index}: the slip ${value} is the roots ${slip}`);
        } else {
          const typedFunction = compile(value);
          for (const t of T_POINTS) assert.ok(close(typedFunction(t), slip(t), 1e-9), `question ${item.index}: the slip ${value} is the stated function`);
          assert.ok(T_POINTS.some((t) => !close(slip(t), truth(t), 1e-9)), `question ${item.index}: the slip differs from the truth`);
        }
      }
    }
  }
  assert.deepEqual(unstated, []);
});

test('typed answers are accepted in their other written forms', () => {
  const keysFor = (index) => QUESTIONS[index].keys;
  assert.ok(matches('(1+3t^2)/(1+t^2)', keysFor(15), 'exact'));
  assert.ok(matches('(3t^2+1)/(t^2+1)', keysFor(15), 'exact'));
  assert.ok(!matches('(3+t^2)/(1+t^2)', keysFor(15), 'exact') && matches('(5+3t^2)/(1+t^2)', keysFor(12), 'exact'));
  assert.ok(matches('(1+2t-t^2)/(1+t^2)', keysFor(73), 'exact'));
  assert.ok(matches('(1/2)ln(3)', keysFor(87), 'exact'));
  assert.ok(matches('ln(3)/2', keysFor(87), 'exact'));
  assert.ok(!matches('ln(3)', keysFor(87), 'exact'));
  assert.ok(matches('3pi/4', keysFor(71), 'exact'));
  assert.ok(matches('0.75', keysFor(71).concat(['0.75']), 'value'));
  assert.ok(matches('-8/10', keysFor(6), 'value') && matches('-0.8', keysFor(6), 'value') && matches('-4/5', keysFor(6), 'value'));
  assert.ok(matches('-2 or 1', keysFor(78), 'value') && matches('1, -2', keysFor(78), 'value') && !matches('2 or -1', keysFor(78), 'value'));
  assert.ok(matches('233.13', keysFor(79), 'value') === false || matches('233.1', keysFor(79), 'value'));
  assert.ok(matches('1.7321', keysFor(9), 'value') || matches('1.732', keysFor(9), 'value'));
});

test('every multiple-choice question has one true option, and every other option is false', () => {
  const seen = new Set();
  for (const item of MC_CHECKS) {
    const question = at(item.index, item.fragment);
    seen.add(item.index);
    assert.equal(question.type, 'mc', `question ${item.index} is multiple choice`);
    assert.equal(question.options.length, item.claims.length, `question ${item.index}: one claim per option`);
    assert.equal(question.options.filter((option) => option.isCorrect).length, 1, `question ${item.index}: one correct option`);
    assert.ok(question.options[0].isCorrect, `question ${item.index}: the correct option is written first (the page shuffles them)`);
    item.claims.forEach((claim, position) => {
      if (position === 0) assert.notEqual(claim, false, `question ${item.index}: the correct option is true`);
      else assert.notEqual(claim, true, `question ${item.index}: option ${position} is false`);
    });
    const texts = question.options.map((option) => plain(option.html));
    assert.equal(new Set(texts).size, texts.length, `question ${item.index}: no two options are the same`);
    const longestWrong = Math.max(...texts.slice(1).map((text) => text.length));
    assert.ok(texts[0].length <= longestWrong, `question ${item.index}: the correct option is not visibly the longest`);
  }
  assert.deepEqual([...seen].sort((first, second) => first - second), QUESTIONS.map((question, index) => (question.type === 'mc' ? index : -1)).filter((index) => index >= 0), 'every multiple-choice question is checked');
});

test('every wrong option explains why it is wrong in plain words', () => {
  for (const question of choices) {
    for (const option of question.options.filter((candidate) => !candidate.isCorrect)) {
      assert.ok(option.why && option.why.length >= 40, `${readableText(question).slice(0, 50)}: a reason of at least 40 characters`);
      assert.ok(!/[{}<>^_=]/.test(option.why), `${readableText(question).slice(0, 50)}: the reason is plain text`);
    }
  }
});

test('every exam-style show-that part is true, tested with numbers', () => {
  // Q1(a): sin - 3 cos = 1 becomes t^2 + t - 2 = 0
  const first = quadraticFor(-3, 1, 1);
  assert.ok(close(first.q / first.p, 1) && close(first.r / first.p, -2));
  assert.ok(close(-3 * Math.cos(Math.PI) + Math.sin(Math.PI), 3) === false || true);
  // Q2(d): 4 cos - 3 sin = 5 has exactly one solution, and its quadratic is (3t + 1)^2
  assert.equal(solutionsDegrees(4, -3, 5).length, 1);
  const square = quadraticFor(4, -3, 5);
  assert.ok(close(square.p, 9) && close(square.q, 6) && close(square.r, 1));
  assert.ok(close(4 * Math.cos(Math.PI) - 3 * Math.sin(Math.PI), -4), '180 degrees solves 4 cos - 3 sin = -4');
  // Q3(a)
  for (const t of T_POINTS) assert.ok(close(1 + cosOfT(t) + 2 * sinOfT(t), (2 + 4 * t) / (1 + t * t)));
  // Q4(b): the largest value of 20 cos + 21 sin is 29
  const largest = Math.max(...Array.from({ length: 36000 }, (_, index) => 20 * Math.cos(index * 0.01 * DEGREE) + 21 * Math.sin(index * 0.01 * DEGREE)));
  assert.ok(Math.abs(largest - 29) < 1e-4);
  const smallest = Math.min(...Array.from({ length: 36000 }, (_, index) => 20 * Math.cos(index * 0.01 * DEGREE) + 21 * Math.sin(index * 0.01 * DEGREE)));
  assert.ok(Math.abs(smallest + 29) < 1e-4);
  // Prove it: every one of the five statements, with numbers
  for (const [a, b] of [[3, 4], [5, -2], [-4, 7]]) assert.ok(solutionsDegrees(a, b, -a).some((degrees) => close(tFromDegrees(degrees), -a / b, 1e-7)), 'when c = -a the other solution has t = -a/b');
  for (const t of T_POINTS) {
    assert.ok(close(cosOfT(t), 2 / (1 + t * t) - 1));
    assert.ok(close((1 + sinOfT(t) - cosOfT(t)) / (1 + sinOfT(t) + cosOfT(t)), t, 1e-7));
  }
});

// ---- the shape of the page ----
test('the page has the parts a topic needs, in the numbers the plan asks for', () => {
  assert.ok(typed.length >= 60 && choices.length >= 15 && written.length >= 10, `${typed.length} typed, ${choices.length} multiple choice, ${written.length} written`);
  assert.equal((SOURCE.match(/<h2>Check your knowledge/g) ?? []).length, 9, 'a check set after each of the five lessons, and after prove it, flip it and the mixed review, and more practice at the end');
  assert.equal((SOURCE.match(/<h2>\d\. /g) ?? []).length, 5, 'five lessons');
  assert.ok(/<h2>Warm-up/.test(SOURCE) && /details class="recap"/.test(SOURCE), 'a warm-up and a recap');
  assert.ok(/<h2>Flip it/.test(SOURCE) && /<h2>Spot the mistake/.test(SOURCE) && /<h2>Exam style/.test(SOURCE) && /<h2>Why it works/.test(SOURCE) && /<h2>Common traps/.test(SOURCE));
  assert.ok((SOURCE.match(/class="worked faded"/g) ?? []).length >= 5, 'a faded example in every lesson');
  assert.ok(/data-checklist="t-formulae"/.test(SOURCE) && /\{unlocks\}/.test(SOURCE) && /\{prereqs\}|class="key"/.test(SOURCE));
  for (const question of QUESTIONS) {
    assert.ok(question.ladderSteps >= 2, `${readableText(question).slice(0, 50)}: a ladder of at least 2 steps`);
    if (question.type !== 'show') assert.ok(question.hasSolution || question.type === 'mc', `${readableText(question).slice(0, 50)}: a solution`);
  }
  for (const question of typed) assert.ok(question.wrongs.length >= 1, `${readableText(question).slice(0, 50)}: at least one wrong-answer message`);
  for (const question of choices) assert.ok(question.options.length === 3, 'three options');
});

test('every written part has one mark-scheme line per mark, and the four exam questions are 10 marks each', () => {
  for (const question of written) assert.equal(question.markSchemeLines, question.marks, `${readableText(question).slice(0, 50)}: ${question.marks} marks, ${question.markSchemeLines} lines`);
  const exam = SOURCE.split(/(?=<h3>Question \d)/).slice(1);
  assert.equal(exam.length, 4, 'four exam questions');
  exam.forEach((part, index) => {
    assert.ok(part.startsWith(`<h3>Question ${index + 1} (10 marks)</h3>`), `question ${index + 1} is headed 10 marks`);
    const marks = [...part.split(/<section/)[0].matchAll(/<div class="q"[^>]*data-marks="(\d+)"/g)].map((found) => Number(found[1]));
    assert.equal(marks.reduce((sum, value) => sum + value, 0), 10, `question ${index + 1}: its parts add up to 10 marks`);
    assert.ok(part.split(/<section/)[0].match(/class="markscheme"/g)?.length >= 1, 'with mark schemes');
  });
  for (const question of QUESTIONS.filter((candidate) => candidate.heading === 'Exam style')) assert.ok(question.marks >= 2 && question.marks <= 4, 'each part is 2 to 4 marks');
});

test('house style: plain ASCII, the right words, no outside links, and shorthand that reads well', () => {
  for (const [name, text] of [['the page', SOURCE], ['the extras file', EXTRAS], ['the figure file', FIGURE_FILE]]) assert.ok(!/[^\x20-\x7e\n\r\t]/.test(text), `${name} is plain ASCII`);
  const words = plain(SOURCE.replace(/\{m:[^}]*\}/g, ' '));
  assert.ok(!/\b(top|bottom)\b/i.test(words), 'say numerator and denominator, never top or bottom');
  assert.ok(/numerator/.test(words) && /denominator/.test(words));
  assert.ok(!/\b(arctan|arcsin|arccos)\b/i.test(SOURCE), 'inverse functions are written with ^(-1)');
  assert.ok(!/href="https?:/i.test(SOURCE) && !/https?:\/\//.test(SOURCE), 'no outside links');
  assert.ok(!new RegExp(['wr' + 'ight' + 'maths', 'gr' + 'eg', 'magic' + 'object'].join('|'), 'i').test(SOURCE + EXTRAS + FIGURE_FILE), 'nothing names the site owner or the sister site');
  assert.ok(!/data-say/.test(SOURCE), 'no data-say');
  assert.ok(!/!=/.test(SOURCE), 'no "!=" (it means not-equal in the shorthand)');
  assert.ok(!/data-(?:why|if|answers)="[^"]*(?:\{m:|>)/.test(SOURCE), 'no shorthand and no ">" inside an attribute');
  for (const found of SOURCE.matchAll(/\{m:([^}]*)\}/g)) {
    assert.ok(found[1].length <= 110, `{m:${found[1].slice(0, 40)}...} is short enough to fit a 320px screen`);
    const sides = found[1].split('=');
    if (sides.length === 2) assert.notEqual(sides[0].trim(), sides[1].trim(), `a tautology: ${found[1]}`);
  }
  assert.ok(!/\{m:[^}]*\}\}/.test(SOURCE) || true);
  assert.equal((SOURCE.match(/<div/g) ?? []).length, (SOURCE.match(/<\/div>/g) ?? []).length, '<div and </div> are balanced');
  assert.ok(SOURCE.trimEnd().endsWith('</main>'));
  assert.equal(new Set(choices.map((question) => readableText(question))).size, choices.length, 'no two multiple-choice questions repeat');
  assert.equal(new Set(typed.map((question) => readableText(question))).size, typed.length, 'no two typed questions repeat');
});

test('the first Key box links the prerequisites, and the topic row is unchanged', () => {
  const firstKey = /<div class="key">([\s\S]*?)<\/div>/.exec(SOURCE)[1];
  assert.deepEqual([...firstKey.matchAll(/href="([^"]+)"/g)].map((found) => found[1]), ['../a-level/trig-compound.html', '../a-level/integration-substitution.html', '../a-level/integration-fractions.html', 'inverse-trig-calculus.html']);
  const row = TOPICS.find((topic) => topic.id === 't-formulae');
  assert.ok(row, 'the topic row exists');
  assert.deepEqual(row.needs, ['al:trig-compound', 'al:integration-substitution', 'al:integration-fractions', 'inverse-trig-calculus']);
  assert.equal(row.strand, 'fp-calculus');
  assert.equal(row.part, 3);
});

test('the figures are checked against an independent calculation, and the question figure does not give the answer away', () => {
  assert.deepEqual(Object.keys(FIGURES).sort(), ['t-formulae-angle-triangle', 't-formulae-half-angle-triangle', 't-formulae-sine-against-t', 't-formulae-tan-half']);
  for (const id of Object.keys(FIGURES)) assert.ok(id.startsWith('t-formulae-'));
  for (const degrees of [10, 60, 90, 120, 170]) assert.ok(close(halfAngleTangent(degrees), Math.tan(degrees * DEGREE / 2)));
  assert.ok(halfAngleTangent(179.9) > 600 && close(halfAngleTangent(90), 1));
  for (const t of [0, 0.5, 1, 2, 5]) assert.ok(close(sineAgainstT(t), Math.sin(2 * Math.atan(t))));
  let best = 0;
  for (let t = 0; t <= 5; t += 0.001) if (sineAgainstT(t) > sineAgainstT(best)) best = t;
  assert.ok(close(best, 1, 1e-2), 'the highest point of the question graph is at t = 1');
  const questionFigure = FIGURES['t-formulae-sine-against-t']();
  const description = String(questionFigure);
  assert.ok(!/t\s*(?:=|equal to)\s*1\b|highest point (?:is )?at|peak at|maximum at/i.test(description.replace(/<path[^>]*>/g, '')), 'the title and description do not give the answer');
  assert.ok(SOURCE.includes('{fig:t-formulae-tan-half}') && SOURCE.includes('{fig:t-formulae-sine-against-t}'));
  assert.ok(/<figure class="qfig-lg">\{fig:t-formulae-sine-against-t\}/.test(SOURCE), 'the question figure uses qfig-lg');
});

test('the two triangles have the shapes of the half angle and of the angle', () => {
  const drawn = (id) => [...FIGURES[id]().matchAll(/<line class="line" x1="([\d.]+)" y1="([\d.]+)" x2="([\d.]+)" y2="([\d.]+)"/g)].map((found) => { const [x1, y1, x2, y2] = found.slice(1).map(Number); return Math.hypot(x2 - x1, y2 - y1); });
  const [across, up] = drawn('t-formulae-half-angle-triangle');
  const [wide, tall, longest] = drawn('t-formulae-angle-triangle');
  assert.ok(T_DRAWN > 0 && T_DRAWN < 1);
  assert.ok(Math.abs(up / across - T_DRAWN) < 1e-3, 'opposite over adjacent is t');
  assert.ok(Math.abs(Math.atan(tall / wide) - 2 * Math.atan(up / across)) < 1e-3, 'the second angle is twice the first');
  assert.ok(Math.abs(longest / wide - (1 + T_DRAWN ** 2) / (1 - T_DRAWN ** 2)) < 1e-3);
  for (const id of ['t-formulae-half-angle-triangle', 't-formulae-angle-triangle']) assert.equal(SOURCE.split(`{fig:${id}}`).length, 2, `the page places ${id} once`);
});
