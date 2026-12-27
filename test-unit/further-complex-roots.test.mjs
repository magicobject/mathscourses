// Checks for the Further Pure "nth roots and roots of unity" page (src/pages/courses/further-pure/complex-roots.html)
// that a general test cannot make.
//
// Every typed answer is worked out again here from the number printed in the question (or read from the figure it shows),
// with a small complex-number calculator written for this file: Math.hypot and Math.atan2 for the modulus and the argument,
// Math.cos and Math.sin for e^(i theta), and repeated complex multiplication for a power (never de Moivre's theorem itself).
// A root is accepted only when raising it to the power n, by repeated multiplication, gives back the number it is a root of.
// The set of roots in a list answer is compared as a set, and it must have exactly n different members. It shares nothing with
// the book's answer checker, which is used only to READ the keys. A quadratic in z is worked out by putting numbers in for z.
// Every wrong answer that has its own message is checked to be the value its named slip gives (a root of the wrong number, the
// centre not added back, a turn of the wrong size, the wrong way round, a whole turn out, i squared taken as +1 ...), and that
// its message names that slip. Every equation written in the page's maths shorthand is read and added up again, and the facts the
// lessons state (n roots, equal spacing, the sum of the roots, the side and the area of the polygon, a product of distances)
// are checked with numbers.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { matches } from '../public/js/book-answer.mjs';
import { readComplexAnswer } from '../public/js/book-answer-complex.mjs';
import { assessModArg, readModArg, readModArgSettings } from '../public/js/book-answer-modarg.mjs';
import { FIGURES } from '../src/book/further/figures/complex-roots.mjs';
import { withoutPushIt } from './support/further-push-it.mjs';

const ROOT = join(import.meta.dirname, '..');
const SOURCE = withoutPushIt(readFileSync(join(ROOT, 'src', 'pages', 'courses', 'further-pure', 'complex-roots.html'), 'utf8')); // the optional "Push it!" questions are checked in further-push-it.test.mjs
const PI = Math.PI;
const TURN = 2 * PI;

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
    unit: read('data-angle-unit'),
    range: read('data-angle-range'),
    asks: read('data-asks'),
    wrongs: [...(/<ul class="wrong">([\s\S]*?)<\/ul>/.exec(block)?.[1] ?? '').matchAll(/<li data-if="([^"]*)">([\s\S]*?)<\/li>/g)].map((found) => ({ value: decode(found[1]).trim(), message: found[2] })),
    text: /<p class="qtext">([\s\S]*?)<\/p>/.exec(block)?.[1] ?? '',
    solution: /<div class="solution">([\s\S]*?)<\/div>\s*<\/div>\s*$|<div class="solution">([\s\S]*?)<\/div>/.exec(block)?.slice(1).find(Boolean) ?? '',
    ladderSteps: (/<ol class="ladder">([\s\S]*?)<\/ol>/.exec(block)?.[1].match(/<li>/g) ?? []).length,
  };
});
const modarg = QUESTIONS.filter((question) => question.mode === 'modarg');
const choices = QUESTIONS.filter((question) => question.type === 'mc');
const written = QUESTIONS.filter((question) => question.type === 'show');
const typedQuestions = QUESTIONS.filter((question) => question.type === undefined);

/** The one question whose text contains every fragment. */
const find = (...fragments) => {
  const hits = QUESTIONS.filter((question) => fragments.every((fragment) => plain(question.text).includes(fragment)));
  assert.equal(hits.length, 1, `exactly one question contains ${fragments.join(' + ')} (found ${hits.length})`);
  return hits[0];
};

// ---- a complex-number calculator, independent of the book's code ----
const c = (re, im = 0) => ({ re, im });
const add = (a, b) => c(a.re + b.re, a.im + b.im);
const sub = (a, b) => c(a.re - b.re, a.im - b.im);
const mul = (a, b) => c(a.re * b.re - a.im * b.im, a.re * b.im + a.im * b.re);
const scale = (k, a) => c(k * a.re, k * a.im);
const neg = (a) => scale(-1, a);
const conj = (a) => c(a.re, -a.im);
const div = (a, b) => { const size = b.re * b.re + b.im * b.im; return scale(1 / size, mul(a, conj(b))); };
/** a to the power n, by repeated multiplication for a whole number n (a negative one is the reciprocal), and Math.pow for a real number to a fraction. */
const power = (a, n) => {
  if (!Number.isInteger(n)) { assert.ok(a.im === 0 && a.re > 0, 'a fractional power is only worked out for a positive real number'); return c(Math.pow(a.re, n)); }
  if (n < 0) return div(c(1), power(a, -n));
  let result = c(1);
  for (let step = 0; step < n; step += 1) result = mul(result, a);
  return result;
};
const near = (a, b, tolerance = 1e-9) => Math.abs(a - b) <= tolerance * Math.max(1, Math.abs(a), Math.abs(b));
const same = (a, b, tolerance) => near(a.re, b.re, tolerance) && near(a.im, b.im, tolerance);
const isReal = (a) => near(a.im, 0);
const I = c(0, 1);
const SQRT3 = Math.sqrt(3);
const SQRT2 = Math.sqrt(2);
const fromPolar = (r, theta) => c(r * Math.cos(theta), r * Math.sin(theta));
/** e raised to the complex number `a`: e^re (cos im + i sin im). */
const exponential = (a) => fromPolar(Math.exp(a.re), a.im);
/** The modulus and the principal argument (-pi < theta <= pi) of a complex number. */
const polar = (z) => ({ r: Math.hypot(z.re, z.im), theta: Math.atan2(z.im, z.re) });
/** The angle brought into 0 <= theta < 2 pi. */
const positive = (theta) => (theta < -1e-12 ? theta + TURN : theta);
const turnsApart = (a, b) => { const gap = a - b; return Math.abs(gap - Math.round(gap / TURN) * TURN); };

// ---- the slips a wrong answer can come from, each worked out from the number ----
/** The acute angle with the nearer part of the real axis. */
const acute = (z) => Math.atan(Math.abs(z.im) / Math.abs(z.re));
/** What a calculator gives for arctan(b / a): right only when a > 0. */
const calculator = (z) => Math.atan(z.im / z.re);
/** The ratio upside down: arctan(a / b), keeping the sign of b. */
const upsideDown = (z) => (z.im < 0 ? -1 : 1) * Math.atan(Math.abs(z.re) / Math.abs(z.im));

// ---- a reading of the page's {m:...} shorthand over complex numbers, with e^(...) and ln ----
const FUNCTIONS = new Set(['sqrt', 'frac', 'abs', 'sin', 'cos', 'tan', 'arctan', 'ln']);
const BARE_ARGUMENT = new Set(['sin', 'cos', 'tan', 'ln']);
function evaluate(source) {
  const tokens = [];
  const text = source.trim();
  for (let at = 0; at < text.length;) {
    const rest = text.slice(at);
    let found;
    if ((found = /^\s+/.exec(rest))) { at += found[0].length; continue; }
    if ((found = /^\d+(?:\.\d+)?/.exec(rest))) tokens.push({ kind: 'number', value: Number(found[0]) });
    else if ((found = /^[A-Za-z]+/.exec(rest))) {
      const word = found[0];
      if (word === 'pi') tokens.push({ kind: 'number', value: PI });
      else if (word === 'i') tokens.push({ kind: 'imaginary' });
      else if (word === 'e') tokens.push({ kind: 'euler' });
      else if (word === 'deg') tokens.push({ kind: 'number', value: PI / 180 });
      else if (FUNCTIONS.has(word)) tokens.push({ kind: 'function', value: word });
      else throw new Error(`unknown word ${word}`);
    } else if ((found = /^[+\-*/^(),]/.exec(rest))) tokens.push({ kind: 'symbol', value: found[0] });
    else throw new Error(`unreadable ${rest.slice(0, 5)}`);
    at += found[0].length;
  }
  let position = 0;
  const peek = () => tokens[position];
  const take = () => tokens[position++];
  const isSymbol = (token, value) => token && token.kind === 'symbol' && token.value === value;
  const startsAtom = (token) => token && (['number', 'imaginary', 'function', 'euler'].includes(token.kind) || isSymbol(token, '('));
  const real = (z) => { assert.ok(isReal(z), 'a real number was needed'); return z.re; };
  function expression() {
    let total = term();
    while (isSymbol(peek(), '+') || isSymbol(peek(), '-')) total = take().value === '+' ? add(total, term()) : sub(total, term());
    return total;
  }
  function term() {
    let total = unary();
    for (;;) {
      const next = peek();
      if (isSymbol(next, '*') || isSymbol(next, '/')) { take(); total = next.value === '*' ? mul(total, unary()) : div(total, unary()); } else if (startsAtom(next)) total = mul(total, powerTerm());
      else return total;
    }
  }
  function unary() {
    if (isSymbol(peek(), '-')) { take(); return neg(unary()); }
    if (isSymbol(peek(), '+')) { take(); return unary(); }
    return powerTerm();
  }
  function powerTerm() {
    const isEuler = peek()?.kind === 'euler';
    const base = atom();
    if (isSymbol(peek(), '^')) {
      take();
      const next = take();
      if (next.kind === 'number') return isEuler ? exponential(c(next.value)) : power(base, next.value);
      assert.ok(isSymbol(next, '('));
      const exponent = expression();
      assert.ok(isSymbol(take(), ')'));
      return isEuler ? exponential(exponent) : power(base, real(exponent));
    }
    return base;
  }
  function atom() {
    const token = take();
    if (!token) throw new Error('unexpected end');
    if (token.kind === 'number') return c(token.value);
    if (token.kind === 'imaginary') return I;
    if (token.kind === 'euler') return c(Math.E);
    if (token.kind === 'function') {
      if (BARE_ARGUMENT.has(token.value) && !isSymbol(peek(), '(')) {
        const argument = real(atom());
        return c(token.value === 'ln' ? Math.log(argument) : Math[token.value](argument));
      }
      assert.ok(isSymbol(take(), '('));
      const first = expression();
      let second;
      if (token.value === 'frac') { assert.ok(isSymbol(take(), ',')); second = expression(); }
      assert.ok(isSymbol(take(), ')'));
      switch (token.value) {
        case 'frac': return div(first, second);
        case 'sqrt': { const value = real(first); return value >= 0 ? c(Math.sqrt(value)) : c(0, Math.sqrt(-value)); }
        case 'abs': return c(Math.hypot(first.re, first.im));
        case 'sin': return c(Math.sin(real(first)));
        case 'cos': return c(Math.cos(real(first)));
        case 'tan': return c(Math.tan(real(first)));
        case 'ln': return c(Math.log(real(first)));
        default: return c(Math.atan(real(first)));
      }
    }
    if (isSymbol(token, '(')) { const value = expression(); assert.ok(isSymbol(take(), ')'), 'a bracket is never closed'); return value; }
    throw new Error(`unexpected ${token.value}`);
  }
  const value = expression();
  if (position !== tokens.length) throw new Error('left over');
  return value;
}
const tryEvaluate = (source) => { try { return evaluate(source); } catch { return undefined; } };

/** The places of the shortest decimal number in `source`, or null when it has none. */
const shortestDecimal = (source) => { const places = [...source.matchAll(/\d+\.(\d+)/g)].map((found) => found[1].length); return places.length === 0 ? null : Math.min(...places); };

/** Every {m:...} on the page, as written. */
const mathOf = (html) => [...html.matchAll(/\{m:([^{}]*)\}/g)].map((found) => decode(found[1]));
/** The values (complex numbers) of every readable side of every equation in `html`'s maths. */
const sidesOf = (html) => mathOf(html).flatMap((expression) => expression.split('=').map((side) => side.trim()).filter((side) => side !== '' && !/[<>"]/.test(side)).map(tryEvaluate).filter((value) => value !== undefined && isReal(value)).map((value) => value.re));

// ---- reading what the page asks and says ----
const settingsOf = (question) => readModArgSettings({ angleUnit: question.unit, angleRange: question.range, asks: question.asks });
const covered = new Set();
/** Every case runs, and every failure is reported together at the end of its test (noProblems), so one slip does not hide the next. */
const problems = [];
function collect(run) { try { run(); } catch (error) { problems.push(error.message.split('\n')[0]); } }
const noProblems = () => assert.deepEqual(problems.splice(0), []);
const SAYS = {
  upside: /divided the real part by the imaginary part/,
  r2: /square root/,
  calculator: /calculator/,
  turn: /same direction|right direction/,
  anything: /./,
};
/** The pattern a wrong-answer message must match: a name from SAYS, or a pattern written in place. */
const saysOf = (name) => (name instanceof RegExp ? name : SAYS[name ?? 'anything']);
/** A slip written as the modulus it gives, then the argument it gives (radians); either may be left out. */
const rt = (value, name, r, theta) => ({ value, name, theta, r });

/** Is the angle (radians) inside the range the question asks for? */
const inRange = (theta, range) => (range === 'positive' ? theta >= -1e-9 && theta < TURN - 1e-9 : theta > -PI + 1e-9 && theta <= PI + 1e-9);

/**
 * A modulus-argument question about the complex number `z`: the key is its modulus and argument in the question's unit and
 * range, and each wrong answer with a message is the value its named slip gives. `rounding` is the size of the rounding of a
 * decimal answer (in radians), or 0 for an exact answer. A slip with no `r` (or `theta`) is not compared on that part.
 */
function polarCase(...args) { collect(() => strictPolarCase(...args)); }
function strictPolarCase(fragments, z, slips, { rounding = 0, modulusIsGiven = false } = {}) {
  const question = find(...[fragments].flat());
  covered.add(question);
  assert.equal(question.mode, 'modarg', fragments);
  const settings = settingsOf(question);
  const { r, theta } = polar(z);
  const wantedTheta = settings.range === 'positive' ? positive(theta) : theta;
  assert.equal(question.keys.length, 1, `${fragments}: one key`);
  const key = readModArg(question.keys[0], settings, true);
  assert.ok(key.ok, `${fragments}: the key is readable`);
  const tolerance = Math.max(rounding, 1e-9);
  if (settings.asks !== 'argument') assert.ok(Math.abs(key.radius.value - r) <= tolerance * Math.max(1, r), `${fragments}: modulus ${key.radius.value} should be ${r}`);
  if (settings.asks !== 'modulus') {
    assert.ok(Math.abs(key.angle.base - wantedTheta) <= tolerance, `${fragments}: argument ${key.angle.base} should be ${wantedTheta}`);
    assert.ok(inRange(key.angle.base, settings.range), `${fragments}: the key is inside its range`);
  }
  // each wrong answer is its slip
  assert.deepEqual(question.wrongs.map((wrong) => wrong.value).sort(), slips.map((entry) => entry.value).sort(), `${fragments}: wrong answers`);
  for (const entry of slips) {
    const wrong = question.wrongs.find((candidate) => candidate.value === entry.value);
    assert.match(plain(wrong.message), saysOf(entry.name), `${fragments}: the message for ${entry.value} names the slip "${entry.name}"`);
    for (const alternative of entry.value.split(';').map((part) => part.trim())) {
      const typed = readModArg(alternative, settings, true);
      assert.ok(typed.ok, `${fragments}: the wrong answer ${alternative} is readable`);
      if (entry.r !== undefined) assert.ok(Math.abs(typed.radius.value - entry.r) <= tolerance * Math.max(1, Math.abs(entry.r)), `${fragments}: ${alternative} has modulus ${typed.radius.value}, the slip gives ${entry.r}`);
      if (entry.theta !== undefined) assert.ok(turnsApart(typed.angle.base, entry.theta) <= tolerance, `${fragments}: ${alternative} has argument ${typed.angle.base}, the slip gives ${entry.theta}`);
      // never the right answer
      const sameModulus = settings.asks === 'argument' || Math.abs(typed.radius.value - r) <= tolerance * Math.max(1, r);
      const sameDirection = settings.asks === 'modulus' || turnsApart(typed.angle.base, wantedTheta) <= tolerance + 1e-9;
      if (sameModulus && sameDirection) {
        assert.equal(entry.name, 'turn', `${fragments}: ${alternative} is the right value, so it must be a "right angle, wrong range" slip`);
        assert.ok(settings.range === 'general' || !inRange(typed.angle.base, settings.range), `${fragments}: ${alternative} must be outside the range`);
      }
      assert.notEqual(assessModArg(alternative, question.keys, settings).verdict, 'right', `${fragments}: ${alternative} must not be marked right`);
    }
  }
  // the page's own key is accepted; a general argument is typed with its period
  const typedKey = settings.range === 'general' ? `${question.keys[0]}+2kpi` : question.keys[0];
  assert.equal(matches(typedKey, question.keys, 'modarg', '', settings), true, `${fragments}: the key is accepted`);
  // a pair is accepted written as r e^(i theta) and as r(cos + i sin) too
  const pair = /^\((.*), (.*)\)$/.exec(question.keys[0]);
  if (pair && settings.asks === 'both') {
    assert.equal(matches(`${pair[1]}e^(i${pair[2]})`, question.keys, 'modarg', '', settings), true, `${fragments}: r e^(i theta) is accepted`);
    assert.equal(matches(`${pair[1]}(cos(${pair[2]})+isin(${pair[2]}))`, question.keys, 'modarg', '', settings), true, `${fragments}: r(cos + i sin) is accepted`);
  }
  // the solution states the modulus and the argument it finds
  const stated = sidesOf(question.solution);
  const isStated = (value, tolerance2) => stated.some((side) => Math.abs(side - value) <= tolerance2 * Math.max(1, Math.abs(value)));
  if (settings.asks !== 'argument' && !modulusIsGiven) assert.ok(isStated(r, tolerance + 1e-9), `${fragments}: the solution works out the modulus ${r}`);
  if (settings.asks !== 'modulus') assert.ok(isStated(wantedTheta, tolerance + 1e-9), `${fragments}: the solution works out the argument ${wantedTheta}`);
}

/** A question whose key is one complex number, with the wrong answers each a named slip (given as complex numbers). */
function complexCase(...args) { collect(() => strictComplexCase(...args)); }
function strictComplexCase(fragments, answer, slips) {
  const question = find(...[fragments].flat());
  covered.add(question);
  assert.equal(question.mode, 'complex', fragments);
  assert.equal(question.keys.length, 1, `${fragments}: one key`);
  const valueOf = (key) => { const read = readComplexAnswer(key); assert.ok(read.ok && read.values.length === 1, `${fragments}: "${key}" is one readable number`); return c(read.values[0].re, read.values[0].im); };
  assert.ok(same(valueOf(question.keys[0]), answer, 1e-9), `${fragments}: key ${question.keys[0]} should be ${JSON.stringify(answer)}`);
  assert.deepEqual(question.wrongs.map((wrong) => wrong.value).sort(), slips.map((entry) => entry.value).sort(), `${fragments}: wrong answers`);
  for (const entry of slips) {
    const wrong = question.wrongs.find((candidate) => candidate.value === entry.value);
    assert.ok(same(valueOf(entry.value), entry.z, 1e-9), `${fragments}: ${entry.value} should be ${JSON.stringify(entry.z)}`);
    assert.ok(!same(entry.z, answer, 1e-9), `${fragments}: slip ${entry.value} equals the answer`);
    assert.match(plain(wrong.message), saysOf(entry.name), `${fragments}: the message for ${entry.value}`);
  }
}

/** A question whose key is a plain number (value mode). */

/**
 * A question whose key is a plain number (value mode). Each slip is the number its named slip gives (worked out by the caller)
 * with the pattern its message must match; the wrong answers on the page must be exactly these slips.
 */
function numberCase(...args) { collect(() => strictNumberCase(...args)); }
function strictNumberCase(fragments, answer, slips, { rounding = 0 } = {}) {
  const question = find(...[fragments].flat());
  covered.add(question);
  assert.equal(question.mode, 'value', fragments);
  const numberOf = (text) => evaluate(text).re;
  const tolerance = Math.max(rounding, 1e-9);
  assert.equal(question.keys.length, 1, `${fragments}: one key`);
  assert.ok(Math.abs(numberOf(question.keys[0]) - answer) <= tolerance, `${fragments}: key ${question.keys[0]} should be ${answer}`);
  assert.equal(question.wrongs.length, slips.length, `${fragments}: wrong answers`);
  for (const slip of slips) {
    const wrong = question.wrongs.find((candidate) => Math.abs(numberOf(candidate.value) - slip.value) <= tolerance + 0.006);
    assert.ok(wrong, `${fragments}: no wrong answer equals ${slip.value}`);
    assert.ok(Math.abs(numberOf(wrong.value) - answer) > tolerance, `${fragments}: the wrong answer ${wrong.value} equals the answer`);
    assert.match(plain(wrong.message), saysOf(slip.says), `${fragments}: the message for ${wrong.value}`);
    assert.equal(matches(wrong.value, question.keys, 'value'), false, `${fragments}: ${wrong.value} must not be marked right`);
  }
  assert.equal(matches(question.keys[0], question.keys, 'value'), true, `${fragments}: the key is accepted`);
  // the solution works the answer out
  const stated = sidesOf(question.solution);
  assert.ok(stated.some((side) => Math.abs(side - answer) <= tolerance + 1e-9), `${fragments}: the solution works out ${answer}`);
}

const sameSet = (first, second) => first.length === second.length && first.every((one) => second.some((other) => same(one, other, 1e-9)));
const valuesOf = (key) => { const read = readComplexAnswer(key); assert.ok(read.ok, `"${key}" is readable`); return read.values.map((value) => c(value.re, value.im)); };

/**
 * A question whose key is a list of complex numbers: `roots` (any order, no repeats). Each wrong answer is a list a named slip
 * gives, with the pattern its message must match. `check` (if given) is true of every root in the key.
 */
function listCase(...args) { collect(() => strictListCase(...args)); }
function strictListCase(fragments, roots, slips, check) {
  const question = find(...[fragments].flat());
  covered.add(question);
  assert.equal(question.mode, 'complex', fragments);
  assert.equal(question.keys.length, 1, `${fragments}: one key`);
  const keyed = valuesOf(question.keys[0]);
  assert.ok(sameSet(keyed, roots), `${fragments}: key "${question.keys[0]}" gives ${JSON.stringify(keyed)}, not ${JSON.stringify(roots)}`);
  roots.forEach((root, i) => roots.forEach((other, j) => { if (i < j) assert.ok(!same(root, other, 1e-9), `${fragments}: a repeated root`); }));
  if (check) for (const root of roots) assert.ok(check(root), `${fragments}: ${JSON.stringify(root)} fails the check`);
  assert.equal(question.wrongs.length, slips.length, `${fragments}: wrong answers`);
  for (const slip of slips) {
    const wrong = question.wrongs.find((candidate) => sameSet(valuesOf(candidate.value), slip.roots));
    assert.ok(wrong, `${fragments}: no wrong answer equals the slip ${JSON.stringify(slip.roots)}`);
    assert.ok(!sameSet(slip.roots, roots), `${fragments}: a slip equals the answer`);
    assert.match(plain(wrong.message), saysOf(slip.says), `${fragments}: the message for ${wrong.value}`);
    assert.equal(matches(wrong.value, question.keys, 'complex'), false, `${fragments}: ${wrong.value} must not be marked right`);
  }
  assert.equal(matches(question.keys[0], question.keys, 'complex'), true, `${fragments}: the key is accepted`);
  // any order is accepted
  assert.equal(matches([...question.keys[0].split(',')].reverse().join(','), question.keys, 'complex'), true, `${fragments}: the roots are accepted in any order`);
}

/** The value of a typed polynomial in z at the number `at` (a real number), read by this file's own calculator. */
const polynomialAt = (text, at) => evaluate(text.replace(/z/g, `(${at.toFixed(12)})`)).re;
const POINTS = [0.7, -1.3, 2.1, 3.4];
const samePolynomial = (text, wanted) => POINTS.every((at) => near(polynomialAt(text, at), wanted(at), 1e-9));
/** A question whose key is a polynomial in z (exact mode): the key and every slip are the polynomials the caller names. */
function polynomialCase(...args) { collect(() => strictPolynomialCase(...args)); }
function strictPolynomialCase(fragments, target, slips) {
  const question = find(...[fragments].flat());
  covered.add(question);
  assert.equal(question.mode, 'exact', fragments);
  for (const key of question.keys) {
    assert.ok(samePolynomial(key, target), `${fragments}: the key ${key} is not the polynomial it is for`);
    assert.equal(matches(key, question.keys, 'exact'), true, `${fragments}: the key ${key} is accepted`);
  }
  assert.equal(question.wrongs.length, slips.length, `${fragments}: wrong answers`);
  for (const slip of slips) {
    const wrong = question.wrongs.find((candidate) => candidate.value === slip.value);
    assert.ok(wrong, `${fragments}: no wrong answer ${slip.value}`);
    assert.ok(samePolynomial(slip.value, slip.gives), `${fragments}: ${slip.value} is not what its slip gives`);
    assert.ok(!samePolynomial(slip.value, target), `${fragments}: the slip ${slip.value} is the right answer`);
    assert.equal(matches(slip.value, question.keys, 'exact'), false, `${fragments}: ${slip.value} must not be marked right`);
    assert.match(plain(wrong.message), saysOf(slip.says), `${fragments}: the message for ${slip.value}`);
  }
}

const unit = (theta) => fromPolar(1, theta);

/** A complex number to a whole power, from `z` (never by de Moivre's theorem). */
const powerOf = (z, n) => power(z, n);
const readPoints = (svg) => [...svg.matchAll(/class="argand-point" data-z="(-?[\d.e-]+),(-?[\d.e-]+)"/g)].map((match) => c(Number(match[1]), Number(match[2])));
const readArrows = (svg) => [...svg.matchAll(/class="argand-vector" data-z="(-?[\d.e-]+),(-?[\d.e-]+)"/g)].map((match) => c(Number(match[1]), Number(match[2])));

/** The n roots of z^n = w found by repeated multiplication: the numbers z_0 * u^k for the unit step u, with z_0 one root found from polar form. */
const rootsOf = (w, n) => {
  const { r, theta } = polar(w);
  return [...Array(n).keys()].map((k) => fromPolar(r ** (1 / n), (theta + TURN * k) / n));
};
/** The corners of the polygon given by one corner `first`, turning by 2 pi / n each time. */
const polygon = (first, n) => [...Array(n).keys()].map((k) => mul(first, fromPolar(1, (TURN * k) / n)));
/** The area of a polygon from its corners in order, by the shoelace formula (never by the formula the page teaches). */
const shoelace = (corners) => Math.abs(corners.reduce((sum, corner, at) => { const next = corners[(at + 1) % corners.length]; return sum + (corner.re * next.im - next.re * corner.im); }, 0)) / 2;
const distance = (a, b) => Math.hypot(a.re - b.re, a.im - b.im);

// ======================================================================
// the typed answers
// ======================================================================

const W3 = unit(TURN / 3);
const sum = (numbers) => numbers.reduce((total, number) => add(total, number), c(0));
const equalsNumber = (power4, target) => same(power4, target, 1e-9);

test('warm-up and recap answers are worked out again, and each wrong answer is a real slip', () => {
  polarCase('Write {m:-8} in exponential form', c(-8), [rt('(8, 0)', /argument of \{m:\+8\}/, 8, 0), rt('(8, -pi)', 'turn', 8, -PI)]);
  complexCase('Work out {m:1+i+i^2+i^3}', sum([c(1), I, powerOf(I, 2), powerOf(I, 3)]), [{ value: '2+2i', z: sum([c(1), I, c(1), I]), name: /used \{m:i\^2=1\} and \{m:i\^3=i\}/ }]);
  numberCase('Work out {m:cos frac(2pi, 3)}', Math.cos((2 * PI) / 3), [{ value: Math.cos(PI / 3), says: /cosine of the acute angle/ }]);
  complexCase('The locus {m:abs(z-2)=3}', c(2), [{ value: '-2', z: c(-2), name: /distance from/ }]);
  // every point 3 from the number 2 is on the locus, whatever its direction
  for (const turn of [0, 1, 2.5, -2]) assert.ok(near(distance(add(c(2), fromPolar(3, turn)), c(2)), 3));
  const fourthQuarter = c(1, -1);
  polarCase('{m:z=1-i}. Write', fourthQuarter, [rt('(sqrt(2), pi/4)', /argument of \{m:1\+i\}/, SQRT2, PI / 4), rt('(2, -pi/4)', 'r2', 2, -PI / 4)]);
  polarCase('{m:z=2e^(i frac(pi, 3))}. Find {m:z^3}', powerOf(fromPolar(2, PI / 3), 3), [rt('(6, pi)', /multiplied the modulus by 3/, 6, PI), rt('(8, -pi)', 'turn', 8, -PI)]);
  noProblems();
});

test('lesson 1: every nth root is found, and each wrong answer is a real slip', () => {
  // z^4 = 81
  const fourth = rootsOf(c(81), 4);
  fourth.forEach((root) => assert.ok(equalsNumber(powerOf(root, 4), c(81))));
  listCase('Solve {m:z^4=81}', fourth, [
    { roots: [c(3), c(-3)], says: /two real roots/ },
    { roots: fourth.map((root) => scale(3, root)), says: /square root of 81/ },
  ], (root) => equalsNumber(powerOf(root, 4), c(81)));
  // the slip: the square root of 81 is 9, so the roots have modulus 9 and are roots of z^4 = 9^4
  fourth.map((root) => scale(3, root)).forEach((root) => assert.ok(equalsNumber(powerOf(root, 4), c(6561))));
  // 27 i
  const minusEightI = c(0, -8);
  const cubesOfMinus8i = rootsOf(minusEightI, 3);
  cubesOfMinus8i.forEach((root) => assert.ok(equalsNumber(powerOf(root, 3), minusEightI)));
  const fourthQuarterOfMinus8i = cubesOfMinus8i.filter((root) => root.re > 0 && root.im < 0);
  assert.equal(fourthQuarterOfMinus8i.length, 1);
  polarCase('One of the cube roots of {m:-8i} is in the fourth quarter', fourthQuarterOfMinus8i[0], [rt('(2, -pi/2)', /did not divide the argument by 3/, 2, -PI / 2), rt('(8, -pi/6)', /cube root of the modulus/, 8, -PI / 6)]);
  // z^3 = -27
  const cubesOfMinus27 = rootsOf(c(-27), 3);
  cubesOfMinus27.forEach((root) => assert.ok(equalsNumber(powerOf(root, 3), c(-27))));
  listCase('Solve {m:z^3=-27}', cubesOfMinus27, [
    { roots: rootsOf(c(27), 3), says: /cube roots of 27/ },
    { roots: [c(-3)], says: /one root/ },
  ], (root) => equalsNumber(powerOf(root, 3), c(-27)));
  // the cube roots of 1 + i all have the modulus 2^(1/6); the slips are root 2 / 3 and root 2
  const cubesOfOnePlusI = rootsOf(c(1, 1), 3);
  cubesOfOnePlusI.forEach((root) => assert.ok(equalsNumber(powerOf(root, 3), c(1, 1)) && near(Math.hypot(root.re, root.im), polar(cubesOfOnePlusI[0]).r)));
  numberCase('The cube roots of {m:1+i} all have the same modulus', polar(cubesOfOnePlusI[0]).r, [{ value: SQRT2 / 3, says: /divided/ }, { value: SQRT2, says: /itself/ }], { rounding: 0.0006 });
  // z^6 = -64, the one root in the fourth quarter
  const sixthsOfMinus64 = rootsOf(c(-64), 6);
  sixthsOfMinus64.forEach((root) => assert.ok(equalsNumber(powerOf(root, 6), c(-64))));
  const inFourthQuarter = sixthsOfMinus64.filter((root) => root.re > 1e-9 && root.im < -1e-9);
  assert.equal(inFourthQuarter.length, 1, 'exactly one root is in the fourth quarter');
  polarCase('The equation {m:z^6=-64} has exactly one root in the fourth quarter', inFourthQuarter[0], [rt('11pi/6', 'turn', undefined, (11 * PI) / 6), rt('pi/6', /\{m:k=0\}, in the first quarter/, undefined, PI / 6), rt('-pi/2', /imaginary axis/, undefined, -PI / 2)]);
  assert.ok(equalsNumber(powerOf(fromPolar(2, PI / 6), 6), c(-64)) && equalsNumber(powerOf(fromPolar(2, -PI / 2), 6), c(-64)), 'the slips are also roots, in the wrong place');
  // the step between neighbouring roots of z^5 = w is 2 pi / 5, for several w
  for (const w of [c(1), c(-3, 4), c(0, -2)]) {
    const fifths = rootsOf(w, 5);
    for (let at = 1; at < 5; at += 1) assert.ok(turnsApart(polar(fifths[at]).theta - polar(fifths[at - 1]).theta, (2 * PI) / 5) < 1e-9);
  }
  polarCase('The roots of {m:z^5=w} have arguments that go up by the same amount', fromPolar(1, (2 * PI) / 5), [rt('pi/5', /half a step/, undefined, PI / 5)]);
  noProblems();
});

test('lesson 2: every root of unity answer is worked out, and each wrong answer is a real slip', () => {
  const seventh = unit(TURN / 7);
  polarCase('{m:omega=e^(i frac(2pi, 7))}. Find {m:omega^5}', powerOf(seventh, 5), [rt('(1, 10pi/7)', 'turn', 1, (10 * PI) / 7), rt('(5, -4pi/7)', /multiplied the modulus by 5/, 5, (-4 * PI) / 7)]);
  complexCase('{m:omega=e^(i frac(2pi, 3))}. Find {m:omega^20}', powerOf(W3, 20), [
    { value: '1', z: powerOf(W3, 6), name: /whole number of threes/ },
    { value: '-1/2+sqrt(3)i/2', z: powerOf(W3, 1), name: /remainder when 20 is divided by 3 is 2/ },
  ]);
  const eighth = unit(TURN / 8);
  const sevenOfEight = sum([1, 2, 3, 4, 5, 6, 7].map((k) => powerOf(eighth, k)));
  complexCase('{m:omega=e^(i frac(2pi, 8))}', sevenOfEight, [{ value: '0', z: sum([0, 1, 2, 3, 4, 5, 6, 7].map((k) => powerOf(eighth, k))), name: /leaves out the root 1/ }, { value: '1', z: neg(sevenOfEight), name: /sign is the wrong way round/ }]);
  const onePlusW = add(c(1), W3);
  complexCase('Find {m:(1+omega)^3}', powerOf(onePlusW, 3), [
    { value: '1', z: c(-1 * -1), name: /lost the minus sign/ },
    { value: '2', z: add(c(1), powerOf(W3, 3)), name: /cubed each term/ },
  ]);
  // 1 + omega = -omega^2 for a complex cube root of unity, and the loss of the sign gives exactly omega^6
  assert.ok(same(onePlusW, neg(powerOf(W3, 2))) && same(powerOf(onePlusW, 3), neg(powerOf(W3, 6))));
  const ninth = unit(TURN / 9);
  polarCase('{m:omega=e^(i frac(2pi, 9))}. Find the argument of {m:omega^8}', powerOf(ninth, 8), [rt('8pi/9', /multiplied 8 by/, undefined, (8 * PI) / 9), rt('-2pi/9', 'turn', undefined, (-2 * PI) / 9)]);
  const quadraticFactor = (z) => z * z + z + 1;
  const cubicFactor = (z) => z ** 3 + z * z + z + 1;
  polynomialCase('{m:z^4-1=(z-1)(z^3+a z^2+b z+c)}', cubicFactor, [
    { value: 'z^3-z^2+z-1', gives: (z) => z ** 3 - z * z + z - 1, says: /Multiply it out/ },
    { value: 'z^3+1', gives: (z) => z ** 3 + 1, says: /Multiply it out/ },
  ]);
  for (const at of POINTS) {
    assert.ok(near((at - 1) * cubicFactor(at), at ** 4 - 1));
    assert.ok(near((at - 1) * (at ** 3 - at * at + at - 1), at ** 4 - 2 * at ** 3 + 2 * at * at - 2 * at + 1));
    assert.ok(near((at - 1) * (at ** 3 + 1), at ** 4 - at ** 3 + at - 1));
  }
  // (z - 1)(z^2 + z + 1) is z^3 - 1, and the other two products are not
  for (const at of POINTS) {
    assert.ok(near((at - 1) * quadraticFactor(at), at ** 3 - 1));
    assert.ok(!near((at - 1) * (at * at - at + 1), at ** 3 - 1) && near((at - 1) * (at * at - at + 1), at ** 3 - 2 * at * at + 2 * at - 1));
    assert.ok(near((at - 1) * (at * at + 1), at ** 3 - at * at + at - 1));
  }
  noProblems();
});

test('lesson 3: every corner, side and area is worked out, and each wrong answer is a real slip', () => {
  const squareCorner = c(2, 1);
  complexCase('A square has its centre at the origin and one corner at {m:2+i}', polygon(squareCorner, 4)[1], [
    { value: '1-2i', z: polygon(squareCorner, 4)[3], name: /clockwise/ },
    { value: '-2-i', z: polygon(squareCorner, 4)[2], name: /opposite corner/ },
  ]);
  const triangle = polygon(c(3), 3);
  listCase('An equilateral triangle has its centre at the origin', [triangle[1], triangle[2]], [
    { roots: [mul(I, c(3)), mul(neg(I), c(3))], says: /quarter of a turn/ },
  ]);
  assert.ok(near(distance(triangle[0], triangle[1]), distance(triangle[1], triangle[2])) && near(distance(triangle[1], triangle[2]), distance(triangle[2], triangle[0])), 'the three corners are an equilateral triangle');
  const hexagon = rootsOf(c(729), 6);
  hexagon.forEach((root) => assert.ok(equalsNumber(powerOf(root, 6), c(729))));
  assert.ok(near(Math.hypot(hexagon[0].re, hexagon[0].im), 3));
  const hexagonSide = distance(polygon(c(3), 6)[0], polygon(c(3), 6)[1]);
  numberCase('The corners of a regular hexagon are the roots of {m:z^6=729}', hexagonSide, [
    { value: distance(polygon(c(3), 6)[0], polygon(c(3), 6)[3]), says: /distance between opposite corners/ },
    { value: 6 * hexagonSide, says: /all the way round/ },
  ]);
  const squareCorners = rootsOf(c(16), 4);
  numberCase('The corners of a square are the roots of {m:z^4=16}', shoelace(squareCorners), [
    { value: distance(squareCorners[0], squareCorners[2]) ** 2, says: /across the square/ },
    { value: shoelace([c(0), squareCorners[0], squareCorners[1]]), says: /one of the four triangles/ },
  ]);
  // the figure the next question shows, and the next corner of the hexagon read from the picture
  const [vertexP] = readPoints(FIGURES['complex-roots-find-vertex']());
  assert.ok(same(vertexP, c(0, 4), 1e-9) && near(polar(vertexP).r, 4), 'the figure marks P at 4i, as the question says');
  polarCase('The point {m:P} is {m:4i}. It is one corner of a regular hexagon', polygon(vertexP, 6)[1], [
    rt('(4, -5pi/6)', /third of a turn/, 4, polar(mul(vertexP, unit(TURN / 3))).theta),
    rt('(4, pi/6)', /clockwise/, 4, polar(mul(vertexP, unit(-TURN / 6))).theta),
  ]);
  // (z + 1)^4 = 16
  const shiftedRoots = rootsOf(c(16), 4).map((root) => sub(root, c(1)));
  shiftedRoots.forEach((root) => assert.ok(equalsNumber(powerOf(add(root, c(1)), 4), c(16))));
  listCase('Solve {m:(z+1)^4=16}', shiftedRoots, [
    { roots: rootsOf(c(16), 4), says: /take 1 from each/ },
    { roots: rootsOf(c(16), 4).map((root) => add(root, c(1))), says: /added 1 instead of taking it away/ },
  ]);
  noProblems();
});

test('lesson 3: the figures, and the question that reads a picture', () => {
  const [A, B, C, D] = readPoints(FIGURES['complex-roots-choose-vertex']());
  const roots = [A, B, C, D].map((point) => equalsNumber(powerOf(point, 2), c(2, 2 * Math.sqrt(3))));
  assert.deepEqual(roots, [false, true, false, false], 'only B is a root of z^2 = 2 + 2 root 3 i');
  for (const point of [A, B, C, D]) assert.ok(near(Math.hypot(point.re, point.im), 2));
  const R3 = Math.round(2 * Math.sqrt(3) * 1e6) / 1e6;
  assert.deepEqual([A, C, D].map((point) => [powerOf(point, 2).re, powerOf(point, 2).im].map((x) => Math.round(x * 1e6) / 1e6 + 0)), [[-2, R3], [-4, 0], [2, -R3]], 'the squares the reasons name');
  const multipleChoice = QUESTIONS.find((question) => question.type === 'mc' && plain(question.text).includes('four points on the circle'));
  const options = [...multipleChoice.block.matchAll(/<li data-(correct|why="[^"]*")>([^<]*)<\/li>/g)];
  assert.deepEqual(options.map((option) => option[2]), ['Point A', 'Point B', 'Point C', 'Point D']);
  assert.deepEqual(options.map((option) => option[1] === 'correct'), roots, 'the option marked right is the root, and the options follow the labels in the picture');
  // the cube roots and the hexagon pictures show exactly the roots the lessons state
  const cubes = readArrows(FIGURES['complex-roots-cube-roots']());
  assert.equal(cubes.length, 3);
  cubes.forEach((arrow) => assert.ok(equalsNumber(powerOf(arrow, 3), c(8)), 'each arrow is a cube root of 8'));
  assert.ok(sameSet(cubes, rootsOf(c(8), 3)));
  const hexagonArrows = readArrows(FIGURES['complex-roots-hexagon']());
  assert.equal(hexagonArrows.length, 6);
  hexagonArrows.forEach((arrow) => assert.ok(equalsNumber(powerOf(arrow, 6), c(64)), 'each arrow is a sixth root of 64'));
  hexagonArrows.forEach((arrow, at) => assert.ok(turnsApart(polar(hexagonArrows[(at + 1) % 6]).theta - polar(arrow).theta, PI / 3) < 1e-6, 'a sixth of a turn between neighbours'));
});

test('lesson 4: every equation is solved by an independent method, and each wrong answer is a real slip', () => {
  const fourthsOfMinus4 = rootsOf(c(-4), 4);
  fourthsOfMinus4.forEach((root) => assert.ok(equalsNumber(powerOf(root, 4), c(-4))));
  listCase('Solve {m:z^4=-4}', fourthsOfMinus4, [
    { roots: [c(1, 1), c(-1, -1)], says: /two of the four/ },
    { roots: fourthsOfMinus4.map((root) => scale(1 / SQRT2, root)), says: /divided the modulus 4 by 4/ },
  ]);
  // the slip's numbers are fourth roots of -1, not of -4
  fourthsOfMinus4.map((root) => scale(1 / SQRT2, root)).forEach((root) => assert.ok(equalsNumber(powerOf(root, 4), c(-1))));
  // z^6 + 7 z^3 - 8 = 0, by putting each answer back in
  const sextic = (z) => add(add(powerOf(z, 6), scale(-63, powerOf(z, 3))), c(-64));
  const sexticRoots = [...rootsOf(c(64), 3), ...rootsOf(c(-1), 3)];
  sexticRoots.forEach((root) => assert.ok(same(sextic(root), c(0), 1e-9), `${JSON.stringify(root)} is a root`));
  listCase('Solve {m:z^6-63z^3-64=0}', sexticRoots, [
    { roots: [c(4), c(-1)], says: /two real roots/ },
    { roots: [...rootsOf(c(-64), 3), ...rootsOf(c(1), 3)], says: /swapped the signs of the factors/ },
  ], (root) => same(sextic(root), c(0), 1e-9));
  // the slip is the roots of (u - 8)(u + 1) = u^2 - 7u - 8, so z^6 - 7 z^3 - 8 is zero there and z^6 + 7 z^3 - 8 is not
  [...rootsOf(c(-64), 3), ...rootsOf(c(1), 3)].forEach((root) => assert.ok(!same(sextic(root), c(0), 1e-6)));
  // cos(2 pi / 5): the quadratic in w, and z + 1/z
  const fifthRoot = unit(TURN / 5);
  const quartic = [0, 1, 2, 3, 4].reduce((total, k) => add(total, powerOf(fifthRoot, k)), c(0));
  assert.ok(same(quartic, c(0), 1e-9), 'z^4 + z^3 + z^2 + z + 1 is zero at e^(2 pi i / 5)');
  const wValue = add(fifthRoot, div(c(1), fifthRoot)).re;
  assert.ok(near(wValue, 2 * Math.cos(TURN / 5)) && near(wValue * wValue + wValue - 1, 0));
  const otherW = 2 * Math.cos((2 * TURN) / 5);
  assert.ok(near(otherW * otherW + otherW - 1, 0));
  assert.ok(near(Math.cos(TURN / 5), (Math.sqrt(5) - 1) / 4) && near(Math.cos((2 * TURN) / 5), -(Math.sqrt(5) + 1) / 4));
  const tenthRoot = unit(TURN / 10);
  const alternating = [0, 1, 2, 3, 4].reduce((total, k) => add(total, scale((-1) ** k, powerOf(tenthRoot, k))), c(0));
  assert.ok(same(alternating, c(0), 1e-9), 'z^4 - z^3 + z^2 - z + 1 is zero at e^(i pi / 5)');
  const wTenth = add(tenthRoot, div(c(1), tenthRoot)).re;
  assert.ok(near(wTenth * wTenth - wTenth - 1, 0) && near(wTenth, (1 + Math.sqrt(5)) / 2));
  numberCase('to find {m:cos frac(pi, 5)}', Math.cos(TURN / 10), [{ value: wTenth, says: /did not halve/ }, { value: (1 - Math.sqrt(5)) / 4, says: /negative root of the quadratic/ }], { rounding: 0.0006 });
  // the quadratic with the roots e^(+-i pi/3)
  polynomialCase('whose roots are {m:2e^(i frac(pi, 3))} and {m:2e^(-i frac(pi, 3))}', (z) => z * z - 2 * z + 4, [
    { value: 'z^2-z+4', gives: (z) => z * z - z + 4, says: /left out the modulus 2/ },
    { value: 'z^2-2z+2', gives: (z) => z * z - 2 * z + 2, says: /product of the moduli/ },
  ]);
  for (const at of POINTS) {
    const byRoots = mul(sub(c(at), scale(2, unit(PI / 3))), sub(c(at), scale(2, unit(-PI / 3))));
    assert.ok(same(byRoots, c(at * at - 2 * at + 4), 1e-9), '(z - 2e^(i pi/3))(z - 2e^(-i pi/3)) is z^2 - 2z + 4');
    const secondPair = mul(sub(c(at), unit((2 * PI) / 3)), sub(c(at), unit((-2 * PI) / 3)));
    assert.ok(same(secondPair, c(at * at + at + 1), 1e-9));
  }
  // the different roots of (z^2 - 1)(z^3 - 1) = 0
  const allRoots = [...rootsOf(c(1), 2), ...rootsOf(c(1), 3)];
  const different = allRoots.filter((root, at) => allRoots.findIndex((other) => same(other, root, 1e-9)) === at);
  numberCase('How many different complex numbers satisfy', different.length, [{ value: allRoots.length, says: /counted twice/ }]);
  const fourthsOfUnity = rootsOf(c(1), 4);
  complexCase('Find the product of the four roots of {m:z^4=1}', fourthsOfUnity.reduce((total, root) => mul(total, root), c(1)), [
    { value: '1', z: mul(I, neg(I)), name: /only one pair/ },
    { value: '0', z: sum(fourthsOfUnity), name: /sum of the roots/ },
  ]);
  // z^6 - 1 factorises into the factors the page writes
  for (const at of POINTS) {
    assert.ok(near((at - 1) * (at + 1) * (at * at - at + 1) * (at * at + at + 1), at ** 6 - 1));
    // z^4 - 16 = (z - 2)(z + 2)(z^2 + 4)
    assert.ok(near((at - 2) * (at + 2) * (at * at + 4), at ** 4 - 16));
  }
  noProblems();
});

test('lesson 5: every rotation, enlargement and distance is worked out, and each wrong answer is a real slip', () => {
  const start = c(3, -2);
  complexCase('The point {m:3-2i} is rotated through', mul(c(2), mul(I, start)), [
    { value: '-4-6i', z: mul(c(2), mul(neg(I), start)), name: /clockwise/ },
    { value: '2+3i', z: mul(I, start), name: /did not enlarge/ },
  ]);
  const centre = c(1);
  const rotateAbout = (point, about, quarterTurns) => add(about, mul(fromPolar(1, quarterTurns * (PI / 2)), sub(point, about)));
  const moved = rotateAbout(c(4, 1), centre, 1);
  assert.ok(near(distance(moved, centre), distance(c(4, 1), centre)), 'a rotation keeps the distance from its centre');
  complexCase('The point {m:4+i} is rotated through', moved, [
    { value: '-1+3i', z: sub(moved, centre), name: /forgot to add the centre back/ },
    { value: '-1+4i', z: rotateAbout(c(4, 1), c(0), 1), name: /about the origin/ },
  ]);
  const multiplier = c(SQRT3, 1);
  numberCase('Find the scale factor of the enlargement', Math.hypot(multiplier.re, multiplier.im), [{ value: multiplier.re ** 2 + multiplier.im ** 2, says: /did not take the square root/ }, { value: multiplier.re + multiplier.im, says: /added the real and imaginary parts/ }]);
  polarCase('Find the angle of the rotation', multiplier, [rt('pi/3', 'upside', undefined, upsideDown(multiplier))]);
  // multiplying by the number does turn and stretch: the arrow to the product has the stretched length and the turned direction
  for (const point of [c(1), c(2, -1), c(-3, 4)]) {
    const product = mul(multiplier, point);
    assert.ok(near(Math.hypot(product.re, product.im), 2 * Math.hypot(point.re, point.im)) && turnsApart(polar(product).theta - polar(point).theta, PI / 6) < 1e-9);
  }
  const fifthRoots = rootsOf(c(1), 5);
  numberCase('Find the distance between the corner {m:1} and the next corner', distance(fifthRoots[0], fifthRoots[1]), [
    { value: distance(fifthRoots[0], fifthRoots[2]), says: /corner after next/ },
    { value: distance(fifthRoots[0], fifthRoots[1]) / 2, says: /left out the 2/ },
  ], { rounding: 0.0006 });
  // the third corner of an equilateral triangle on 0 and 4: equidistant from both ends, above the axis
  const apex = c(2, Math.sqrt(16 - 4));
  assert.ok(near(distance(apex, c(0)), 4) && near(distance(apex, c(4)), 4));
  complexCase('Two corners of an equilateral triangle are {m:0} and {m:4}', apex, [
    { value: '2sqrt(3)+2i', z: fromPolar(4, PI / 6), name: /frac\(pi, 6\)/ },
    { value: '2-2sqrt(3)i', z: conj(apex), name: /below the real axis/ },
  ]);
  noProblems();
});

test('flip it and the mixed review are worked out from the numbers', () => {
  const root = c(1, 1);
  complexCase('One of the sixth roots of {m:w} is {m:1+i}', powerOf(root, 6), [{ value: '8i', z: scale(8, I), name: /i\^3=i/ }, { value: '6+6i', z: scale(6, root), name: /multiplied by 6/ }]);
  // the page's (1 + i)^6 = (2 i)^3, and (2 i)^3 with the slip i^3 = i
  assert.ok(same(powerOf(root, 2), c(0, 2)) && same(powerOf(c(0, 2), 3), c(0, -8)));
  const first = fromPolar(1, PI / 12);
  const second = fromPolar(1, (5 * PI) / 12);
  const gap = polar(second).theta - polar(first).theta;
  numberCase('have arguments {m:frac(pi, 12)} and {m:frac(5pi, 12)}', TURN / gap, [{ value: PI / gap, says: /divided \{m:pi\}/ }]);
  assert.ok(sameSet(rootsOf(c(1), 6).map((corner) => fromPolar(1, polar(corner).theta)), polygon(c(1), 6)), 'the sixth roots of unity are the corners of the hexagon with a corner at 1');
  const cubeRoot = fromPolar(2, PI / 4);
  polarCase('One cube root of {m:w} is {m:2e^(i frac(pi, 4))}', powerOf(cubeRoot, 3), [rt('(6, 3pi/4)', /multiplied the modulus by 3/, 6, (3 * PI) / 4), rt('(8, pi/12)', /divided the argument by 3/, 8, PI / 12)]);
  const twoI = c(0, 2);
  const otherCubeRoots = [mul(twoI, W3), mul(twoI, conj(W3))];
  otherCubeRoots.forEach((other) => assert.ok(equalsNumber(powerOf(other, 3), powerOf(twoI, 3))));
  listCase('One of the cube roots of {m:w} is {m:2i}', otherCubeRoots, [{ roots: [mul(twoI, unit(PI / 3)), mul(twoI, unit(-PI / 3))], says: /sixth of a turn/ }]);
  // mixed review
  complexCase('Work out {m:(3+i)(2-i)}', mul(c(3, 1), c(2, -1)), [{ value: '5-i', z: c(3 * 2 + 1 * 1 * 1 - 2, 3 * -1 + 2) , name: /used \{m:i\^2=1\}/ }]);
  polarCase('{m:z=2e^(i frac(pi, 2))}. Find {m:z^3}', powerOf(c(0, 2), 3), [rt('(8, 3pi/2)', 'turn', 8, (3 * PI) / 2), rt('(6, -pi/2)', /multiplied the modulus by 3/, 6, -PI / 2)]);
  const minus2i = c(0, -2);
  const squareRoots = rootsOf(minus2i, 2);
  squareRoots.forEach((squareRoot) => assert.ok(equalsNumber(powerOf(squareRoot, 2), minus2i)));
  listCase('Solve {m:z^2=-2i}', squareRoots, [{ roots: [c(1, 1), c(-1, -1)], says: /roots of \{m:z\^2=\+2i\}/ }]);
  [c(1, 1), c(-1, -1)].forEach((slipRoot) => assert.ok(equalsNumber(powerOf(slipRoot, 2), c(0, 2))));
  complexCase('Find {m:omega^100+omega^200}', add(powerOf(W3, 100), powerOf(W3, 200)), [{ value: '2', z: add(c(1), c(1)), name: /took both powers to be 1/ }]);
  // the remainders on dividing by 3
  assert.ok(100 % 3 === 1 && 200 % 3 === 2 && 100 === 3 * 33 + 1 && 200 === 3 * 66 + 2);
  const fifthsOfMinus1 = rootsOf(c(-1), 5);
  fifthsOfMinus1.forEach((fifth) => assert.ok(equalsNumber(powerOf(fifth, 5), c(-1))));
  const firstQuarterFifth = fifthsOfMinus1.find((fifth) => fifth.re > 0 && fifth.im > 0);
  polarCase('One of the fifth roots of {m:-1} is in the first quarter', firstQuarterFifth, [rt('3pi/5', /\{m:k=1\}/, undefined, (3 * PI) / 5), rt('pi', /negative real axis/, undefined, PI)]);
  [fromPolar(1, (3 * PI) / 5), c(-1)].forEach((fifth) => assert.ok(equalsNumber(powerOf(fifth, 5), c(-1))));
  const cubesOfI = rootsOf(I, 3);
  cubesOfI.forEach((cubeOfI) => assert.ok(equalsNumber(powerOf(cubeOfI, 3), I)));
  const positiveReal = cubesOfI.filter((cubeOfI) => cubeOfI.re > 1e-9);
  assert.equal(positiveReal.length, 1, 'exactly one root of z^3 = i has a positive real part');
  complexCase('{m:z^3=i} has one root with a positive real part', positiveReal[0], [
    { value: '-sqrt(3)/2+i/2', z: fromPolar(1, (5 * PI) / 6), name: /second quarter/ },
    { value: '-i', z: fromPolar(1, -PI / 2), name: /real part is 0/ },
  ]);
  noProblems();
});

test('the exam parts are worked out from the numbers', () => {
  // question 1: w = 8 - 8 root 3 i
  const w = c(8, -8 * SQRT3);
  polarCase('(a) [3 marks] Write {m:w} in exponential form, with', w, [rt('(16, -pi/6)', 'upside', 16, upsideDown(w)), rt('(256, -pi/3)', 'r2', 256, polar(w).theta)]);
  const fourthsOfW = rootsOf(w, 4);
  fourthsOfW.forEach((fourth) => assert.ok(equalsNumber(powerOf(fourth, 4), w)));
  const smallestPositive = fourthsOfW.filter((fourth) => polar(fourth).theta > 0).sort((x, y) => polar(x).theta - polar(y).theta)[0];
  const conjugateFourths = rootsOf(conj(w), 4).filter((fourth) => polar(fourth).theta > 0).sort((x, y) => polar(x).theta - polar(y).theta)[0];
  polarCase('(b) [4 marks] Solve {m:z^4=w}', smallestPositive, [
    rt('(2, -pi/12)', /\{m:k=0\}/, 2, polar(fourthsOfW.find((fourth) => polar(fourth).theta < 0 && polar(fourth).theta > -PI / 6)).theta),
    rt('(16, 5pi/12)', /fourth root of the modulus/, 16, polar(smallestPositive).theta),
    rt('(2, pi/12)', /8\+8sqrt\(3\)i/, 2, polar(conjugateFourths).theta),
  ]);
  numberCase('(c) [3 marks] The four roots of {m:z^4=w} are the corners of a square', distance(fourthsOfW[0], fourthsOfW[1]), [
    { value: distance(fourthsOfW[0], fourthsOfW[2]), says: /diagonal/ },
    { value: Math.hypot(fourthsOfW[0].re, fourthsOfW[0].im), says: /distance from the centre to a corner/ },
  ]);
  // question 2: the fifth roots of unity and cos(4 pi / 5)
  const fifth = unit(TURN / 5);
  assert.ok(same(sum([0, 1, 2, 3, 4].map((k) => powerOf(fifth, k))), c(0), 1e-9));
  const realParts = [0, 1, 2, 3, 4].map((k) => powerOf(fifth, k).re);
  assert.ok(near(sum(realParts.map((part) => c(part))).re, 0) && near(realParts[3], realParts[2]) && near(realParts[4], realParts[1]));
  const twiceSum = 2 * Math.cos(TURN / 5) + 2 * Math.cos((2 * TURN) / 5);
  numberCase('(b) [2 marks] By taking real parts', twiceSum, [{ value: Math.cos(TURN / 5) + Math.cos((2 * TURN) / 5), says: /twice that/ }, { value: 1, says: /sign is the wrong way round/ }]);
  assert.ok(near(twiceSum, -1));
  numberCase('(c) [4 marks] The numbers {m:2cos frac(2pi, 5)} and {m:2cos frac(4pi, 5)}', Math.cos((2 * TURN) / 5), [
    { value: Math.cos(TURN / 5), says: /cos frac\(2pi, 5\)/ },
    { value: 2 * Math.cos((2 * TURN) / 5), says: /did not halve/ },
  ], { rounding: 1e-9 });
  // the two numbers are the roots of w^2 + w - 1 = 0, by the quadratic formula
  const formulaRoots = [(-1 + Math.sqrt(5)) / 2, (-1 - Math.sqrt(5)) / 2];
  assert.ok(near(2 * Math.cos(TURN / 5), formulaRoots[0]) && near(2 * Math.cos((2 * TURN) / 5), formulaRoots[1]));
  // question 3: an equilateral triangle with its centre at 1 + i and a corner at 3 + i
  const triangleCentre = c(1, 1);
  const cornerA = c(3, 1);
  const otherCorners = [add(triangleCentre, mul(sub(cornerA, triangleCentre), unit(TURN / 3))), add(triangleCentre, mul(sub(cornerA, triangleCentre), unit(-TURN / 3)))];
  assert.ok(near(distance(cornerA, otherCorners[0]), distance(otherCorners[0], otherCorners[1])) && near(distance(cornerA, otherCorners[1]), distance(otherCorners[0], otherCorners[1])), 'an equilateral triangle');
  assert.ok(same(otherCorners[0], c(0, 1 + SQRT3), 1e-9) && same(otherCorners[1], c(0, 1 - SQRT3), 1e-9));
  listCase('(a) [3 marks] Find the other two corners', otherCorners, [
    { roots: [mul(c(2), unit(TURN / 3)), mul(c(2), unit(-TURN / 3))], says: /relative to the centre/ },
    { roots: [add(triangleCentre, mul(sub(cornerA, triangleCentre), I)), add(triangleCentre, mul(sub(cornerA, triangleCentre), neg(I)))], says: /quarter of a turn/ },
  ]);
  numberCase('(b) [3 marks] Find the length of one side of the triangle', distance(cornerA, otherCorners[0]), [
    { value: distance(cornerA, triangleCentre), says: /distance from the centre to a corner/ },
    { value: 2 * distance(cornerA, triangleCentre), says: /diameter/ },
  ], { rounding: 0.005 });
  assert.ok(near(shoelace([cornerA, otherCorners[0], otherCorners[1]]), 3 * SQRT3), 'the area is 3 root 3');
  // question 4: w = -4 root 2 + 4 root 2 i
  const wFour = c(-4 * SQRT2, 4 * SQRT2);
  polarCase('(a) [3 marks] Express {m:w}', wFour, [rt('(8, -pi/4)', 'calculator', 8, calculator(wFour)), rt('(64, 3pi/4)', 'r2', 64, polar(wFour).theta)]);
  const cubesOfW = rootsOf(wFour, 3);
  cubesOfW.forEach((cube) => assert.ok(equalsNumber(powerOf(cube, 3), wFour)));
  const negativeArgument = cubesOfW.find((cube) => polar(cube).theta < 0);
  assert.equal(cubesOfW.filter((cube) => polar(cube).theta < 0).length, 1, 'exactly one cube root has a negative argument');
  polarCase('(b) [4 marks] One of the cube roots of {m:w} has a negative argument', negativeArgument, [rt('(2, 19pi/12)', 'turn', 2, (19 * PI) / 12), rt('(2, pi/4)', /\{m:k=0\}/, 2, PI / 4)]);
  numberCase('(c) [3 marks] Find the sum of the three cube roots', sum(cubesOfW).re, [{ value: cubesOfW.reduce((total, cube) => total + Math.hypot(cube.re, cube.im), 0), says: /added the moduli/ }]);
  noProblems();
});

// ======================================================================
// the facts the lessons state, the proofs, the spot-the-mistake claims
// ======================================================================

test('the facts the lessons state are true for several values of n', () => {
  for (const n of [2, 3, 4, 5, 6, 7, 8, 12]) {
    const roots = rootsOf(c(1), n);
    assert.equal(roots.length, n);
    roots.forEach((root) => assert.ok(equalsNumber(powerOf(root, n), c(1)), `each is an nth root of 1 (n=${n})`));
    roots.forEach((root, i) => roots.forEach((other, j) => { if (i < j) assert.ok(!same(root, other, 1e-9), 'n different roots'); }));
    assert.ok(same(sum(roots), c(0), 1e-9), `the roots of unity add to 0 (n=${n})`);
    const omega = unit(TURN / n);
    roots.forEach((root, k) => assert.ok(same(root, powerOf(omega, k), 1e-9), 'the roots are the powers of omega'));
    // the roots come in conjugate pairs
    roots.forEach((root) => assert.ok(roots.some((other) => same(other, conj(root), 1e-9)), 'the conjugate of a root is a root'));
    // the side of the polygon, and its area, for circle radius r
    for (const r of [1, 2, 3.5]) {
      const corners = roots.map((root) => scale(r, root));
      assert.ok(near(distance(corners[0], corners[1]), 2 * r * Math.sin(PI / n)), `side = 2 r sin(pi/n) (n=${n})`);
      if (n >= 3) assert.ok(near(shoelace(corners), (n / 2) * r * r * Math.sin(TURN / n)), `area = n/2 r^2 sin(2 pi/n) (n=${n})`);
    }
    // the product of the distances from the corner 1 to the others is n
    const product = roots.slice(1).reduce((total, root) => total * distance(c(1), root), 1);
    assert.ok(near(product, n), `the product of the distances from 1 is n (n=${n})`);
    // the product of the roots is (-1)^(n-1)
    const productOfRoots = roots.reduce((total, root) => mul(total, root), c(1));
    assert.ok(same(productOfRoots, c((-1) ** (n - 1)), 1e-9), `the product of the roots is (-1)^(n-1) (n=${n})`);
  }
  // z^n = w has n roots: z_0 u^k with u = e^(2 pi i/n)
  for (const w of [c(-8), c(1, 1), c(0, -2), c(3, -4)]) {
    for (const n of [2, 3, 5]) {
      const first = rootsOf(w, n)[0];
      assert.ok(sameSet(rootsOf(w, n), [...Array(n).keys()].map((k) => mul(first, powerOf(unit(TURN / n), k)))), 'the roots are one root times the roots of unity');
    }
  }
  // |1 - e^(i theta)| = 2 sin(theta/2), and the conjugate of a root of unity is its reciprocal
  for (const theta of [0.4, 1, 2, 3]) assert.ok(near(distance(c(1), unit(theta)), 2 * Math.sin(theta / 2)));
  for (const k of [1, 2, 3]) assert.ok(same(conj(powerOf(unit(TURN / 7), k)), powerOf(unit(TURN / 7), 7 - k), 1e-9));
  // the exact cosines the page finds
  assert.ok(near(Math.cos(TURN / 5), (Math.sqrt(5) - 1) / 4) && near(Math.cos((2 * TURN) / 5), -(Math.sqrt(5) + 1) / 4));
});

test('the spot-the-mistake claims are true, and the corrected answers are right', () => {
  // Ana: the three cube roots of 8 are 2 and 2e^(+-2 pi i/3); her arguments pi/3 and 2pi/3 are wrong
  const cubesOfEight = rootsOf(c(8), 3);
  assert.ok(sameSet(cubesOfEight, [c(2), fromPolar(2, (2 * PI) / 3), fromPolar(2, (-2 * PI) / 3)]));
  assert.ok(!equalsNumber(powerOf(fromPolar(2, PI / 3), 3), c(8)) && same(powerOf(fromPolar(2, PI / 3), 3), c(-8), 1e-9));
  // Ben: z^4 = -16 has the four roots plus or minus root 2 plus or minus root 2 i
  const fourths = rootsOf(c(-16), 4);
  assert.ok(sameSet(fourths, [c(SQRT2, SQRT2), c(SQRT2, -SQRT2), c(-SQRT2, SQRT2), c(-SQRT2, -SQRT2)]));
  assert.ok(same(powerOf(c(SQRT2, SQRT2), 4), c(-16), 1e-9) && same(powerOf(c(2, 2), 4), c(-64), 1e-9));
  // Cleo: the four roots other than 1 add to -1, and all five add to 0
  const fifths = rootsOf(c(1), 5);
  assert.ok(same(sum(fifths.slice(1)), c(-1), 1e-9) && same(sum(fifths), c(0), 1e-9));
  // Dan: (z - 2)^3 = 1 has the roots 2 + u, not 2u
  const danRoots = rootsOf(c(1), 3).map((root) => add(c(2), root));
  danRoots.forEach((root) => assert.ok(equalsNumber(powerOf(sub(root, c(2)), 3), c(1))));
  assert.ok(sameSet(danRoots, [c(3), add(c(2), W3), add(c(2), conj(W3))]));
  assert.ok(!equalsNumber(powerOf(sub(c(2), c(2)), 3), c(1)) && !equalsNumber(powerOf(sub(scale(2, W3), c(2)), 3), c(1)));
  // Eve: the sixth roots of unity are 1 apart, and 2 is the distance between opposite corners
  const sixths = rootsOf(c(1), 6);
  assert.ok(near(distance(sixths[0], sixths[1]), 1) && near(distance(sixths[0], sixths[3]), 2) && near(2 * Math.sin(PI / 6), 1));
  assert.ok(same(sub(c(1), fromPolar(1, PI / 3)), c(0.5, -SQRT3 / 2), 1e-9));
});

test('the written proofs are true, and the worked values in them are right', () => {
  // conjugate of a root of unity is a root, and its reciprocal; the product of the roots; |1 - e^(i theta)|
  for (const n of [3, 4, 5, 6, 9]) {
    const roots = rootsOf(c(1), n);
    for (const root of roots) {
      const conjugate = conj(root);
      assert.ok(equalsNumber(powerOf(conjugate, n), c(1)), 'the conjugate of a root of unity is a root of unity');
      assert.ok(same(mul(root, conjugate), c(1), 1e-9), 'z times its conjugate is 1, so the conjugate is the reciprocal');
    }
    assert.ok(same(roots.reduce((total, root) => mul(total, root), c(1)), c((-1) ** (n - 1)), 1e-9));
    // the exponent sum 0 + 1 + ... + (n-1) is n(n-1)/2, and e^(i pi (n-1)) is (-1)^(n-1)
    assert.equal([...Array(n).keys()].reduce((total, k) => total + k, 0), (n * (n - 1)) / 2);
    assert.ok(same(unit(PI * (n - 1)), c((-1) ** (n - 1)), 1e-9));
  }
  for (const theta of [0.3, 1.2, 2.5, 3]) {
    const gap = sub(c(1), unit(theta));
    // 1 - e^(i theta) = -2 i sin(theta/2) e^(i theta/2)
    assert.ok(same(gap, mul(mul(c(0, -2 * Math.sin(theta / 2)), unit(theta / 2)), c(1)), 1e-9));
    assert.ok(near(Math.hypot(gap.re, gap.im), 2 * Math.sin(theta / 2)));
  }
  assert.equal(written.length, 5, 'three proofs and two exam proofs');
  assert.deepEqual(written.map((question) => question.marks), [3, 4, 4, 4, 4]);
  for (const question of written) assert.ok(question.block.includes('class="markscheme"') && question.ladderSteps >= 2 && question.block.includes('class="solution"'));
});

test('the multiple-choice questions have one right option and a reason for every other', () => {
  assert.equal(choices.length, 6, 'five spot-the-mistake questions and one picture question');
  for (const question of choices) {
    assert.equal((question.block.match(/<li data-correct>/g) ?? []).length, 1, 'one correct option');
    const options = [...question.block.matchAll(/<li data-(?:correct|why="([^"]*)")>/g)];
    assert.ok(options.length >= 3, 'at least three options');
    for (const option of options.filter((found) => found[1] !== undefined)) assert.ok(option[1].length > 20, 'a reason for each wrong option');
    assert.ok(question.ladderSteps >= 2, 'a two-step ladder');
  }
});

test('the exam parts and the written proofs carry the right marks, and every mark scheme adds up', () => {
  const examStart = SOURCE.indexOf('exam-section');
  const examQuestions = QUESTIONS.filter((question) => SOURCE.indexOf(question.block.slice(0, 120)) > examStart);
  assert.equal(SOURCE.slice(examStart).match(/<h3>Question \d/g).length, 4, 'four multi-part questions');
  assert.equal(examQuestions.reduce((total, question) => total + question.marks, 0), 40, 'the exam is out of 40 marks');
  assert.deepEqual(SOURCE.slice(examStart).match(/<h3>Question \d \(\d+ marks\)/g), ['<h3>Question 1 (10 marks)', '<h3>Question 2 (10 marks)', '<h3>Question 3 (10 marks)', '<h3>Question 4 (10 marks)']);
  const blocks = SOURCE.slice(examStart).split(/(?=<h3>Question \d)/).filter((part) => part.startsWith('<h3>Question'));
  for (const part of blocks) {
    const header = Number(/\((\d+) marks\)/.exec(part)[1]);
    const marks = [...part.matchAll(/data-marks="(\d+)"/g)].reduce((total, found) => total + Number(found[1]), 0);
    assert.equal(marks, header, `${part.slice(0, 30)}: the parts add up to the header`);
  }
  for (const question of QUESTIONS.filter((candidate) => candidate.marks !== undefined)) {
    const scheme = question.block.match(/<ul class="markscheme">[\s\S]*?<\/ul>/)[0];
    assert.equal((scheme.match(/<li>/g) ?? []).length, question.marks, `a mark scheme line for each of the ${question.marks} marks in ${plain(question.text).slice(0, 50)}`);
    assert.equal((scheme.match(/<li><b>[MAB]1<\/b>/g) ?? []).length, question.marks, 'every line of a mark scheme starts with M1, A1 or B1');
    assert.match(plain(question.text), new RegExp(`\\[${question.marks} marks\\]`), 'the printed marks match');
  }
});

test('every equation written in the page is true, with the rounding the page shows', () => {
  const failures = [];
  let checked = 0;
  // the deliberately wrong workings quoted in wrong-answer messages and in the spot-the-mistake questions
  const WRONG_WORKINGS = ['i^2=1', 'i^3=i'];
  for (const expression of mathOf(SOURCE)) {
    if (WRONG_WORKINGS.some((slip) => expression.includes(slip))) continue;
    const sides = expression.split('=').map((side) => side.trim()).filter((side) => side !== '');
    const read = sides.map((side) => ({ side, value: /[<>"]/.test(side) ? undefined : tryEvaluate(side) })).filter((entry) => entry.value !== undefined);
    for (let at = 1; at < read.length; at += 1) {
      checked += 1;
      const places = shortestDecimal(`${read[at - 1].side} ${read[at].side}`);
      const tolerance = places === null ? 1e-9 : 1.1 * 10 ** -places;
      const equal = Math.abs(read[at].value.re - read[at - 1].value.re) <= tolerance * (places === null ? Math.max(1, Math.abs(read[at].value.re)) : 1)
        && Math.abs(read[at].value.im - read[at - 1].value.im) <= tolerance * (places === null ? Math.max(1, Math.abs(read[at].value.im)) : 1);
      if (!equal) failures.push(`${expression} (${read[at - 1].side} is not ${read[at].side})`);
    }
  }
  assert.deepEqual(failures, []);
  assert.ok(checked > 120, `${checked} equalities were read and checked`);
});

test('the page has the parts the plan asks of a Further Pure topic', () => {
  assert.ok(QUESTIONS.length >= 60, `${QUESTIONS.length} questions`);
  assert.ok(modarg.length >= 12, 'many modulus-and-argument questions');
  assert.ok(QUESTIONS.filter((question) => question.mode === 'exact').length >= 2, 'some expression questions');
  assert.ok(QUESTIONS.filter((question) => question.mode === 'complex').length >= 20, 'many complex-number questions');
  assert.ok(modarg.some((question) => question.asks === 'argument') && modarg.some((question) => question.asks === undefined), 'argument and both');
  assert.ok(modarg.every((question) => question.unit === undefined), 'every exponential-form question is in radians');
  assert.ok(!/class="blank"[^>]*data-mode="modarg"|data-mode="modarg"[^>]*class="blank"/.test(SOURCE), 'modarg is only on whole questions');
  const checkSets = SOURCE.match(/<section class="ckw">/g).length;
  assert.ok(checkSets >= 9, `${checkSets} check-your-knowledge sets`);
  assert.equal(SOURCE.match(/<section class="flip-section">/g).length, 1);
  assert.equal(SOURCE.match(/<section class="exam-section">/g).length, 1);
  assert.match(SOURCE, /<b>Which exam boards need this\?<\/b> Every board: AQA, Edexcel, OCR A and OCR MEI/);
  assert.match(SOURCE, /<b>Calculator or by hand\?<\/b>/);
  assert.ok(SOURCE.indexOf('id="how-to-type"') < SOURCE.indexOf('data-mode="modarg"'), 'the typing help comes before the first modulus-argument question');
  assert.ok(SOURCE.indexOf('id="how-to-type"') < SOURCE.indexOf('data-mode="exact"'), 'the typing help comes before the first expression question');
  assert.equal((SOURCE.match(/<div class="worked faded">/g) ?? []).length, 5, 'a faded example in each lesson');
  assert.equal((SOURCE.match(/<details class="check-line">/g) ?? []).length, 5, 'each faded example has its check line');
  assert.match(SOURCE, /<h2>Prove it<\/h2>/);
  assert.ok(SOURCE.includes('href="de-moivre.html"') && SOURCE.includes('href="complex-loci.html"'), 'links to the pages it builds on and leads to');
  assert.equal((SOURCE.match(/<h2>\d\. /g) ?? []).length, 5, 'five numbered lessons');
  const levels = [...SOURCE.matchAll(/<h([1-6])[ >]/g)].map((found) => Number(found[1]));
  for (let at = 1; at < levels.length; at += 1) assert.ok(levels[at] - levels[at - 1] <= 1, `heading level jumps from ${levels[at - 1]} to ${levels[at]}`);
  for (const question of QUESTIONS) {
    assert.ok(question.ladderSteps >= 2, `a help ladder in ${plain(question.text).slice(0, 50)}`);
    assert.ok(question.block.includes('class="solution"'), `a solution in ${plain(question.text).slice(0, 50)}`);
  }
  for (const question of typedQuestions) assert.ok(question.keys.length > 0, 'a typed question has a key');
  const withWrongs = typedQuestions.filter((question) => question.wrongs.length > 0);
  assert.ok(withWrongs.length >= typedQuestions.length - 6, 'wrong-answer messages on the typed questions');
  for (const question of typedQuestions) for (const wrong of question.wrongs) assert.ok(plain(wrong.message).length > 30, 'a wrong-answer message says something');
  assert.ok(!/https?:\/\//.test(SOURCE.replace(/xmlns="[^"]*"/g, '')), 'no address on the page');
  assert.ok(!/@/.test(SOURCE), 'no email address');
  assert.ok(!/<(script|iframe|link|img)\b/i.test(SOURCE), 'nothing is loaded by the page itself');
  assert.ok(!/[^\x00-\x7f]/.test(SOURCE), 'the source is plain ASCII');
  const uncovered = QUESTIONS.filter((question) => !covered.has(question) && question.type === undefined);
  assert.deepEqual(uncovered.map((question) => plain(question.text).slice(0, 60)), []);
});

test('lesson 5: the three pictures of a turn about a point show the worked example', () => {
  const drawn = [1, 2, 3].map((step) => FIGURES[`complex-roots-about-point-${step}`]());
  const [centre, start] = readPoints(drawn[0]);
  assert.ok(same(centre, c(3, 0), 1e-9) && same(start, c(1, 2), 1e-9), 'c and z are the numbers in the example');
  const fromCentre = sub(start, centre);
  const turned = mul(c(0, -1), fromCentre);
  assert.ok(same(readArrows(drawn[0])[0], fromCentre, 1e-9), 'step 1 draws z - c');
  assert.match(drawn[0], /data-z="-2,2" data-from="3,0"/);
  const secondStep = readArrows(drawn[1]);
  assert.ok(same(secondStep[0], fromCentre, 1e-9) && same(secondStep[1], turned, 1e-9), 'step 2 turns it a quarter turn clockwise');
  assert.ok(same(readArrows(drawn[2])[0], turned, 1e-9), 'step 3 moves the turned arrow');
  assert.match(drawn[2], /data-from="3,0"/);
  const image = readPoints(drawn[2])[2];
  assert.ok(same(image, add(centre, turned), 1e-9) && same(image, c(5, 2), 1e-9), 'and it ends at the answer the page gives');
  const places = [1, 2, 3].map((step) => SOURCE.indexOf(`{fig:complex-roots-about-point-${step}}`));
  assert.ok(places[0] > SOURCE.indexOf('rotating about another point') && places[0] < places[1] && places[1] < places[2], 'they follow the worked example, in order');
});

/** Every segment drawn with its ends recorded, as pairs of complex numbers. */
const readSegments = (svg, cls) => [...svg.matchAll(new RegExp(`<line class="${cls}" data-ends="([^"]*)"`, 'g'))].map((found) => { const [a, b, x, y] = found[1].split(',').map(Number); return [c(a, b), c(x, y)]; });
const isClose = (a, b) => Math.hypot(a.re - b.re, a.im - b.im) < 1e-5;

test('lesson 2: the fifth roots of unity are drawn in conjugate pairs, and tip to tail they close up', () => {
  const svg = FIGURES['complex-roots-fifth-roots']();
  const roots = readPoints(svg);
  assert.equal(roots.length, 5);
  roots.forEach((root, k) => assert.ok(isClose(root, fromPolar(1, (TURN * k) / 5)) && isClose(power(root, 5), c(1)), 'the dots are 1, omega, omega^2, ... in order'));
  const pairs = readSegments(svg, 'curve-b');
  assert.equal(pairs.length, 2);
  pairs.forEach(([from, to], at) => assert.ok(isClose(from, conj(to)) && isClose(from, roots[at + 1]) && isClose(to, roots[4 - at]), 'a dashed line joins a root to its conjugate'));
  assert.ok(Math.abs(Number(/data-angle="([^"]*)"/.exec(svg)[1]) - TURN / 5) < 1e-5, 'the marked gap is 2 pi / 5');
  const sum = FIGURES['complex-roots-sum-zero']();
  const arrows = readArrows(sum);
  assert.equal(arrows.length, 5);
  const starts = [c(0), ...[...sum.matchAll(/data-from="([^,"]+),([^"]+)"/g)].map((found) => c(Number(found[1]), Number(found[2])))];
  assert.equal(starts.length, 5);
  arrows.forEach((arrow, k) => {
    assert.ok(isClose(arrow, roots[k]), 'the arrows are the five roots');
    assert.ok(isClose(add(starts[k], arrow), starts[(k + 1) % 5]), 'each arrow ends where the next begins, and the last ends at the origin');
  });
});

test('lesson 3: the triangle, the moved triangle and the square are drawn from their numbers', () => {
  const triangle = FIGURES['complex-roots-triangle']();
  const [tipX, tipY, rightX, rightY, leftX, leftY] = /data-triangle="([^"]*)"/.exec(triangle)[1].split(',').map(Number);
  const [tip, right, left] = [c(tipX, tipY), c(rightX, rightY), c(leftX, leftY)];
  const r = Math.hypot(right.re, right.im);
  assert.ok(isClose(tip, c(0)) && Math.abs(Math.hypot(left.re, left.im) - r) < 1e-5, 'two sides of length r from the centre');
  const halfSide = Number(/data-half-side="([^"]*)"/.exec(triangle)[1]);
  assert.ok(Math.abs(halfSide - r * Math.sin(PI / 6)) < 1e-5 && Math.abs(2 * halfSide - Math.hypot(right.re - left.re, right.im - left.im)) < 1e-5, 'half a side is r sin(pi / n)');
  assert.deepEqual([...triangle.matchAll(/data-angle="([^"]*)"/g)].map((found) => Number(found[1]).toFixed(4)), [PI / 6, PI / 6, PI / 3].map((angle) => angle.toFixed(4)));

  const moved = FIGURES['complex-roots-moved-centre']();
  const before = readSegments(moved, 'curve-b').map(([from]) => from);
  const after = readSegments(moved, 'curve').map(([from]) => from);
  assert.equal(before.length, 3);
  before.forEach((corner, k) => {
    assert.ok(isClose(power(corner, 3), c(1)) && isClose(after[k], add(corner, c(2))), 'each corner moves by 2');
    assert.ok(isClose(power(sub(after[k], c(2)), 3), c(1)), 'and solves (z - 2)^3 = 1');
  });
  assert.ok(isClose(readArrows(moved)[0], c(2)), 'the arrow is the move');

  const square = FIGURES['complex-roots-square']();
  const corners = readSegments(square, 'line').map(([from]) => from);
  assert.equal(corners.length, 4);
  [c(1), c(5), c(5, 4), c(1, 4)].forEach((corner, k) => assert.ok(isClose(corners[k], corner), 'the corners the page gives'));
  const [toOpposite, oneWay, otherWay] = readArrows(square);
  assert.ok(isClose(toOpposite, c(2, 2)) && isClose(oneWay, mul(c(0, 1), toOpposite)) && isClose(otherWay, mul(c(0, -1), toOpposite)), 'quarter turns either way');
  assert.equal((square.match(/right-angle/g) ?? []).length, 2);
});

test('the lesson pictures follow the words they show', () => {
  for (const [words, id] of [
    ['The roots add up to zero.', 'fifth-roots'], ['{fig:complex-roots-fifth-roots}', 'sum-zero'], ['Two measurements of the polygon', 'triangle'],
    ['Worked example: a centre that is not the origin', 'moved-centre'], ['Worked example: from two opposite corners', 'square'],
  ]) {
    const [at, figure] = [SOURCE.indexOf(words), SOURCE.indexOf(`{fig:complex-roots-${id}}`)];
    assert.ok(at > 0 && figure > at && figure - at < 2600, `${id} comes just after "${words}"`);
  }
});

test('the question figures never give away an answer', () => {
  for (const [name, build] of Object.entries(FIGURES)) {
    const svg = build();
    const title = /<title[^>]*>([^<]*)/.exec(svg)?.[1] ?? '';
    const description = /<desc[^>]*>([^<]*)/.exec(svg)?.[1] ?? '';
    assert.ok(title.length > 0 && description.length > 0, `${name} has a title and a description`);
    if (/-(find|choose)-/.test(name)) {
      assert.ok(!/\d/.test(title), `${name}: the title has no numbers`);
      assert.ok(!/modulus|argument|distance|angle|pi\b|real part|imaginary part|e to the|power|squared|cubed/i.test(`${title} ${description}`), `${name}: no hint in the title or description`);
    }
  }
});
