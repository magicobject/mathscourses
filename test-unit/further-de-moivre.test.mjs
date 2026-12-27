// Checks for the Further Pure "De Moivre's theorem" page (src/pages/courses/further-pure/de-moivre.html)
// that a general test cannot make.
//
// Every typed answer is worked out again here from the number printed in the question (or read from the figure it shows),
// with a small complex-number calculator written for this file: Math.hypot and Math.atan2 for the modulus and the argument,
// Math.cos and Math.sin for e^(i theta), and repeated complex multiplication for a power (never de Moivre's theorem itself).
// It shares nothing with the book's answer checker, which is used only to READ the keys. An answer that is an expression in
// c = cos theta, s = sin theta or t = tan theta is worked out by putting numbers in for the letters and comparing it with
// cos 3 theta, sin 4 theta and so on, taken straight from Math.cos and Math.sin. Every wrong answer that has its own message
// is checked to be the value its named slip gives (the modulus multiplied and not raised, the argument left alone, a whole
// turn out, i squared taken as +1, a term dropped from a binomial expansion ...), and that its message names that slip.
// Every equation written in the page's maths shorthand is read and added up again, and the written proofs, the multiple-angle
// and power-reduction identities, the sums of series and the induction results are checked with numbers.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { matches } from '../public/js/book-answer.mjs';
import { readComplexAnswer } from '../public/js/book-answer-complex.mjs';
import { assessModArg, readModArg, readModArgSettings } from '../public/js/book-answer-modarg.mjs';
import { FIGURES } from '../src/book/further/figures/de-moivre.mjs';
import { withoutPushIt } from './support/further-push-it.mjs';

const ROOT = join(import.meta.dirname, '..');
const SOURCE = withoutPushIt(readFileSync(join(ROOT, 'src', 'pages', 'courses', 'further-pure', 'de-moivre.html'), 'utf8')); // the optional "Push it!" questions are checked in further-push-it.test.mjs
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
  cosSwap: /swapped the cosine and the sine/,
  acute: /acute angle/,
  calculator: /calculator/,
  sign: /below the real axis|above the real axis|negative|positive|sign/,
  turn: /same direction|right direction/,
  quarter: /quarter/,
  addModuli: /added the moduli/,
  addArguments: /added the arguments/,
  subtractArguments: /subtracted the arguments/,
  reversed: /wrong way round/,
  mirror: /mirror image/,
  multipliedModuli: /multiplied the moduli/,
  modulusMultiplied: /multiplied the modulus by|did not (?:raise|square) the modulus/,
  argumentKept: /left the argument as it was/,
  argumentDivided: /divided by 3/,
  half: /half turn|whole turn/,
  anything: /./,
};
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
    assert.match(plain(wrong.message), SAYS[entry.name], `${fragments}: the message for ${entry.value} names the slip "${entry.name}"`);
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
    assert.match(plain(wrong.message), SAYS[entry.name ?? 'anything'], `${fragments}: the message for ${entry.value}`);
  }
}

/** A question whose key is a plain number (value mode). */
function numberCase(...args) { collect(() => strictNumberCase(...args)); }
function strictNumberCase(fragments, answer, slips, { rounding = 0 } = {}) {
  const question = find(...[fragments].flat());
  covered.add(question);
  assert.equal(question.mode, 'value', fragments);
  const numberOf = (text) => evaluate(text).re;
  assert.ok(Math.abs(numberOf(question.keys[0]) - answer) <= Math.max(rounding, 1e-9), `${fragments}: key ${question.keys[0]} should be ${answer}`);
  const listed = question.wrongs.flatMap((wrong) => wrong.value.split(';').map((part) => numberOf(part.trim())));
  for (const entry of slips) assert.ok(listed.some((value) => Math.abs(value - entry) <= Math.max(rounding, 1e-9) + 0.006), `${fragments}: no wrong answer equals ${entry}`);
  assert.equal(question.wrongs.length, slips.length, `${fragments}: wrong answers`);
  for (const value of listed) assert.ok(Math.abs(value - answer) > Math.max(rounding, 1e-9), `${fragments}: a wrong answer equals the answer`);
}

const unit = (theta) => fromPolar(1, theta);


// ---- answers that are expressions in c = cos theta, s = sin theta and t = tan theta ----
const THETAS = [0.3, 0.9, 1.3, 2.2];
const WORDS_KEPT = new Set([...FUNCTIONS, 'e', 'i', 'pi', 'deg']);
/** The value of a typed expression in c, s and t (and nothing else) at the angle theta, with the letters replaced by numbers. */
function valueAt(expression, theta) {
  const environment = { c: Math.cos(theta), s: Math.sin(theta), t: Math.tan(theta) };
  const numeric = expression.replace(/[A-Za-z]+/g, (word) => (WORDS_KEPT.has(word) ? word : [...word].map((letter) => {
    assert.ok(letter in environment, `${expression}: the letter ${letter} is not c, s or t`);
    return `(${environment[letter].toFixed(12)})`;
  }).join('')));
  return evaluate(numeric).re;
}
const sameFunction = (expression, wanted) => THETAS.every((theta) => near(valueAt(expression, theta), wanted(theta), 1e-9));

/**
 * A question whose key is an expression in c, s or t (typed in the book's exact mode): the key must equal the function it is
 * for at several angles, and each wrong answer must be the function its named slip gives, and not the right one.
 */
function exactCase(...args) { collect(() => strictExactCase(...args)); }
function strictExactCase(fragments, target, slips) {
  const question = find(...[fragments].flat());
  covered.add(question);
  assert.equal(question.mode, 'exact', fragments);
  assert.ok(question.keys.length >= 1);
  for (const key of question.keys) {
    assert.ok(sameFunction(key, target), `${fragments}: the key ${key} is not the function it is for`);
    assert.equal(matches(key, question.keys, 'exact'), true, `${fragments}: the key ${key} is accepted`);
  }
  assert.deepEqual(question.wrongs.map((wrong) => wrong.value).sort(), slips.map((entry) => entry.value).sort(), `${fragments}: wrong answers`);
  for (const entry of slips) {
    const wrong = question.wrongs.find((candidate) => candidate.value === entry.value);
    assert.ok(sameFunction(entry.value, entry.gives), `${fragments}: ${entry.value} is not what its slip gives`);
    assert.ok(!sameFunction(entry.value, target), `${fragments}: the slip ${entry.value} is the right answer`);
    assert.equal(matches(entry.value, question.keys, 'exact'), false, `${fragments}: ${entry.value} must not be marked right`);
    assert.match(plain(wrong.message), SAYS[entry.name ?? 'anything'], `${fragments}: the message for ${entry.value}`);
  }
}

/** A complex number to a whole power, from `z` (never by de Moivre's theorem). */
const powerOf = (z, n) => power(z, n);
const readPoints = (svg) => [...svg.matchAll(/class="argand-point" data-z="(-?[\d.e-]+),(-?[\d.e-]+)"/g)].map((match) => c(Number(match[1]), Number(match[2])));
const readArrows = (svg) => [...svg.matchAll(/class="argand-vector" data-z="(-?[\d.e-]+),(-?[\d.e-]+)"/g)].map((match) => c(Number(match[1]), Number(match[2])));

// ======================================================================
// the typed answers
// ======================================================================

test('warm-up and recap answers are worked out again, and each wrong answer is a real slip', () => {
  const secondQuarter = c(-1, SQRT3);
  polarCase('{m:z=-1+sqrt(3)i}. Write', secondQuarter, [rt('(2, pi/3)', 'acute', 2, acute(secondQuarter)), rt('(2, -pi/3)', 'calculator', 2, calculator(secondQuarter))]);
  numberCase('Work out {m:nCr(4, 2)}', (4 * 3 * 2 * 1) / ((2 * 1) * (2 * 1)), [4 * 2, (4 * 3 * 2 * 1) / 2]);
  complexCase('Work out {m:i^5}', powerOf(I, 5), [{ value: '1', z: powerOf(I, 4) }, { value: '-i', z: powerOf(I, 3) }]);
  const onePlusI = c(1, 1);
  polarCase('{m:z=1+i}. Write', onePlusI, [rt('(2, pi/4)', 'r2', 2, PI / 4)]);
  polarCase('{m:z_1=2e^(i frac(pi, 6))} and {m:z_2=3e^(i frac(pi, 3))}', mul(fromPolar(2, PI / 6), fromPolar(3, PI / 3)), [rt('(5, pi/2)', 'addModuli', 5, PI / 2), rt('(6, -pi/6)', 'subtractArguments', 6, PI / 6 - PI / 3)]);
  exactCase('Write {m:cos 2theta} using only {m:c}', (theta) => Math.cos(2 * theta), [
    { value: '1-2c^2', gives: (theta) => 1 - 2 * Math.cos(theta) ** 2, name: 'anything' },
    { value: 'c^2-1', gives: (theta) => Math.cos(theta) ** 2 - 1, name: 'anything' },
  ]);
  noProblems();
});

test('lesson 1: every power on the unit circle is worked out by multiplying out, and each slip is a real one', () => {
  const sixth = c(Math.cos(PI / 6), Math.sin(PI / 6));
  complexCase('Find {m:(cos frac(pi, 6)+i sin frac(pi, 6))^3}', powerOf(sixth, 3), [{ value: '3sqrt(3)/8+i/8', z: c(Math.cos(PI / 6) ** 3, Math.sin(PI / 6) ** 3), name: 'anything' }]);
  const fourth = c(Math.cos(PI / 4), Math.sin(PI / 4));
  complexCase('Find {m:(cos frac(pi, 4)+i sin frac(pi, 4))^6}', powerOf(fourth, 6), [{ value: 'i', z: unit(PI / 2), name: 'quarter' }]);
  const ninth = c(Math.cos(PI / 9), Math.sin(PI / 9));
  complexCase('Find {m:(cos frac(pi, 9)+i sin frac(pi, 9))^3}', powerOf(ninth, 3), [{ value: 'sqrt(3)/2+i/2', z: c(Math.sin(PI / 3), Math.cos(PI / 3)), name: 'cosSwap' }]);
  const third = c(Math.cos(PI / 3), Math.sin(PI / 3));
  complexCase('Find {m:(cos frac(pi, 3)+i sin frac(pi, 3))^(-2)}', powerOf(third, -2), [{ value: '-1/2+sqrt(3)i/2', z: powerOf(third, 2), name: 'sign' }]);
  const doubled = (angle) => c(Math.cos(angle), Math.sin(angle));
  numberCase('{m:(cos 2theta+i sin 2theta)^5=cos q theta+i sin q theta}', 10, [2 + 5, 2 ** 5]);
  // the power of the number with angle 2 theta is the number with angle 10 theta, at several angles
  for (const theta of [0.2, 0.7, 1.9]) assert.ok(same(powerOf(doubled(2 * theta), 5), doubled(10 * theta), 1e-9));
  complexCase('Find {m:(e^(i frac(pi, 3)))^3}', powerOf(unit(PI / 3), 3), [{ value: '1', z: c(1), name: 'half' }]);
  const three = scale(3, c(Math.cos(PI / 5), Math.sin(PI / 5)));
  polarCase('{m:z=3(cos frac(pi, 5)+i sin frac(pi, 5))}. Find', powerOf(three, 5), [rt('(15, pi)', 'modulusMultiplied', 15, PI), rt('(243, -pi)', 'turn', 243, -PI)]);
  noProblems();
});

test('lesson 2: every power of a complex number is worked out by multiplying out, and each slip is a real one', () => {
  const onePlusI = c(1, 1);
  polarCase('{m:z=1+i}. Find {m:z^6}', powerOf(onePlusI, 6), [rt('(8, 3pi/2)', 'turn', 8, 3 * PI / 2), rt('(6sqrt(2), -pi/2)', 'modulusMultiplied', 6 * SQRT2, -PI / 2)]);
  const rootThree = c(SQRT3, 1);
  polarCase('{m:z=sqrt(3)+i}. Find {m:z^4}', powerOf(rootThree, 4), [rt('(8, 2pi/3)', 'modulusMultiplied', 8, 2 * PI / 3), rt('(16, pi/6)', 'argumentKept', 16, PI / 6)]);
  complexCase('Find {m:(1-i)^6}', powerOf(c(1, -1), 6), [{ value: '-8i', z: powerOf(c(1, 1), 6).re === 0 ? c(0, -8) : c(0), name: 'sign' }]);
  assert.ok(same(powerOf(c(1, 1), 4), c(-4)), 'the worked example (1 + i)^4 is -4');
  complexCase('Find {m:(sqrt(3)+i)^6}', powerOf(rootThree, 6), [{ value: '64', z: c(64), name: 'sign' }, { value: '-12', z: c(-12), name: 'modulusMultiplied' }]);
  const oneMinusI = c(1, -1);
  complexCase('Find {m:(1-i)^5}', powerOf(oneMinusI, 5), [{ value: '-4-4i', z: fromPolar(SQRT2 ** 5, 5 * PI / 4), name: 'sign' }]);
  const minusOnePlusI = c(-1, 1);
  complexCase('Find {m:(-1+i)^(-3)}', powerOf(minusOnePlusI, -3), [{ value: '2+2i', z: powerOf(minusOnePlusI, 3), name: 'anything' }]);
  const conjugateRoot = c(1, -SQRT3);
  polarCase('{m:z=1-sqrt(3)i}. Find {m:z^5}', powerOf(conjugateRoot, 5), [rt('(32, -5pi/3)', 'turn', 32, -5 * PI / 3), rt('(10, pi/3)', 'modulusMultiplied', 10, PI / 3)]);
  numberCase('{m:z=3+4i}. Find {m:abs(z^3)}', Math.hypot(...Object.values(powerOf(c(3, 4), 3))), [3 * Math.hypot(3, 4)]);
  // the argument: a number with argument 2 pi / 5, cubed (any modulus)
  const fifth = fromPolar(1, 2 * PI / 5);
  polarCase('The argument of {m:z} is {m:frac(2pi, 5)}', powerOf(fifth, 3), [rt('6pi/5', 'turn', undefined, 6 * PI / 5), rt('2pi/15', 'argumentDivided', undefined, 2 * PI / 15)]);
  // the figure: read the point back from the picture, not from the page text
  const [figurePoint] = readPoints(FIGURES['de-moivre-find-power']());
  assert.ok(same(figurePoint, c(-2, 2)));
  complexCase('The Argand diagram shows the complex number {m:z}. Find {m:z^4}', powerOf(figurePoint, 4), [{ value: '64', z: c(64), name: 'sign' }, { value: '-2sqrt(2)', z: c(-2 * SQRT2), name: 'modulusMultiplied' }]);
  noProblems();
});

test('lesson 3: every multiple-angle expression is the function it is for, and each slip is a real one', () => {
  const cos = Math.cos;
  const sin = Math.sin;
  // the real and imaginary parts of (c + i s)^3, found by multiplying out: they ARE cos 3 theta and sin 3 theta
  for (const theta of THETAS) {
    const cube = powerOf(c(cos(theta), sin(theta)), 3);
    assert.ok(near(cube.re, cos(theta) ** 3 - 3 * cos(theta) * sin(theta) ** 2) && near(cube.im, 3 * cos(theta) ** 2 * sin(theta) - sin(theta) ** 3));
    assert.ok(near(cube.re, cos(3 * theta)) && near(cube.im, sin(3 * theta)));
  }
  const reParts = { 5: (c0, s0) => c0 ** 5 - 10 * c0 ** 3 * s0 ** 2 + 5 * c0 * s0 ** 4, 6: (c0, s0) => c0 ** 6 - 15 * c0 ** 4 * s0 ** 2 + 15 * c0 ** 2 * s0 ** 4 - s0 ** 6 };
  const imParts = { 5: (c0, s0) => 5 * c0 ** 4 * s0 - 10 * c0 ** 2 * s0 ** 3 + s0 ** 5, 6: (c0, s0) => 6 * c0 ** 5 * s0 - 20 * c0 ** 3 * s0 ** 3 + 6 * c0 * s0 ** 5 };
  // the real and imaginary parts of (c + i s)^5 and ^6, found by multiplying out, are the ones the page writes
  for (const theta of THETAS) for (const n of [5, 6]) {
    const power = powerOf(c(cos(theta), sin(theta)), n);
    assert.ok(near(power.re, reParts[n](cos(theta), sin(theta))) && near(power.im, imParts[n](cos(theta), sin(theta))), `parts of (c+is)^${n}`);
    assert.ok(near(power.re, cos(n * theta)) && near(power.im, sin(n * theta)));
  }
  exactCase('Find the real part of {m:(c+i s)^5}', (theta) => reParts[5](cos(theta), sin(theta)), [
    { value: 'c^5+10c^3s^2+5cs^4', gives: (theta) => cos(theta) ** 5 + 10 * cos(theta) ** 3 * sin(theta) ** 2 + 5 * cos(theta) * sin(theta) ** 4 },
    { value: 'c^5-10c^3s^2-5cs^4', gives: (theta) => cos(theta) ** 5 - 10 * cos(theta) ** 3 * sin(theta) ** 2 - 5 * cos(theta) * sin(theta) ** 4 },
  ]);
  exactCase('Find the imaginary part of {m:(c+i s)^5}', (theta) => imParts[5](cos(theta), sin(theta)), [
    { value: '5c^4s+10c^2s^3+s^5', gives: (theta) => 5 * cos(theta) ** 4 * sin(theta) + 10 * cos(theta) ** 2 * sin(theta) ** 3 + sin(theta) ** 5 },
    { value: '5c^4s-10c^2s^3-s^5', gives: (theta) => 5 * cos(theta) ** 4 * sin(theta) - 10 * cos(theta) ** 2 * sin(theta) ** 3 - sin(theta) ** 5 },
  ]);
  exactCase('Find the real part of {m:(c+i s)^6}', (theta) => reParts[6](cos(theta), sin(theta)), [
    { value: 'c^6-15c^4s^2+15c^2s^4+s^6', gives: (theta) => reParts[6](cos(theta), sin(theta)) + 2 * sin(theta) ** 6 },
    { value: 'c^6+15c^4s^2+15c^2s^4+s^6', gives: (theta) => cos(theta) ** 6 + 15 * cos(theta) ** 4 * sin(theta) ** 2 + 15 * cos(theta) ** 2 * sin(theta) ** 4 + sin(theta) ** 6 },
  ]);
  exactCase('Find the imaginary part of {m:(c+i s)^6}', (theta) => imParts[6](cos(theta), sin(theta)), [
    { value: '6c^5s+20c^3s^3+6cs^5', gives: (theta) => 6 * cos(theta) ** 5 * sin(theta) + 20 * cos(theta) ** 3 * sin(theta) ** 3 + 6 * cos(theta) * sin(theta) ** 5 },
    { value: '6c^5s-20c^3s^3-6cs^5', gives: (theta) => 6 * cos(theta) ** 5 * sin(theta) - 20 * cos(theta) ** 3 * sin(theta) ** 3 - 6 * cos(theta) * sin(theta) ** 5 },
  ]);
  exactCase('Write {m:cos 6theta} in terms of {m:c} only', (theta) => cos(6 * theta), [
    { value: '32c^6-45c^4+15c^2-1', gives: (theta) => cos(theta) ** 6 - 15 * cos(theta) ** 4 * (1 - cos(theta) ** 2) + 15 * cos(theta) ** 2 * (1 - cos(theta) ** 2) ** 2 - (1 - cos(theta) ** 6) },
  ]);
  const tanOf = Math.tan;
  exactCase('Write {m:tan 4theta} in terms of {m:t}', (theta) => tanOf(4 * theta), [
    { value: '(4t+4t^3)/(1+6t^2+t^4)', gives: (theta) => (4 * tanOf(theta) + 4 * tanOf(theta) ** 3) / (1 + 6 * tanOf(theta) ** 2 + tanOf(theta) ** 4) },
    { value: '(4t-4t^3)/(1-6t^2)', gives: (theta) => (4 * tanOf(theta) - 4 * tanOf(theta) ** 3) / (1 - 6 * tanOf(theta) ** 2) },
  ]);
  exactCase('Write {m:tan 5theta} in terms of {m:t}', (theta) => tanOf(5 * theta), [
    { value: '(5t+10t^3+t^5)/(1+10t^2+5t^4)', gives: (theta) => (5 * tanOf(theta) + 10 * tanOf(theta) ** 3 + tanOf(theta) ** 5) / (1 + 10 * tanOf(theta) ** 2 + 5 * tanOf(theta) ** 4) },
    { value: '(5t-10t^3+t^5)/(1-10t^2)', gives: (theta) => (5 * tanOf(theta) - 10 * tanOf(theta) ** 3 + tanOf(theta) ** 5) / (1 - 10 * tanOf(theta) ** 2) },
  ]);
  // the faded example: cos 4 theta in s only
  for (const theta of THETAS) assert.ok(near(cos(4 * theta), 8 * sin(theta) ** 4 - 8 * sin(theta) ** 2 + 1) && near(cos(4 * theta), (1 - sin(theta) ** 2) ** 2 - 6 * (1 - sin(theta) ** 2) * sin(theta) ** 2 + sin(theta) ** 4));
  // cos 5 theta = 16 c^5 - a c^3 + 5 c: a is 20, and the coefficient before substituting is 10
  numberCase('{m:cos 5theta=16c^5-a c^3+5c}', 20, [10]);
  for (const theta of THETAS) assert.ok(near(cos(5 * theta), 16 * cos(theta) ** 5 - 20 * cos(theta) ** 3 + 5 * cos(theta)));
  const binomial = (n, k) => { let value = 1; for (let step = 1; step <= k; step += 1) value = (value * (n - k + step)) / step; return value; };
  numberCase('Find the coefficient of {m:c^3 s^4}', binomial(7, 4), [-binomial(7, 4)]);
  // (c + i s)^7 has c^3 s^4 with the coefficient 35, from multiplying out
  for (const theta of THETAS) assert.ok(near(powerOf(c(cos(theta), sin(theta)), 7).re, cos(theta) ** 7 - 21 * cos(theta) ** 5 * sin(theta) ** 2 + 35 * cos(theta) ** 3 * sin(theta) ** 4 - 7 * cos(theta) * sin(theta) ** 6));
  // the real part of (c + i s)^4 has c^2 s^2 with the coefficient -6
  for (const theta of THETAS) assert.ok(near(powerOf(c(cos(theta), sin(theta)), 4).re, cos(theta) ** 4 - 6 * cos(theta) ** 2 * sin(theta) ** 2 + sin(theta) ** 4));
  const fraction = 1 / 3;
  numberCase('{m:cos theta=frac(1, 3)}. Find {m:cos 3theta}', 4 * fraction ** 3 - 3 * fraction, [-(4 * fraction ** 3 - 3 * fraction), (4 * fraction) ** 3 - 3 * fraction]);
  // the angle with cosine 1/3 has cos 3 theta = -23/27
  assert.ok(near(Math.cos(3 * Math.acos(1 / 3)), -23 / 27));
  // the worked check at cos theta = 3/5
  assert.ok(near(Math.cos(3 * Math.acos(3 / 5)), -117 / 125));
  noProblems();
});

test('lesson 4: every power-reduction answer is worked out, and each slip is a real one', () => {
  const cos = Math.cos;
  const sin = Math.sin;
  const z = unit(PI / 4);
  complexCase('{m:z=e^(i frac(pi, 4))}. Find {m:z^3+frac(1, z^3)}', add(powerOf(z, 3), div(c(1), powerOf(z, 3))), [{ value: 'sqrt(2)', z: c(SQRT2), name: 'sign' }, { value: '-sqrt(2)/2', z: c(-SQRT2 / 2) }]);
  const sixth = unit(PI / 6);
  const fourthDifference = sub(powerOf(sixth, 4), div(c(1), powerOf(sixth, 4)));
  complexCase('{m:z=e^(i frac(pi, 6))}. Find {m:z^4-frac(1, z^4)}', fourthDifference, [{ value: 'sqrt(3)', z: c(SQRT3) }, { value: 'sqrt(3)i/2', z: c(0, SQRT3 / 2) }]);
  numberCase('{m:cos^5 theta=frac(cos 5theta+a cos 3theta+10cos theta, 16)}', 5, [10]);
  numberCase('{m:sin^5 theta=frac(sin 5theta-5sin 3theta+a sin theta, 16)}', 10, [20]);
  numberCase('{m:sin^6 theta=frac(10-15cos 2theta+q cos 4theta-cos 6theta, 32)}', 6, [-6]);
  complexCase('exact value of {m:sin^5(frac(pi, 3))}', c(sin(PI / 3) ** 5), [{ value: '9sqrt(3)/2', z: c(9 * SQRT3 / 2) }, { value: '11sqrt(3)/32', z: c(11 * SQRT3 / 32) }]);
    numberCase('{m:sin^2 theta=frac(1-cos 2theta, q)}', 2, [4]);
  complexCase('exact value of {m:cos^3(frac(pi, 6))}', c(cos(PI / 6) ** 3), [{ value: '3sqrt(3)/2', z: c(3 * SQRT3 / 2) }]);
  // every power-reduction formula the page states, at several angles, from Math.cos and Math.sin
  for (const theta of [-2.4, -0.7, 0.3, 1.1, 2.6, 3.9]) {
    assert.ok(near(cos(theta) ** 3, (cos(3 * theta) + 3 * cos(theta)) / 4), `cos cubed at ${theta}`);
    assert.ok(near(sin(theta) ** 3, (3 * sin(theta) - sin(3 * theta)) / 4), `sin cubed at ${theta}`);
    assert.ok(near(cos(theta) ** 4, (cos(4 * theta) + 4 * cos(2 * theta) + 3) / 8), `cos to the fourth at ${theta}`);
    assert.ok(near(sin(theta) ** 4, (cos(4 * theta) - 4 * cos(2 * theta) + 3) / 8), `sin to the fourth at ${theta}`);
    assert.ok(near(cos(theta) ** 5, (cos(5 * theta) + 5 * cos(3 * theta) + 10 * cos(theta)) / 16), `cos to the fifth at ${theta}`);
    assert.ok(near(sin(theta) ** 5, (sin(5 * theta) - 5 * sin(3 * theta) + 10 * sin(theta)) / 16), `sin to the fifth at ${theta}`);
    assert.ok(near(sin(theta) ** 6, (10 - 15 * cos(2 * theta) + 6 * cos(4 * theta) - cos(6 * theta)) / 32), `sin to the sixth at ${theta}`);
    assert.ok(near(cos(theta) ** 6, (cos(6 * theta) + 6 * cos(4 * theta) + 15 * cos(2 * theta) + 10) / 32), `cos to the sixth at ${theta}`);
    assert.ok(near(cos(theta) ** 2 * sin(theta) ** 2, (1 - cos(4 * theta)) / 8), `cos squared sin squared at ${theta}`);
    assert.ok(near(cos(theta) ** 2, (1 + cos(2 * theta)) / 2) && near(sin(theta) ** 2, (1 - cos(2 * theta)) / 2), `squares at ${theta}`);
    // z^n + z^-n = 2 cos n theta, z^n - z^-n = 2 i sin n theta, and the binomial expansions the page writes out
    const point = unit(theta);
    const inverse = div(c(1), point);
    for (const n of [1, 2, 3, 4, 5, 6]) {
      assert.ok(same(add(powerOf(point, n), powerOf(inverse, n)), c(2 * cos(n * theta)), 1e-9) && same(sub(powerOf(point, n), powerOf(inverse, n)), c(0, 2 * sin(n * theta)), 1e-9));
    }
    const sumCubed = powerOf(add(point, inverse), 3);
    assert.ok(same(sumCubed, add(add(powerOf(point, 3), scale(3, point)), add(scale(3, inverse), powerOf(inverse, 3))), 1e-9));
    const differenceFourth = powerOf(sub(point, inverse), 4);
    assert.ok(same(differenceFourth, c(16 * sin(theta) ** 4), 1e-9) && same(differenceFourth, c(2 * cos(4 * theta) - 8 * cos(2 * theta) + 6), 1e-9));
    assert.ok(same(powerOf(sub(point, inverse), 3), c(0, -8 * sin(theta) ** 3), 1e-9), '(2 i sin)^3 = -8 i sin^3');
    assert.ok(same(powerOf(add(point, inverse), 2), c(2 * cos(2 * theta) + 2), 1e-9) && same(powerOf(sub(point, inverse), 2), c(2 * cos(2 * theta) - 2), 1e-9));
  }
  // z^3 + 1/z^3 in terms of c = cos theta
  exactCase('Write {m:z^3+frac(1, z^3)} in terms of {m:c}', (theta) => 2 * cos(3 * theta), [{ value: '4c^3-3c', gives: (theta) => 4 * cos(theta) ** 3 - 3 * cos(theta) }]);
  // the value cos^4 (pi/3) = 1/16 from the formula and directly
  assert.ok(near((cos(4 * PI / 3) + 4 * cos(2 * PI / 3) + 3) / 8, 1 / 16) && near(cos(PI / 3) ** 4, 1 / 16));
  assert.ok(near(Math.cos(PI / 6) ** 3, 3 * SQRT3 / 8));
  assert.ok(near(Math.sin(PI / 3) ** 5, 9 * SQRT3 / 32));
  noProblems();
});

test('lesson 5: every sum of a series is worked out by adding the terms, and each slip is a real one', () => {
  const sumTerms = (count, ratio) => { let total = c(0); for (let step = 0; step < count; step += 1) total = add(total, powerOf(ratio, step)); return total; };
  const half = c(0, 0.75);
  // the infinite sum, to many terms
  const longSum = sumTerms(200, half);
  complexCase('{m:z=frac(3i, 4)}', longSum, [{ value: '16/25-12i/25', z: conj(longSum) }]);
  const third = unit(PI / 3);
  complexCase('{m:z=e^(i frac(pi, 3))}. Find {m:1+z+z^2+z^3}', sumTerms(4, third), [{ value: '-1/2+sqrt(3)i/2', z: sumTerms(5, third) }]);
  numberCase('with {m:n=3} and {m:theta=frac(pi, 3)} to find', [0, 1, 2].reduce((sum, k) => sum + Math.cos(k * PI / 3), 0), [[1, 2, 3].reduce((sum, k) => sum + Math.cos(k * PI / 3), 0)]);
  // C = 1 + cos(theta)/2 + ... at theta = pi/2, from many terms, and the formulas for C and S
  let partialC = 0;
  let partialS = 0;
  for (let k = 0; k < 200; k += 1) { partialC += Math.cos(k * PI / 2) / 2 ** k; partialS += Math.sin(k * PI / 2) / 2 ** k; }
  assert.ok(near(partialS, 0.4) && near(partialC, 0.8), 'the worked check at pi/2');
  let seriesAtPi = 0;
  for (let k = 0; k < 200; k += 1) seriesAtPi += Math.cos(k * PI) / 2 ** k;
  numberCase('Find the sum when {m:theta=pi}', seriesAtPi, [2 * (2 - Math.cos(PI)), 2 * (2 - 1) / (5 - 4)]);
  for (const theta of [0.4, 1.3, 2.5, -1.1]) {
    let sumC = 0;
    let sumS = 0;
    for (let k = 0; k < 300; k += 1) { sumC += Math.cos(k * theta) / 2 ** k; sumS += k === 0 ? 0 : Math.sin(k * theta) / 2 ** k; }
    assert.ok(near(sumC, 2 * (2 - Math.cos(theta)) / (5 - 4 * Math.cos(theta))), `C at ${theta}`);
    assert.ok(near(sumS, 2 * Math.sin(theta) / (5 - 4 * Math.cos(theta))), `S at ${theta}`);
    // exam question 4: C = 1 + cos(theta)/3 + cos(2 theta)/9 + ... = 3 (3 - cos theta) / (10 - 6 cos theta)
    let sumThirds = 0;
    for (let k = 0; k < 300; k += 1) sumThirds += Math.cos(k * theta) / 3 ** k;
    assert.ok(near(sumThirds, 3 * (3 - Math.cos(theta)) / (10 - 6 * Math.cos(theta))), `exam C at ${theta}`);
  }
  // the finite sums of cosines and sines: the page's formula against adding the terms
  for (const [n, theta] of [[3, PI / 3], [5, PI / 3], [4, 0.9], [7, 2.1], [6, -0.5]]) {
    const cosines = [...Array(n).keys()].reduce((sum, k) => sum + Math.cos(k * theta), 0);
    const sines = [...Array(n).keys()].reduce((sum, k) => sum + Math.sin(k * theta), 0);
    const ratio = Math.sin(n * theta / 2) / Math.sin(theta / 2);
    assert.ok(near(cosines, Math.cos((n - 1) * theta / 2) * ratio), `cosines n=${n}`);
    assert.ok(near(sines, Math.sin((n - 1) * theta / 2) * ratio), `sines n=${n}`);
  }
  assert.ok(near([0, 1, 2, 3, 4].reduce((sum, k) => sum + Math.cos(k * PI / 3), 0), -0.5));
  numberCase('Find {m:sin 0+sin(frac(pi, 2))+sin(pi)}', [0, 1, 2].reduce((sum, k) => sum + Math.sin(k * PI / 2), 0), [[1, 2, 3].reduce((sum, k) => sum + Math.sin(k * PI / 2), 0)]);
  // the worked example: 1 + i + i^2 + ... + i^5 = 1 + i, and 1 + i + i^2 + i^3 = 0
  assert.ok(same(sumTerms(6, I), c(1, 1)) && same(sumTerms(4, I), c(0)) && same(sumTerms(3, I), I) && same(div(add(c(1), I), sub(c(1), I)), I));
  assert.ok(near(Math.hypot(0.5, 0), 0.5) && near(Math.hypot(1 / 2, 0), 1 / 2));
  noProblems();
});

test('flip it and the mixed review are worked out from the numbers', () => {
  const smallestPower = (z, accept) => { for (let n = 1; n < 100; n += 1) if (accept(powerOf(z, n))) return n; return undefined; };
  const realAndPositive = (z) => near(z.im, 0, 1e-9) && z.re > 0;
  const isRealNumber = (z) => near(z.im, 0, 1e-9) || Math.abs(z.im) < 1e-9 * Math.max(1, Math.abs(z.re));
  numberCase('is real and positive', smallestPower(c(SQRT3, 1), (z) => realAndPositive(c(z.re, Math.abs(z.im) < 1e-6 * Math.abs(z.re) ? 0 : z.im))), [6]);
  numberCase('{m:(cos frac(pi, 7)+i sin frac(pi, 7))^n=1}', smallestPower(c(Math.cos(PI / 7), Math.sin(PI / 7)), (z) => near(z.re, 1, 1e-9) && Math.abs(z.im) < 1e-9), [7]);
  const root = c(1, 1);
  assert.ok(same(powerOf(root, 4), c(-4)) && near(polar(root).theta, PI / 4));
  const cubeRoot = fromPolar(3, PI / 3);
  assert.ok(same(powerOf(cubeRoot, 3), c(-27)) && near(polar(cubeRoot).theta, PI / 3));
  complexCase('{m:z^3=-27}, and the argument', cubeRoot, [{ value: '3/2-3sqrt(3)i/2', z: fromPolar(3, -PI / 3) }]);
  assert.ok(same(powerOf(fromPolar(3, -PI / 3), 3), c(-27)) && near(polar(fromPolar(3, -PI / 3)).theta, -PI / 3), 'the slip also has a cube of -27, with another argument');
  numberCase('{m:abs(z^5)=32}', Math.pow(32, 1 / 5), [32 / 5]);
  numberCase('{m:cos 3theta=frac(1, 2)}, so', 2 * 0.5, [0.5]);
  // 4c^3 - 3c = 1/2 is the same as 8c^3 - 6c - 1 = 0: check at the angles with cos 3 theta = 1/2
  for (const theta of [PI / 9, -PI / 9, 5 * PI / 9]) { const cosine = Math.cos(theta); assert.ok(near(8 * cosine ** 3 - 6 * cosine - 1, 0), `8c^3 - 6c - 1 at ${theta}`); }
  polarCase('{m:cos 5theta=0}, and', unit(PI / 10), [rt('pi/2', 'anything', undefined, PI / 2)]);
  assert.ok(near(Math.cos(5 * PI / 10), 0, 1e-9) && [PI / 20, PI / 12, PI / 15].every((angle) => Math.abs(Math.cos(5 * angle)) > 0.1), 'pi/10 is the smallest positive angle with cos 5 theta = 0');
  assert.ok(near(Math.cos(3 * PI / 6), 0, 1e-9), 'the worked example cos 3 theta = 0');
  // the worked solution of 4c^3 - 3c = 0 on [0, pi]
  for (const theta of [PI / 6, PI / 2, 5 * PI / 6]) assert.ok(near(4 * Math.cos(theta) ** 3 - 3 * Math.cos(theta), 0, 1e-9));
  assert.ok(near(powerOf(root, 8).re, 16) && near(powerOf(root, -4).re, -0.25) && near(powerOf(c(1, 1), 8).im, 0));
  // mixed review
  complexCase('Work out {m:(3-i)(1+2i)}', mul(c(3, -1), c(1, 2)), [{ value: '1+5i', z: c(1, 5) }]);
  const minusOneMinusI = c(-1, -1);
  polarCase('{m:z=-1-i}. Find {m:z^2}', powerOf(minusOneMinusI, 2), [rt('(2, -3pi/2)', 'turn', 2, -3 * PI / 2), rt('(sqrt(2), pi/2)', 'modulusMultiplied', SQRT2, PI / 2)]);
  polarCase('Find the modulus of {m:(1+i)^3(1-i)^2}', mul(powerOf(c(1, 1), 3), powerOf(c(1, -1), 2)), [rt('32', 'anything', 32)]);
  complexCase('Find {m:(cos frac(pi, 5)-i sin frac(pi, 5))^5}', powerOf(c(Math.cos(PI / 5), -Math.sin(PI / 5)), 5), [{ value: '1', z: c(1), name: 'half' }]);
  exactCase('Use {m:(c+i s)^2} to express {m:sin 2theta}', (theta) => Math.sin(2 * theta), [{ value: 'c^2-s^2', gives: (theta) => Math.cos(theta) ** 2 - Math.sin(theta) ** 2 }]);
  complexCase('Find {m:(1+i)^(-2)}', powerOf(c(1, 1), -2), [{ value: 'i/2', z: c(0, 0.5) }]);
  const two = fromPolar(2, PI / 6);
  const third = fromPolar(1, PI / 3);
  polarCase('{m:z=2e^(i frac(pi, 6))} and {m:w=e^(i frac(pi, 3))}', mul(powerOf(two, 2), powerOf(third, 3)), [rt('(4, 4pi/3)', 'turn', 4, 4 * PI / 3)]);
  polarCase('Find the principal argument of {m:frac((1+i)^3, 1-i)}', div(powerOf(c(1, 1), 3), c(1, -1)), [rt('pi/2', 'sign', undefined, PI / 2)]);
  complexCase('Work out {m:(e^(i frac(pi, 3))+e^(-i frac(pi, 3)))^3}', powerOf(add(unit(PI / 3), unit(-PI / 3)), 3), [{ value: '3', z: c(3) }]);
  numberCase('for which {m:(cos frac(pi, 5)+i sin frac(pi, 5))^n} is real', smallestPower(c(Math.cos(PI / 5), Math.sin(PI / 5)), (z) => Math.abs(z.im) < 1e-9), [10]);
  assert.ok(isRealNumber(c(5, 1e-12)));
  noProblems();
});

test('the exam parts are worked out from the numbers', () => {
  // question 1: z = -2 - 2sqrt(3) i
  const z = c(-2, -2 * SQRT3);
  polarCase('(a) [3 marks] {m:z=-2-2sqrt(3)i}', z, [rt('(4, pi/3)', 'calculator', 4, calculator(z)), rt('(4, -pi/3)', 'acute', 4, -acute(z))]);
  complexCase('(b) [3 marks] Find {m:z^5}', powerOf(z, 5), [{ value: '-512-512sqrt(3)i', z: powerOf(c(-2, 2 * SQRT3), 5), name: 'sign' }, { value: '-10+10sqrt(3)i', z: scale(20 / 1024, powerOf(z, 5)), name: 'modulusMultiplied' }]);
  complexCase('(c) [3 marks] Find {m:z^(-3)}', powerOf(z, -3), [{ value: '-1/64', z: c(-1 / 64), name: 'half' }, { value: '-12', z: c(-12), name: 'modulusMultiplied' }]);
  numberCase('(d) [2 marks] Find the smallest positive integer', [1, 2, 3, 4, 5, 6].find((n) => Math.abs(powerOf(z, n).im) < 1e-9 * Math.hypot(powerOf(z, n).re, powerOf(z, n).im)), [6]);
  assert.ok(isReal(powerOf(z, 6)) && same(powerOf(z, 3), c(64)), 'z^3 = 64 and z^6 = 4096 are real');
  // question 2
  const cosFive = (cosine) => 16 * cosine ** 5 - 20 * cosine ** 3 + 5 * cosine;
  numberCase('(b) [2 marks] Hence find the value of {m:cos 5theta}', cosFive(0.5), [0.5 ** 0 * (16 * 0.5 ** 5 - 20 * 0.5 ** 3 - 5 * 0.5)]);
  assert.ok(near(cosFive(Math.cos(PI / 3)), Math.cos(5 * PI / 3)) && near(Math.cos(5 * PI / 3), 0.5));
  exactCase(['(c) [3 marks] Use de Moivre', 'tan 2theta'], (theta) => Math.tan(2 * theta), [{ value: '2t/(1+t^2)', gives: (theta) => (2 * Math.tan(theta)) / (1 + Math.tan(theta) ** 2) }]);
  // question 3: cos^6 (pi/8) = (10 + 7 root 2)/32, from Math.cos directly (never by the page's formula)
  complexCase('(c) [3 marks] Hence find the exact value', c(Math.cos(PI / 8) ** 6), [{ value: '(5+4sqrt(2))/16', z: c((10 + 8 * SQRT2) / 32) }, { value: '10+7sqrt(2)', z: c(10 + 7 * SQRT2) }]);
  // question 4
  const w = c(0, 1 / 3);
  complexCase('(a) [3 marks] {m:w=frac(i, 3)}', div(c(1), sub(c(1), w)), [{ value: '9/10-3i/10', z: conj(div(c(1), sub(c(1), w))) }]);
  const exactSeries = (theta) => { let sum = 0; for (let k = 0; k < 300; k += 1) sum += Math.cos(k * theta) / 3 ** k; return sum; };
  numberCase('(c) [2 marks] Find the value of {m:C}', exactSeries(PI), [3 * (3 - 1) / (10 - 6)], { rounding: 1e-9 });
  assert.ok(near(exactSeries(PI), 3 / 4, 1e-9));
  noProblems();
});

// ======================================================================
// the facts, the proofs and the figures
// ======================================================================

test('de Moivre\'s theorem is true, for positive, zero and negative whole numbers, and the page\'s worked values are right', () => {
  for (const theta of [-2.9, -1.1, 0, 0.6, 1.7, 3.1]) {
    const point = unit(theta);
    for (const n of [-6, -3, -1, 0, 1, 2, 5, 9]) {
      assert.ok(same(powerOf(point, n), unit(n * theta), 1e-9), `(cos + i sin)^${n} at ${theta}`);
      const scaled = scale(2, point);
      assert.ok(same(powerOf(scaled, n), fromPolar(2 ** n, n * theta), 1e-9), `(2 e^(i theta))^${n}`);
    }
  }
  // the worked values
  assert.ok(same(powerOf(unit(PI / 12), 6), I) && same(powerOf(unit(PI / 5), 10), c(1)) && same(powerOf(unit(PI / 6), -2), c(0.5, -SQRT3 / 2)) && same(powerOf(unit(PI / 8), 4), I));
  assert.ok(same(powerOf(c(1, 1), 8), c(16)) && same(powerOf(c(-SQRT3, 1), 5), c(16 * SQRT3, 16)) && same(powerOf(c(1, 1), -4), c(-0.25)));
  assert.ok(same(powerOf(c(1, SQRT3), 3), c(-8)) && same(powerOf(c(1, -SQRT3), 4), fromPolar(16, 2 * PI / 3)) && near(polar(powerOf(c(1, -SQRT3), 4)).theta, 2 * PI / 3));
  // (1 + i) squared is 2i, and the powers of 1 + i in the figure
  assert.ok(same(powerOf(c(1, 1), 2), c(0, 2)) && same(powerOf(c(1, 1), 3), c(-2, 2)) && same(powerOf(c(1, 1), 4), c(-4)));
  const arrows = readArrows(FIGURES['de-moivre-powers']());
  assert.equal(arrows.length, 4);
  arrows.forEach((arrow, at) => assert.ok(same(arrow, powerOf(c(1, 1), at + 1), 1e-6), `arrow ${at + 1} is a power of 1 + i`));
  for (let at = 1; at < arrows.length; at += 1) assert.ok(near(polar(arrows[at]).r / polar(arrows[at - 1]).r, SQRT2, 1e-6) && turnsApart(polar(arrows[at]).theta - polar(arrows[at - 1]).theta, PI / 4) < 1e-6, 'each arrow is root 2 longer and turned pi/4');
  // the figure's arrows, the question's point
  assert.ok(near(polar(c(-2, 2)).r, 2 * SQRT2) && near(polar(c(-2, 2)).theta, 3 * PI / 4) && same(powerOf(c(-2, 2), 2), c(0, -8)));
  // a modulus of a power, an argument brought into range
  assert.ok(near(Math.hypot(...Object.values(powerOf(c(3, 4), 3))), 125) && near(3 * 2 * PI / 5 - TURN, -4 * PI / 5));
  // the worked example of lesson 3: tan 3 theta from the real and imaginary parts, and cos 4 theta in c
  for (const theta of THETAS) {
    const fourth = powerOf(unit(theta), 4);
    assert.ok(near(fourth.re, Math.cos(theta) ** 4 - 6 * Math.cos(theta) ** 2 * Math.sin(theta) ** 2 + Math.sin(theta) ** 4) && near(fourth.im, 4 * Math.cos(theta) ** 3 * Math.sin(theta) - 4 * Math.cos(theta) * Math.sin(theta) ** 3));
    assert.ok(near(fourth.re, 8 * Math.cos(theta) ** 4 - 8 * Math.cos(theta) ** 2 + 1));
    const t = Math.tan(theta);
    assert.ok(near(Math.tan(3 * theta), (3 * t - t ** 3) / (1 - 3 * t ** 2)));
    const fifth = powerOf(unit(theta), 5);
    assert.ok(near(fifth.re, Math.cos(theta) ** 5 - 10 * Math.cos(theta) ** 3 * Math.sin(theta) ** 2 + 5 * Math.cos(theta) * Math.sin(theta) ** 4));
    assert.ok(near(Math.tan(2 * theta), 2 * t / (1 - t ** 2)));
  }
  // the exact value the exam question needs: cos^6 (pi/8) from the formula of part (b)
  assert.ok(near((Math.cos(3 * PI / 4) + 6 * Math.cos(PI / 2) + 15 * Math.cos(PI / 4) + 10) / 32, (10 + 7 * SQRT2) / 32, 1e-9));
});

test('the written proofs, and the induction results they use, are true', () => {
  // the inductive step: (cos k theta + i sin k theta)(cos theta + i sin theta) = cos (k+1) theta + i sin (k+1) theta
  for (const [k, theta] of [[1, 0.7], [2, -1.2], [5, 2.4], [9, 0.05]]) {
    const product = mul(unit(k * theta), unit(theta));
    assert.ok(near(product.re, Math.cos(k * theta) * Math.cos(theta) - Math.sin(k * theta) * Math.sin(theta)) && near(product.im, Math.sin(k * theta) * Math.cos(theta) + Math.cos(k * theta) * Math.sin(theta)));
    assert.ok(same(product, unit((k + 1) * theta), 1e-9));
  }
  // negative powers: one over (cos m theta + i sin m theta) is cos m theta - i sin m theta
  for (const [m, theta] of [[1, 0.9], [3, -0.4], [7, 1.9]]) {
    assert.ok(same(div(c(1), unit(m * theta)), c(Math.cos(m * theta), -Math.sin(m * theta)), 1e-9));
    assert.ok(same(powerOf(unit(theta), -m), c(Math.cos(m * theta), -Math.sin(m * theta)), 1e-9));
  }
  // (1 + i)^(4n) = (-4)^n for n = 1 to 7, by multiplying out
  for (let n = 1; n <= 7; n += 1) assert.ok(same(powerOf(c(1, 1), 4 * n), c((-4) ** n), 1e-9), `(1+i)^${4 * n}`);
  assert.ok(same(powerOf(c(1, 1), 2), c(0, 2)) && same(powerOf(c(0, 2), 2), c(-4)));
  // cos 3 theta = 4 cos^3 - 3 cos, sin^4, cos 5 theta, cos^4 - the identities the written proofs reach
  for (const theta of [-1.4, 0.2, 1.1, 2.7]) {
    assert.ok(near(Math.cos(3 * theta), 4 * Math.cos(theta) ** 3 - 3 * Math.cos(theta)));
    assert.ok(near(Math.sin(5 * theta), 16 * Math.sin(theta) ** 5 - 20 * Math.sin(theta) ** 3 + 5 * Math.sin(theta)));
    assert.ok(near(Math.cos(theta) ** 2 * Math.sin(theta) ** 2, (1 - Math.cos(4 * theta)) / 8));
    assert.ok(near(Math.cos(theta) ** 6, (Math.cos(6 * theta) + 6 * Math.cos(4 * theta) + 15 * Math.cos(2 * theta) + 10) / 32));
    for (const n of [1, 2, 5]) assert.ok(same(powerOf(c(Math.cos(theta), -Math.sin(theta)), n), c(Math.cos(n * theta), -Math.sin(n * theta)), 1e-9), 'the power of cos - i sin');
    assert.ok(near(Math.cos(5 * theta), 16 * Math.cos(theta) ** 5 - 20 * Math.cos(theta) ** 3 + 5 * Math.cos(theta)));
    for (const n of [1, 3, 6]) assert.ok(same(add(powerOf(unit(theta), n), powerOf(unit(theta), -n)), c(2 * Math.cos(n * theta)), 1e-9));
    // the conjugate of the bottom: cos^2 + sin^2 = 1
    assert.ok(near(Math.cos(3 * theta) ** 2 + Math.sin(3 * theta) ** 2, 1));
  }
  // the exam's last question: 1 / (1 - e^(i theta)/3) = 3 (3 - cos theta + i sin theta) / (10 - 6 cos theta)
  for (const theta of [0.5, 2, -1.3]) {
    const ratio = scale(1 / 3, unit(theta));
    const sum = div(c(1), sub(c(1), ratio));
    const expected = scale(1 / (10 - 6 * Math.cos(theta)), c(3 * (3 - Math.cos(theta)), 3 * Math.sin(theta)));
    assert.ok(same(sum, expected, 1e-9), `1/(1 - w) at ${theta}`);
    assert.ok(near((3 - Math.cos(theta)) ** 2 + Math.sin(theta) ** 2, 10 - 6 * Math.cos(theta)));
  }
  // the geometric-series sum: (1 - z^n)/(1 - z) is the sum of the first n powers, for a complex ratio
  for (const [n, theta] of [[4, 0.7], [6, 2.1], [3, -1.4]]) {
    const ratio = unit(theta);
    let direct = c(0);
    for (let k = 0; k < n; k += 1) direct = add(direct, powerOf(ratio, k));
    assert.ok(same(direct, div(sub(c(1), powerOf(ratio, n)), sub(c(1), ratio)), 1e-9));
  }
  // the half-angle step: 1 - e^(i n theta) = -2 i e^(i n theta / 2) sin(n theta / 2)
  for (const [n, theta] of [[5, 0.8], [3, 2.2]]) assert.ok(same(sub(c(1), unit(n * theta)), mul(c(0, -2), scale(Math.sin(n * theta / 2), unit(n * theta / 2))), 1e-9));
});

test('the spot-the-mistake claims are true, and the corrected answers are right', () => {
  // Ana: (2 e^(i pi/3))^3 is -8, not -2
  assert.ok(same(powerOf(fromPolar(2, PI / 3), 3), c(-8)) && !same(powerOf(fromPolar(2, PI / 3), 3), c(-2)));
  // Ben: (cos + i sin)^2 is cos 2 theta + i sin 2 theta, and not cos^2 + i sin^2 (at 0.5 radians)
  const half = unit(0.5);
  assert.ok(same(mul(half, half), unit(1), 1e-9) && !same(mul(half, half), c(Math.cos(0.5) ** 2, Math.sin(0.5) ** 2), 1e-3));
  // Cleo: (1 + i)^4 = -4, and the wrong working gives 2 root 2 + 2 root 2 i
  assert.ok(same(powerOf(c(1, 1), 4), c(-4)) && same(scale(4, unit(PI / 4)), c(2 * SQRT2, 2 * SQRT2), 1e-9));
  // Dan: (z + 1/z)^3 is not z^3 + 1/z^3, and equals 2 cos 3 theta + 6 cos theta
  const point = unit(0.8);
  const inverse = div(c(1), point);
  assert.ok(!same(powerOf(add(point, inverse), 3), add(powerOf(point, 3), powerOf(inverse, 3)), 1e-3));
  assert.ok(same(powerOf(add(point, inverse), 3), c(2 * Math.cos(2.4) + 6 * Math.cos(0.8)), 1e-9));
  // Eve: z - 1/z is 2 i sin theta, not 2 sin theta
  assert.ok(same(sub(point, inverse), c(0, 2 * Math.sin(0.8)), 1e-9) && !same(sub(point, inverse), c(2 * Math.sin(0.8)), 1e-3));
  // Fay: (z + 1/z)^2 = 2 cos 2 theta + 2, so cos^2 = (cos 2 theta + 1)/2, and her formula fails at theta = 0
  assert.ok(same(powerOf(add(point, inverse), 2), c(2 * Math.cos(1.6) + 2), 1e-9));
  assert.ok(!near(Math.cos(0) ** 2, Math.cos(0) / 2) && near(Math.cos(0) ** 2, (Math.cos(0) + 1) / 2));
  // Gus: the argument of -1 + i is 3 pi / 4, the cube has argument pi/4, and the cube is 2 + 2i
  assert.ok(near(polar(c(-1, 1)).theta, 3 * PI / 4) && near(Math.atan(1 / -1), -PI / 4));
  assert.ok(same(powerOf(c(-1, 1), 3), c(2, 2)) && same(powerOf(c(-1, 1), 2), c(0, -2)) && near(polar(c(2, 2)).theta, PI / 4) && near(3 * 3 * PI / 4 - 2 * PI, PI / 4));
  // the two nearby facts quoted in the mc options
  assert.ok(near(0.7853981633974483 ** 4, 0.38, 0.01) && near(Math.cos(PI / 4) ** 4 + Math.sin(PI / 4) ** 4, 0.5));
  // the power i^3, i^4 and the series sum
  assert.ok(same(powerOf(I, 3), c(0, -1)) && same(powerOf(I, 4), c(1)) && same(powerOf(I, 6), c(-1)));
});

test('the multiple-choice questions have one right option and a reason for every other', () => {
  assert.equal(choices.length, 12);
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
  assert.ok(examQuestions.length >= 13, 'thirteen exam parts');
  assert.equal(SOURCE.slice(examStart).match(/<h3>Question \d/g).length, 4, 'four multi-part questions');
  assert.equal(examQuestions.reduce((sum, question) => sum + question.marks, 0), 41, 'the exam is out of 41 marks');
  assert.deepEqual(SOURCE.slice(examStart).match(/<h3>Question \d \(\d+ marks\)/g), ['<h3>Question 1 (11 marks)', '<h3>Question 2 (11 marks)', '<h3>Question 3 (10 marks)', '<h3>Question 4 (9 marks)']);
  // each question's header total is the sum of its parts
  const blocks = SOURCE.slice(examStart).split(/(?=<h3>Question \d)/).filter((part) => part.startsWith('<h3>Question'));
  for (const part of blocks) {
    const total = Number(/\((\d+) marks\)/.exec(part)[1]);
    const marks = [...part.matchAll(/data-marks="(\d+)"/g)].reduce((sum, found) => sum + Number(found[1]), 0);
    assert.equal(marks, total, `${part.slice(0, 30)}: the parts add up to the header`);
  }
  for (const question of QUESTIONS.filter((candidate) => candidate.marks !== undefined)) {
    const schemeLines = (question.block.match(/<ul class="markscheme">[\s\S]*?<\/ul>/)?.[0].match(/<li>/g) ?? []).length;
    assert.equal(schemeLines, question.marks, `a mark scheme line for each of the ${question.marks} marks in ${plain(question.text).slice(0, 50)}`);
    for (const line of question.block.match(/<ul class="markscheme">[\s\S]*?<\/ul>/)[0].match(/<li><b>([MAB]1)<\/b>/g)) assert.match(line, /[MAB]1/);
    assert.equal((question.block.match(/<ul class="markscheme">[\s\S]*?<\/ul>/)[0].match(/<li>/g) ?? []).length, (question.block.match(/<ul class="markscheme">[\s\S]*?<\/ul>/)[0].match(/<li><b>[MAB]1<\/b>/g) ?? []).length, 'every line of a mark scheme starts with M1, A1 or B1');
  }
  assert.equal(written.length, 8, 'four proofs and four exam proofs');
  for (const question of written) assert.ok(question.marks >= 3 && question.block.includes('class="markscheme"'));
  assert.deepEqual(written.slice(0, 4).map((question) => question.marks), [3, 4, 5, 4], 'the marks of the four proofs');
  // the marks in each question's text agree with data-marks
  for (const question of QUESTIONS.filter((candidate) => candidate.marks !== undefined)) assert.match(plain(question.text), new RegExp(`\\[${question.marks} marks\\]`), 'the printed marks match');
});

test('every equation written in the page is true, with the rounding the page shows', () => {
  const failures = [];
  let checked = 0;
  // the deliberately wrong workings quoted in wrong-answer messages and in the spot-the-mistake questions
  const WRONG_WORKINGS = ['i^2=1', 'i^3=i', 'i^4=-1', 'i^5=-i', 'i^6=1', 'cos pi=1', '=2e^(i pi)=-2', '(1+i)^4=(sqrt(2))^4(cos'];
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
  assert.ok(checked > 150, `${checked} equalities were read and checked`);
});

test('the page has the parts the plan asks of a Further Pure topic', () => {
  assert.ok(QUESTIONS.length >= 60, `${QUESTIONS.length} questions`);
  assert.ok(modarg.length >= 12, 'many modulus-and-argument questions');
  assert.ok(QUESTIONS.filter((question) => question.mode === 'exact').length >= 10, 'many expression questions');
  assert.ok(QUESTIONS.filter((question) => question.mode === 'complex').length >= 20, 'many complex-number questions');
  assert.ok(modarg.some((question) => question.asks === 'modulus') && modarg.some((question) => question.asks === 'argument') && modarg.some((question) => question.asks === undefined), 'modulus, argument and both');
  assert.ok(modarg.every((question) => question.unit === undefined), 'every exponential-form question is in radians');
  assert.ok(!/class="blank"[^>]*data-mode="modarg"|data-mode="modarg"[^>]*class="blank"/.test(SOURCE), 'modarg is only on whole questions');
  // a Check your knowledge set after every chunk, a Flip it, the exam, the boards, the calculator box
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
  // a Prove it section, which links to the induction page
  assert.match(SOURCE, /<h2>Prove it<\/h2>/);
  assert.ok(SOURCE.includes('href="induction.html"') && SOURCE.includes('href="complex-exponential-form.html"'), 'links to the induction and Euler pages');
  assert.ok(SOURCE.includes('href="../a-level/binomial-positive.html"') && SOURCE.includes('href="../a-level/trig-compound.html"') && SOURCE.includes('href="../a-level/series-geometric.html"'), 'links to the A-level pages it builds on');
  assert.ok(SOURCE.split('href="../a-level/series-geometric.html"').length - 1 >= 2, 'the geometric series page is linked in the box and at its first use');
  // the heading outline never skips a level, and the lessons are numbered
  const levels = [...SOURCE.matchAll(/<h([1-6])[ >]/g)].map((found) => Number(found[1]));
  for (let at = 1; at < levels.length; at += 1) assert.ok(levels[at] - levels[at - 1] <= 1, `heading level jumps from ${levels[at - 1]} to ${levels[at]}`);
  assert.equal((SOURCE.match(/<h2>\d\. /g) ?? []).length, 5, 'five numbered lessons');
  // every question has a ladder with two steps and a solution; a typed question has a key
  for (const question of QUESTIONS) {
    assert.ok(question.ladderSteps >= 2, `a help ladder in ${plain(question.text).slice(0, 50)}`);
    assert.ok(question.block.includes('class="solution"'), `a solution in ${plain(question.text).slice(0, 50)}`);
  }
  for (const question of typedQuestions) assert.ok(question.keys.length > 0, 'a typed question has a key');
  // a wrong-answer message on most typed questions, always naming what went wrong in words
  const withWrongs = typedQuestions.filter((question) => question.wrongs.length > 0);
  assert.ok(withWrongs.length >= typedQuestions.length - 6, 'wrong-answer messages on the typed questions');
  for (const question of typedQuestions) for (const wrong of question.wrongs) assert.ok(plain(wrong.message).length > 30, 'a wrong-answer message says something');
  // the page names no one and loads nothing from elsewhere
  assert.ok(!/https?:\/\//.test(SOURCE.replace(/xmlns="[^"]*"/g, '')), 'no address on the page');
  assert.ok(!/@/.test(SOURCE), 'no email address');
  assert.ok(!/<(script|iframe|link|img)\b/i.test(SOURCE), 'nothing is loaded by the page itself');
  assert.ok(!/[^\x00-\x7f]/.test(SOURCE), 'the source is plain ASCII');
  // every question was covered above or is a multiple-choice or written question
  const uncovered = QUESTIONS.filter((question) => !covered.has(question) && question.type === undefined);
  assert.deepEqual(uncovered.map((question) => plain(question.text).slice(0, 60)), []);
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

test('the unit circle figure has z to z^6 at equal steps of pi/12, ending at i, after the worked example', () => {
  const svg = FIGURES['de-moivre-unit-powers']();
  const points = [...svg.matchAll(/class="argand-point" data-z="([^,]+),([^"]+)"/g)].map((match) => [Number(match[1]), Number(match[2])]);
  assert.equal(points.length, 6);
  points.forEach(([re, im], index) => {
    assert.ok(Math.abs(Math.hypot(re, im) - 1) < 1e-3, 'on the unit circle');
    assert.ok(Math.abs(Math.atan2(im, re) - ((index + 1) * Math.PI) / 12) < 1e-3, `z^${index + 1}`);
  });
  assert.ok(Math.hypot(points[5][0], points[5][1] - 1) < 1e-3, 'z^6 is i');
  assert.ok(SOURCE.indexOf('{fig:de-moivre-unit-powers}') > SOURCE.indexOf('so the answer is {m:i}'), 'after the answer');
});
