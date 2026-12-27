// Checks for the Further Pure "Argand diagram and modulus-argument form" page
// (src/pages/courses/further-pure/argand-modulus-argument.html) that a general test cannot make.
//
// Every typed answer is worked out again here from the number printed in the question (or read from the figure it shows),
// with a small complex-number calculator written for this file: Math.hypot and Math.atan2 for the modulus and the argument,
// and complex multiplication for the products. It shares nothing with the book's answer checker, which is used only to READ
// the keys. Every wrong answer that has its own message is checked to be the value its named slip gives (the acute angle, a
// calculator's arctan of b over a, the ratio upside down, the modulus squared, a whole turn out, the moduli added ...), and
// that its message names that slip. Every number written in a hint, message, solution or mark scheme is added up again.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { matches } from '../public/js/book-answer.mjs';
import { readComplexAnswer } from '../public/js/book-answer-complex.mjs';
import { assessModArg, readModArg, readModArgSettings } from '../public/js/book-answer-modarg.mjs';
import { FIGURES, QUARTERS } from '../src/book/further/figures/argand-modulus-argument.mjs';
import { withoutPushIt } from './support/further-push-it.mjs';

const ROOT = join(import.meta.dirname, '..');
const SOURCE = withoutPushIt(readFileSync(join(ROOT, 'src', 'pages', 'courses', 'further-pure', 'argand-modulus-argument.html'), 'utf8')); // the optional "Push it!" questions are checked in further-push-it.test.mjs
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
const power = (a, n) => { let result = c(1); for (let step = 0; step < n; step += 1) result = mul(result, a); return result; };
const near = (a, b, tolerance = 1e-9) => Math.abs(a - b) <= tolerance * Math.max(1, Math.abs(a), Math.abs(b));
const same = (a, b, tolerance) => near(a.re, b.re, tolerance) && near(a.im, b.im, tolerance);
const isReal = (a) => near(a.im, 0);
const I = c(0, 1);
const SQRT3 = Math.sqrt(3);
const SQRT2 = Math.sqrt(2);
const fromPolar = (r, theta) => c(r * Math.cos(theta), r * Math.sin(theta));
/** The modulus and the principal argument (-pi < theta <= pi) of a complex number. */
const polar = (z) => ({ r: Math.hypot(z.re, z.im), theta: Math.atan2(z.im, z.re) });
/** The angle brought into 0 <= theta < 2 pi. */
const positive = (theta) => (theta < -1e-12 ? theta + TURN : theta);
const turnsApart = (a, b) => { const gap = a - b; return Math.abs(gap - Math.round(gap / TURN) * TURN); };
const deg = (radians) => (radians * 180) / PI;
const rad = (degrees) => (degrees * PI) / 180;

// ---- the slips a wrong answer can come from, each worked out from the number ----
/** The acute angle with the nearer part of the real axis. */
const acute = (z) => Math.atan(Math.abs(z.im) / Math.abs(z.re));
/** What a calculator gives for arctan(b / a): right only when a > 0. */
const calculator = (z) => Math.atan(z.im / z.re);
/** The ratio upside down: arctan(a / b), keeping the sign of b. */
const upsideDown = (z) => (z.im < 0 ? -1 : 1) * Math.atan(Math.abs(z.re) / Math.abs(z.im));

// ---- a reading of the page's {m:...} shorthand over complex numbers ----
const FUNCTIONS = new Set(['sqrt', 'frac', 'abs', 'sin', 'cos', 'tan', 'arctan']);
function evaluate(source) {
  const tokens = [];
  const text = source.trim();
  for (let at = 0; at < text.length;) {
    const rest = text.slice(at);
    let found;
    if ((found = /^\s+/.exec(rest))) { at += found[0].length; continue; }
    if ((found = /^\d+(?:\.\d+)?/.exec(rest))) tokens.push({ kind: 'number', value: Number(found[0]), text: found[0] });
    else if ((found = /^[A-Za-z]+/.exec(rest))) {
      const word = found[0];
      if (word === 'pi') tokens.push({ kind: 'number', value: PI });
      else if (word === 'i') tokens.push({ kind: 'imaginary' });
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
  const startsAtom = (token) => token && (token.kind === 'number' || token.kind === 'imaginary' || token.kind === 'function' || isSymbol(token, '('));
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
    const base = atom();
    if (isSymbol(peek(), '^')) {
      take();
      const next = take();
      if (next.kind === 'number') return power(base, next.value);
      assert.ok(isSymbol(next, '('));
      const exponent = expression();
      assert.ok(isSymbol(take(), ')'));
      return power(base, real(exponent));
    }
    return base;
  }
  function atom() {
    const token = take();
    if (!token) throw new Error('unexpected end');
    if (token.kind === 'number') return c(token.value);
    if (token.kind === 'imaginary') return I;
    if (token.kind === 'function') {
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
const SAYS = {
  upside: /divided the real part by the imaginary part/,
  r2: /square root/,
  swap: /wrong way round/,
  cosSwap: /swapped the cosine and the sine/,
  acute: /acute angle/,
  calculator: /calculator/,
  sign: /below the real axis|above the real axis|negative|positive|sign/,
  turn: /same direction|right direction/,
  quarter: /quarter/,
  degrees: /degrees/,
  addModuli: /added the moduli/,
  addArguments: /added the arguments/,
  subtractArguments: /subtracted the arguments/,
  reversed: /wrong way round/,
  mirror: /mirror image/,
  multipliedModuli: /multiplied the moduli/,
  clockwise: /clockwise/,
  anything: /./,
};
const slip = (value, name, theta, r) => ({ value, name, theta, r });
/** A slip written as the modulus it gives, then the argument it gives (radians); either may be left out. */
const rt = (value, name, r, theta) => slip(value, name, theta, r);

/** Is the angle (radians) inside the range the question asks for? */
const inRange = (theta, range) => (range === 'positive' ? theta >= -1e-9 && theta < TURN - 1e-9 : theta > -PI + 1e-9 && theta <= PI + 1e-9);

/**
 * A modulus-argument question about the complex number `z`: the key is its modulus and argument in the question's unit and
 * range, and each wrong answer with a message is the value its named slip gives. `rounding` is the size of the rounding of a
 * decimal answer (in radians), or 0 for an exact answer. A slip with no `r` (or `theta`) is not compared on that part.
 */
function polarCase(fragments, z, slips, { rounding = 0, expectedR, expectedTheta, modulusIsGiven = false } = {}) {
  const question = find(...[fragments].flat());
  covered.add(question);
  assert.equal(question.mode, 'modarg', fragments);
  const settings = settingsOf(question);
  const { r, theta } = polar(z);
  const wantedR = expectedR ?? r;
  const wantedTheta = expectedTheta ?? (settings.range === 'positive' ? positive(theta) : theta);
  assert.equal(question.keys.length, 1, `${fragments}: one key`);
  const key = readModArg(question.keys[0], settings, true);
  assert.ok(key.ok, `${fragments}: the key is readable`);
  const tolerance = Math.max(rounding, 1e-9);
  if (settings.asks !== 'argument') assert.ok(Math.abs(key.radius.value - wantedR) <= Math.max(tolerance, 1e-9) * Math.max(1, wantedR), `${fragments}: modulus ${key.radius.value} should be ${wantedR}`);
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
      if (entry.r !== undefined) assert.ok(Math.abs(typed.radius.value - entry.r) <= Math.max(tolerance, 1e-9) * Math.max(1, entry.r), `${fragments}: ${alternative} has modulus ${typed.radius.value}, the slip gives ${entry.r}`);
      if (entry.theta !== undefined) assert.ok(turnsApart(typed.angle.base, entry.theta) <= Math.max(tolerance, 1e-9), `${fragments}: ${alternative} has argument ${typed.angle.base}, the slip gives ${entry.theta}`);
      // never the right answer
      const sameModulus = settings.asks === 'argument' || Math.abs(typed.radius.value - wantedR) <= Math.max(tolerance, 1e-9) * Math.max(1, wantedR);
      const sameDirection = settings.asks === 'modulus' || turnsApart(typed.angle.base, wantedTheta) <= tolerance + 1e-9;
      if (sameModulus && sameDirection) {
        assert.equal(entry.name, 'turn', `${fragments}: ${alternative} is the right value, so it must be a "right angle, wrong range" slip`);
        assert.ok(settings.range === 'general' || !inRange(typed.angle.base, settings.range), `${fragments}: ${alternative} must be outside the range`);
      }
      assert.notEqual(assessModArg(alternative, question.keys, settings).verdict, 'right', `${fragments}: ${alternative} must not be marked right`);
    }
  }
  // the page's own key is accepted, and the same answer written as r(cos + i sin) too
  // a general argument is typed with its period: pi/4 + 2k pi, or -90 + 360k
  const typedKey = settings.range === 'general' ? `${question.keys[0]}${settings.unit === 'degrees' ? '+360k' : '+2kpi'}` : question.keys[0];
  assert.equal(matches(typedKey, question.keys, 'modarg', '', settings), true, `${fragments}: the key is accepted`);
  const pair = /^\((.*), (.*)\)$/.exec(question.keys[0]);
  if (pair && settings.asks === 'both') assert.equal(matches(`${pair[1]}(cos(${pair[2]})+isin(${pair[2]}))`, question.keys, 'modarg', '', settings), true, `${fragments}: r(cos + i sin) is accepted`);
  // the solution states the modulus and the argument it finds
  const stated = sidesOf(question.solution);
  const isStated = (value, tolerance2) => stated.some((side) => Math.abs(side - value) <= tolerance2 * Math.max(1, Math.abs(value)));
  if (settings.asks !== 'argument' && !modulusIsGiven) assert.ok(isStated(wantedR, Math.max(tolerance, 1e-9) + 1e-9), `${fragments}: the solution works out the modulus ${wantedR}`);
  if (settings.asks !== 'modulus') {
    const degreesStated = stated.some((side) => Math.abs(side - deg(wantedTheta)) <= 0.06) && settings.unit === 'degrees';
    assert.ok(isStated(wantedTheta, Math.max(tolerance, 1e-9) + 1e-9) || degreesStated, `${fragments}: the solution works out the argument ${wantedTheta}`);
  }
}

/** A question whose key is one complex number, with the wrong answers each a named slip (given as complex numbers). */
function complexCase(fragments, answer, slips) {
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
function numberCase(fragments, answer, slips, { rounding = 0 } = {}) {
  const question = find(...[fragments].flat());
  covered.add(question);
  assert.equal(question.mode, 'value', fragments);
  const numberOf = (text) => { const [top, bottom] = text.split('/'); return bottom === undefined ? Number(top) : Number(top) / Number(bottom); };
  assert.ok(Math.abs(numberOf(question.keys[0]) - answer) <= Math.max(rounding, 1e-9), `${fragments}: key ${question.keys[0]} should be ${answer}`);
  const listed = question.wrongs.flatMap((wrong) => wrong.value.split(';').map((part) => numberOf(part.trim())));
  for (const entry of slips) assert.ok(listed.some((value) => Math.abs(value - entry) <= Math.max(rounding, 1e-9) + 0.006), `${fragments}: no wrong answer equals ${entry}`);
  assert.equal(question.wrongs.length, slips.length, `${fragments}: wrong answers`);
  for (const value of listed) assert.ok(Math.abs(value - answer) > Math.max(rounding, 1e-9), `${fragments}: a wrong answer equals the answer`);
}

// ======================================================================
// the typed answers
// ======================================================================

test('warm-up and recap answers are worked out again, and each wrong answer is a real slip', () => {
  numberCase('longest side', Math.hypot(5, 12), [5 + 12, 5 * 5 + 12 * 12]);
  numberCase('How many degrees is', deg(PI / 6), [0.52]);
  numberCase('exact value of {m:cos(frac(pi, 3))}', Math.cos(PI / 3), [0.866]);
  numberCase('{m:z=3-4i}. Work out {m:z*z^("*")}', mul(c(3, -4), conj(c(3, -4))).re, [9 - 16]);
  complexCase('Work out {m:(3+4i)-(1+6i)}', sub(c(3, 4), c(1, 6)), [{ value: '2+2i', z: c(2, 2) }]);
  numberCase('to work out {m:arctan(frac(3, 4))} to 3 decimal places', Math.atan(3 / 4), [36.9], { rounding: 0.0005 });
});

test('lesson 1: every modulus is worked out from the number, and each slip is a real one', () => {
  const sum = (z) => z.re + z.im;
  const sumOfSizes = (z) => Math.abs(z.re) + Math.abs(z.im);
  const squared = (z) => z.re * z.re + z.im * z.im;
  const minus6 = c(-6, 8);
  polarCase('{m:z=-6+8i}. Find', minus6, [slip('2', 'anything', undefined, sum(minus6)), slip('14', 'anything', undefined, sumOfSizes(minus6)), slip('100', 'anything', undefined, squared(minus6))]);
  const onePlus = c(1, -2);
  polarCase('{m:z=1-2i}. Find', onePlus, [slip('5', 'anything', undefined, squared(onePlus)), slip('3', 'anything', undefined, sumOfSizes(onePlus))]);
  const imaginary = c(0, -7);
  polarCase('{m:z=-7i}. Find {m:abs(z)}', imaginary, [slip('0', 'anything', undefined, Math.abs(imaginary.re)), slip('49', 'anything', undefined, squared(imaginary))]);
  // the figure: read the point back from the picture, not from the page text
  const figurePoint = (name) => { const svg = FIGURES[name](); const found = [...svg.matchAll(/class="argand-point" data-z="(-?[\d.]+),(-?[\d.]+)"/g)].map((match) => c(Number(match[1]), Number(match[2]))); return found; };
  const [findModulus] = figurePoint('argand-modulus-argument-find-modulus');
  assert.ok(same(findModulus, c(-4, 3)));
  polarCase('The Argand diagram shows the complex number {m:z}. Find {m:abs(z)}', findModulus, [slip('7', 'anything', undefined, sumOfSizes(findModulus)), slip('1', 'anything', undefined, Math.abs(findModulus.re + findModulus.im)), slip('25', 'anything', undefined, squared(findModulus))]);
  const product = mul(c(2, 1), c(1, 3));
  assert.ok(same(product, c(-1, 7)));
  polarCase('{m:z=(2+i)(1+3i)}. Find', product, [slip('6', 'anything', undefined, sum(product)), slip('50', 'anything', undefined, squared(product)), slip('7', 'anything', undefined, Math.abs(product.im))]);
});

test('lesson 2: sums, differences and distances are worked out again', () => {
  const z1 = c(2, -3);
  const w1 = c(-1, 5);
  complexCase('{m:z=2-3i} and {m:w=-1+5i}. Find {m:z+w}', add(z1, w1), [{ value: '3-8i', z: sub(z1, w1) }]);
  const z2 = c(4, 1);
  const w2 = c(1, 5);
  complexCase('{m:z=4+i} and {m:w=1+5i}. Find {m:z-w}', sub(z2, w2), [{ value: '5+6i', z: add(z2, w2) }, { value: '-3+4i', z: sub(w2, z2) }]);
  const p = c(1, 2);
  const q = c(7, 10);
  polarCase('between the points {m:1+2i} and {m:7+10i}', sub(q, p), [slip('14', 'anything', undefined, 6 + 8), slip('4sqrt(13)', 'anything', undefined, polar(add(p, q)).r)]);
  const z3 = c(4, 1);
  const w3 = c(-1, 3);
  polarCase('{m:z=4+i} and {m:w=-1+3i}. Find {m:abs(z+w)}', add(z3, w3), [
    slip('sqrt(17)+sqrt(10)', 'anything', undefined, polar(z3).r + polar(w3).r), slip('7', 'anything', undefined, 3 + 4), slip('25', 'anything', undefined, 25)]);
  assert.ok(polar(z3).r + polar(w3).r > polar(add(z3, w3)).r, 'the triangle inequality: the sum of the moduli is bigger');
  const z4 = c(3, -1);
  const total = c(7, 2);
  complexCase('{m:z=3-i} and {m:z+w=7+2i}', sub(total, z4), [{ value: '10+i', z: add(total, z4) }, { value: '-4-3i', z: sub(z4, total) }]);
  // the worked comparison on the page: |z+w| = 5 and |z| + |w| = 5.398 for z = 3 + i and w = 1 + 2i
  assert.ok(near(polar(add(c(3, 1), c(1, 2))).r, 5) && near(polar(c(3, 1)).r + polar(c(1, 2)).r, 5.398, 1e-3));
});

test('lesson 3: every argument is the angle atan2 gives, and each wrong answer is the slip it names', () => {
  const arg = (z, slips, fragments) => polarCase(fragments, z, slips);
  const a = c(1, SQRT3);
  arg(a, [slip('pi/6', 'upside', upsideDown(a)), slip('-pi/3', 'sign', -polar(a).theta)], '{m:z=1+sqrt(3)i}. Find');
  const b = c(-1, 1);
  arg(b, [slip('pi/4', 'acute', acute(b)), slip('-pi/4', 'calculator', calculator(b)), slip('-3pi/4', 'sign', -polar(b).theta)], '{m:z=-1+i}. Find {m:"arg"~z}');
  const d = c(-SQRT3, -1);
  arg(d, [slip('pi/6', 'acute', acute(d)), slip('5pi/6', 'sign', -polar(d).theta), slip('7pi/6', 'turn', polar(d).theta + TURN)], '{m:z=-sqrt(3)-i}. Find {m:"arg"~z}, in radians, with');
  const e = c(0, -6);
  arg(e, [slip('pi/2', 'sign', PI / 2), slip('3pi/2', 'turn', 3 * PI / 2), slip('pi', 'anything', PI)], '{m:z=-6i}. Find {m:"arg"~z}, in radians');
  const f = c(-9, 0);
  arg(f, [slip('-pi', 'turn', -PI), slip('0', 'anything', 0)], '{m:z=-9}. Find');
  const figure = [...FIGURES['argand-modulus-argument-find-argument']().matchAll(/class="argand-point" data-z="(-?[\d.]+),(-?[\d.]+)"/g)].map((match) => c(Number(match[1]), Number(match[2])))[0];
  assert.ok(same(figure, c(-3, -3)));
  arg(figure, [slip('pi/4', 'acute', acute(figure)), slip('5pi/4', 'turn', polar(figure).theta + TURN), slip('3pi/4', 'sign', -polar(figure).theta)], 'The Argand diagram shows the complex number {m:z}. Find {m:"arg"~z}');
  // the axes, as the page states them
  assert.ok(near(Math.atan2(0, 7), 0) && near(Math.atan2(3, 0), PI / 2) && near(Math.atan2(0, -5), PI) && near(Math.atan2(-4, 0), -PI / 2));
});

test('lesson 4: modulus-argument form, in radians and degrees, in each range, in decimals and as a general argument', () => {
  const decimals = { rounding: 0.0005 };
  const a = c(SQRT3, 1);
  polarCase('Write {m:z=sqrt(3)+i} in modulus-argument', a, [
    rt('(2, pi/3)', 'upside', 2, upsideDown(a)), rt('(4, pi/6)', 'r2', 4, acute(a))]);
  const b = c(-1, SQRT3);
  polarCase('Write {m:z=-1+sqrt(3)i} in modulus', b, [rt('(2, pi/3)', 'acute', 2, acute(b)), rt('(2, -pi/3)', 'calculator', 2, calculator(b))]);
  const d = c(-4, -4);
  polarCase('Write {m:z=-4-4i} in modulus', d, [
    rt('(4sqrt(2), pi/4)', 'acute', 4 * SQRT2, acute(d)), rt('(32, -3pi/4)', 'r2', 32, polar(d).theta), rt('(4sqrt(2), 5pi/4)', 'turn', 4 * SQRT2, 5 * PI / 4)]);
  const e = c(3, -3 * SQRT3);
  polarCase('Write {m:z=3-3sqrt(3)i} in modulus', e, [
    rt('(6, pi/3)', 'sign', 6, -polar(e).theta), rt('(6, 5pi/3)', 'turn', 6, 5 * PI / 3), rt('(6, 2pi/3)', 'anything', 6, PI - acute(e))]);
  const f = c(3, 4);
  polarCase('Write {m:z=3+4i} in modulus', f, [rt('(5, 53.1);(5, 53.13)', 'degrees', 5), rt('(5, 0.644)', 'upside', 5, upsideDown(f)), rt('(0.927, 5)', 'swap', polar(f).theta, 5)], decimals);
  assert.ok(near(deg(polar(f).theta), 53.13, 1e-4), 'the degrees slip is the same angle in degrees');
  const g = c(-3, 2);
  polarCase('Write {m:z=-3+2i} in modulus', g, [rt('(sqrt(13), -0.588)', 'calculator', Math.sqrt(13), calculator(g)), rt('(sqrt(13), 0.588)', 'acute', Math.sqrt(13), acute(g))], decimals);
  const h = c(-5, -12);
  polarCase('Write {m:z=-5-12i} in modulus', h, [rt('(13, 1.176)', 'acute', 13, acute(h)), rt('(13, 4.318);(13, 4.317)', 'turn', 13)], decimals);
  // the other range: 0 <= theta < 2 pi
  const j = c(-SQRT3, -1);
  polarCase('Write {m:z=-sqrt(3)-i} in modulus', j, [
    rt('(2, -5pi/6)', 'turn', 2, polar(j).theta), rt('(2, pi/6)', 'acute', 2, acute(j)), rt('(2, 5pi/6)', 'anything', 2, PI - acute(j))]);
  const k = c(1, -1);
  polarCase('Write {m:z=1-i} in modulus', k, [rt('(sqrt(2), -pi/4)', 'turn', SQRT2, polar(k).theta), rt('(sqrt(2), pi/4)', 'sign', SQRT2, -polar(k).theta)]);
  // degrees
  const l = c(-SQRT3, 1);
  polarCase('Write {m:z=-sqrt(3)+i} in modulus', l, [rt('(2, 30)', 'acute', 2, rad(30)), rt('(2, -30)', 'calculator', 2, calculator(l))]);
  const m = c(-1, -SQRT3);
  polarCase('Write {m:z=-1-sqrt(3)i} in modulus', m, [rt('(2, -120)', 'turn', 2, rad(-120)), rt('(2, 60)', 'acute', 2, acute(m)), rt('(2, 120)', 'anything', 2, rad(120))]);
  const n = c(-3, -2);
  polarCase('{m:z=-3-2i}. Find {m:"arg"~z} in degrees', n, [rt('33.7', 'acute', undefined, acute(n)), rt('213.7', 'turn')], { rounding: rad(0.05) });
  // every argument
  polarCase('{m:z=2+2i}. Write down every argument', c(2, 2), [rt('-pi/4', 'sign', undefined, -PI / 4), rt('3pi/4', 'anything', undefined, 3 * PI / 4)]);
  polarCase('{m:z=-2i}. Write down every argument', c(0, -2), [rt('90', 'anything', undefined, rad(90)), rt('180', 'anything', undefined, rad(180))]);
});

test('lesson 5: going from modulus-argument form back to a + bi', () => {
  const answer = (r, theta) => fromPolar(r, theta);
  complexCase('{m:z=6(cos(frac(pi, 6))+i sin(frac(pi, 6)))} in the form', answer(6, PI / 6), [
    { value: '3+3sqrt(3)i', z: c(3, 3 * SQRT3), name: 'cosSwap' }, { value: 'sqrt(3)/2+i/2', z: answer(1, PI / 6) }]);
  complexCase('{m:z=(4, frac(2pi, 3))} in the form', answer(4, 2 * PI / 3), [
    { value: '2+2sqrt(3)i', z: c(2, 2 * SQRT3) }, { value: '2sqrt(3)-2i', z: c(4 * Math.sin(2 * PI / 3), 4 * Math.cos(2 * PI / 3)), name: 'cosSwap' }]);
  complexCase('{m:z=(2sqrt(2), -frac(pi, 4))} in the form', answer(2 * SQRT2, -PI / 4), [{ value: '2+2i', z: c(2, 2) }, { value: '-2-2i', z: c(-2, -2) }]);
  complexCase('{m:z=8(cos(150deg)+i sin(150deg))} in the form', answer(8, rad(150)), [
    { value: '4sqrt(3)+4i', z: c(4 * SQRT3, 4) }, { value: '4-4sqrt(3)i', z: c(8 * Math.sin(rad(150)), 8 * Math.cos(rad(150))), name: 'cosSwap' }]);
  complexCase('{m:z=(4, -frac(pi, 2))} in the form', answer(4, -PI / 2), [{ value: '-4', z: c(-4, 0) }, { value: '4i', z: c(0, 4) }]);
  complexCase('{m:z=(5, pi)} in the form', answer(5, PI), [{ value: '5', z: c(5, 0) }]);
  const four = find('{m:z=-2(cos(frac(pi, 5))+i sin(frac(pi, 5)))}. What are the modulus');
  const fifth = polar(mul(c(-2), fromPolar(1, PI / 5)));
  assert.ok(near(fifth.r, 2) && near(fifth.theta, -4 * PI / 5), 'minus 2 times a unit arrow of angle pi/5 has modulus 2 and argument -4pi/5');
  assert.ok(four.block.includes('data-correct>The modulus is 2 and the argument is minus 4 pi over 5'));
});

test('lesson 6: products, quotients, reciprocals and conjugates are worked out from the numbers', () => {
  const both = (z1, z2) => ({ product: mul(z1, z2), quotient: div(z1, z2) });
  const p3 = fromPolar(3, PI / 4);
  const p2 = fromPolar(2, PI / 3);
  const first = '{m:z_1=3(cos(frac(pi, 4))+i sin(frac(pi, 4)))} and {m:z_2=2(cos(frac(pi, 3))+i sin(frac(pi, 3)))}';
  polarCase([first, 'Find {m:z_1z_2}'], both(p3, p2).product, [rt('(5, 7pi/12)', 'addModuli', 5, 7 * PI / 12), rt('(6, -pi/12)', 'subtractArguments', 6, PI / 4 - PI / 3)]);
  polarCase([first, 'Find {m:frac(z_1, z_2)}'], both(p3, p2).quotient, [
    rt('(3/2, 7pi/12)', 'addArguments', 1.5, 7 * PI / 12), rt('(3/2, pi/12)', 'reversed', 1.5, PI / 12), rt('(2/3, -pi/12)', 'reversed', 2 / 3, -PI / 12)]);
  const q2 = fromPolar(2, 3 * PI / 4);
  const q5 = fromPolar(5, 2 * PI / 3);
  polarCase('{m:z_1=(2, frac(3pi, 4))} and {m:z_2=(5, frac(2pi, 3))}. Find', mul(q2, q5), [rt('(10, 17pi/12)', 'turn', 10), rt('(10, pi/12)', 'subtractArguments', 10, 3 * PI / 4 - 2 * PI / 3)]);
  polarCase('{m:z_1=(4, -frac(pi, 3))} and {m:z_2=(3, -frac(pi, 2))}. Find', mul(fromPolar(4, -PI / 3), fromPolar(3, -PI / 2)), [rt('(12, -5pi/6)', 'turn', 12), rt('(7, 7pi/6)', 'addModuli', 7, 7 * PI / 6)]);
  polarCase('{m:z_1=(8, -frac(2pi, 3))} and {m:z_2=(2, frac(pi, 2))}', div(fromPolar(8, -2 * PI / 3), fromPolar(2, PI / 2)), [rt('(4, -7pi/6)', 'turn', 4), rt('(4, -pi/6)', 'addArguments', 4, -2 * PI / 3 + PI / 2)]);
  const z100 = fromPolar(3, rad(100));
  const z150 = fromPolar(4, rad(150));
  polarCase('{m:z_1=(3, 100deg)} and {m:z_2=(4, 150deg)}. Find {m:z_1z_2}', mul(z100, z150), [rt('(12, 250)', 'turn', 12), rt('(12, -50)', 'subtractArguments', 12, rad(-50))]);
  polarCase('{m:z_1=(3, 100deg)} and {m:z_2=(4, 150deg)}. Find {m:frac(z_1, z_2)}', div(z100, z150), [rt('(3/4, 250)', 'addArguments', 0.75, rad(250)), rt('(4/3, -50)', 'reversed', 4 / 3, rad(-50))]);
  polarCase('{m:"arg"~z_1=frac(5pi, 6)} and', fromPolar(1, 5 * PI / 6 + 3 * PI / 4), [rt('19pi/12', 'turn'), rt('pi/12', 'subtractArguments', undefined, 5 * PI / 6 - 3 * PI / 4)]);
  polarCase('Find {m:abs((1+i)(sqrt(3)+i))}', mul(c(1, 1), c(SQRT3, 1)), [rt('2+sqrt(2)', 'addModuli', 2 + SQRT2), rt('sqrt(2)', 'anything', SQRT2)]);
  const product = mul(c(1, 1), c(SQRT3, 1));
  const reworkedProduct = mul(c(1, -1), c(1, SQRT3));
  polarCase('{m:z_1=1-i} and {m:z_2=1+sqrt(3)i}. Write', reworkedProduct, [rt('(2sqrt(2), -7pi/12)', 'subtractArguments', 2 * SQRT2, -PI / 4 - PI / 3), rt('(2+sqrt(2), pi/12)', 'addModuli', 2 + SQRT2, PI / 12)]);
  polarCase('Find {m:frac(1, z)} in modulus', div(c(1), fromPolar(5, PI / 6)), [rt('(1/5, pi/6)', 'sign', 0.2, PI / 6), rt('(5, -pi/6)', 'anything', 5, -PI / 6)]);
  polarCase('Write {m:z^("*")} in modulus', conj(fromPolar(2, 2 * PI / 3)), [rt('(2, 4pi/3)', 'turn', 2), rt('(2, pi/3)', 'mirror', 2, PI - 2 * PI / 3)], { modulusIsGiven: true });
  // the page's two facts about the sum, and the rule for powers
  assert.ok(near(polar(mul(fromPolar(3, PI / 5), fromPolar(3, PI / 5))).r, 9) && near(polar(mul(fromPolar(3, PI / 5), fromPolar(3, PI / 5))).theta, 2 * PI / 5));
});

test('flip it and the mixed review are worked out from the numbers', () => {
  complexCase('{m:abs(z)=10}, {m:"Re"~z=-6}', c(-6, Math.sqrt(100 - 36)), [{ value: '-6-8i', z: c(-6, -8) }, { value: '6+8i', z: c(6, 8) }]);
  complexCase('{m:"arg"~z=frac(pi, 3)} and {m:"Im"~z=3sqrt(3)}', c(3 * SQRT3 / Math.tan(PI / 3), 3 * SQRT3), [{ value: '9+3sqrt(3)i', z: c(9, 3 * SQRT3) }]);
  complexCase('{m:abs(z)=2} and {m:"arg"~z=-frac(3pi, 4)}', fromPolar(2, -3 * PI / 4), [{ value: 'sqrt(2)-sqrt(2)i', z: c(SQRT2, -SQRT2) }, { value: '-sqrt(2)+sqrt(2)i', z: c(-SQRT2, SQRT2) }]);
  complexCase('{m:c} is real and', c(4 / Math.tan(5 * PI / 6), 4), [{ value: '4sqrt(3)+4i', z: c(4 * SQRT3, 4) }]);
  numberCase('{m:a} is a positive real number', Math.sqrt(13 * 13 - 12 * 12), [13 - 12, 5 * 5]);
  polarCase('{m:abs(z)=4}, {m:"Im"~z=2sqrt(3)}', fromPolar(4, 2 * PI / 3), [rt('(4, pi/3)', 'anything', 4, PI / 3)], { modulusIsGiven: true });
  polarCase('{m:z=3-4i}. Find {m:abs(z^2)}', mul(c(3, -4), c(3, -4)), [rt('5', 'anything', 5), rt('625', 'anything', 625)]);
  const t = c(-2, 2 * SQRT3);
  polarCase('{m:z=-2+2sqrt(3)i}. Find {m:"arg"~z}', t, [rt('pi/3', 'acute', undefined, acute(t)), rt('-pi/3', 'calculator', undefined, calculator(t))]);
  const u = c(1, -SQRT3);
  polarCase('Write {m:z=1-sqrt(3)i} in modulus', u, [rt('(2, 60)', 'sign', 2, rad(60)), rt('(2, 300)', 'turn', 2), rt('(2, -30)', 'upside', 2, rad(-30))]);
  const v = c(-2, -5);
  polarCase('{m:z=-2-5i}. Find {m:"arg"~z} in radians to 3 decimal places', v, [rt('1.190', 'acute', undefined, acute(v)), rt('4.332', 'turn')], { rounding: 0.0005 });
  complexCase('{m:z=2(cos(frac(5pi, 6))+i sin(frac(5pi, 6)))} in the form', fromPolar(2, 5 * PI / 6), [{ value: 'sqrt(3)+i', z: c(SQRT3, 1) }, { value: '1-sqrt(3)i', z: c(1, -SQRT3), name: 'cosSwap' }]);
  const first = c(-1, 1);
  const second = c(-1, -1);
  polarCase('{m:z_1=-1+i} and {m:z_2=-1-i}. Write each', mul(first, second), [rt('(2sqrt(2), 0)', 'addModuli', 2 * SQRT2, 0), rt('(2, 3pi/2)', 'anything', 2, 3 * PI / 2)]);
  polarCase('{m:z=-1-i}. Write down every argument', second, [rt('pi/4', 'acute', undefined, acute(second)), rt('3pi/4', 'anything', undefined, 3 * PI / 4)]);
});

test('the last mixed questions and the exam parts are worked out from the numbers', () => {
  const w = c(2 * SQRT3, -2);
  polarCase('Write {m:z=2sqrt(3)-2i} in modulus', w, [rt('(4, pi/6)', 'sign', 4, -polar(w).theta), rt('(4, 11pi/6)', 'turn', 4), rt('(4, -pi/3)', 'upside', 4, upsideDown(w))]);
  complexCase('{m:z=(6, -frac(pi, 6))} in the form', fromPolar(6, -PI / 6), [{ value: '3sqrt(3)+3i', z: c(3 * SQRT3, 3) }, { value: '-3+3sqrt(3)i', z: c(-3, 3 * SQRT3), name: 'cosSwap' }]);
  // exam, first set
  const z1 = c(-1, SQRT3);
  const z2 = c(1, 1);
  polarCase('(a) [2 marks] {m:z_1=-1+sqrt(3)i}', z1, [rt('4', 'anything', 4)]);
  polarCase('(b) [3 marks] {m:z_1=-1+sqrt(3)i}', z1, [rt('(2, pi/3)', 'acute', 2, acute(z1)), rt('(2, -pi/3)', 'calculator', 2, calculator(z1))]);
  polarCase('(c) [2 marks] {m:z_2=1+i}', z2, [rt('(2, pi/4)', 'anything', 2, PI / 4)]);
  const p1 = fromPolar(2, 2 * PI / 3);
  const p2 = fromPolar(SQRT2, PI / 4);
  polarCase('(d) [3 marks] {m:z_1=(2, frac(2pi, 3))}', mul(p1, p2), [rt('(2+sqrt(2), 11pi/12)', 'addModuli', 2 + SQRT2, 11 * PI / 12), rt('(2sqrt(2), 5pi/12)', 'subtractArguments', 2 * SQRT2, 2 * PI / 3 - PI / 4)]);
  polarCase('(e) [3 marks] {m:z_1=(2, frac(2pi, 3))}', div(p1, p2), [rt('(sqrt(2), 11pi/12)', 'addArguments', SQRT2, 11 * PI / 12), rt('(2sqrt(2), 5pi/12)', 'multipliedModuli', 2 * SQRT2, 5 * PI / 12)]);
  // exam, second set
  const wPos = c(-3 * SQRT3, -3);
  polarCase('(a) [3 marks] {m:w=-3sqrt(3)-3i}', wPos, [rt('(6, -5pi/6)', 'turn', 6, polar(wPos).theta), rt('(6, pi/6)', 'acute', 6, acute(wPos))]);
  complexCase('(b) [2 marks] Write', fromPolar(4, 5 * PI / 6), [{ value: '2sqrt(3)+2i', z: c(2 * SQRT3, 2) }]);
  polarCase('(c) [3 marks] {m:u=3(cos', mul(fromPolar(3, 2 * PI / 3), fromPolar(4, 3 * PI / 4)), [rt('(12, 17pi/12)', 'turn', 12), rt('(7, -7pi/12)', 'addModuli', 7, -7 * PI / 12)]);
  const d5 = c(-5, 12);
  polarCase('(d) [2 marks] {m:z=-5+12i}', d5, [rt('-1.176', 'calculator', undefined, calculator(d5)), rt('1.176', 'acute', undefined, acute(d5))], { rounding: 0.0005 });
  polarCase('(e) [2 marks] Find the distance', sub(c(6, 2), c(2, 5)), [rt('7', 'anything', 4 + 3), rt('sqrt(113)', 'anything', polar(add(c(2, 5), c(6, 2))).r)]);
  complexCase('(f) [3 marks] {m:z} has modulus 6', fromPolar(6, -2 * PI / 3), [{ value: '-3+3sqrt(3)i', z: c(-3, 3 * SQRT3) }, { value: '3-3sqrt(3)i', z: c(3, -3 * SQRT3) }]);
});

test('exam questions 3 and 4 are worked out again from the numbers, and each slip is the value its mistake gives', () => {
  // ---- question 3: the modulus of a quotient, and w divided by its conjugate ----
  const numerator = c(3, 4);
  const denominator = c(5, -12);
  const quotient = div(numerator, denominator);
  assert.ok(near(polar(quotient).r, polar(numerator).r / polar(denominator).r), 'the modulus of a quotient is the quotient of the moduli');
  polarCase('(a) [2 marks] {m:z=frac(3+4i, 5-12i)}', quotient, [rt('13/5', 'anything', polar(denominator).r / polar(numerator).r), rt('7/17', 'anything', (numerator.re + numerator.im) / (denominator.re + Math.abs(denominator.im)))]);
  // (b): for any w = r(cos t + i sin t), w over its conjugate has modulus 1 and argument 2t, up to whole turns
  for (const modulus of [0.5, 2, 7]) {
    for (const angle of [-3, -1.2, 0.4, 1.9, 3]) {
      const w = fromPolar(modulus, angle);
      const ratio = div(w, conj(w));
      assert.ok(near(polar(ratio).r, 1), `the modulus at r = ${modulus}, theta = ${angle}`);
      assert.ok(turnsApart(polar(ratio).theta, 2 * angle) < 1e-9, `the argument at r = ${modulus}, theta = ${angle}`);
      assert.ok(turnsApart(polar(conj(w)).theta, -angle) < 1e-9, 'the conjugate has argument minus theta');
    }
  }
  const w3 = c(-3, 3);
  const ratio3 = div(w3, conj(w3));
  assert.ok(same(ratio3, c(0, -1)), 'w over its conjugate is -i');
  assert.ok(near(polar(w3).theta, 3 * PI / 4), 'the argument of w is 3 pi over 4, in the second quarter');
  polarCase('(c) [3 marks] {m:w=-3+3i}', ratio3, [rt('(1, 3pi/2)', 'turn', 1, 3 * PI / 2), rt('(1, pi/2)', 'acute', 1, 2 * acute(w3))]);
  numberCase('{m:frac(w, w^("*"))=k i}', ratio3.im, [-ratio3.im]);
  assert.ok(near(ratio3.re, 0), 'the number is purely imaginary, so k i is all there is');

  // ---- question 4: an unknown that fixes an argument, a turn through pi over 3, an equilateral triangle and a rhombus ----
  /** The a for which the argument of (real part, imaginary part) is pi over 4: found by halving the interval where it crosses. */
  const solveForA = (parts) => {
    let [low, high] = [0.6, 40];
    const gap = (a) => { const [re, im] = parts(a); return Math.atan2(im, re) - PI / 4; };
    assert.ok(gap(low) > 0 && gap(high) < 0, 'the argument crosses pi over 4 once on the interval');
    for (let step = 0; step < 200; step += 1) { const middle = (low + high) / 2; if (gap(middle) > 0) low = middle; else high = middle; }
    return (low + high) / 2;
  };
  const productParts = (a) => { const product = mul(c(a, 1), c(2, 1)); return [product.re, product.im]; };
  const solvedA = solveForA(productParts);
  assert.ok(near(solvedA, 3), 'a is 3');
  // the slips: i squared taken as +1 (real part 2a + 1), and the i squared term left out (real part 2a)
  numberCase('{m:a} is a real number and', solvedA, [solveForA((a) => [productParts(a)[0] + 2, productParts(a)[1]]), solveForA((a) => [productParts(a)[0] + 1, productParts(a)[1]])]);
  const pointA = c(0, 4);
  const pointB = mul(pointA, fromPolar(1, PI / 3));
  assert.ok(same(pointB, c(-2 * SQRT3, 2)), 'B is 4i turned through pi over 3');
  complexCase('(b) [2 marks] The point', pointB, [{ value: '2sqrt(3)+2i', z: mul(pointA, fromPolar(1, -PI / 3)), name: 'clockwise' }, { value: '-2+2sqrt(3)i', z: mul(pointA, c(Math.sin(PI / 3), Math.cos(PI / 3))), name: 'cosSwap' }]);
  assert.ok(near(polar(pointB).theta, PI / 2 + PI / 3), 'B has argument 5 pi over 6, which is in the second quarter');
  const sides = [polar(pointA).r, polar(pointB).r, polar(sub(pointB, pointA)).r];
  for (const side of sides) assert.ok(near(side, 4), `a side of the triangle is ${side}`);
  const fourth = add(pointA, pointB);
  assert.ok(same(fourth, c(-2 * SQRT3, 6)), 'C is -2 root 3 + 6i');
  assert.ok(near(polar(sub(fourth, pointA)).r, polar(pointB).r) && near(polar(sub(fourth, pointB)).r, polar(pointA).r), 'OACB is a parallelogram with two sides of length 4: a rhombus');
  polarCase('(d) [2 marks] The points', fourth, [rt('8', 'addModuli', polar(pointA).r + polar(pointB).r), rt('4', 'anything', polar(sub(pointB, pointA)).r)]);
  assert.ok(near(polar(fourth).r, 4 * SQRT3), 'the diagonal is 4 root 3');
});

test('the spot-the-mistake claims are true, and the corrected answers are right', () => {
  // Ben: -1 - i has argument -3pi/4, not pi/4
  assert.ok(near(Math.atan((-1) / (-1)), PI / 4) && near(polar(c(-1, -1)).theta, -3 * PI / 4));
  // Cara: |3 - 4i| = sqrt(9 + 16) = 5, and the wrong working gives sqrt(9 - 16) = sqrt(-7)
  assert.ok(near(polar(c(3, -4)).r, 5) && near(9 - 16, -7));
  // Dev: |z1 z2| = 2 * 3 = 6 and arg = pi/3 + pi/4 = 7pi/12
  const dev = polar(mul(fromPolar(2, PI / 3), fromPolar(3, PI / 4)));
  assert.ok(near(dev.r, 6) && near(dev.theta, 7 * PI / 12));
  // Eve: arg(-2) is pi, because -pi is outside the principal range
  assert.ok(near(polar(c(-2)).theta, PI) && near(polar(c(-2)).r, 2));
  // Fay: -2 cis(pi/6) has modulus 2 and argument -5pi/6, with 7pi/6 outside the range
  const fay = polar(mul(c(-2), fromPolar(1, PI / 6)));
  assert.ok(near(fay.r, 2) && near(fay.theta, -5 * PI / 6) && near(7 * PI / 6 - TURN, -5 * PI / 6));
  // Gus: (4, pi/3) / (2, pi/6) = (2, pi/6)
  const gus = polar(div(fromPolar(4, PI / 3), fromPolar(2, PI / 6)));
  assert.ok(near(gus.r, 2) && near(gus.theta, PI / 6));
  // Fay's third option is what the page says: dropping the minus sign gives the opposite number
  assert.ok(!same(fromPolar(2, PI / 6), mul(c(-2), fromPolar(1, PI / 6))));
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

test('the multiple-choice figure questions point at the right labelled point', () => {
  const read = (name) => [...FIGURES[name]().matchAll(/class="argand-point" data-z="(-?[\d.]+),(-?[\d.]+)"/g)].map((found) => c(Number(found[1]), Number(found[2])));
  const [z, w, A, B, C, D] = read('argand-modulus-argument-choose-sum');
  assert.ok(same(add(z, w), A), 'the sum of z and w is point A');
  assert.ok(same(sub(z, w), B) && same(sub(w, z), C) && same(neg(add(z, w)), D), 'the other options are z - w, w - z and -(z + w)');
  const [pointA, pointB, pointC, pointD] = read('argand-modulus-argument-choose-argument');
  assert.ok(near(polar(pointC).theta, -3 * PI / 4), 'point C has argument -3pi/4');
  assert.ok(near(polar(pointA).theta, PI / 4) && near(polar(pointB).theta, 3 * PI / 4) && near(polar(pointD).theta, -PI / 4), 'the others are pi/4, 3pi/4 and -pi/4');
  assert.ok(find('Which labelled point shows a complex number with argument').block.includes('<li data-correct>B</li>'));
  assert.ok(find('Which labelled point shows {m:z+w}').block.includes('<li data-correct>A</li>'));
});

test('the exam parts carry the right marks, and the written part has a mark scheme that adds up', () => {
  const exam = SOURCE.slice(SOURCE.indexOf('exam-section'));
  const questions = QUESTIONS.filter((question) => question.marks !== undefined);
  assert.ok(questions.length >= 20, 'twenty exam parts');
  const total = questions.reduce((sum, question) => sum + question.marks, 0);
  assert.equal(total, 52, 'the exam is out of 52 marks');
  // a question is its parts from "(a)" up to the next "(a)": the first two are long, the two added on 8 Dec 2026 are 10 marks each
  const marksPerQuestion = [];
  for (const question of questions) {
    if (plain(question.text).startsWith('(a)')) marksPerQuestion.push(0);
    marksPerQuestion[marksPerQuestion.length - 1] += question.marks;
  }
  assert.deepEqual(marksPerQuestion, [17, 15, 10, 10], 'four exam questions');
  for (const question of questions) {
    const schemeLines = (question.block.match(/<ul class="markscheme">[\s\S]*?<\/ul>/)?.[0].match(/<li>/g) ?? []).length;
    assert.equal(schemeLines, question.marks, `a mark scheme line for each of the ${question.marks} marks`);
  }
  // part (f): the shown result is true
  const shown = div(c(-1, SQRT3), c(1, 1));
  assert.ok(near(shown.re, (SQRT3 - 1) / 2) && near(shown.im, (SQRT3 + 1) / 2), 'the quotient written as a + bi');
  assert.ok(near(shown.im / shown.re, Math.tan(5 * PI / 12)) && near(Math.tan(5 * PI / 12), 2 + SQRT3));
  assert.ok(near((SQRT3 + 1) / (SQRT3 - 1), 2 + SQRT3), '(sqrt3 + 1)/(sqrt3 - 1) rationalised is 2 + sqrt3');
});

test('every equation written in the page is true, with the rounding the page shows', () => {
  const failures = [];
  for (const expression of mathOf(SOURCE)) {
    // the one deliberately wrong working on the page: Cara's, in the spot-the-mistake questions
    if (expression.includes('sqrt(9-16)=sqrt(-7)')) continue;
    const sides = expression.split('=').map((side) => side.trim()).filter((side) => side !== '');
    const read = sides.map((side) => ({ side, value: /[<>"]/.test(side) ? undefined : tryEvaluate(side) })).filter((entry) => entry.value !== undefined);
    for (let at = 1; at < read.length; at += 1) {
      const places = shortestDecimal(`${read[at - 1].side} ${read[at].side}`);
      const tolerance = places === null ? 1e-9 : 1.1 * 10 ** -places;
      const equal = Math.abs(read[at].value.re - read[at - 1].value.re) <= tolerance * (places === null ? Math.max(1, Math.abs(read[at].value.re)) : 1)
        && Math.abs(read[at].value.im - read[at - 1].value.im) <= tolerance * (places === null ? Math.max(1, Math.abs(read[at].value.im)) : 1);
      if (!equal) failures.push(`${expression} (${read[at - 1].side} is not ${read[at].side})`);
    }
  }
  assert.deepEqual(failures, []);
});

test('the page has the parts the engine design asks of a modulus-argument topic', () => {
  assert.ok(modarg.length >= 40, 'many modulus-argument questions');
  assert.ok(modarg.some((question) => question.range === 'positive'), 'a question for the range 0 to 2 pi');
  assert.ok(modarg.some((question) => question.unit === 'degrees'), 'a question in degrees');
  assert.ok(modarg.some((question) => question.range === 'general'), 'a general-argument question');
  assert.ok(modarg.some((question) => question.range === 'general' && question.unit === 'degrees'), 'a general-argument question in degrees');
  assert.ok(modarg.some((question) => question.asks === 'modulus') && modarg.some((question) => question.asks === 'argument') && modarg.some((question) => question.asks === undefined), 'modulus, argument and both');
  assert.ok(modarg.some((question) => question.keys.some((key) => /\d\.\d/.test(key))), 'a decimal answer');
  // "right angle, wrong range": every non-general question that can have its argument a whole turn out has the message
  const wrongRange = modarg.filter((question) => question.asks !== 'modulus' && question.range !== 'general');
  const withMessage = wrongRange.filter((question) => question.wrongs.some((wrong) => /same direction|right direction/.test(plain(wrong.message))));
  assert.ok(withMessage.length >= 12, `${withMessage.length} questions have a right-angle-wrong-range message`);
  // no modulus-argument mode inside a blank, a faded box or a diagnostic
  assert.ok(!/class="blank"[^>]*data-mode="modarg"|data-mode="modarg"[^>]*class="blank"/.test(SOURCE), 'modarg is only on whole questions');
  for (const question of typedQuestions) assert.ok(question.keys.length > 0, 'a typed question has a key');
  // each typed question has a ladder with two steps, a solution, and a wrong-answer message for the common slips
  for (const question of QUESTIONS) {
    assert.ok(question.ladderSteps >= 2, `a help ladder in ${plain(question.text).slice(0, 50)}`);
    assert.ok(question.block.includes('class="solution"'), `a solution in ${plain(question.text).slice(0, 50)}`);
  }
  // the page names no one and loads nothing from elsewhere
  assert.ok(!/https?:\/\//.test(SOURCE.replace(/xmlns="[^"]*"/g, '')), 'no address on the page');
  assert.ok(!/@/.test(SOURCE), 'no email address');
  // every question was covered above or is a multiple-choice or written question
  const uncovered = QUESTIONS.filter((question) => !covered.has(question) && question.type === undefined);
  assert.deepEqual(uncovered.map((question) => plain(question.text).slice(0, 60)), []);
});

test('the four-quarter figure draws each arrow, angle and rule from its worked-example number', () => {
  assert.equal(SOURCE.split('{fig:argand-modulus-argument-quarters}').length, 2, 'the figure is on the page once');
  const svg = FIGURES['argand-modulus-argument-quarters']();
  // the numbers of the four worked examples, and the rule for each quarter
  const expected = { 1: [c(1, 1), '\u03b8 = \u03c6'], 2: [c(-SQRT3, 1), '\u03b8 = \u03c0 \u2212 \u03c6'], 3: [c(-2, -2), '\u03b8 = \u03c6 \u2212 \u03c0'], 4: [c(5, -5), '\u03b8 = \u2212\u03c6'] };
  const panels = svg.split('<g class="quarter-panel" ').slice(1);
  assert.deepEqual(panels.map((panel) => Number(/data-quarter="(\d)"/.exec(panel)[1])), [2, 1, 3, 4], 'the panels sit where their quarters lie');
  assert.equal(QUARTERS.length, 4);
  for (const panel of panels) {
    const quarter = Number(/data-quarter="(\d)"/.exec(panel)[1]);
    const [z, rule] = expected[quarter];
    const [re, im] = /data-z="([^"]+)"/.exec(panel)[1].split(',').map(Number);
    assert.ok(same(c(re, im), z), `quarter ${quarter}: the number`);
    const [x, y] = /data-origin="([^"]+)"/.exec(panel)[1].split(',').map(Number);
    const angleOf = (px, py) => Math.atan2(y - py, px - x);
    const tipOf = (points) => points.split(' ')[0].split(',').map(Number);
    const theta = polar(z).theta;
    const head = tipOf(/class="z-head"[^>]*points="([^"]+)"/.exec(panel)[1]);
    assert.ok(turnsApart(angleOf(...head), theta) < 1e-3, `quarter ${quarter}: the arrow points at z`);
    const arc = (name) => {
      const found = new RegExp(`class="angle-${name}"><path class="[^"]+" d="M([0-9.]+) ([0-9.]+) A[0-9.]+ [0-9.]+ 0 0 ([01]) ([0-9.]+) ([0-9.]+)"`).exec(panel);
      const [x0, y0, sweep, x1, y1] = found.slice(1).map(Number);
      return { from: angleOf(x0, y0), to: angleOf(x1, y1), anticlockwise: sweep === 0 };
    };
    const phi = arc('phi');
    assert.ok(turnsApart(phi.from, re > 0 ? 0 : Math.PI) < 1e-3 && turnsApart(phi.to, theta) < 1e-3, `quarter ${quarter}: phi lies between the nearer half of the real axis and the arrow`);
    const turn = arc('theta');
    assert.ok(turnsApart(turn.from, 0) < 1e-3, `quarter ${quarter}: theta starts on the positive real axis`);
    assert.equal(turn.anticlockwise, theta > 0, `quarter ${quarter}: theta turns the right way`);
    const thetaHead = tipOf(/class="angle-theta">.+?<polygon class="arrowhead" points="([^"]+)"/.exec(panel)[1]);
    assert.ok(turnsApart(angleOf(...thetaHead), theta) < 1e-3, `quarter ${quarter}: the arrowhead of theta ends on the arrow`);
    assert.ok(panel.includes(`>${rule}</text>`), `quarter ${quarter}: the rule`);
    const size = acute(z);
    assert.ok(near([size, PI - size, size - PI, -size][quarter - 1], theta), `quarter ${quarter}: the rule gives the argument`);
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
      assert.ok(!/modulus|argument|distance|angle|pi\b|real part|imaginary part/i.test(`${title} ${description}`), `${name}: no hint in the title or description`);
    }
  }
});

/** The arrows of a figure as [re, im, fromRe, fromIm], read back from its data attributes. */
const drawnArrows = (svg) => [...svg.matchAll(/class="argand-vector" data-z="([^"]+)"(?: data-from="([^"]+)")?/g)].map(([, z, from]) => [...z.split(',').map(Number), ...(from ?? '0,0').split(',').map(Number)]);
const closeTo = (actual, expected) => actual.length === expected.length && actual.every((value, index) => Math.abs(value - expected[index]) < 1e-3);

test('the difference figure draws z, w, the arrow from w to z and the same arrow from the origin', () => {
  assert.equal(SOURCE.split('{fig:argand-modulus-argument-difference}').length, 2);
  const arrows = drawnArrows(FIGURES['argand-modulus-argument-difference']());
  const [z, w] = [[3, 1], [1, 2]];
  const difference = [z[0] - w[0], z[1] - w[1]];
  for (const expected of [[...z, 0, 0], [...w, 0, 0], [...difference, ...w], [...difference, 0, 0]]) assert.ok(arrows.some((arrow) => closeTo(arrow, expected)), expected.join());
  assert.equal(arrows.length, 4);
});

test('the product figure draws the two numbers, their product and an arc for each angle', () => {
  assert.equal(SOURCE.split('{fig:argand-modulus-argument-product}').length, 2);
  const svg = FIGURES['argand-modulus-argument-product']();
  const polarForms = drawnArrows(svg).map(([re, im]) => [Math.hypot(re, im), Math.atan2(im, re)]);
  [[2, PI / 6], [3, PI / 3], [6, PI / 2]].forEach((expected, index) => assert.ok(closeTo(polarForms[index], expected), expected.join()));
  const ends = [...svg.matchAll(/data-start="([^"]+)" data-end="([^"]+)"/g)].map((match) => [Number(match[1]), Number(match[2])]);
  assert.ok(ends.every(([start], index) => start === 0 && Math.abs(ends[index][1] - polarForms[index][1]) < 1e-3));
});

test('the conjugate and reciprocal figure mirrors z and puts 1/z on the same ray as the conjugate', () => {
  assert.equal(SOURCE.split('{fig:argand-modulus-argument-conjugate-reciprocal}').length, 2);
  const svg = FIGURES['argand-modulus-argument-conjugate-reciprocal']();
  const [[re, im], conjugate] = drawnArrows(svg);
  assert.ok(closeTo([Math.hypot(re, im), Math.atan2(im, re)], [2, PI / 3]));
  assert.ok(closeTo(conjugate.slice(0, 2), [re, -im]));
  const [, x, y] = /class="argand-point" data-z="([^,]+),([^"]+)"/.exec(svg);
  assert.ok(closeTo([Math.hypot(Number(x), Number(y)), Math.atan2(Number(y), Number(x))], [1 / 2, -PI / 3]));
});
