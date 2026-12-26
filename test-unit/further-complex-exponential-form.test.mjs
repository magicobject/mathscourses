// Checks for the Further Pure "Euler's formula" page (src/pages/courses/further-pure/complex-exponential-form.html)
// that a general test cannot make.
//
// Every typed answer is worked out again here from the number printed in the question (or read from the figure it shows),
// with a small complex-number calculator written for this file: Math.hypot and Math.atan2 for the modulus and the argument,
// Math.cos and Math.sin for e^(i theta), and complex multiplication and division for the rest. It shares nothing with the
// book's answer checker, which is used only to READ the keys. Every wrong answer that has its own message is checked to be the
// value its named slip gives (the acute angle, a calculator's arctan, the ratio upside down, a modulus squared, the moduli
// added, the arguments added or subtracted, a minus sign lost, cosine and sine swapped, a whole turn out ...), and that its
// message names that slip. Every equation written in the page's maths shorthand, including every e^(...), is read and added up
// again, and the three written proofs and the identities they prove are checked with numbers.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { matches } from '../public/js/book-answer.mjs';
import { readComplexAnswer } from '../public/js/book-answer-complex.mjs';
import { assessModArg, readModArg, readModArgSettings } from '../public/js/book-answer-modarg.mjs';
import { FIGURES } from '../src/book/further/figures/complex-exponential-form.mjs';
import { withoutPushIt } from './support/further-push-it.mjs';

const ROOT = join(import.meta.dirname, '..');
const SOURCE = withoutPushIt(readFileSync(join(ROOT, 'src', 'pages', 'courses', 'further-pure', 'complex-exponential-form.html'), 'utf8')); // the optional "Push it!" questions are checked in further-push-it.test.mjs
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
  const numberOf = (text) => { const [top, bottom] = text.split('/'); return bottom === undefined ? Number(top) : Number(top) / Number(bottom); };
  assert.ok(Math.abs(numberOf(question.keys[0]) - answer) <= Math.max(rounding, 1e-9), `${fragments}: key ${question.keys[0]} should be ${answer}`);
  const listed = question.wrongs.flatMap((wrong) => wrong.value.split(';').map((part) => numberOf(part.trim())));
  for (const entry of slips) assert.ok(listed.some((value) => Math.abs(value - entry) <= Math.max(rounding, 1e-9) + 0.006), `${fragments}: no wrong answer equals ${entry}`);
  assert.equal(question.wrongs.length, slips.length, `${fragments}: wrong answers`);
  for (const value of listed) assert.ok(Math.abs(value - answer) > Math.max(rounding, 1e-9), `${fragments}: a wrong answer equals the answer`);
}

const unit = (theta) => fromPolar(1, theta);

// ======================================================================
// the typed answers
// ======================================================================

test('warm-up and recap answers are worked out again, and each wrong answer is a real slip', () => {
  numberCase('value of {m:cos pi}', Math.cos(PI), [Math.cos(0), Math.sin(PI)]);
  numberCase('{m:e^5*e^3=e^k}', 5 + 3, [5 * 3]);
  numberCase('{m:frac(e^9, e^4)=e^k}', 9 - 4, [9 + 4, 9 / 4]);
  const second = c(-1, 1);
  polarCase('{m:z=-1+i}. Write', second, [rt('(sqrt(2), pi/4)', 'acute', SQRT2, acute(second)), rt('(sqrt(2), -pi/4)', 'calculator', SQRT2, calculator(second))]);
  // (1 + i)(2 - i) with i squared taken as +1 gives 2 - i + 2i + 1 in the last term's sign: real = 1*2 + 1*(-1), imaginary = 1*(-1) + 1*2
  complexCase('Work out {m:(1+i)(2-i)}', mul(c(1, 1), c(2, -1)), [{ value: '1+i', z: c(1 * 2 + 1 * -1, 1 * -1 + 1 * 2) }]);
  const product = mul(fromPolar(2, PI / 3), fromPolar(3, PI / 2));
  polarCase('{m:z_1=(2, frac(pi, 3))} and {m:z_2=(3, frac(pi, 2))}', product, [rt('(5, 5pi/6)', 'addModuli', 2 + 3, PI / 3 + PI / 2), rt('(6, -pi/6)', 'subtractArguments', 6, PI / 3 - PI / 2)]);
  noProblems();
});

test('lesson 1: every value of e^(i theta) is worked out from cos and sin, and each slip is a real one', () => {
  complexCase('Write {m:e^(-i pi)} in the form', unit(-PI), [{ value: '1', z: unit(0) }]);
  complexCase('Write {m:e^(i frac(pi, 6))} in the form', unit(PI / 6), [{ value: '1/2+sqrt(3)i/2', z: c(Math.sin(PI / 6), Math.cos(PI / 6)), name: 'cosSwap' }]);
  complexCase('Write {m:e^(-i frac(pi, 3))} in the form', unit(-PI / 3), [{ value: '1/2+sqrt(3)i/2', z: unit(PI / 3), name: 'sign' }]);
  complexCase('Write {m:e^(i frac(5pi, 4))} in the form', unit(5 * PI / 4), [
    { value: 'sqrt(2)/2+sqrt(2)i/2', z: unit(PI / 4), name: 'quarter' },
    { value: '-sqrt(2)/2+sqrt(2)i/2', z: c(Math.cos(5 * PI / 4), -Math.sin(5 * PI / 4)), name: 'sign' },
  ]);
  // e^(i pi) taken as 1 gives 1 - 1 = 0
  complexCase('Work out {m:1-e^(i pi)}', sub(c(1), unit(PI)), [{ value: '0', z: sub(c(1), c(1)) }]);
  noProblems();
});

test('lesson 2: every exponential form is worked out from the number, and each slip is a real one', () => {
  const threeRootThreePlusThreeI = c(3 * SQRT3, 3);
  polarCase('{m:z=3sqrt(3)+3i}. Write', threeRootThreePlusThreeI, [rt('(6, pi/3)', 'upside', 6, upsideDown(threeRootThreePlusThreeI)), rt('(36, pi/6)', 'r2', 36)]);
  const minus3 = c(-3, 3);
  polarCase('{m:z=-3+3i}. Write', minus3, [rt('(3sqrt(2), pi/4)', 'acute', 3 * SQRT2, acute(minus3)), rt('(3sqrt(2), -pi/4)', 'calculator', 3 * SQRT2, calculator(minus3)), rt('(6, 3pi/4)', 'anything', 3 + 3)]);
  polarCase('{m:z=-4}. Write', c(-4), [rt('(4, -pi)', 'turn', 4, -PI), rt('(4, 0)', 'anything', 4, 0)]);
  const onePlus = c(2, -2);
  polarCase('{m:z=2-2i}. Write', onePlus, [rt('(2sqrt(2), -pi/4)', 'turn', 2 * SQRT2, polar(onePlus).theta), rt('(2sqrt(2), pi/4)', 'sign', 2 * SQRT2, -polar(onePlus).theta)]);
  // the figure: read the point back from the picture, not from the page text
  const [figurePoint] = [...FIGURES['complex-exponential-form-find-form']().matchAll(/class="argand-point" data-z="(-?[\d.]+),(-?[\d.]+)"/g)].map((match) => c(Number(match[1]), Number(match[2])));
  assert.ok(same(figurePoint, c(-2, -2)));
  polarCase('The Argand diagram shows the complex number {m:z}. Write', figurePoint, [rt('(2sqrt(2), pi/4)', 'acute', 2 * SQRT2, acute(figurePoint)), rt('(2sqrt(2), 5pi/4)', 'turn', 2 * SQRT2), rt('(8, -3pi/4)', 'r2', 8)]);
  const fiveE = fromPolar(5, 4 * PI / 3);
  polarCase('{m:z=5e^(i frac(4pi, 3))}. Find the principal argument', fiveE, [rt('4pi/3', 'turn', undefined, 4 * PI / 3), rt('pi/3', 'acute', undefined, acute(fiveE))]);
  complexCase('Write {m:4e^(i frac(pi, 3))} in the form', fromPolar(4, PI / 3), [{ value: '2sqrt(3)+2i', z: c(4 * Math.sin(PI / 3), 4 * Math.cos(PI / 3)), name: 'cosSwap' }, { value: '1/2+sqrt(3)i/2', z: unit(PI / 3) }]);
  complexCase('Write {m:2e^(i frac(3pi, 4))} in the form', fromPolar(2, 3 * PI / 4), [{ value: 'sqrt(2)+sqrt(2)i', z: c(2 * Math.cos(PI / 4), 2 * Math.sin(PI / 4)), name: 'sign' }]);
  // e^(i theta) = -1 for every theta = pi + 2k pi
  polarCase('{m:e^(i theta)=-1}, where {m:theta} is real', c(-1), [rt('0', 'anything', undefined, 0), rt('pi/2', 'anything', undefined, PI / 2)]);
  for (const k of [-2, -1, 0, 1, 3]) assert.ok(same(unit(PI + k * TURN), c(-1), 1e-9), `theta = pi + ${k} turns gives -1`);
  noProblems();
});

test('lesson 3: every product, quotient, reciprocal and conjugate is worked out from the numbers, and each slip is a real one', () => {
  const first = fromPolar(2, PI / 4);
  const fifth = fromPolar(5, PI / 3);
  polarCase('{m:z_1=2e^(i frac(pi, 4))} and {m:z_2=5e^(i frac(pi, 3))}', mul(first, fifth), [rt('(7, 7pi/12)', 'addModuli', 7, PI / 4 + PI / 3), rt('(10, -pi/12)', 'subtractArguments', 10, PI / 4 - PI / 3)]);
  const threeE = fromPolar(3, 2 * PI / 3);
  const twoE = fromPolar(2, 5 * PI / 6);
  polarCase('{m:z_1=3e^(i frac(2pi, 3))} and {m:z_2=2e^(i frac(5pi, 6))}', mul(threeE, twoE), [rt('(6, 3pi/2)', 'turn', 6, 3 * PI / 2), rt('(5, -pi/2)', 'addModuli', 5, -PI / 2), rt('(6, -pi/6)', 'subtractArguments', 6, 2 * PI / 3 - 5 * PI / 6)]);
  const eight = fromPolar(8, PI / 2);
  const twoSix = fromPolar(2, PI / 6);
  polarCase('{m:z_1=8e^(i frac(pi, 2))} and {m:z_2=2e^(i frac(pi, 6))}', div(eight, twoSix), [rt('(4, 2pi/3)', 'addArguments', 4, PI / 2 + PI / 6), rt('(16, pi/3)', 'multipliedModuli', 16, PI / 3)]);
  const top = fromPolar(3, PI / 6);
  const bottom = fromPolar(6, 2 * PI / 3);
  polarCase('{m:z_1=3e^(i frac(pi, 6))} and {m:z_2=6e^(i frac(2pi, 3))}', div(top, bottom), [rt('(2, pi/2)', 'reversed', 2, polar(div(bottom, top)).theta), rt('(1/2, 5pi/6)', 'addArguments', 0.5, PI / 6 + 2 * PI / 3)]);
  const four = fromPolar(4, PI / 3);
  polarCase('{m:z=4e^(i frac(pi, 3))}. Write {m:frac(1, z)}', div(c(1), four), [rt('(4, -pi/3)', 'anything', 4, -PI / 3), rt('(1/4, pi/3)', 'sign', 0.25, PI / 3)]);
  const five6 = fromPolar(2, 5 * PI / 6);
  polarCase('{m:z=2e^(i frac(5pi, 6))}. Write the conjugate', conj(five6), [rt('(2, 5pi/6)', 'sign', 2, 5 * PI / 6), rt('(2, pi/6)', 'mirror', 2, polar(neg(conj(five6))).theta)]);
  const onePlusI = c(1, 1);
  const secondNumber = c(1, -SQRT3);
  polarCase('{m:z_1=1+i} and {m:z_2=1-sqrt(3)i}', mul(onePlusI, secondNumber), [rt('(2sqrt(2), 7pi/12)', 'sign', 2 * SQRT2, polar(onePlusI).theta - polar(secondNumber).theta), rt('(2+sqrt(2), -pi/12)', 'addModuli', SQRT2 + 2, -PI / 12)]);
  noProblems();
});

test('lesson 4: every sum, difference and quotient of exponentials is worked out, and each slip is a real one', () => {
  complexCase('Work out {m:e^(i frac(3pi, 4))+e^(-i frac(3pi, 4))}', add(unit(3 * PI / 4), unit(-3 * PI / 4)), [{ value: '-sqrt(2)/2', z: c(Math.cos(3 * PI / 4)) }, { value: 'sqrt(2)i', z: sub(unit(3 * PI / 4), unit(-3 * PI / 4)) }]);
  complexCase('Work out {m:e^(i frac(5pi, 4))-e^(-i frac(5pi, 4))}', sub(unit(5 * PI / 4), unit(-5 * PI / 4)), [{ value: '-sqrt(2)', z: add(unit(5 * PI / 4), unit(-5 * PI / 4)) }, { value: 'sqrt(2)i', z: neg(sub(unit(5 * PI / 4), unit(-5 * PI / 4))) }]);
  complexCase('Work out {m:frac(e^(i pi)+e^(-i pi), 2)}', div(add(unit(PI), unit(-PI)), c(2)), [{ value: '1', z: c(1) }]);
  const difference = sub(unit(PI / 2), unit(-PI / 2));
  complexCase('Work out {m:frac(e^(i frac(pi, 2))-e^(-i frac(pi, 2)), 2i)}', div(difference, c(0, 2)), [{ value: 'i', z: div(difference, c(2)) }, { value: '2', z: div(difference, c(0, 1)) }]);
  noProblems();
});

test('lesson 5: every complex power, sum and square is worked out, and each slip is a real one', () => {
  const ln = Math.log;
  complexCase('Write {m:e^(ln 4-i frac(pi, 2))} in the form', exponential(c(ln(4), -PI / 2)), [{ value: '4', z: c(4) }, { value: '-i', z: unit(-PI / 2) }, { value: '4i', z: c(0, 4) }]);
  complexCase('Write {m:e^(ln 3-i frac(pi, 3))} in the form', exponential(c(ln(3), -PI / 3)), [{ value: '3/2+3sqrt(3)i/2', z: fromPolar(3, PI / 3) }, { value: '1/2-sqrt(3)i/2', z: unit(-PI / 3) }]);
  const sixthPlusHalf = add(unit(PI / 6), unit(PI / 2));
  polarCase('Write {m:e^(i frac(pi, 6))+e^(i frac(pi, 2))} in exponential form', sixthPlusHalf, [rt('(2, pi/3)', 'addModuli', 2, PI / 3), rt('(sqrt(3), pi/2)', 'anything', SQRT3, PI / 2)]);
  const onePlusMinusHalf = add(c(1), unit(-PI / 2));
  polarCase('Write {m:1+e^(-i frac(pi, 2))} in exponential form', onePlusMinusHalf, [rt('(2, -pi/4)', 'addModuli', 2, -PI / 4), rt('(sqrt(2), -pi/2)', 'anything', SQRT2, -PI / 2)]);
  complexCase('Simplify {m:e^(i frac(2pi, 3))+e^(i frac(pi, 3))}', add(unit(2 * PI / 3), unit(PI / 3)), [{ value: 'sqrt(3)', z: c(2 * Math.cos(PI / 6)) }, { value: 'i', z: c(0, 2 * Math.cos(PI / 3)) }]);
  const cosine = 5 / 13;
  const sine = 12 / 13;
  complexCase('{m:cos theta=frac(5, 13)} and {m:sin theta=frac(12, 13)}. Write {m:w=e^(2i theta)}', mul(c(cosine, sine), c(cosine, sine)), [{ value: '25/169+144i/169', z: c(cosine * cosine, sine * sine) }, { value: '-119/169+60i/169', z: c(cosine * cosine - sine * sine, cosine * sine) }]);
  assert.ok(near(mul(c(cosine, sine), c(cosine, sine)).re, -119 / 169) && near(mul(c(cosine, sine), c(cosine, sine)).im, 120 / 169));
  // the double-angle values the page states: cos 2theta = -7/25, sin 2theta = 24/25, for the angle with cos 3/5 and sin 4/5
  const theta = Math.atan2(4, 3);
  assert.ok(near(Math.cos(2 * theta), -7 / 25) && near(Math.sin(2 * theta), 24 / 25));
  noProblems();
});

test('flip it and the mixed review are worked out from the numbers', () => {
  const second = fromPolar(2, 2 * PI / 3);
  polarCase('{m:z} has modulus 2, real part', second, [rt('(2, pi/3)', 'acute', 2, acute(second)), rt('(2, -2pi/3)', 'sign', 2, -2 * PI / 3)]);
  const fiveE = fromPolar(5, Math.atan2(-4, 3));
  assert.ok(near(Math.cos(Math.atan2(-4, 3)), 3 / 5) && near(Math.sin(Math.atan2(-4, 3)), -4 / 5));
  complexCase('{m:z=5e^(i theta)}, where {m:cos theta=frac(3, 5)}', fiveE, [{ value: '3+4i', z: c(3, 4), name: 'sign' }, { value: '-4+3i', z: c(5 * (-4 / 5), 5 * (3 / 5)), name: 'cosSwap' }]);
  const down = c(-SQRT2 / 2, -SQRT2 / 2);
  polarCase('{m:theta} is real, with', down, [rt('pi/4', 'acute', undefined, acute(down)), rt('5pi/4', 'turn', undefined, 5 * PI / 4), rt('3pi/4', 'sign', undefined, 3 * PI / 4)]);
  const z1 = fromPolar(3, PI / 3);
  const z1z2 = fromPolar(12, 5 * PI / 6);
  polarCase('{m:z_1z_2=12e^(i frac(5pi, 6))}', div(z1z2, z1), [rt('(36, pi/2)', 'multipliedModuli', 36, PI / 2), rt('(4, 7pi/6)', 'addArguments', 4, 5 * PI / 6 + PI / 3)]);
  numberCase('{m:z=k e^(i frac(pi, 3))}', 4 / Math.cos(PI / 3), [4 * Math.cos(PI / 3), 4]);
  // mixed review
  complexCase('Work out {m:frac(2+i, 1-i)}', div(c(2, 1), c(1, -1)), [{ value: '1+3i', z: mul(c(2, 1), c(1, 1)) }]);
  const bigProduct = mul(c(3, 4), c(5, -12));
  polarCase('{m:z=(3+4i)(5-12i)}. Find', bigProduct, [rt('18', 'addModuli', 5 + 13), rt('4225', 'r2', bigProduct.re ** 2 + bigProduct.im ** 2)]);
  const root = c(-2 * SQRT3, 2);
  polarCase('{m:z=-2sqrt(3)+2i}. Write', root, [rt('(4, pi/6)', 'acute', 4, acute(root)), rt('(4, -pi/6)', 'calculator', 4, calculator(root))]);
  polarCase('Write {m:e^(i frac(pi, 3))-1} in exponential form', sub(unit(PI / 3), c(1)), [rt('(1, pi/3)', 'anything', 1, PI / 3)]);
  polarCase('Find the distance between the points {m:4}', sub(c(4), fromPolar(3, PI / 2)), [rt('7', 'anything', 4 + 3), rt('1', 'anything', 4 - 3)]);
  numberCase('Solve {m:e^(2x)=5}', Math.log(5) / 2, [Math.log(5), 5 / 2], { rounding: 0.0005 });
  const quotient = div(c(1, 1), c(1, -1));
  polarCase('Find the principal argument of {m:frac(1+i, 1-i)}', quotient, [rt('0', 'addArguments', undefined, polar(c(1, 1)).theta + polar(c(1, -1)).theta), rt('pi/4', 'anything', undefined, PI / 4)]);
  noProblems();
});

test('the exam parts are worked out from the numbers', () => {
  // question 1
  const z = c(1, SQRT3);
  const w = c(1, -1);
  polarCase('(a) [3 marks] {m:z=1+sqrt(3)i}', z, [rt('(2, pi/6)', 'upside', 2, upsideDown(z)), rt('(4, pi/3)', 'r2', 4)]);
  polarCase('(b) [3 marks] {m:w=1-i}', w, [rt('(sqrt(2), pi/4)', 'sign', SQRT2, PI / 4), rt('(2, -pi/4)', 'r2', 2)]);
  polarCase('(c) [3 marks] Find {m:zw}', mul(z, w), [rt('(2sqrt(2), 7pi/12)', 'sign', 2 * SQRT2, PI / 3 + PI / 4), rt('(2+sqrt(2), pi/12)', 'addModuli', 2 + SQRT2, PI / 12)]);
  polarCase('(d) [3 marks] Find {m:frac(z, w)}', div(z, w), [rt('(sqrt(2), pi/12)', 'sign', SQRT2, PI / 3 - PI / 4), rt('(2sqrt(2), 7pi/12)', 'multipliedModuli', 2 * SQRT2, 7 * PI / 12)]);
  // question 2: z = 1 + e^(-i pi/3)
  const oneAndMinusThird = add(c(1), unit(-PI / 3));
  polarCase('(b) [2 marks] Find {m:abs(z)} when', oneAndMinusThird, [rt('2', 'anything', 2), rt('1', 'anything', 2 * Math.cos(-PI / 3))]);
  polarCase('(c) [3 marks] Find {m:"arg"~z} when', oneAndMinusThird, [rt('-pi/3', 'anything', undefined, -PI / 3)]);
  complexCase('(d) [3 marks] Write {m:z} in the form', oneAndMinusThird, [{ value: '1/2-sqrt(3)i/2', z: unit(-PI / 3) }]);
  // question 3: z^2 - 6z + 12 = 0
  const rootPlus = c(3, SQRT3);
  const rootMinus = c(3, -SQRT3);
  for (const root of [rootPlus, rootMinus]) assert.ok(same(add(sub(mul(root, root), scale(6, root)), c(12)), c(0), 1e-9), 'both numbers solve the equation');
  complexCase('(a) [3 marks] The equation', rootPlus, [{ value: '3-sqrt(3)i', z: rootMinus }, { value: '6+2sqrt(3)i', z: c(6, 2 * SQRT3) }]);
  polarCase('(b) [2 marks] Write the root', rootPlus, [rt('(2sqrt(3), pi/3)', 'upside', 2 * SQRT3, upsideDown(rootPlus)), rt('(12, pi/6)', 'r2', 12)]);
  polarCase('(c) [3 marks] The coefficients are real', rootMinus, [rt('(2sqrt(3), pi/6)', 'sign', 2 * SQRT3, PI / 6), rt('(2sqrt(3), 5pi/6)', 'mirror', 2 * SQRT3, polar(neg(conj(rootPlus))).theta)]);
  complexCase('(d) [3 marks] Use the exponential forms', mul(rootPlus, rootMinus), [{ value: '1', z: c(1) }, { value: '0', z: c(0) }]);
  // question 4
  const root1 = unit(5 * PI / 6);
  const root2 = unit(-5 * PI / 6);
  complexCase('(b) [3 marks] Work out {m:frac(e^(i frac(5pi, 6))-e^(-i frac(5pi, 6)), 2i)}', div(sub(root1, root2), c(0, 2)), [{ value: '1', z: div(sub(root1, root2), c(0, 1)) }, { value: 'i/2', z: div(sub(root1, root2), c(2)) }]);
  const unitZ = unit(2 * PI / 3);
  complexCase('(c) [3 marks] {m:z=e^(i frac(2pi, 3))}', add(unitZ, div(c(1), unitZ)), [{ value: '1', z: c(2 * Math.cos(PI / 3)) }, { value: '-1/2', z: c(Math.cos(2 * PI / 3)) }]);
  complexCase('(d) [2 marks] With the same {m:z}', sub(unitZ, div(c(1), unitZ)), [{ value: 'sqrt(3)', z: c(2 * Math.sin(2 * PI / 3)) }, { value: '-sqrt(3)i', z: neg(sub(unitZ, div(c(1), unitZ))) }]);
  noProblems();
});

// ======================================================================
// the facts, the proofs and the figures
// ======================================================================

test('Euler\'s formula, its values and its consequences are true', () => {
  // every value the lesson lists
  assert.ok(same(unit(0), c(1)) && same(unit(PI / 2), I) && same(unit(PI), c(-1)) && same(unit(-PI / 2), c(0, -1)) && same(unit(3 * PI / 2), c(0, -1)));
  assert.ok(same(add(unit(PI), c(1)), c(0)), 'Euler\'s relation');
  for (const theta of [-3, -1.2, 0, 0.4, 1, 2.5, 3.1]) {
    assert.ok(near(Math.hypot(Math.cos(theta), Math.sin(theta)), 1), `modulus 1 at ${theta}`);
    assert.ok(same(unit(theta + TURN), unit(theta), 1e-9), `a whole turn at ${theta}`);
    // cos and sin from the exponentials, and z + 1/z, z - 1/z
    assert.ok(same(div(add(unit(theta), unit(-theta)), c(2)), c(Math.cos(theta)), 1e-9), `cos at ${theta}`);
    assert.ok(same(div(sub(unit(theta), unit(-theta)), c(0, 2)), c(Math.sin(theta)), 1e-9), `sin at ${theta}`);
    assert.ok(same(add(unit(theta), div(c(1), unit(theta))), c(2 * Math.cos(theta)), 1e-9), `z + 1/z at ${theta}`);
    assert.ok(same(sub(unit(theta), div(c(1), unit(theta))), c(0, 2 * Math.sin(theta)), 1e-9), `z - 1/z at ${theta}`);
    assert.ok(same(div(c(1), unit(theta)), conj(unit(theta)), 1e-9) && same(conj(unit(theta)), unit(-theta), 1e-9), `1/z = z* = e^(-i theta) at ${theta}`);
    // the two wrong options of the cos and sin choices
    assert.ok(same(div(sub(unit(theta), unit(-theta)), c(2)), c(0, Math.sin(theta)), 1e-9), 'the difference over 2 is i sin');
    assert.ok(same(div(add(unit(theta), unit(-theta)), c(0, 2)), c(0, -Math.cos(theta)), 1e-9), 'the sum over 2i is -i cos');
    assert.ok(same(div(mul(I, sub(unit(theta), unit(-theta))), c(2)), c(-Math.sin(theta)), 1e-9), 'i times the difference over 2 is -sin');
  }
});

test('multiplying and dividing in exponential form agree with multiplying the numbers out', () => {
  for (const [r1, t1, r2, t2] of [[2, 0.3, 5, 1.1], [3, 2, 2, -2.5], [1, -1, 4, 0.7]]) {
    const first = fromPolar(r1, t1);
    const second = fromPolar(r2, t2);
    assert.ok(same(mul(first, second), fromPolar(r1 * r2, t1 + t2), 1e-9));
    assert.ok(same(div(first, second), fromPolar(r1 / r2, t1 - t2), 1e-9));
    assert.ok(same(mul(first, conj(first)), c(r1 * r1), 1e-9), 'z z* = r squared');
  }
  // the a + bi check on the page: (1 + i)(sqrt(3) + i) has modulus squared 8
  const product = mul(c(1, 1), c(SQRT3, 1));
  assert.ok(near(product.re, SQRT3 - 1) && near(product.im, SQRT3 + 1) && near(product.re ** 2 + product.im ** 2, 8));
  assert.ok(near(polar(product).theta, 5 * PI / 12) && near(polar(product).r, 2 * SQRT2));
  // the figure of the product: z, w, zw
  const arrows = [...FIGURES['complex-exponential-form-product']().matchAll(/class="argand-vector" data-z="(-?[\d.e-]+),(-?[\d.e-]+)"/g)].map((found) => c(Number(found[1]), Number(found[2])));
  assert.equal(arrows.length, 3);
  const [zArrow, wArrow, productArrow] = arrows;
  assert.ok(near(polar(zArrow).r, 2) && near(polar(zArrow).theta, PI / 6) && near(polar(wArrow).r, 3) && near(polar(wArrow).theta, PI / 3));
  assert.ok(same(mul(zArrow, wArrow), productArrow, 1e-6) && near(polar(productArrow).r, 6) && near(polar(productArrow).theta, PI / 2, 1e-6));
});

test('the unit circle figure and the choose-a-point figure show what the page says', () => {
  const [arrow] = [...FIGURES['complex-exponential-form-unit-circle']().matchAll(/class="argand-vector" data-z="(-?[\d.e-]+),(-?[\d.e-]+)"/g)].map((found) => c(Number(found[1]), Number(found[2])));
  assert.ok(same(arrow, unit(PI / 3), 1e-6));
  const points = [...FIGURES['complex-exponential-form-choose-point']().matchAll(/class="argand-point" data-z="(-?[\d.e-]+),(-?[\d.e-]+)"/g)].map((found) => c(Number(found[1]), Number(found[2])));
  assert.equal(points.length, 4);
  const [pointA, pointB, pointC, pointD] = points;
  for (const point of points) assert.ok(near(polar(point).r, 1, 1e-6), 'every point is on the unit circle');
  assert.ok(near(polar(pointA).theta, PI / 6, 1e-6) && near(polar(pointB).theta, 5 * PI / 6, 1e-6) && near(polar(pointC).theta, -5 * PI / 6, 1e-6) && near(polar(pointD).theta, -PI / 6, 1e-6));
  const question = find('Which labelled point is {m:e^(-i frac(5pi, 6))}');
  assert.ok(question.block.includes('<li data-correct>C</li>'), 'the answer is C, the point at minus 5 pi over 6');
  assert.ok(same(pointC, unit(-5 * PI / 6), 1e-6));
});

test('the spot-the-mistake claims are true, and the corrected answers are right', () => {
  // Ben: cos(pi/2) + sin(pi/2) = 1, but e^(i pi/2) = i
  assert.ok(near(Math.cos(PI / 2) + Math.sin(PI / 2), 1) && same(unit(PI / 2), I));
  // Cara: -2 e^(i pi/3) has modulus 2 and argument -2pi/3
  const cara = mul(c(-2), unit(PI / 3));
  assert.ok(near(polar(cara).r, 2) && near(polar(cara).theta, -2 * PI / 3) && near(PI / 3 + PI - TURN, -2 * PI / 3));
  // Dev: 4e^(i pi/4) * 2e^(i pi/2) = 8e^(i 3pi/4), not 8e^(i pi^2/8)
  const dev = mul(fromPolar(4, PI / 4), fromPolar(2, PI / 2));
  assert.ok(same(dev, fromPolar(8, 3 * PI / 4), 1e-9) && !near(PI * PI / 8, 3 * PI / 4));
  // Eve: the wrong working gives sqrt(cos^2 - sin^2), which is not 1 (for example at 0.3 radians), and the right one is 1
  assert.ok(!near(Math.sqrt(Math.cos(0.6)), 1) && near(Math.sqrt(Math.cos(0.3) ** 2 + Math.sin(0.3) ** 2), 1));
  // Fay: 1/z for z = 2e^(i pi/4) is (1/2)e^(-i pi/4), not (1/2)e^(i pi/4)
  const fay = div(c(1), fromPolar(2, PI / 4));
  assert.ok(same(fay, fromPolar(0.5, -PI / 4), 1e-9) && !same(fay, fromPolar(0.5, PI / 4), 1e-9));
  // Gus: |e^(i pi/2) + e^(-i pi/2)| = |i + (-i)| = 0, not 1 + 1 = 2
  assert.ok(same(unit(PI / 2), I) && same(unit(-PI / 2), c(0, -1)) && near(polar(add(unit(PI / 2), unit(-PI / 2))).r, 0));
});

test('the written proofs and the identities they prove are true', () => {
  for (const [alpha, beta] of [[0.4, 1.1], [2, -0.7], [-1.3, 2.9]]) {
    const sum = mul(unit(alpha), unit(beta));
    assert.ok(same(sum, unit(alpha + beta), 1e-9), 'e^(i alpha) e^(i beta) = e^(i (alpha + beta))');
    // sin and cos of a sum, read off the real and imaginary parts of the product
    assert.ok(near(sum.re, Math.cos(alpha) * Math.cos(beta) - Math.sin(alpha) * Math.sin(beta)) && near(sum.im, Math.sin(alpha) * Math.cos(beta) + Math.cos(alpha) * Math.sin(beta)));
    // sin(alpha - beta) from e^(i alpha) e^(-i beta)
    const difference = mul(unit(alpha), unit(-beta));
    assert.ok(near(difference.im, Math.sin(alpha) * Math.cos(beta) - Math.cos(alpha) * Math.sin(beta)) && near(difference.im, Math.sin(alpha - beta)));
  }
  // cos 2theta = 2 cos^2 theta - 1, by squaring
  for (const theta of [0.3, 1.4, 2.9, -2]) {
    const squared = mul(unit(theta), unit(theta));
    assert.ok(near(squared.re, Math.cos(theta) ** 2 - Math.sin(theta) ** 2) && near(squared.re, 2 * Math.cos(theta) ** 2 - 1) && near(squared.re, Math.cos(2 * theta)));
    // 1 + e^(i theta) = 2 cos(theta/2) e^(i theta/2) (the exam's question 2)
    assert.ok(same(add(c(1), unit(theta)), scale(2 * Math.cos(theta / 2), unit(theta / 2)), 1e-9));
  }
  // exam question 1(e): cos(pi/12) = (sqrt(6) + sqrt(2)) / 4 = (1 + sqrt(3)) / (2 sqrt(2))
  assert.ok(near(Math.cos(PI / 12), (Math.sqrt(6) + SQRT2) / 4) && near(Math.cos(PI / 12), (1 + SQRT3) / (2 * SQRT2)));
  const zw = mul(c(1, SQRT3), c(1, -1));
  assert.ok(near(zw.re, 1 + SQRT3) && near(zw.im, SQRT3 - 1) && near(zw.re, 2 * SQRT2 * Math.cos(PI / 12)));
  // the worked examples of lesson 5
  assert.ok(same(add(c(1), unit(2 * PI / 3)), unit(PI / 3), 1e-9) && near(2 * Math.cos(PI / 3), 1));
  assert.ok(same(exponential(c(2, PI)), c(-(Math.E ** 2)), 1e-9));
  assert.ok(same(exponential(c(Math.log(3), PI)), c(-3), 1e-9));
  assert.ok(same(add(unit(5 * PI / 6), unit(PI / 6)), I, 1e-9));
  assert.ok(near(polar(add(c(1), unit(PI / 2))).r, SQRT2) && near(polar(add(c(1), unit(PI / 2))).theta, PI / 4));
  assert.ok(near(Math.hypot(...Object.values(exponential(c(2, PI / 3)))), Math.E ** 2));
});

test('the multiple-choice questions have one right option and a reason for every other', () => {
  assert.equal(choices.length, 13);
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
  assert.ok(examQuestions.length >= 16, 'sixteen exam parts');
  assert.equal(SOURCE.slice(examStart).match(/<h3>Question \d/g).length, 4, 'four multi-part questions');
  assert.equal(examQuestions.reduce((sum, question) => sum + question.marks, 0), 51, 'the exam is out of 51 marks');
  assert.deepEqual(SOURCE.slice(examStart).match(/<h3>Question \d \(\d+ marks\)/g), ['<h3>Question 1 (16 marks)', '<h3>Question 2 (12 marks)', '<h3>Question 3 (11 marks)', '<h3>Question 4 (12 marks)']);
  for (const question of QUESTIONS.filter((candidate) => candidate.marks !== undefined)) {
    const schemeLines = (question.block.match(/<ul class="markscheme">[\s\S]*?<\/ul>/)?.[0].match(/<li>/g) ?? []).length;
    assert.equal(schemeLines, question.marks, `a mark scheme line for each of the ${question.marks} marks in ${plain(question.text).slice(0, 50)}`);
    for (const line of question.block.match(/<ul class="markscheme">[\s\S]*?<\/ul>/)[0].match(/<li><b>([MAB]1)<\/b>/g)) assert.match(line, /[MAB]1/);
  }
  assert.equal(written.length, 6, 'three proofs and three exam proofs');
  for (const question of written) assert.ok(question.marks >= 3 && question.block.includes('class="markscheme"'));
  // the marks in each question's text agree with data-marks
  for (const question of QUESTIONS.filter((candidate) => candidate.marks !== undefined)) assert.match(plain(question.text), new RegExp(`\\[${question.marks} marks\\]`), 'the printed marks match');
});

test('every equation written in the page is true, with the rounding the page shows', () => {
  const failures = [];
  let checked = 0;
  for (const expression of mathOf(SOURCE)) {
    // the deliberately wrong workings on the page: slips quoted in wrong-answer messages (i^2=1, e^(i pi)=1) and in the spot-the-mistake questions
    if (expression === 'i^2=1' || expression === 'e^(i pi)=1' || expression.includes('=0+1=1') || expression.includes('frac(pi^2, 8)') || expression.includes('sqrt(cos^2 theta-sin^2 theta)') || expression.includes('abs(e^(i frac(pi, 2)))+abs(')) continue;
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
  assert.ok(checked > 250, `${checked} equalities were read and checked`);
});

test('the page has the parts the plan asks of a Further Pure topic', () => {
  assert.ok(QUESTIONS.length >= 60, `${QUESTIONS.length} questions`);
  assert.ok(modarg.length >= 25, 'many exponential-form questions');
  assert.ok(modarg.some((question) => question.range === 'positive') && modarg.some((question) => question.range === 'general'), 'the range 0 to 2 pi, and a general argument');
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
  assert.equal((SOURCE.match(/<div class="worked faded">/g) ?? []).length, 5, 'a faded example in each lesson');
  assert.equal((SOURCE.match(/<details class="check-line">/g) ?? []).length, 5, 'each faded example has its check line');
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
      assert.ok(!/modulus|argument|distance|angle|pi\b|real part|imaginary part|e to the/i.test(`${title} ${description}`), `${name}: no hint in the title or description`);
    }
  }
});

test('the half-angle figure draws 1, e^(i theta), their sum and the rhombus, after the worked example', () => {
  const svg = FIGURES['complex-exponential-form-half-angle']();
  const arrows = [...svg.matchAll(/class="argand-vector" data-z="([^,]+),([^"]+)"/g)].map((match) => [Number(match[1]), Number(match[2])]);
  const theta = (2 * Math.PI) / 3;
  const expected = [[1, 0], [Math.cos(theta), Math.sin(theta)], [1 + Math.cos(theta), Math.sin(theta)]];
  assert.equal(arrows.length, 3);
  arrows.forEach(([re, im], index) => assert.ok(Math.hypot(re - expected[index][0], im - expected[index][1]) < 1e-3, `arrow ${index}`));
  assert.ok(Math.abs(Math.hypot(...arrows[2]) - 2 * Math.cos(theta / 2)) < 1e-3, 'the diagonal is 2cos(theta/2) long');
  assert.ok(Math.abs(Math.atan2(arrows[2][1], arrows[2][0]) - theta / 2) < 1e-3, 'at half the angle');
  assert.equal(svg.match(/class="curve-b argand-segment"/g)?.length, 2, 'two dashed sides');
  assert.ok(SOURCE.indexOf('{fig:complex-exponential-form-half-angle}') > SOURCE.indexOf('Worked example: a sum of two terms'));
});
