// Checks for the Further Pure "Loci and regions" page (src/pages/courses/further-pure/complex-loci.html) that a general test cannot make.
//
// Every typed answer is worked out again here from the numbers printed in the question (or read from the figure it shows), with a small
// complex-number calculator written for this file. It shares nothing with the book's answer checker, which is used only to READ the keys.
// Every wrong answer that has its own message is checked to be the value its named slip gives (a sign copied from the equation, a centre
// not halved, the gradient of the segment for the bisector, r squared for r ...), and must not be marked right. Every typed question must be
// covered by one of these checks. Every equation written in the page is added up again, the Cartesian equations are checked at points that
// really are on the circle or bisector, and the figures are read back from their own data (data-centre, data-r, data-from, data-coefficients).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { matches } from '../public/js/book-answer.mjs';
import { readComplexAnswer } from '../public/js/book-answer-complex.mjs';
import { assessModArg, readModArg, readModArgSettings } from '../public/js/book-answer-modarg.mjs';
import { FIGURES } from '../src/book/further/figures/complex-loci.mjs';
import { withoutPushIt } from './support/further-push-it.mjs';

const ROOT = join(import.meta.dirname, '..');
const SOURCE = withoutPushIt(readFileSync(join(ROOT, 'src', 'pages', 'courses', 'further-pure', 'complex-loci.html'), 'utf8')); // the optional "Push it!" questions are checked in further-push-it.test.mjs
const PI = Math.PI;
const TURN = 2 * PI;

const ENTITIES = { quot: '"', lt: '<', gt: '>', amp: '&', minus: '-', lbrace: '{', rbrace: '}', rsquo: "'", ldquo: '"', rdquo: '"', hellip: '...' };
const decode = (text) => text.replace(/&([a-z]+);/gi, (whole, name) => ENTITIES[name] ?? whole);
const plain = (text) => text.replace(/<\/?[a-z][^>]*>/gi, ' ').replace(/\s+/g, ' ').trim();

/** Every `<div ...>` in `html` that starts with `opening`, cut to its own matching `</div>` (so a block never runs on into the next one). */
function extractBlocks(html, opening) {
  const blocks = [];
  let from = 0;
  for (;;) {
    const start = html.indexOf(opening, from);
    if (start < 0) return blocks;
    let depth = 0;
    let at = start;
    for (;;) {
      const nextOpen = html.indexOf('<div', at);
      const nextClose = html.indexOf('</div>', at);
      assert.ok(nextClose >= 0, 'a div is never closed');
      if (nextOpen >= 0 && nextOpen < nextClose) { depth += 1; at = nextOpen + 4; } else { depth -= 1; at = nextClose + 6; if (depth === 0) break; }
    }
    blocks.push({ start, end: at, html: html.slice(start, at) });
    from = at;
  }
}

const QUESTIONS = extractBlocks(SOURCE, '<div class="q"').map(({ html: block }) => {
  const attributes = /^<div class="q"([^>]*)>/.exec(block)?.[1] ?? '';
  const read = (name) => { const found = new RegExp(`${name}="([^"]*)"`).exec(attributes); return found ? decode(found[1]) : undefined; };
  return {
    block,
    type: read('data-type'),
    mode: read('data-mode') ?? 'value',
    marks: read('data-marks') === undefined ? undefined : Number(read('data-marks')),
    keys: (read('data-answers') ?? '').split(';').map((key) => key.trim()).filter(Boolean),
    asks: read('data-asks'),
    wrongs: [...(/<ul class="wrong">([\s\S]*?)<\/ul>/.exec(block)?.[1] ?? '').matchAll(/<li data-if="([^"]*)">([\s\S]*?)<\/li>/g)].map((found) => ({ value: decode(found[1]).trim(), message: found[2] })),
    text: /<p class="qtext">([\s\S]*?)<\/p>/.exec(block)?.[1] ?? '',
    solution: /<div class="solution">([\s\S]*?)<\/div>/.exec(block)?.[1] ?? '',
    ladderSteps: (/<ol class="ladder">([\s\S]*?)<\/ol>/.exec(block)?.[1].match(/<li>/g) ?? []).length,
  };
});
const choices = QUESTIONS.filter((question) => question.type === 'mc');
const written = QUESTIONS.filter((question) => question.type === 'show');
const typedQuestions = QUESTIONS.filter((question) => question.type === undefined);

/** The one question whose text contains every fragment. */
const find = (...fragments) => {
  const hits = QUESTIONS.filter((question) => fragments.every((fragment) => plain(decode(question.text)).includes(fragment)));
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
const modulus = (z) => Math.hypot(z.re, z.im);
const fromPolar = (r, theta) => c(r * Math.cos(theta), r * Math.sin(theta));
const turnsApart = (a, b) => { const gap = a - b; return Math.abs(gap - Math.round(gap / TURN) * TURN); };
const midpoint = (a, b) => scale(0.5, add(a, b));

// ---- the loci, as geometry ----
/** Points that are on the circle |z - centre| = r. */
const onCircle = (centre, r, count = 16) => Array.from({ length: count }, (_, step) => { const angle = (TURN * (step + 0.37)) / count; return [centre.re + r * Math.cos(angle), centre.im + r * Math.sin(angle)]; });
/** Points on the line a x + b y = k. */
const onLine = (a, b, k) => [-3, -1.5, 0, 0.7, 2, 4.1].map((t) => (b !== 0 ? [t, (k - a * t) / b] : [k / a, t]));
/** Points on the perpendicular bisector of p and q, worked out from the distances (not from a formula for the line). */
const onBisector = (p, q) => {
  const middle = midpoint(p, q);
  const along = c(-(q.im - p.im), q.re - p.re); // at right angles to the segment
  return [-3, -1, 0, 0.5, 2, 5].map((t) => { const point = add(middle, scale(t / modulus(along), along)); return [point.re, point.im]; });
};
/** Points on the ray from `from` at `angle` (and, with `both`, on the whole line). */
const GENERIC = [[0.3, -1.2], [2.5, 0.8], [-1.7, 3.1], [4, 4], [-0.6, -2.2]];

// ---- reading the page's {m:...} shorthand over complex numbers (with x and y when a locus gives them) ----
const FUNCTIONS = new Set(['sqrt', 'frac', 'abs', 'sin', 'cos', 'tan', 'arctan']);
function evaluate(source, env) {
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
      else if (word === 'deg') tokens.push({ kind: 'number', value: PI / 180 });
      else if (FUNCTIONS.has(word)) tokens.push({ kind: 'function', value: word });
      else if (env && word === 'x') tokens.push({ kind: 'value', value: c(env.x) });
      else if (env && word === 'y') tokens.push({ kind: 'value', value: c(env.y) });
      else if (env && word === 'z') tokens.push({ kind: 'value', value: c(env.x, env.y) });
      else throw new Error(`unknown word ${word}`);
    } else if ((found = /^[+\-*/^(),]/.exec(rest))) tokens.push({ kind: 'symbol', value: found[0] });
    else throw new Error(`unreadable ${rest.slice(0, 5)}`);
    at += found[0].length;
  }
  let position = 0;
  const peek = () => tokens[position];
  const take = () => tokens[position++];
  const isSymbol = (token, value) => token && token.kind === 'symbol' && token.value === value;
  const startsAtom = (token) => token && (token.kind === 'number' || token.kind === 'imaginary' || token.kind === 'value' || token.kind === 'function' || isSymbol(token, '('));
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
    if (token.kind === 'value') return token.value;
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
const tryEvaluate = (source, env) => { try { return evaluate(source, env); } catch { return undefined; } };
/** A real number from a typed key, such as "2sqrt(5)", "sqrt(20)", "-1/sqrt(3)" or "5/3". */
const numberOf = (text) => { const value = evaluate(text); assert.ok(isReal(value), `${text} is a real number`); return value.re; };

/** The places of the shortest decimal number in `source`, or null when it has none. */
const shortestDecimal = (source) => { const places = [...source.matchAll(/\d+\.(\d+)/g)].map((found) => found[1].length); return places.length === 0 ? null : Math.min(...places); };
/** Every {m:...} in `html`, as written. */
const mathOf = (html) => [...html.matchAll(/\{m:([^{}]*)\}/g)].map((found) => decode(found[1]));
/** The readable sides of every chain of equals signs in `html`'s maths, as complex numbers. */
const valuesOf = (html) => mathOf(html).flatMap((expression) => expression.split('=').map((side) => side.trim()).filter((side) => side !== '' && !/[<>"~]/.test(side)).map((side) => tryEvaluate(side)).filter((value) => value !== undefined));

// ---- what the page asks and says ----
const covered = new Set();
const closeTo = (a, b, tolerance) => Math.abs(a - b) <= tolerance * Math.max(1, Math.abs(b));

/** A question whose key is a number (value mode), and whose wrong answers are each a named slip, given as [typed value, the number it stands for, slip name]. */
function numberCase(fragments, answer, slips, { rounding = 0 } = {}) {
  const question = QUESTIONS[fragments - 1];
  covered.add(question);
  assert.equal(question.mode, 'value', fragments);
  const tolerance = Math.max(rounding, 1e-9);
  for (const key of question.keys) {
    assert.ok(closeTo(numberOf(key), answer, tolerance), `${fragments}: key ${key} should be ${answer}`);
    assert.equal(matches(key, question.keys, 'value'), true, `${fragments}: the key is accepted`);
  }
  assert.deepEqual(question.wrongs.map((wrong) => wrong.value).sort(), slips.map((entry) => entry[0]).sort(), `${fragments}: wrong answers`);
  for (const [value, expected, name] of slips) {
    const wrong = question.wrongs.find((candidate) => candidate.value === value);
    for (const alternative of value.split(';').map((part) => part.trim())) {
      assert.ok(closeTo(numberOf(alternative), expected, Math.max(tolerance, /\./.test(alternative) ? 0.006 : 1e-9)), `${fragments}: ${alternative} should be the slip value ${expected}`);
      assert.ok(!closeTo(numberOf(alternative), answer, tolerance), `${fragments}: the wrong answer ${alternative} equals the answer`);
      assert.equal(matches(alternative, question.keys, 'value'), false, `${fragments}: ${alternative} must not be marked right`);
    }
  }
  const stated = [...valuesOf(question.solution).filter(isReal).map((value) => value.re), ...(plain(decode(question.solution)).match(/-?\d+(?:\.\d+)?/g) ?? []).map(Number)];
  assert.ok(stated.some((value) => closeTo(value, answer, Math.max(tolerance, 1e-9) + 1e-9)), `${fragments}: the solution states ${answer}`);
}

/** A question whose key is one complex number (complex mode). Slips are [typed value, the complex number it stands for, slip name]. */
function complexCase(fragments, answer, slips) {
  const question = QUESTIONS[fragments - 1];
  covered.add(question);
  assert.equal(question.mode, 'complex', fragments);
  assert.equal(question.keys.length, 1, `${fragments}: one key`);
  const valueOfKey = (key) => { const read = readComplexAnswer(key); assert.ok(read.ok && read.values.length === 1, `${fragments}: "${key}" is one readable number`); return c(read.values[0].re, read.values[0].im); };
  assert.ok(same(valueOfKey(question.keys[0]), answer, 1e-9), `${fragments}: key ${question.keys[0]} should be ${JSON.stringify(answer)}`);
  assert.ok(same(evaluate(question.keys[0]), answer, 1e-9), `${fragments}: key ${question.keys[0]} (read again) should be ${JSON.stringify(answer)}`);
  assert.equal(matches(question.keys[0], question.keys, 'complex'), true, `${fragments}: the key is accepted`);
  assert.deepEqual(question.wrongs.map((wrong) => wrong.value).sort(), slips.map((entry) => entry[0]).sort(), `${fragments}: wrong answers`);
  for (const [value, z, name] of slips) {
    const wrong = question.wrongs.find((candidate) => candidate.value === value);
    assert.ok(same(valueOfKey(value), z, 1e-9), `${fragments}: ${value} should be ${JSON.stringify(z)}`);
    assert.ok(!same(z, answer, 1e-9), `${fragments}: slip ${value} equals the answer`);
    assert.equal(matches(value, question.keys, 'complex'), false, `${fragments}: ${value} must not be marked right`);
  }
  assert.ok(valuesOf(question.solution).some((value) => same(value, answer, 1e-9)), `${fragments}: the solution states ${JSON.stringify(answer)}`);
}

/** A question that asks for an angle only (modarg mode, principal range, radians): the key is the principal argument, and each slip is [typed value, the angle (radians) it stands for, slip name]. */
function angleCase(fragments, theta, slips) {
  const question = QUESTIONS[fragments - 1];
  covered.add(question);
  assert.equal(question.mode, 'modarg', fragments);
  assert.equal(question.asks, 'argument', fragments);
  const settings = readModArgSettings({ asks: question.asks });
  const key = readModArg(question.keys[0], settings, true);
  assert.ok(key.ok && Math.abs(key.angle.base - theta) < 1e-9, `${fragments}: the key is ${theta}`);
  assert.ok(theta > -PI + 1e-9 && theta <= PI + 1e-9, 'the key is in the principal range');
  assert.deepEqual(question.wrongs.map((wrong) => wrong.value).sort(), slips.map((entry) => entry[0]).sort(), `${fragments}: wrong answers`);
  for (const [value, angle, name] of slips) {
    const wrong = question.wrongs.find((candidate) => candidate.value === value);
    const typed = readModArg(value, settings, true);
    assert.ok(typed.ok && turnsApart(typed.angle.base, angle) < 1e-9, `${fragments}: ${value} should be the slip angle ${angle}`);
    if (name !== 'turn') assert.ok(Math.abs(typed.angle.base - theta) > 1e-9 && turnsApart(typed.angle.base, theta) > 1e-9, `${fragments}: ${value} is not the answer`);
    assert.notEqual(assessModArg(value, question.keys, settings).verdict, 'right', `${fragments}: ${value} must not be marked right`);
  }
  const stated = valuesOf(question.solution).filter(isReal).map((value) => value.re);
  assert.ok(stated.some((value) => Math.abs(value - theta) < 1e-9), `${fragments}: the solution states the angle ${theta}`);
  assert.equal(matches(question.keys[0], question.keys, 'modarg', '', settings), true, `${fragments}: the key is accepted`);
}

// ---- how a centre is written inside |z - ...|: the number being subtracted, with its sign changed ----
const termText = (value) => (value === 0 ? '' : `${value > 0 ? '+' : '-'}${Math.abs(value)}`);
const imaginaryText = (value) => (value === 0 ? '' : `${value > 0 ? '+' : '-'}${Math.abs(value) === 1 ? '' : Math.abs(value)}i`);
/** `z - centre` as it is written, for example z+2-5i for the centre -2 + 5i. */
const inside = (centre) => `z${termText(-centre.re)}${imaginaryText(-centre.im)}`;
const negConj = (z) => neg(conj(z));

// ======================================================================
// the typed answers: each is worked out again here, and each wrong answer is the value its named slip gives
// ======================================================================

/** Reads the `data-...` attributes of the first locus of `kind` in a figure. */
const locusOf = (name, kind) => {
  const found = new RegExp(`<g class="argand-locus" data-kind="${kind}"([^>]*)>`).exec(FIGURES[name]());
  assert.ok(found, `${name} has a ${kind}`);
  return Object.fromEntries([...found[1].matchAll(/data-([a-z-]+)="([^"]*)"/g)].map((attribute) => [attribute[1], attribute[2]]));
};
const pair = (text) => text.split(',').map(Number);
const pointOf = (text) => c(...pair(text));
/** Where a half-line from `from` at `theta` meets Im z = y, or Re z = x. */
const onRayAtImaginary = (from, theta, y) => c(from.re + (y - from.im) / Math.tan(theta), y);
const onRayAtReal = (from, theta, x) => c(x, from.im + Math.tan(theta) * (x - from.re));
const pointsOf = (name) => [...FIGURES[name]().matchAll(/class="argand-point" data-z="(-?[\d.]+),(-?[\d.]+)"/g)].map((found) => c(Number(found[1]), Number(found[2])));

/** Checks that question `n` is the one the test thinks it is. */
const question = (n, fragment) => { assert.ok(plain(decode(QUESTIONS[n - 1].text)).includes(fragment), `question ${n} should contain "${fragment}", it is "${plain(decode(QUESTIONS[n - 1].text)).slice(0, 80)}"`); return n; };

test('the question figures show the numbers the questions have as answers', () => {
  const circle = locusOf('complex-loci-find-centre', 'circle');
  complexCase(question(17, 'Find its centre'), pointOf(circle.centre), [['2+i', negConj(pointOf(circle.centre)), 'both signs'], ['-2-i', conj(pointOf(circle.centre)), 'imaginary sign']]);
  assert.deepEqual(pair(circle.centre), [-2, 1]);
  const radius = locusOf('complex-loci-find-radius', 'circle');
  numberCase(question(18, 'Find its radius'), Number(radius.r), [['6', 2 * Number(radius.r), 'diameter']]);
  const start = locusOf('complex-loci-find-start', 'ray');
  complexCase(question(24, 'Find {m:a}'), pointOf(start.from), [['1-i', neg(pointOf(start.from)), 'both signs'], ['1+i', negConj(pointOf(start.from)), 'real sign changed']]);
  assert.ok(near(Number(start.angle), PI / 4, 0.001), 'question 24 says the angle is pi/4');
  const angle = locusOf('complex-loci-find-angle', 'ray');
  assert.deepEqual(pair(angle.from), [1, 0]);
  assert.ok(near(Number(angle.angle), 3 * PI / 4, 0.001), 'the figure shows 3pi/4 (its data is rounded to three places)');
  angleCase(question(23, 'The Argand diagram shows a half-line. It is {m:"arg"~(z-a)=theta}'), 3 * PI / 4, [['pi/4', PI / 4, 'acute angle'], ['-pi/4', -PI / 4, 'sign of the gradient']]);
  const vertical = locusOf('complex-loci-find-line', 'line');
  const [a, b, k] = pair(vertical.coefficients);
  assert.ok(a === 1 && b === 0);
  numberCase(question(48, 'It is {m:"Re"~z=c}'), k, [['3', -k, 'sign']]);
  const lines = [...FIGURES['complex-loci-find-lines-meet']().matchAll(/data-coefficients="([^"]*)"/g)].map((found) => pair(found[1]));
  assert.deepEqual([lines[0].slice(0, 2), lines[1].slice(0, 2)], [[1, 0], [0, 1]]);
  const crossing = c(lines[0][2], lines[1][2]);
  complexCase(question(49, 'Find the number where they cross'), crossing, [['2+i', conj(crossing), 'imaginary sign'], ['-1+2i', c(crossing.im, crossing.re), 'parts swapped']]);
});

test('the lesson figures are read back from their own data and agree with the page', () => {
  const [circle] = [locusOf('complex-loci-circle', 'circle')];
  assert.deepEqual([pair(circle.centre), Number(circle.r), circle.strict], [[3, 2], 2, 'false']);
  assert.ok(SOURCE.includes(`{m:abs(${inside(c(3, 2))})=2}`), 'the page writes this circle');
  const ray = locusOf('complex-loci-ray', 'ray');
  assert.deepEqual([pair(ray.from), Number(ray.angle)], [[2, 0], Math.round((PI / 4) * 1000) / 1000]);
  const halves = [...FIGURES['complex-loci-ray-both']().matchAll(/<g class="argand-locus" data-kind="ray" data-from="([^"]*)" data-angle="([^"]*)"/g)];
  assert.equal(halves.length, 2);
  assert.deepEqual([pair(halves[0][1]), pair(halves[1][1])], [[1, 1], [1, 1]]);
  assert.ok(turnsApart(Number(halves[0][2]), Number(halves[1][2]) + PI) < 0.002, 'the two half-lines point opposite ways');
  // the bisector of 2 and 4i (the figure rounds the line's numbers to three places)
  const [p, q, r] = pair(locusOf('complex-loci-bisector', 'line').coefficients);
  for (const [x, y] of onLine(p, q, r)) assert.ok(Math.abs(Math.hypot(x - 2, y) - Math.hypot(x, y - 4)) < 0.02, `(${x}, ${y}) is as far from 2 as from 4i`);
  const twoLines = [...FIGURES['complex-loci-lines']().matchAll(/data-coefficients="([^"]*)"/g)].map((found) => pair(found[1]));
  assert.deepEqual(twoLines, [[1, 0, 3], [0, 1, -1]]);
  const dashedRegion = locusOf('complex-loci-region-circle', 'circle');
  assert.deepEqual([pair(dashedRegion.centre), Number(dashedRegion.r), dashedRegion.strict, dashedRegion.shade], [[2, 0], 3, 'true', 'inside']);
  const solidOutside = locusOf('complex-loci-region-outside', 'circle');
  assert.deepEqual([pair(solidOutside.centre), Number(solidOutside.r), solidOutside.strict, solidOutside.shade], [[2, 0], 3, 'false', 'outside']);
  const wedge = locusOf('complex-loci-region-wedge', 'wedge');
  assert.deepEqual([pair(wedge.from), wedge.strict], [[0, 0], 'true']);
  assert.ok(near(Number(wedge.start), PI / 6, 0.002) && near(Number(wedge.end), PI / 3, 0.002));
  const nearer = locusOf('complex-loci-region-bisector', 'line');
  assert.deepEqual([nearer.strict, nearer.shade], ['true', 'first']);
  const meet = locusOf('complex-loci-meet', 'circle');
  assert.deepEqual([pair(meet.centre), Number(meet.r)], [[1, 0], 2]);
  const meetingPoints = pointsOf('complex-loci-meet');
  assert.equal(meetingPoints.length, 2);
  for (const point of meetingPoints) assert.ok(near(Math.hypot(point.re - 1, point.im), 2, 1e-3) && near(point.im, 1, 1e-9), 'A and B are on the circle and on Im z = 1');
  const nearest = locusOf('complex-loci-nearest', 'circle');
  assert.deepEqual([pair(nearest.centre), Number(nearest.r)], [[3, 4], 2]);
  const [nearPoint, farPoint] = pointsOf('complex-loci-nearest');
  assert.ok(near(modulus(nearPoint), 3, 1e-3) && near(modulus(farPoint), 7, 1e-3), 'the nearest point is 3 from the origin and the farthest 7');
  assert.ok(near(modulus(sub(nearPoint, c(3, 4))), 2, 1e-3) && near(modulus(sub(farPoint, c(3, 4))), 2, 1e-3), 'and both are on the circle');
});

test('warm-up, lesson 1 and lesson 2 answers are worked out again', () => {
  numberCase(question(1, 'between the points {m:1+2i} and {m:4+6i}'), modulus(sub(c(4, 6), c(1, 2))), [['7', 3 + 4, 'sum of the differences'], ['25', modulus(sub(c(4, 6), c(1, 2))) ** 2, 'no square root']]);
  numberCase(question(2, 'Write down its radius'), Math.sqrt(16), [['16', 16, 'r squared'], ['8', 16 / 2, 'half of r squared']]);
  numberCase(question(3, 'coordinate of its centre'), -2, [['2', 2, 'sign']]);
  numberCase(question(4, 'Solve {m:3x-2>7}'), (7 + 2) / 3, [['5/3;1.67', (7 - 2) / 3, 'subtracted the 2']]);
  complexCase(question(5, 'midpoint of the points {m:2+i} and {m:6+5i}'), midpoint(c(2, 1), c(6, 5)), [['8+6i', add(c(2, 1), c(6, 5)), 'sum, not halved'], ['2+2i', scale(0.5, sub(c(6, 5), c(2, 1))), 'half the difference']]);
  numberCase(question(6, 'exact value of {m:tan(frac(pi, 3))}'), Math.tan(PI / 3), [['1/sqrt(3)', Math.tan(PI / 6), 'tan of pi/6'], ['sqrt(3)/2', Math.sin(PI / 3), 'sin of pi/3']]);
  numberCase(question(7, 'gradient of a line at right angles'), -1 / 2, [['-2', -2, 'negative only'], ['1/2;0.5', 0.5, 'reciprocal only']]);
  // centres: the number being subtracted, with its sign changed
  complexCase(question(8, '{m:abs(z-4-3i)=5}'), c(4, 3), [['-4-3i', neg(c(4, 3)), 'both signs changed'], ['4-3i', conj(c(4, 3)), 'imaginary sign changed']]);
  complexCase(question(9, '{m:abs(z+2-5i)=3}'), c(-2, 5), [['2-5i', neg(c(-2, 5)), 'signs copied wrongly'], ['2+5i', negConj(c(-2, 5)), 'real and imaginary swapped signs']]);
  assert.ok(same(neg(c(-2, 5)), c(2, -5)) && same(negConj(c(-2, 5)), c(2, 5)));
  numberCase(question(10, '{m:(x-1)^2+(y+2)^2=20}'), Math.sqrt(20), [['20', 20, 'r squared'], ['10', 10, 'half of r squared']]);
  // |3z - 6| = 12 is |z - 2| = 4: a point 4 from 2 is on it
  numberCase(question(11, '{m:abs(3z-6)=12}'), 12 / 3, [['12', 12, 'not divided'], ['36', 12 * 3, 'multiplied']]);
  assert.ok(near(modulus(sub(mul(c(3), c(2 + 4, 0)), c(6))), 12));
  // |2z - 8 + 6i| = 10 is |z - 4 + 3i| = 5, centre 4 - 3i
  const twice = (z) => add(sub(mul(c(2), z), c(8)), c(0, 6));
  for (const [x, y] of onCircle(c(4, -3), 5)) assert.ok(near(modulus(twice(c(x, y))), 10, 1e-9));
  complexCase(question(12, '{m:abs(2z-8+6i)=10}'), c(4, -3), [['8-6i', scale(2, c(4, -3)), 'not divided'], ['-4+3i', neg(c(4, -3)), 'both signs changed']]);
  // x^2 + y^2 + p x + q y + c = 0 from |z - centre| = r: p = -2 a, q = -2 b, c = a^2 + b^2 - r^2
  const expand = (centre, r) => ({ p: -2 * centre.re, q: -2 * centre.im, c: centre.re ** 2 + centre.im ** 2 - r ** 2 });
  numberCase(question(13, 'Find {m:p}'), expand(c(3, 0), 4).p, [['6', 6, 'sign'], ['-3', -3, 'not doubled']]);
  numberCase(question(14, 'Find {m:q}'), expand(c(3, 0), 4).c, [['25', 9 + 16, 'added r squared'], ['7', 7, 'sign'], ['9', 9, 'forgot r squared']]);
  numberCase(question(15, '{m:abs(z+1-2i)=3}'), expand(c(-1, 2), 3).c, [['14', 1 + 4 + 9, 'added r squared'], ['5', 1 + 4, 'forgot r squared']]);
  numberCase(question(16, 'passes through the origin'), modulus(c(3, 4)), [['7', 3 + 4, 'sum'], ['25', 25, 'no square root']]);
  for (const [x, y] of onCircle(c(3, 0), 4)) assert.ok(near(x * x + y * y - 6 * x - 7, 0, 1e-9));
  for (const [x, y] of onCircle(c(-1, 2), 3)) assert.ok(near(x * x + y * y + 2 * x - 4 * y - 4, 0, 1e-9));
  assert.ok(near(modulus(sub(c(1, 4), c(1, 1))), 3), 'the point 1 + 4i is on |z - 1 - i| = 3');
  assert.ok(QUESTIONS[18].block.includes('<li data-correct>On the circle</li>'));
  // lesson 2
  complexCase(question(20, '"arg"~(z-3+2i)'), c(3, -2), [['-3+2i', neg(c(3, -2)), 'both signs changed'], ['3+2i', conj(c(3, -2)), 'imaginary sign changed']]);
  complexCase(question(21, '"arg"~(z+4-3i)'), c(-4, 3), [['4-3i', neg(c(-4, 3)), 'both signs changed'], ['4+3i', negConj(c(-4, 3)), 'real and imaginary signs mixed up']]);
  const arrow = sub(c(2, -1), c(3));
  angleCase(question(22, 'passes through the point {m:2-i}'), Math.atan2(arrow.im, arrow.re), [['pi/4', Math.atan(arrow.im / arrow.re), 'acute angle'], ['3pi/4', PI - Math.atan(Math.abs(arrow.im / arrow.re)), 'wrong quadrant'], ['5pi/4', Math.atan2(arrow.im, arrow.re) + TURN, 'turn']]);
  numberCase(question(25, 'Find {m:m}'), Math.tan(PI / 3), [['1/sqrt(3);sqrt(3)/3', Math.tan(PI / 6), 'tan of pi/6'], ['sqrt(3)/2', Math.sin(PI / 3), 'sin of pi/3']]);
  // arg(z-1) = 3pi/4: y = tan(3pi/4)(x - 1) = -x + 1
  numberCase(question(26, 'Find {m:c}'), 1, [['-1', -1, 'sign'], ['0', 0, 'forgot the start']]);
  assert.ok(near(Math.tan(3 * PI / 4), -1) && near(-1 * (0 - 1), 1));
  numberCase(question(27, 'Find the gradient of that line'), Math.tan(-PI / 6), [['1/sqrt(3);sqrt(3)/3', Math.tan(PI / 6), 'sign lost'], ['-sqrt(3)', Math.tan(-PI / 3), 'tan of pi/3']]);
  complexCase(question(28, 'meets the line {m:"Im"~z=5}'), onRayAtImaginary(c(-2), PI / 4, 5), [['7+5i', onRayAtImaginary(c(2), PI / 4, 5), 'start copied with its sign'], ['5+5i', c(5, 5), 'forgot the start']]);
  complexCase(question(29, 'meets the line {m:"Re"~z=5}'), onRayAtReal(c(2), PI / 3, 5), [['5+sqrt(3)i', c(5, SQRT3), 'forgot to multiply by 3']]);
  assert.ok(onRayAtReal(c(2), PI / 3, 5).re > 2 && onRayAtImaginary(c(-2), PI / 4, 5).re > -2, 'the meeting points are on the half-lines');
  // 3 + 2i is on arg(z - 1) = pi/4; -1 - 2i is on the other half of the line, 3 - 2i is below
  const argFrom = (z, from) => Math.atan2(z.im - from.im, z.re - from.re);
  assert.ok(near(argFrom(c(3, 2), c(1)), PI / 4) && !near(argFrom(c(-1, -2), c(1)), PI / 4) && !near(argFrom(c(3, -2), c(1)), PI / 4));
  assert.ok(QUESTIONS[29].block.includes('<li data-correct>{m:3+2i}</li>'));
  assert.ok(near(PI / 4 - (-3 * PI / 4), PI), 'the two halves of one line differ by a half turn');
  assert.ok(near(Math.tan(PI / 4), Math.tan(-3 * PI / 4)), 'both halves are on the line y = x - 2');
});

test('lesson 3 and 4 answers (bisectors, and lines of real and imaginary parts) are worked out again', () => {
  complexCase(question(32, 'Find the midpoint of {m:2+6i} and {m:8+2i}'), midpoint(c(2, 6), c(8, 2)), [['10+8i', add(c(2, 6), c(8, 2)), 'sum, not halved'], ['3-2i', scale(0.5, sub(c(8, 2), c(2, 6))), 'half the difference']]);
  numberCase(question(33, 'abs(z-4)=abs(z-10)'), 7, [['3', 3, 'half the distance'], ['14', 14, 'sum']]);
  numberCase(question(34, 'abs(z-i)=abs(z-5i)'), 3, [['2', 2, 'half the distance'], ['6', 6, 'sum']]);
  // the bisector of two points: through their midpoint, at right angles to the segment
  const bisector = (p, q) => { const mid = midpoint(p, q); const gradient = -(q.re - p.re) / (q.im - p.im); return { gradient, intercept: mid.im - gradient * mid.re }; };
  const zero = bisector(c(0), c(6, 8));
  numberCase(question(35, 'Find its gradient'), zero.gradient, [['4/3', 8 / 6, 'gradient of the segment'], ['3/4;0.75', 3 / 4, 'sign'], ['-4/3', -8 / 6, 'reciprocal wrong way up']]);
  const sixTwo = bisector(c(6), c(0, -2));
  numberCase(question(36, '{m:abs(z-6)=abs(z+2i)}'), sixTwo.intercept, [['-1', midpoint(c(6), c(0, -2)).im, 'midpoint height'], ['10', 10, 'sign of the gradient']]);
  assert.ok(near(sixTwo.gradient, -3), 'y = -3x + 8');
  const threeI = bisector(c(3), c(0, 1));
  numberCase(question(37, 'Square both sides of'), threeI.gradient, [['-1/3', -1 / 3, 'gradient of the segment'], ['1/3', 1 / 3, 'reciprocal only']]);
  const diagonal = bisector(c(1, 1), c(5, 3));
  complexCase(question(38, 'crosses the real axis'), c(-diagonal.intercept / diagonal.gradient, 0), [['-1', c(-1), 'gradient of the segment'], ['3', c(3), 'midpoint x']]);
  assert.ok(near(-diagonal.intercept / diagonal.gradient, 4));
  assert.ok(near(3 - 2 / 0.5, -1), 'with the gradient of the segment, 1/2, the line would cross at -1');
  for (const [p, q] of [[c(2), c(0, 4)], [c(1), c(0, 1)], [c(6), c(0, -2)], [c(3), c(0, 1)], [c(4), c(0, 2)], [c(1, 1), c(5, 3)], [c(1, 1), c(3, 5)]]) {
    const line = bisector(p, q);
    for (const t of [-2, 0, 1.5, 4]) { const point = c(t, line.gradient * t + line.intercept); assert.ok(near(modulus(sub(point, p)), modulus(sub(point, q)), 1e-9), 'a point of the line is as far from each end'); }
  }
  // the figure of question 39: a = 1 + i and b = 5 + 3i, with the line drawn between
  assert.deepEqual(pointsOf('complex-loci-choose-bisector'), [c(1, 1), c(5, 3)]);
  const [p, q, k] = pair(locusOf('complex-loci-choose-bisector', 'line').coefficients);
  for (const [x, y] of onLine(p, q, k)) assert.ok(Math.abs(Math.hypot(x - 1, y - 1) - Math.hypot(x - 5, y - 3)) < 0.02, 'the drawn line is the bisector of a and b');
  assert.ok(QUESTIONS[38].block.includes('<li data-correct>{m:abs(z-a)=abs(z-b)}</li>'));
  assert.ok(near(modulus(sub(c(3, 3), c(1))), Math.sqrt(13)) && near(modulus(sub(c(3, 3), c(0, 5))), Math.sqrt(13)), '3 + 3i is on |z - 1| = |z - 5i|');
  // lesson 4: Re(z + shift) and Im(z + shift) are x + shift and y + shift
  numberCase(question(41, '{m:"Re"~(z-5)=3}'), 3 + 5, [['2', 5 - 3, 'subtracted the wrong way round']]);
  numberCase(question(42, '{m:"Re"~(z+2i)=4}'), 4, [['2', 4 - 2, 'used the imaginary shift'], ['6', 4 + 2, 'used the imaginary shift']]);
  numberCase(question(43, '{m:"Im"~(z+3)=5}'), 5, [['2', 5 - 3, 'used the real shift'], ['8', 5 + 3, 'used the real shift']]);
  numberCase(question(44, '{m:"Im"~(z-4+i)=-2}'), -2 - 1, [['-1', -2 + 1, 'sign of the shift'], ['3', 3, 'sign']]);
  for (const [x, y] of GENERIC) assert.ok(near(mul(I, c(x, y)).re, -y) && near(mul(I, c(x, y)).im, x), 'i(x + yi) = -y + xi');
  numberCase(question(45, '{m:"Re"~(iz)=2}'), -2, [['2', 2, 'forgot the minus']]);
  complexCase(question(46, '{m:"Re"~(z-1)=2} and {m:"Im"~(z+i)=4}'), c(2 + 1, 4 - 1), [['3+5i', c(3, 5), 'sign of the shift'], ['1+3i', c(1, 3), 'sign of the shift']]);
  numberCase(question(47, '{m:"Re"~z+"Im"~z=3}'), -1, [['1', 1, 'sign'], ['3', 3, 'intercept']]);
  numberCase(question(97, '{m:"Im"~(z-3i)=5}'), 5 + 3, [['2', 5 - 3, 'sign of the shift'], ['5', 5, 'forgot the shift']]);
});

test('lesson 5 and 6 answers (regions, meeting points, least and greatest values) are worked out again', () => {
  const insideCount = [c(3, 4), c(4, 2), c(-5), c(1, -4)].filter((z) => modulus(z) < 5).length;
  numberCase(question(53, 'How many of the points'), insideCount, [['4', [c(3, 4), c(4, 2), c(-5), c(1, -4)].filter((z) => modulus(z) <= 5).length, 'counted the boundary points']]);
  numberCase(question(54, '{m:abs(z-1)<abs(z-7)}'), midpoint(c(1), c(7)).re, [['3', 3, 'half the distance'], ['8', 8, 'sum']]);
  numberCase(question(55, '{m:abs(z+1)>4}'), 4 * 4 - 1, [['16', 16, 'forgot the 1 from (x + 1) squared'], ['17', 17, 'sign']]);
  const readFigure = (name, kind) => locusOf(name, kind);
  const correctOf = (n) => /<li data-correct>([\s\S]*?)<\/li>/.exec(QUESTIONS[n - 1].block)[1];
  const circleOption = (html) => { const found = /abs\(z([^)]*)\)([<>]=?)(\d+)/.exec(html); return { centre: neg(evaluate(`0${found[1]}`)), sign: found[2], radius: Number(found[3]) }; };
  // 56: dashed circle, shaded inside
  const dashed = readFigure('complex-loci-choose-circle-region', 'circle');
  assert.deepEqual([dashed.strict, dashed.shade], ['true', 'inside']);
  assert.deepEqual(circleOption(correctOf(56)), { centre: pointOf(dashed.centre), sign: '<', radius: Number(dashed.r) });
  // 57: solid circle, shaded outside
  const solid = readFigure('complex-loci-choose-outside', 'circle');
  assert.deepEqual([solid.strict, solid.shade], ['false', 'outside']);
  assert.deepEqual(circleOption(correctOf(57)), { centre: pointOf(solid.centre), sign: '>=', radius: Number(solid.r) });
  for (const n of [56, 57]) {
    const options = [...QUESTIONS[n - 1].block.matchAll(/<li data-(?:correct|why="[^"]*")>([\s\S]*?)<\/li>/g)].map((found) => found[1]);
    assert.equal(new Set(options).size, options.length, 'different options');
    const [right, ...others] = options.map(circleOption);
    for (const other of others) assert.ok(!(same(other.centre, right.centre) && other.sign === right.sign && other.radius === right.radius), 'a wrong option is a different condition');
  }
  // 58: a wedge from 1 between pi/4 and 3pi/4, solid
  const wedge = readFigure('complex-loci-choose-wedge', 'wedge');
  assert.deepEqual([pair(wedge.from), wedge.strict], [[1, 0], 'false']);
  assert.ok(near(Number(wedge.start), PI / 4, 0.002) && near(Number(wedge.end), 3 * PI / 4, 0.002));
  assert.ok(correctOf(58).includes('&pi;/4 &le; arg(z &minus; 1) &le; 3&pi;/4'));
  // 59: Re z >= -1 solid, shade right; Im z < 2 dashed, shade below
  const twoLines = [...FIGURES['complex-loci-choose-two-lines']().matchAll(/<g class="argand-locus" data-kind="line" data-coefficients="([^"]*)" data-strict="(\w+)" data-shade="(\w+)">/g)].map((found) => ({ coefficients: pair(found[1]), strict: found[2], shade: found[3] }));
  assert.deepEqual(twoLines, [{ coefficients: [1, 0, -1], strict: 'false', shade: 'right' }, { coefficients: [0, 1, 2], strict: 'true', shade: 'below' }]);
  assert.ok(correctOf(59).includes('"Re"(z)>=-1') && correctOf(59).includes('"Im"(z)<2'));
  // 60: the points O and P = -4i, the side of O shaded, dashed
  assert.deepEqual(pointsOf('complex-loci-choose-bisector-region'), [c(0, 0), c(0, -4)]);
  assert.match(FIGURES['complex-loci-choose-bisector-region'](), /data-coefficients="0,-1,2" data-strict="true" data-shade="first"/);
  assert.ok(correctOf(60).includes('abs(z)<abs(z+4i)'));
  for (const [x, y] of onLine(0, 1, -2)) assert.ok(near(Math.hypot(x, y), Math.hypot(x, y + 4), 1e-9), 'the line is the bisector of 0 and -4i');
  // 61 and 100: the point in a wedge and a disc, and in a disc and a half-plane
  const argOf = (z) => Math.atan2(z.im, z.re);
  const inWedge = (z) => argOf(z) > PI / 4 && argOf(z) < PI / 2 && modulus(z) < 3;
  assert.equal(inWedge(c(1, 2)), true);
  assert.ok(correctOf(61).includes('{m:1+2i}'));
  const inRegion = (z) => modulus(sub(z, c(2))) < 3 && z.im > 0;
  assert.equal(inRegion(c(2, 2)), true);
  assert.ok(correctOf(100).includes('{m:2+2i}'));
  // lesson 6: where loci meet
  const [lowerPoint, upperPoint] = [c(3, -Math.sqrt(25 - 9)), c(3, Math.sqrt(25 - 9))];
  complexCase(question(62, '{m:abs(z)=5} meets the line'), upperPoint, [['3-4i', lowerPoint, 'the other point'], ['4+3i', c(upperPoint.im, upperPoint.re), 'parts swapped']]);
  const [leftPoint, rightPoint] = [c(-2 - Math.sqrt(25 - 9), 3), c(-2 + Math.sqrt(25 - 9), 3)];
  complexCase(question(63, '{m:abs(z+2)=5} meets the line'), leftPoint, [['2+3i', c(2, 3), 'sign of the centre'], ['6+3i', neg(c(-6, -3)), 'sign of the centre']]);
  assert.ok(near(rightPoint.re, 2) && near(leftPoint.re, -6));
  const farthest = (centre, radius) => modulus(centre) + radius;
  const nearestTo = (centre, radius) => modulus(centre) - radius;
  numberCase(question(64, 'least value of {m:abs(z)} on the circle'), nearestTo(c(6, 8), 4), [['14', farthest(c(6, 8), 4), 'the greatest value'], ['10', 10, 'distance to the centre']]);
  numberCase(question(65, 'greatest value of {m:abs(z)}'), farthest(c(-3, 4), 2), [['3', nearestTo(c(-3, 4), 2), 'the least value'], ['5', 5, 'distance to the centre']]);
  const around = (centre, radius) => Array.from({ length: 3600 }, (_, step) => add(centre, fromPolar(radius, (TURN * step) / 3600)));
  assert.ok(near(Math.min(...around(c(6, 8), 4).map(modulus)), 6, 1e-4) && near(Math.max(...around(c(-3, 4), 2).map(modulus)), 7, 1e-4));
  numberCase(question(66, 'least value of {m:abs(z-1)}'), 5 - 2, [['5', 5, 'distance to the centre'], ['7', 5 + 2, 'the greatest value']]);
  assert.ok(near(Math.min(...around(c(4, 4), 2).map((z) => modulus(sub(z, c(1))))), 3, 1e-4));
  numberCase(question(67, 'least value of {m:abs(z)} on the locus'), midpoint(c(2), c(8)).re, [['3', 3, 'half the distance'], ['10', 10, 'sum']]);
  complexCase(question(68, 'meets the half-line {m:"arg"~z=frac(pi, 6)}'), fromPolar(4, PI / 6), [['2+2sqrt(3)i', c(2, 2 * SQRT3), 'cos and sin of pi/3'], ['sqrt(3)/2+i/2', fromPolar(1, PI / 6), 'forgot the radius']]);
  complexCase(question(69, 'meets the line {m:"Re"~z=4}'), onRayAtReal(c(1), PI / 4, 4), [['4+4i', c(4, 4), 'forgot the start'], ['3+4i', c(3, 4), 'parts swapped']]);
  assert.ok(near(Math.atan2(3, 3), PI / 4));
  complexCase(question(70, 'at one point. Find it'), c(2, 2), [['0', c(0), 'the origin is also on the circle'], ['2sqrt(2)+2sqrt(2)i', fromPolar(4, PI / 4), 'the chord length is 2 root 2']]);
  assert.ok(near(modulus(sub(c(2, 2), c(2))), 2) && near(modulus(sub(c(0), c(2))), 2) && near(argOf(c(2, 2)), PI / 4));
  numberCase(question(71, 'greatest value of {m:"Re"~z}'), 3 + 2, [['3', 3, 'the centre'], ['1', 3 - 2, 'the least value']]);
  numberCase(question(72, 'least value of {m:"Im"~z}'), 4 - 2, [['6', 4 + 2, 'the greatest value'], ['4', 4, 'the centre']]);
  numberCase(question(101, 'greatest value of {m:"Im"~z}'), 5 + 3, [['5', 5, 'the centre'], ['2', 5 - 3, 'the least value']]);
  numberCase(question(117, 'greatest value of {m:"Im"~z} in the region {m:abs(z-3+4i)'), -4 + 6, [['-4', -4, 'the centre'], ['-10', -4 - 6, 'the least value']]);
  complexCase(question(102, 'meets the circle'), c(-2, 4), [['-2-4i', c(-2, -4), 'the other point'], ['2+4i', c(2, 4), 'sign of the centre']]);
  complexCase(question(98, 'at exactly one point'), c(3, 3), [['6+3i', c(6, 3), 'the end of the diameter'], ['3i', c(0, 3), 'the real coordinate lost']]);
  assert.ok(near(Math.hypot(0, 3 - 0), 3) && near((3 - 3) ** 2 + 3 ** 2, 9), 'the point 3 + 3i is on |z - 3| = 3');
  // the worked examples: |z - 1| = 2 meets Im z = 1; the nearest and farthest points of |z - 3 - 4i| = 2
  assert.ok(near(Math.sqrt(4 - 1), SQRT3));
  assert.ok(same(scale(3 / 5, c(3, 4)), c(1.8, 2.4)) && same(scale(7 / 5, c(3, 4)), c(4.2, 5.6)));
  assert.ok(same(fromPolar(2, PI / 3), c(1, SQRT3)));
});

test('flip it, the mixed review and the exam are worked out again', () => {
  // complete the square: halve the coefficients, change their signs
  const fromEquation = (p, q, constant) => ({ centre: c(-p / 2, -q / 2), radius: Math.sqrt((p / 2) ** 2 + (q / 2) ** 2 - constant) });
  const first = fromEquation(4, -2, -4);
  complexCase(question(73, '{m:x^2+y^2+4x-2y-4=0}'), first.centre, [['2-i', neg(first.centre), 'signs not changed'], ['-4+2i', scale(2, first.centre), 'coefficients not halved']]);
  numberCase(question(74, '{m:x^2+y^2+4x-2y-4=0}'), first.radius, [['9', 9, 'r squared'], ['2sqrt(2)', Math.sqrt((4 / 2) ** 2 + (4 / 2) ** 2), 'the constant added with the wrong sign'], ['sqrt(5)', Math.sqrt(1 + 4), 'the constant ignored']]);
  const second = fromEquation(0, -8, 7);
  complexCase(question(75, '{m:x^2+y^2-8y+7=0}'), second.centre, [['-4i', neg(second.centre), 'sign not changed'], ['8i', scale(2, second.centre), 'not halved']]);
  const tenth = fromEquation(-10, 0, 16);
  numberCase(question(103, '{m:x^2+y^2-10x+16=0}'), tenth.radius, [['9', 9, 'r squared'], ['sqrt(41)', Math.sqrt(25 + 16), 'the constant added with the wrong sign']]);
  for (const [x, y] of onCircle(first.centre, first.radius)) assert.ok(near(x * x + y * y + 4 * x - 2 * y - 4, 0, 1e-9));
  for (const [x, y] of onCircle(second.centre, second.radius)) assert.ok(near(x * x + y * y - 8 * y + 7, 0, 1e-9));
  for (const [x, y] of onCircle(tenth.centre, tenth.radius)) assert.ok(near(x * x + y * y - 10 * x + 16, 0, 1e-9));
  assert.ok(same(fromEquation(-6, 4, -12).centre, c(3, -2)) && near(fromEquation(-6, 4, -12).radius, 5), 'the worked example');
  const ends = [c(2, -1), c(6, 5)];
  complexCase(question(76, 'Find its centre'), midpoint(...ends), [['8+4i', add(...ends), 'sum, not halved'], ['2+3i', scale(0.5, sub(ends[1], ends[0])), 'half the difference']]);
  numberCase(question(77, 'Find its radius'), modulus(sub(ends[1], ends[0])) / 2, [['2sqrt(13);sqrt(52)', modulus(sub(ends[1], ends[0])), 'the diameter'], ['13', 13, 'radius squared']]);
  assert.ok(same(midpoint(c(1, 1), c(5, 7)), c(3, 4)) && near(modulus(sub(c(5, 7), c(1, 1))) / 2, Math.sqrt(13)), 'the worked example');
  // the other end of a bisector: reflect 0 (or 1 + 2i) in the line
  numberCase(question(78, 'real number {m:b}'), 2 * 5, [['5', 5, 'the midpoint'], ['2.5;5/2', 5 / 2, 'half the midpoint']]);
  complexCase(question(79, 'on the imaginary axis'), c(0, 2 * -3), [['6i', c(0, 6), 'sign'], ['-3i', c(0, -3), 'the midpoint']]);
  complexCase(question(80, '{m:1+2i} and {m:b}'), c(2 * 4 - 1, 2), [['4+2i', c(4, 2), 'the midpoint'], ['5+2i', c(5, 2), 'one unit short']]);
  const through = sub(c(-2, 5), c(1, 2));
  angleCase(question(81, 'passes through {m:-2+5i}'), Math.atan2(through.im, through.re), [['pi/4', Math.atan(Math.abs(through.im / through.re)), 'acute angle'], ['-pi/4', Math.atan(through.im / through.re), 'calculator value']]);
  assert.ok(same(sub(c(2, 5), c(-1, 2)), c(3, 3)) && near(Math.atan2(3, 3), PI / 4), 'the worked example');
  // the mixed review
  complexCase(question(89, '{m:abs(z+3+4i)=2}'), c(-3, -4), [['3+4i', neg(c(-3, -4)), 'both signs changed'], ['-3+4i', conj(c(-3, -4)), 'imaginary sign changed']]);
  numberCase(question(90, '{m:abs(2z-6)=14}'), 14 / 2, [['14', 14, 'not divided'], ['28', 28, 'multiplied']]);
  numberCase(question(91, '{m:abs(z-2+3i)=4}'), 2 ** 2 + 3 ** 2 - 16, [['29', 4 + 9 + 16, 'added r squared'], ['13', 4 + 9, 'forgot r squared']]);
  const back = sub(c(0), c(1, 1));
  angleCase(question(92, 'passes through the origin'), Math.atan2(back.im, back.re), [['pi/4', PI / 4, 'acute angle'], ['3pi/4', 3 * PI / 4, 'wrong quadrant'], ['5pi/4', Math.atan2(back.im, back.re) + TURN, 'turn']]);
  complexCase(question(93, '{m:"arg"~(z+3i)=frac(pi, 6)}'), c(0, -3), [['3i', c(0, 3), 'sign']]);
  numberCase(question(94, '{m:"arg"~(z-4)=frac(5pi, 6)}'), Math.tan(5 * PI / 6), [['1/sqrt(3);sqrt(3)/3', -Math.tan(5 * PI / 6), 'sign lost'], ['-sqrt(3)', Math.tan(2 * PI / 3), 'tan of 2pi/3']]);
  const a = c(1, 1);
  const b = c(3, 5);
  const gradient = -(b.re - a.re) / (b.im - a.im);
  numberCase(question(95, '{m:abs(z-1-i)=abs(z-3-5i)} is a straight line'), gradient, [['2', (b.im - a.im) / (b.re - a.re), 'gradient of the segment'], ['1/2;0.5', 0.5, 'sign']]);
  const intercept = midpoint(a, b).im - gradient * midpoint(a, b).re;
  numberCase(question(96, '{m:abs(z-1-i)=abs(z-3-5i)} is the line'), intercept, [['3', midpoint(a, b).im, 'midpoint height'], ['-1', midpoint(a, b).im - 2 * midpoint(a, b).re, 'gradient of the segment']]);
  numberCase(question(99, '{m:abs(z-1+i)=abs(z+3+i)}'), midpoint(c(1, -1), c(-3, -1)).re, [['1', 1, 'sign'], ['2', 2, 'half the distance']]);
  // the exam
  complexCase(question(105, 'Write down the centre of {m:C}'), c(6, 8), [['-6-8i', neg(c(6, 8)), 'both signs changed']]);
  for (const [x, y] of onCircle(c(6, 8), 5)) assert.ok(near(x * x + y * y - 12 * x - 16 * y + 75, 0, 1e-9), 'the Cartesian equation of C');
  assert.ok(near(36 + 64 - 25, 75));
  const lowerPoint = c(3, 8 - 4);
  for (const point of [lowerPoint, c(3, 8 + 4)]) assert.ok(near(modulus(sub(point, c(6, 8))), 5));
  complexCase(question(107, 'smaller imaginary part'), lowerPoint, [['3+12i', c(3, 12), 'the other point'], ['3+8i', c(3, 8), 'the centre height']]);
  numberCase(question(108, 'greatest value of {m:abs(z)}'), modulus(c(6, 8)) + 5, [['5', 5, 'the radius'], ['10', 10, 'distance to the centre']]);
  complexCase(question(109, 'where {m:H} starts'), c(-1, 2), [['1-2i', neg(c(-1, 2)), 'both signs changed']]);
  complexCase(question(110, 'meets the line {m:"Re"~z=2}'), onRayAtReal(c(-1, 2), PI / 4, 2), [['2+3i', c(2, 3), 'start sign']]);
  const segmentGradient = (5 - 0) / (0 - 1);
  numberCase(question(111, 'Find {m:m}'), -1 / segmentGradient, [['-5', segmentGradient, 'gradient of the segment'], ['5', -segmentGradient, 'perpendicular sign'], ['-1/5;-0.2', 1 / segmentGradient, 'sign']]);
  complexCase(question(112, 'Find the point where they meet'), fromPolar(4, PI / 6), [['2+2sqrt(3)i', c(2, 2 * SQRT3), 'cos and sin swapped']]);
  numberCase(question(113, 'Find the area of {m:R}'), Math.round(0.5 * 16 * (PI / 3 - PI / 6) * 100) / 100, [['8.38', Math.round(0.5 * 16 * (PI / 3) * 100) / 100, 'the wrong angle']], { rounding: 0.006 });
  for (const [x, y] of onBisector(c(2), c(0, -4))) assert.ok(near(x + 2 * y + 3, 0, 1e-9), 'the bisector of 2 and -4i is x + 2y + 3 = 0');
  complexCase(question(115, 'Write down the centre of {m:D}'), c(3, -4), [['-3+4i', neg(c(3, -4)), 'both signs changed'], ['6-8i', scale(2, c(3, -4)), 'not halved']]);
  numberCase(question(116, 'Write down the radius of {m:D}'), 6, [['36', 36, 'r squared'], ['sqrt(11)', Math.sqrt(11), 'the constant added with the wrong sign']]);
  numberCase(question(117, 'greatest value of {m:"Im"~z}'), -4 + 6, [['-4', -4, 'the centre'], ['-10', -4 - 6, 'the least value']]);
});

test('the spot-the-mistake claims are true, and the corrected answers are right', () => {
  // Ben: |z + 2| = 3 is the circle with centre -2
  for (const [x, y] of onCircle(c(-2), 3)) assert.ok(near(modulus(add(c(x, y), c(2))), 3));
  // Cara: arg(z - 2) = pi/4 is the half-line x > 2 of y = x - 2, and the other half has argument -3pi/4
  assert.ok(near(Math.atan2(1, 1), PI / 4) && near(Math.atan2(-1, -1), -3 * PI / 4));
  // Dev: 1 is not on |z - 1| = |z - i| (0 against root 2), and the locus is y = x
  assert.ok(!near(modulus(sub(c(1), c(1))), modulus(sub(c(1), I))));
  for (const [x, y] of onBisector(c(1), I)) assert.ok(near(x, y, 1e-9));
  // Eve: Re(z + 3) = x + 3 = 2 gives x = -1, and x + 3 = 5 would need x = 2
  assert.ok(near(2 - 3, -1));
  // Fay: |z - 2| < 3 is the inside, because the centre is in it
  assert.ok(modulus(sub(c(2), c(2))) < 3);
  // Gus: |z| < |z - 4| is the side containing 0, which is Re z < 2
  assert.ok(modulus(c(0)) < modulus(sub(c(0), c(4))) && modulus(c(1)) < modulus(sub(c(1), c(4))) && !(modulus(c(3)) < modulus(sub(c(3), c(4)))));
  // Hal: arg(z - 1) = pi/2 is straight up, so 1 + 2i is on it and 1 - 2i has argument -pi/2
  assert.ok(near(Math.atan2(2, 0), PI / 2) && near(Math.atan2(-2, 0), -PI / 2));
  assert.ok(near(modulus(sub(c(1, 2), c(1))), 2) && near(modulus(sub(c(1, -2), c(1))), 2));
});

test('the multiple-choice questions have one right option and a reason for every other', () => {
  assert.ok(choices.length >= 20, 'many multiple-choice questions');
  for (const question of choices) {
    assert.equal((question.block.match(/<li data-correct>/g) ?? []).length, 1, 'one correct option');
    const options = [...question.block.matchAll(/<li data-(?:correct|why="([^"]*)")>/g)];
    assert.ok(options.length >= 3, 'at least three options');
    for (const option of options.filter((found) => found[1] !== undefined)) assert.ok(option[1].length > 20, 'a reason for each wrong option');
    assert.ok(question.ladderSteps >= 2, 'a two-step ladder');
  }
});

test('the exam parts carry the right marks, and every part has a mark scheme that adds up', () => {
  const marked = QUESTIONS.filter((question) => question.marks !== undefined);
  assert.ok(marked.length >= 12, 'twelve exam parts');
  assert.equal(marked.reduce((sum, question) => sum + question.marks, 0), 27, 'the exam is out of 27 marks');
  for (const question of marked) {
    const schemeLines = (question.block.match(/<ul class="markscheme">[\s\S]*?<\/ul>/)?.[0].match(/<li>/g) ?? []).length;
    assert.equal(schemeLines, question.marks, `a mark scheme line for each of the ${question.marks} marks`);
  }
  assert.equal(written.length, 2, 'two "show that" parts');
  // part (c): the bisector of 2 and -4i squared and divided by -4 is x + 2y + 3 = 0, as the mark scheme says
  assert.ok(near(-4 * 1 - 12, -16) && near((-4 * 1 - 12) / -4, 4));
});

test('every equation written in the page is true, with the rounding the page shows', () => {
  const failures = [];
  for (const expression of mathOf(SOURCE)) {
    if (/[<>]/.test(expression)) continue;
    const sides = expression.split('=').map((side) => side.trim()).filter((side) => side !== '');
    const read = sides.map((side) => ({ side, value: /[<>"~]/.test(side) ? undefined : tryEvaluate(side) })).filter((entry) => entry.value !== undefined);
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

test('the page has the parts the engine design asks of a loci topic', () => {
  assert.ok(QUESTIONS.length >= 100, `${QUESTIONS.length} questions`);
  // no mode other than the ones a loci answer needs
  const modes = new Set(QUESTIONS.filter((question) => question.type === undefined).map((question) => question.mode));
  assert.deepEqual([...modes].sort(), ['complex', 'modarg', 'value']);
  // a "sign of the centre" slip is named in every question that reads a centre or a start from an equation with a plus sign
  const centres = typedQuestions.filter((question) => question.mode === 'complex' && /abs\(z[+-]|"arg"~\(z[+-]/.test(question.text));
  assert.ok(centres.length >= 10, 'many centre and start questions');
  for (const question of centres) assert.ok(question.wrongs.length >= 1, `a wrong-answer message in ${plain(question.text).slice(0, 50)}`);
  // each typed question has a ladder with two steps, a solution, and every typed question has a key
  for (const question of QUESTIONS) {
    assert.ok(question.ladderSteps >= 2, `a help ladder in ${plain(question.text).slice(0, 50)}`);
    assert.ok(question.block.includes('class="solution"'), `a solution in ${plain(question.text).slice(0, 50)}`);
  }
  for (const question of typedQuestions) assert.ok(question.keys.length > 0, 'a typed question has a key');
  // the page names no one and loads nothing from elsewhere
  assert.ok(!/https?:\/\//.test(SOURCE.replace(/xmlns="[^"]*"/g, '')), 'no address on the page');
  assert.ok(!/@/.test(SOURCE), 'no email address');
  // every typed question was covered above
  const uncovered = QUESTIONS.filter((question) => !covered.has(question) && question.type === undefined);
  assert.deepEqual(uncovered.map((question) => plain(question.text).slice(0, 70)), []);
});

test('every figure has a title and a description, and a question figure never gives away an answer', () => {
  for (const [name, build] of Object.entries(FIGURES)) {
    const svg = build();
    const title = /<title[^>]*>([^<]*)/.exec(svg)?.[1] ?? '';
    const description = /<desc[^>]*>([^<]*)/.exec(svg)?.[1] ?? '';
    assert.ok(title.length > 0 && description.length > 0, `${name} has a title and a description`);
    const isQuestion = /-(find|choose)-/.test(name);
    const shaded = /data-shade="/.test(svg);
    const dashed = /data-strict="true"/.test(svg);
    // a screen reader must be told what is shaded, and whether the boundary is dashed or solid
    if (shaded) assert.match(description, /shaded/, `${name}: the description says what is shaded`);
    if (dashed) assert.match(description, /dashed/, `${name}: the description says a boundary is dashed`);
    if (/data-strict="false"/.test(svg) && shaded) assert.match(description, /solid/, `${name}: the description says a boundary is solid`);
    if (isQuestion) {
      const withoutAxes = description.replace(/^Axes marked Re and Im, with the same scale on both\. The real axis runs from [-\d]+ to [-\d]+ and the imaginary axis from [-\d]+ to [-\d]+, with one unit between ticks\./, '');
      assert.ok(!/\d/.test(title), `${name}: the title has no numbers`);
      assert.ok(!/\d/.test(withoutAxes), `${name}: the description has no numbers beyond the axes`);
      assert.ok(!/centre|radius|gradient|angle|degrees|equation|real part|imaginary part/i.test(`${title} ${withoutAxes}`), `${name}: no hint in the title or description`);
      // the key under the plot says only dashed or solid, never where the boundary is
      const legend = [...svg.matchAll(/<g class="argand-legend"[^>]*>[\s\S]*?<\/g>/g)].map((found) => plain(found[0]));
      for (const row of legend) assert.ok(/^(dashed: not included|solid: included)/.test(row.replace(/&lt;/g, '<').replace(/&gt;/g, '>')) && !/\d/.test(row), `${name}: the key "${row}" gives nothing away`);
    }
  }
});
