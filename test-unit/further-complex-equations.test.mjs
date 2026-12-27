// Checks for the Further Pure "Polynomial equations with complex roots" page
// (src/pages/courses/further-pure/complex-equations.html) that a general test cannot make.
//
// Every typed answer is worked out again here from the numbers printed in the question, with a small complex-number
// and polynomial calculator written for this file (it shares nothing with the book's answer checker or the page's
// author). Every wrong answer that has its own message is checked to be the value its slip gives, every number written
// in a hint, message, solution or mark scheme is added up again, and every claim in a spot-the-mistake or
// multiple-choice option is tested on the numbers.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { matches } from '../public/js/book-answer.mjs';
import { readComplexAnswer } from '../public/js/book-answer-complex.mjs';
import { withoutPushIt } from './support/further-push-it.mjs';
import { FIGURES, CUBIC } from '../src/book/further/figures/complex-equations.mjs';

const ROOT = join(import.meta.dirname, '..');
const SOURCE = withoutPushIt(readFileSync(join(ROOT, 'src', 'pages', 'courses', 'further-pure', 'complex-equations.html'), 'utf8')); // the optional "Push it!" questions are checked in further-push-it.test.mjs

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
    wrongs: [...(/<ul class="wrong">([\s\S]*?)<\/ul>/.exec(block)?.[1] ?? '').matchAll(/<li data-if="([^"]*)">([\s\S]*?)<\/li>/g)].map((found) => ({ value: decode(found[1]).trim(), message: found[2] })),
    text: /<p class="qtext">([\s\S]*?)<\/p>/.exec(block)?.[1] ?? '',
    ladderSteps: (/<ol class="ladder">([\s\S]*?)<\/ol>/.exec(block)?.[1].match(/<li>/g) ?? []).length,
  };
});
const typed = QUESTIONS.filter((question) => question.type === undefined);
const choices = QUESTIONS.filter((question) => question.type === 'mc');
const written = QUESTIONS.filter((question) => question.type === 'show');

/** The one question whose text contains every fragment. */
const find = (...fragments) => {
  const hits = QUESTIONS.filter((question) => fragments.every((fragment) => question.text.includes(fragment)));
  assert.equal(hits.length, 1, `exactly one question contains ${fragments.join(' + ')} (found ${hits.length})`);
  return hits[0];
};

// ---- a complex-number and polynomial calculator, independent of the book's code ----
const c = (re, im = 0) => ({ re, im });
const add = (a, b) => c(a.re + b.re, a.im + b.im);
const sub = (a, b) => c(a.re - b.re, a.im - b.im);
const mul = (a, b) => c(a.re * b.re - a.im * b.im, a.re * b.im + a.im * b.re);
const scale = (k, a) => c(k * a.re, k * a.im);
const neg = (a) => scale(-1, a);
const conj = (a) => c(a.re, -a.im);
const div = (a, b) => { const size = b.re * b.re + b.im * b.im; return scale(1 / size, mul(a, conj(b))); };
const power = (a, n) => { let result = c(1); for (let step = 0; step < n; step += 1) result = mul(result, a); return result; };
const near = (a, b) => Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(a), Math.abs(b));
const same = (a, b) => near(a.re, b.re) && near(a.im, b.im);
const isReal = (a) => near(a.im, 0);
const I = c(0, 1);
/** Polynomials are arrays of coefficients, highest power first. */
const polyValue = (coefficients, z) => coefficients.reduce((total, coefficient) => add(mul(total, z), typeof coefficient === 'number' ? c(coefficient) : coefficient), c(0));
const polyMul = (p, q) => { const out = Array.from({ length: p.length + q.length - 1 }, () => c(0)); p.forEach((x, i) => q.forEach((y, j) => { out[i + j] = add(out[i + j], mul(typeof x === 'number' ? c(x) : x, typeof y === 'number' ? c(y) : y)); })); return out; };
const real = (p) => p.map((x) => { assert.ok(isReal(x), 'a real coefficient'); return x.re; });
const sqrtComplex = (w) => { const r = Math.hypot(w.re, w.im); return c(Math.sqrt((r + w.re) / 2), (w.im < 0 ? -1 : 1) * Math.sqrt((r - w.re) / 2)); };
const discriminant = (a, b, k) => b * b - 4 * a * k;
const quadraticRoots = (a, b, k) => { const root = sqrtComplex(c(discriminant(a, b, k))); return [scale(1 / (2 * a), sub(c(-b), root)), scale(1 / (2 * a), add(c(-b), root))]; };
/** The slips on the quadratic formula: a different denominator, or a part left undivided, or the sign of -b lost. */
const slipQuadratic = (a, b, k, { denominator = 2 * a, dividePart = true, divideImaginary = true, keepSign = true } = {}) => {
  const root = sqrtComplex(c(discriminant(a, b, k)));
  const realPart = (keepSign ? -b : b) / (dividePart ? denominator : 1);
  const imaginaryPart = root.re + root.im; // the discriminant is negative, so this is the size of the imaginary part
  const size = Math.abs(imaginaryPart) / (divideImaginary ? denominator : 1);
  return [c(realPart, size), c(realPart, -size)];
};
const parseKeyNumbers = (key) => key.split(/,|\bor\b|\band\b/).map((part) => Number(part.trim()));
/** The complex numbers a complex-mode key stands for. */
const valuesOf = (key) => { const read = readComplexAnswer(key); assert.ok(read.ok, `the key "${key}" is readable`); return read.values.map((value) => c(value.re, value.im)); };
const sameSet = (left, right) => left.length === right.length && left.every((x) => right.some((y) => same(x, y))) && right.every((y) => left.some((x) => same(x, y)));

// ---- expectations ----
const covered = new Set();
/** A question whose key is one number: the key and each wrong answer with a message. */
function expectNumber(fragments, answer, slips = []) {
  const question = find(...[fragments].flat());
  covered.add(question);
  assert.equal(question.mode, 'value', fragments);
  assert.equal(question.keys.length, 1, `${fragments}: one key`);
  assert.ok(near(parseKeyNumbers(question.keys[0])[0], answer), `${fragments}: key ${question.keys[0]} should be ${answer}`);
  const wrongNumbers = question.wrongs.map((wrong) => Number(wrong.value)).sort((x, y) => x - y);
  const expected = [...slips].sort((x, y) => x - y);
  assert.deepEqual(wrongNumbers, expected, `${fragments}: wrong answers`);
  for (const slip of slips) assert.ok(!near(slip, answer), `${fragments}: slip ${slip} equals the answer`);
}
/** A question whose key is a list of complex numbers: the key is `roots` (any order), and the wrong answers are `slips`, each a list. */
function expectList(fragments, roots, slips = []) {
  const question = find(...[fragments].flat());
  covered.add(question);
  assert.equal(question.mode, 'complex', fragments);
  assert.equal(question.keys.length, 1, `${fragments}: one key`);
  assert.ok(sameSet(valuesOf(question.keys[0]), roots), `${fragments}: key "${question.keys[0]}" against ${JSON.stringify(roots)}`);
  const wrongLists = question.wrongs.map((wrong) => valuesOf(wrong.value));
  assert.equal(wrongLists.length, slips.length, `${fragments}: ${wrongLists.length} wrong answers against ${slips.length} slips`);
  for (const slip of slips) assert.ok(wrongLists.some((list) => sameSet(list, slip)), `${fragments}: no wrong answer equals the slip ${JSON.stringify(slip)}`);
  for (const slip of slips) assert.ok(!sameSet(slip, roots), `${fragments}: a slip equals the answer`);
}
/** The roots of a polynomial given by its printed coefficients: every key root satisfies it and there is one root for each degree. */
function expectRootsOf(fragments, coefficients, roots, slips = []) {
  assert.equal(roots.length, coefficients.length - 1, `${fragments}: one root for each power`);
  for (const root of roots) assert.ok(isReal(polyValue(coefficients, root)) && near(polyValue(coefficients, root).re, 0) && near(polyValue(coefficients, root).im, 0), `${fragments}: ${JSON.stringify(root)} is not a root`);
  roots.forEach((root, i) => roots.forEach((other, j) => { if (i < j) assert.ok(!same(root, other), `${fragments}: repeated root`); }));
  expectList(fragments, roots, slips);
}
/** Square roots: the key's two numbers square to w, and each slip squares to the number its message names. */
function expectSquareRoots(fragments, w, slips = []) {
  const question = find(...[fragments].flat());
  const roots = valuesOf(question.keys[0]);
  assert.equal(roots.length, 2);
  assert.ok(roots.every((root) => same(power(root, 2), w)), `${fragments}: the key squares to ${JSON.stringify(w)}`);
  assert.ok(same(roots[0], neg(roots[1])), `${fragments}: the two roots are negatives of each other`);
  expectList(fragments, roots, slips.map((slip) => slip.roots));
  for (const slip of slips) {
    if (slip.squaresTo === undefined) continue;
    for (const root of slip.roots) assert.ok(same(power(root, 2), slip.squaresTo), `${fragments}: ${JSON.stringify(root)} should square to ${JSON.stringify(slip.squaresTo)}`);
    if (slip.named === undefined) continue;
    const message = question.wrongs.find((wrong) => sameSet(valuesOf(wrong.value), slip.roots)).message;
    assert.ok(message.includes(slip.named), `${fragments}: the message names ${slip.named}`);
  }
}
const pair = (z) => [z, conj(z)];
const plusMinus = (z) => [z, neg(z)];

test('every typed number answer is worked out again from the question, and each wrong answer is a real slip', () => {
  // warm-up and recap
  expectNumber(['discriminant', 'x^2-6x+13'], discriminant(1, -6, 13), [-discriminant(1, -6, 13), 36 + 4 * 13]);
  expectNumber('Work out {m:(2+i)(2-i)}', mul(c(2, 1), c(2, -1)).re, [4 - 1, 4]);
  expectNumber('Work out {m:(1+2i)^2}', power(c(1, 2), 2).im, [2, 0]);
  expectNumber('Expand {m:(x-2)(x^2+3x+4)}', polyMul([1, -2], [1, 3, 4])[2].re, [4, -2 * 3]);
  covered.add(find('Solve {m:x^2-5x+6=0}')); // checked in the next test
  // lesson 1
  expectNumber(['discriminant of {m:z^2+2z+5}'], discriminant(1, 2, 5), [-discriminant(1, 2, 5), 4 + 4 * 5]);
  const smallestC = [...Array(30).keys()].map((n) => n - 10).find((k) => discriminant(1, 4, k) < 0);
  expectNumber('smallest whole number {m:c}', smallestC, [range(-10, 20).find((k) => discriminant(1, 4, k) === 0)]);
  // lesson 2
  const fourThree = real(polyMul([1, neg(c(4, 3))], [1, neg(c(4, -3))]));
  expectNumber(['Find {m:b}', '{m:4+3i} and {m:4-3i}'], fourThree[1], [-fourThree[1]]);
  expectNumber(['Find {m:c}', '{m:4+3i} and {m:4-3i}'], fourThree[2], [4 * 4 - 3 * 3, 4 * 4]);
  expectNumber(['{m:-1+3i} and {m:-1-3i}'], real(polyMul([1, neg(c(-1, 3))], [1, neg(c(-1, -3))]))[2], [(-1) * (-1) - 9, 9 - 1]);
  // lesson 3
  const factorThirteen = real(polyMul([1, neg(c(2, 3))], [1, neg(c(2, -3))]));
  expectNumber(['quadratic factor is {m:z^2-4z+c}'], factorThirteen[2], [4 - 9, 9 - 4]);
  const found = polyMul([1, -4, 13], [1, -1]);
  assert.deepEqual(found.map((x) => x.re), [1, -5, 17, -13], 'alpha = 1 makes (z^2-4z+13)(z-alpha) the cubic');
  expectNumber('Compare the constant terms to find {m:alpha}', 1, [-1, -13]);
  const cubicC = [...Array(30).keys()].find((k) => same(polyValue([1, -6, k], c(3, 1)), c(0)));
  expectNumber('{m:(z-2)(z^2-6z+c)}', cubicC, [9 - 1]);
  // lesson 4
  const quarticQ = [...Array(60).keys()].find((q) => sameSet(polyMul([1, -4, 5], [1, 0, q]).map((x) => x.re), [1, -4, 14, -36, 45]) || polyMul([1, -4, 5], [1, 0, q]).every((x, i) => near(x.re, [1, -4, 14, -36, 45][i])));
  expectNumber('Find {m:m} by comparing the constant terms', quarticQ, [45 - 5]);
  expectNumber('What is its constant term?', polyMul([1, -2, 2], [1, 0, 4])[4].re, [2 + 4]);
  // lesson 5: put the root in, and both parts of the result are zero
  const solveFor = (build, candidates) => candidates.find((value) => same(build(value), c(0)));
  expectNumber(['{m:z^2+kz+m=0}', 'root {m:3+i}', 'Find {m:k}'], solveFor((k) => polyValue([1, k, 10], c(3, 1)), range(-20, 20)), [6]);
  expectNumber(['{m:z^2+kz+m=0}', 'root {m:3+i}', 'Find {m:m}'], solveFor((m) => polyValue([1, -6, m], c(3, 1)), range(-30, 30)), [power(c(3, 1), 2).re, -10]);
  expectNumber('and the root {m:-2+3i}', real(polyMul([1, neg(c(-2, 3))], [1, neg(c(-2, -3))]))[2], [9 - 4]);
  expectNumber('{m:z^3+kz^2+mz-6=0}', solveFor((k) => polyValue([1, k, 8, -6], c(1, 1)), range(-20, 20)), [5, -1]);
  expectNumber('{m:z^3+kz^2+9z+27=0}', solveFor((k) => polyValue([1, k, 9, 27], c(0, 3)), range(-20, 20)), [-3, 27]);
  expectNumber('{m:z^2+kz+5=0}', solveFor((k) => polyValue([1, k, 5], c(1, 2)), range(-20, 20)), [2]);
  // lesson 6: the positive x for the quartic in x squared
  const u = quadraticRoots(1, -5, -36).map((value) => value.re);
  assert.deepEqual(u.sort((a, b) => a - b), [-4, 9]);
  expectNumber('Find the positive value of {m:x}', Math.sqrt(9), [9, 2]);
  assert.equal(Math.sqrt(-(-4)), 2, 'the slip 2 is the square root of the negative value of x squared, with its sign dropped');
  // lesson 7
  expectNumber('smallest possible number of real roots', 5 - 4, [0, 3]);
  expectNumber('exactly 2 real roots, all different', 8 - 2, [2, 3]);
  expectNumber('exactly one real root. How many non-real', 3 - 1, [1]);
  // flip it
  expectNumber(['Find {m:b}', '{m:4+i} and {m:4-i}'], real(polyMul([1, neg(c(4, 1))], [1, neg(c(4, -1))]))[1], [8]);
  expectNumber(['Find {m:c}', '{m:4+i} and {m:4-i}'], real(polyMul([1, neg(c(4, 1))], [1, neg(c(4, -1))]))[2], [16 - 1]);
  expectNumber('{m:z^2+c} has the roots {m:5i} and {m:-5i}', real(polyMul([1, neg(c(0, 5))], [1, c(0, 5)]))[2], [-25]);
  const cubicFlip = real(polyMul([1, -2], [1, -2, 2]));
  expectNumber('coefficient of {m:z}?', cubicFlip[2], [2]);
  expectNumber('What is the constant term? Type only the number.', cubicFlip[3], [4]);
  // mixed review
  expectNumber(['{m:-2+5i} and {m:-2-5i}'], real(polyMul([1, neg(c(-2, 5))], [1, neg(c(-2, -5))]))[2], [4 - 25]);
  expectNumber('root {m:1-2i}, where', real(polyMul([1, neg(c(1, -2))], [1, neg(c(1, 2))]))[2], [1 - 4]);
  const countedK = range(-20, 20).filter((k) => discriminant(1, k, 25) < 0).length;
  expectNumber('How many whole-number values', countedK, [range(-10, 10).length, range(1, 9).length]);
  const nonReal = quadraticRoots(1, 2, 4).length;
  expectNumber('How many of the roots of {m:z^3-8=0} are not real', nonReal, [3, 1]);
  // exam style
  const smallestK = range(-5, 30).find((k) => discriminant(1, -6, k) < 0);
  expectNumber('Find the smallest whole number value of {m:k}', smallestK, [range(-5, 30).find((k) => discriminant(1, -6, k) === 0)]);
  const examCubic = [1, -3, 4, 8];
  assert.ok(same(polyValue(examCubic, c(2, 2)), c(0)), '2+2i is a root of the exam cubic');
  const examRealRoot = range(-20, 20).find((r) => same(polyValue(examCubic, c(r)), c(0)));
  expectNumber(['Find the real root', '{m:2+2i}'], examRealRoot, [1, 8]);
  const examP = solveFor((k) => polyValue([1, k, 40], c(6, 2)), range(-20, 20));
  expectNumber(['{m:z^2+kz+m=0}', 'root {m:6+2i}', 'Find {m:k}'], examP, [-examP, -power(c(6, 2), 2).im]);
  const examQ = solveFor((m) => polyValue([1, examP, m], c(6, 2)), range(-60, 60));
  expectNumber(['and {m:k=-12}', 'Find {m:m}'], examQ, [power(c(6, 2), 2).re - 6 * examP, -examQ]);
  const quarticExam = [1, -2, 9, -8, 20];
  assert.deepEqual(polyMul([1, -2, 5], [1, 0, 4]).map((x) => x.re), quarticExam);
  expectNumber('so {m:g(z)=(z^2-2z+5)(z^2+kz+m)}', 4, [20 - 5]);
  assert.ok(typed.filter((question) => question.mode === 'value').every((question) => covered.has(question)), 'every value question is covered: ' + typed.filter((question) => question.mode === 'value' && !covered.has(question)).map((question) => plain(question.text).slice(0, 60)).join(' | '));
});

function range(from, to) { return Array.from({ length: to - from + 1 }, (_, i) => from + i); }

test('the warm-up quadratic has the roots 2 and 3, and the typed list is accepted in any order', () => {
  const question = find('Solve {m:x^2-5x+6=0}');
  assert.deepEqual(quadraticRoots(1, -5, 6).map((root) => root.re).sort(), [2, 3]);
  for (const typedText of ['2, 3', '3, 2', '2 or 3', '3 and 2']) assert.ok(matches(typedText, question.keys, question.mode), typedText);
  assert.ok(!matches('-2, -3', question.keys, question.mode));
  assert.ok(!matches('2', question.keys, question.mode));
});

test('every list or number answer in complex mode is worked out again, and each wrong answer is the slip its message names', () => {
  // lesson 1: quadratic formula, and its slips
  expectList('Solve {m:z^2+9=0}', quadraticRoots(1, 0, 9), [[c(3), c(-3)], [c(0, 3)]]);
  expectList('Solve {m:z^2-2z+5=0}', quadraticRoots(1, -2, 5), [slipQuadratic(1, -2, 5, { denominator: 1 }), slipQuadratic(1, -2, 5, { divideImaginary: false }), [c(1, 2)]]);
  expectList('Solve {m:z^2+4z+5=0}', quadraticRoots(1, 4, 5), [slipQuadratic(1, 4, 5, { keepSign: false }), slipQuadratic(1, 4, 5, { divideImaginary: false })]);
  expectList('Solve {m:2z^2+2z+5=0}', quadraticRoots(2, 2, 5), [slipQuadratic(2, 2, 5, { denominator: 2 }), [c(-0.5, 3), c(-0.5, -3)]]);
  expectList('Solve {m:z^2+2z+3=0}', quadraticRoots(1, 2, 3), [[c(-1, 2 * Math.SQRT2), c(-1, -2 * Math.SQRT2)]]);
  // lesson 2: the conjugate
  expectList('has a root {m:3+5i}', [conj(c(3, 5))], [[neg(c(3, 5))], [neg(conj(c(3, 5)))]].map((slip) => slip));
  expectList('has a root {m:-2i}', [conj(c(0, -2))], [[c(0, -2)], [c(2)]]);
  expectList('roots {m:4} and {m:1-3i}', [conj(c(1, -3))], [[c(-1, 3)], [c(-4)]]);
  // lesson 3: cubics
  expectRootsOf('{m:z^3-5z^2+17z-13=0} has the root {m:2+3i}. Find all', [1, -5, 17, -13], [c(1), ...pair(c(2, 3))], [pair(c(2, 3)), [c(-1), ...pair(c(2, 3))]]);
  expectRootsOf('{m:z^3+3z^2+4z+2=0}', [1, 3, 4, 2], [c(-1), ...pair(c(-1, 1))], [pair(c(-1, 1)), [c(1), ...pair(c(-1, 1))]]);
  expectRootsOf('{m:z^3-8=0} has the root {m:2}', [1, 0, 0, -8], [c(2), ...pair(c(-1, Math.sqrt(3)))], [[c(2), ...pair(c(1, Math.sqrt(3)))], [c(2)]]);
  // lesson 4: quartics
  expectRootsOf('{m:z^4-4z^3+14z^2-36z+45=0}', [1, -4, 14, -36, 45], [...pair(c(2, 1)), ...pair(c(0, 3))], [pair(c(2, 1)), [...pair(c(2, 1)), c(3), c(-3)]]);
  expectRootsOf('{m:z^4-3z^2-4=0} has the factor', [1, 0, -3, 0, -4], [c(2), c(-2), ...pair(c(0, 1))], [[c(2), c(-2)], [c(2), c(-2), c(1), c(-1)]]);
  expectRootsOf('Solve {m:z^4=16}', [1, 0, 0, 0, -16], [c(2), c(-2), ...pair(c(0, 2))], [[c(2), c(-2)], [c(2), c(-2), c(0, 4), c(0, -4)]]);
  expectList('roots {m:2+i} and {m:3-2i}', [conj(c(2, 1)), conj(c(3, -2))], [[neg(c(2, 1)), neg(c(3, -2))], [conj(c(2, 1))]]);
  // lesson 6: square roots, checked by squaring
  expectSquareRoots('Find the square roots of {m:3-4i}', c(3, -4), [{ roots: plusMinus(c(2, 1)), squaresTo: c(3, 4), named: '3+4i' }, { roots: [c(2, -1)] }]);
  expectSquareRoots('Find the square roots of {m:5+12i}', c(5, 12), [{ roots: plusMinus(c(3, -2)), squaresTo: c(5, -12), named: '5-12i' }, { roots: plusMinus(c(2, 3)), squaresTo: c(-5, 12), named: '-5+12i' }]);
  expectSquareRoots('Find the square roots of {m:-3-4i}', c(-3, -4), [{ roots: plusMinus(c(2, -1)), squaresTo: c(3, -4), named: '3-4i' }, { roots: plusMinus(c(1, 2)), squaresTo: c(-3, 4), named: '-3+4i' }]);
  expectSquareRoots('Find the square roots of {m:-8+6i}', c(-8, 6), [{ roots: plusMinus(c(3, 1)), squaresTo: c(8, 6), named: '8+6i' }]);
  expectSquareRoots('Solve {m:z^2=15+8i}', c(15, 8), [{ roots: plusMinus(c(4, -1)), squaresTo: c(15, -8), named: '15-8i' }]);
  expectSquareRoots('Find the square roots of {m:2i}', c(0, 2), [{ roots: plusMinus(c(1, -1)), squaresTo: c(0, -2), named: '-2i' }, { roots: plusMinus(c(0, 2)), squaresTo: c(-4) }]);
  // lesson 7
  expectList('Work out {m:f(1+2i)}', [polyValue([1, -2, 3], c(1, 2))], [[c(0)], [add(add(power(c(1, 2), 2), c(-2, 4)), c(3))]]);
  expectRootsOf('{m:z^3-z^2+4z-4=0} has the root {m:1}', [1, -1, 4, -4], [c(1), ...pair(c(0, 2))], [[c(1), c(2), c(-2)], [c(1)]]);
  // flip it
  expectList('roots of a number {m:w} are {m:3-i}', [power(c(3, -1), 2)], [[power(c(3, 1), 2)], [mul(c(3, -1), c(3, 1))]]);
  expectList('roots of a number {m:w} are {m:2-3i}', [power(c(2, -3), 2)], [[power(c(2, 3), 2)], [mul(c(2, -3), c(2, 3))]]);
  // mixed review
  expectList('Solve {m:z^2+6z+13=0}', quadraticRoots(1, 6, 13), [slipQuadratic(1, 6, 13, { keepSign: false }), slipQuadratic(1, 6, 13, { denominator: 1 })]);
  expectList('Solve {m:z^2+z+1=0}', quadraticRoots(1, 1, 1), [slipQuadratic(1, 1, 1, { denominator: 1 })]);
  expectRootsOf('{m:z^3-4z^2-2z+20=0} has the root {m:3+i}. Find all', [1, -4, -2, 20], [c(-2), ...pair(c(3, 1))], [[c(2), ...pair(c(3, 1))], pair(c(3, 1))]);
  expectRootsOf('{m:z^4-2z^3+3z^2-2z+2=0}', [1, -2, 3, -2, 2], [...pair(c(0, 1)), ...pair(c(1, 1))], [pair(c(0, 1)), [...pair(c(0, 1)), ...pair(c(-1, 1))]]);
  expectSquareRoots('Find the square roots of {m:-7+24i}', c(-7, 24), [{ roots: plusMinus(c(4, 3)), squaresTo: c(7, 24), named: '7+24i' }]);
  expectSquareRoots('Find the square roots of {m:12-16i}', c(12, -16), [{ roots: plusMinus(c(4, 2)), squaresTo: c(12, 16), named: '12+16i' }]);
  // exam style
  expectList('Solve {m:z^2-6z+25=0}', quadraticRoots(1, -6, 25), [slipQuadratic(1, -6, 25, { denominator: 1 }), slipQuadratic(1, -6, 25, { divideImaginary: false })]);
  expectRootsOf('Find all three roots of {m:f(z)=0}', [1, -5, 8, -6], [c(3), ...pair(c(1, 1))], [[c(-3), ...pair(c(1, 1))], pair(c(1, 1))]);
  expectSquareRoots('Find the square roots of {m:21-20i}', c(21, -20), [{ roots: plusMinus(c(5, 2)), squaresTo: c(21, 20), named: '21+20i' }, { roots: plusMinus(c(2, -5)), squaresTo: c(-21, -20) }]);
});

test('the remaining complex answers (the other exam parts) are right', () => {
  // (a) another root of g(z) is the conjugate of 1+2i, and the other two roots of (z^2-2z+5)(z^2+4) are the roots of z^2+4
  const gAnswer = find('has the root {m:1+2i}. Write down another root');
  covered.add(gAnswer);
  assert.ok(sameSet(valuesOf(gAnswer.keys[0]), [conj(c(1, 2))]));
  assert.ok(sameSet(valuesOf(gAnswer.wrongs[0].value), [c(-1, -2)]));
  const gRoots = find('Find the two roots of {m:g(z)=0}');
  covered.add(gRoots);
  const quartic = [1, -2, 9, -8, 20];
  const expected = quadraticRoots(1, 0, 4);
  assert.ok(sameSet(valuesOf(gRoots.keys[0]), expected));
  for (const root of [...expected, ...pair(c(1, 2))]) assert.ok(same(polyValue(quartic, root), c(0)), `${JSON.stringify(root)} is a root of g`);
  assert.deepEqual(gRoots.wrongs.map((wrong) => sameSet(valuesOf(wrong.value), [c(2), c(-2)]) || sameSet(valuesOf(wrong.value), [c(0, 4), c(0, -4)])), [true, true]);
  // the exam cubic: its other complex root
  const fRoot = find('Write down another root', '{m:2+2i}');
  covered.add(fRoot);
  assert.ok(sameSet(valuesOf(fRoot.keys[0]), [conj(c(2, 2))]));
  assert.ok(sameSet(valuesOf(fRoot.wrongs[0].value), [c(-2, -2)]));
  const everyComplex = typed.filter((question) => question.mode === 'complex');
  assert.ok(everyComplex.every((question) => covered.has(question)), 'every complex question is covered: ' + everyComplex.filter((question) => !covered.has(question)).map((question) => plain(question.text).slice(0, 60)).join(' | '));
});

test('no wrong answer with its own message is also a right answer, and every message says something and is readable', () => {
  const clashes = [];
  for (const question of typed) {
    for (const wrong of question.wrongs) {
      if (matches(wrong.value, question.keys, question.mode)) clashes.push(`[${question.mode}] "${wrong.value}" is also right for ${question.keys.join(' ; ')}`);
      assert.ok(plain(wrong.message).length > 25, `message for ${wrong.value} is too short`);
      if (question.mode === 'complex') assert.ok(readComplexAnswer(wrong.value).ok, `"${wrong.value}" is readable as a complex answer`);
    }
  }
  assert.deepEqual(clashes, []);
  const withMessages = typed.filter((question) => question.wrongs.length > 0).length;
  assert.ok(withMessages >= typed.length - 3, `${withMessages} of ${typed.length} typed questions have wrong-answer messages`);
});

test('every accepted answer is accepted by the checker in its own mode, and the modes are only value or complex', () => {
  const rejected = [];
  for (const question of typed) for (const key of question.keys) if (!matches(key, question.keys, question.mode)) rejected.push(`[${question.mode}] ${key}`);
  assert.deepEqual(rejected, []);
  assert.deepEqual([...new Set(typed.map((question) => question.mode))].sort(), ['complex', 'value']);
  assert.doesNotMatch(SOURCE, /data-mode="(?:matrix|exact)"/, 'no matrix grid or exact-text answer on this page');
  for (const question of typed.filter((entry) => entry.mode === 'complex')) {
    for (const key of question.keys) assert.ok(readComplexAnswer(key).values.every((value) => value.strict), `${key} is written as a + bi`);
  }
});

// ---- the multiple-choice questions: each claim is tested on the numbers ----
const optionsOf = (question) => [...question.block.matchAll(/<li data-(correct|why="[^"]*")>([\s\S]*?)<\/li>/g)].map((found) => ({ correct: found[1] === 'correct', text: found[2], why: found[1] === 'correct' ? '' : found[1].slice(5, -1) }));
const mathOf = (optionText) => /^It is \{m:([^{}]+)\}$/.exec(optionText)?.[1];
/** Read a polynomial in z written as {m:...} (digits, z, powers, + and -) into coefficients, highest power first. */
function polynomialOf(source) {
  const terms = source.replace(/\s+/g, '').replace(/-/g, '+-').split('+').filter(Boolean);
  const byPower = new Map();
  for (const term of terms) {
    const parsed = /^(-?)(\d*)(z?)(?:\^(\d+))?$/.exec(term);
    assert.ok(parsed, `cannot read the term ${term}`);
    const [, sign, digits, variable, exponent] = parsed;
    const power2 = variable ? Number(exponent ?? 1) : 0;
    byPower.set(power2, (byPower.get(power2) ?? 0) + (sign ? -1 : 1) * (digits === '' ? 1 : Number(digits)));
  }
  const top = Math.max(...byPower.keys());
  return Array.from({ length: top + 1 }, (_, i) => byPower.get(top - i) ?? 0);
}

test('the options of the multiple-choice questions are true or false for the numbers, as the question says', () => {
  const options = (...fragments) => optionsOf(find(...fragments));
  const only = (list, test2) => { const flags = list.map(test2); assert.deepEqual(flags, list.map((option) => option.correct), 'exactly the option marked right passes'); };
  // quadratic with roots 2 +- 3i
  only(options('Which quadratic has the roots'), (option) => { const p = polynomialOf(mathOf(option.text)); return [c(2, 3), c(2, -3)].every((root) => same(polyValue(p, root), c(0))); });
  // a root of z^2 - 4z + 5
  only(options('is a root of {m:z^2-4z+5=0}'), (option) => same(polyValue([1, -4, 5], evaluate(mathOf(option.text))), c(0)));
  // the quadratic factor of z^3-3z^2+4z-12 with root 3
  only(options('Which quadratic, multiplied by'), (option) => polyMul([1, -3], polynomialOf(mathOf(option.text))).every((x, i) => near(x.re, [1, -3, 4, -12][i])));
  // a factorisation of z^4-3z^2-4: each option is two brackets
  const factorisation = options('Which is a factorisation of');
  only(factorisation, (option) => { const brackets = [...mathOf(option.text).matchAll(/\(([^()]+)\)/g)].map((found) => polynomialOf(found[1])); return polyMul(brackets[0], brackets[1]).every((x, i) => near(x.re, [1, 0, -3, 0, -4][i])); });
  // a square root of 7+24i
  only(options('square root of {m:7+24i}'), (option) => same(power(evaluate(mathOf(option.text)), 2), c(7, 24)));
  // the cubic with roots 3, 2i, -2i
  only(options('has the roots {m:3}, {m:2i} and {m:-2i}'), (option) => [c(3), c(0, 2), c(0, -2)].every((root) => same(polyValue(polynomialOf(mathOf(option.text)), root), c(0))));
  // the quadratic factor of z^3-4z^2-2z+20 with root 3+i
  only(options('Which is the quadratic factor?'), (option) => [c(3, 1), c(3, -1)].every((root) => same(polyValue(polynomialOf(mathOf(option.text)), root), c(0))));
  // a quartic and a cubic with real coefficients: the set of roots must be closed under conjugation, and have the right size
  const closedSet = (option, size) => { const roots = [...option.text.matchAll(/\{m:([^{}]+)\}/g)].map((found) => evaluate(found[1])); return roots.length === size && roots.every((root) => roots.some((other) => same(other, conj(root)))); };
  only(options('four roots of a quartic'), (option) => closedSet(option, 4));
  only(options('three roots of a cubic with real coefficients'), (option) => closedSet(option, 3));
  // the cubic from roots 3, 2i, -2i
  only(options('Which cubic with leading term'), (option) => [c(3), c(0, 2), c(0, -2)].every((root) => same(polyValue(polynomialOf(mathOf(option.text)), root), c(0))));
});

test('the claims in the spot-the-mistake options and the other written reasons are true on the numbers', () => {
  // Ana: z^2+4z+13 at z = 1 is 18, the discriminant is -36, and the roots are -2 +- 3i
  assert.ok(same(polyValue([1, 4, 13], c(1)), c(18)));
  assert.equal(discriminant(1, 4, 13), 16 - 52);
  assert.ok(sameSet(quadraticRoots(1, 4, 13), pair(c(-2, 3))));
  assert.equal(16 + 52, 68);
  // the wrong steps they quote: sqrt(-36) is not 6, 4-i^2 is not 4-1 (i^2 is -1), and 1-i^2 is 2, not 0
  assert.ok(!same(evaluate('sqrt(-36)'), c(6)));
  assert.ok(same(evaluate('sqrt(-36)'), c(0, 6)));
  assert.ok(!same(evaluate('(2+i)(2-i)'), c(3)));
  assert.ok(!same(evaluate('(1+i)(1-i)'), c(0)));
  // Ben: -1-2i gives 4+8i in z^2-2z+5, 2-i gives 4-2i, and 1-2i gives 0
  assert.ok(same(polyValue([1, -2, 5], c(-1, -2)), c(4, 8)));
  assert.ok(same(polyValue([1, -2, 5], c(2, -1)), c(4, -2)));
  assert.ok(same(polyValue([1, -2, 5], c(1, -2)), c(0)));
  assert.ok(same(power(c(-1, -2), 2), c(-3, 4)));
  // Cara: z^2-2iz+8 has the roots 4i and -2i; at -4i it is -16, and at 4 it is 24-8i
  const coefficientsCara = [1, c(0, -2), 8];
  assert.ok(same(polyValue(coefficientsCara, c(0, 4)), c(0)));
  assert.ok(same(polyValue(coefficientsCara, c(0, -2)), c(0)));
  assert.ok(same(polyValue(coefficientsCara, c(0, -4)), c(-16)));
  assert.ok(same(polyValue(coefficientsCara, c(4)), c(24, -8)));
  // Dev: z^2-4z+3 at 2+i is -2, and the right quadratic is z^2-4z+5
  assert.ok(same(polyValue([1, -4, 3], c(2, 1)), c(-2)));
  assert.ok(same(polyValue([1, -4, 5], c(2, 1)), c(0)));
  assert.ok(same(mul(c(2, 1), c(2, -1)), c(5)));
  // Eve: (1-2i)^2 = -3-4i, (1+2i)^2 = -3+4i, (2-i)^2 = 3-4i
  assert.ok(same(power(c(1, -2), 2), c(-3, -4)));
  assert.ok(same(power(c(1, 2), 2), c(-3, 4)));
  assert.ok(same(power(c(2, -1), 2), c(3, -4)));
  // Finn: a real cubic with the root 2+i has the quadratic factor z^2-4z+5, and a third root
  assert.deepEqual(real(polyMul([1, neg(c(2, 1))], [1, neg(c(2, -1))])), [1, -4, 5]);
  // Gus: z^4-16 = (z^2-4)(z^2+4), and 4^2 is 16
  assert.deepEqual(polyMul([1, 0, -4], [1, 0, 4]).map((x) => x.re), [1, 0, 0, 0, -16]);
  assert.equal(4 * 4, 16);
  // Hal: the right constant is 2, and z^2-2z has the roots 0 and 2
  assert.ok(same(mul(c(1, 1), c(1, -1)), c(2)));
  assert.ok(sameSet(quadraticRoots(1, -2, 0), [c(0), c(2)]));
  assert.ok([c(0), c(2)].every((root) => same(polyValue([1, -2, 0], root), c(0))));
  // multiple-choice reasons in the lessons
  assert.ok(same(polyValue([1, -4, 5], c(2, 2)), c(-3)));
  assert.ok(same(polyValue([1, -4, 5], c(4, 1)), c(4, 4)));
  assert.ok(same(power(c(2, 2), 2), c(0, 8)));
  assert.ok(same(power(c(4, 1), 2), c(15, 8)));
  assert.deepEqual(polyMul([1, -3], [1, 0, -4]).map((x) => x.re), [1, -3, -4, 12]);
  assert.deepEqual(polyMul([1, -3], [1, 0, 3]).map((x) => x.re), [1, -3, 3, -9]);
  assert.deepEqual(polyMul([1, 0, -1], [1, 0, 4]).map((x) => x.re), [1, 0, 3, 0, -4]);
  assert.deepEqual(polyMul([1, 0, 2], [1, 0, -2]).map((x) => x.re), [1, 0, 0, 0, -4]);
  assert.ok(same(power(c(3, 4), 2), c(-7, 24)));
  assert.ok(same(power(c(4, -3), 2), c(7, -24)));
  assert.deepEqual(polyMul([1, -3], [1, 0, 4]).map((x) => x.re), [1, -3, 4, -12]);
  assert.deepEqual(polyMul([1, 3], [1, 0, 4]).map((x) => x.re), [1, 3, 4, 12]);
  assert.deepEqual(polyMul([1, 0, -4], [1, -3]).map((x) => x.re), [1, -3, -4, 12]);
  assert.ok(same(polyValue([1, -6, 10], c(3, 1)), c(0)));
  assert.ok(!same(polyValue([1, 6, 10], c(3, 1)), c(0)));
  assert.ok(!same(polyValue([1, -6, 8], c(3, 1)), c(0)));
  assert.equal(9 + 1, 10);
  assert.equal(9 - 1, 8);
  // z^2-2z+2 is the quadratic with the roots 1 +- i, and z^2+4z+13 the one with -2 +- 3i; the z^2-4z+13 option has the sign of z wrong
  assert.ok(!same(polyValue([1, 4, 13], c(2, 3)), c(0)));
  assert.ok(!same(polyValue([1, -4, -5], c(2, 3)), c(0)));
  assert.ok(same(polyValue([1, 6, 10], c(-3, 1)), c(0)));
  assert.ok(sameSet(quadraticRoots(1, 6, 10), pair(c(-3, 1))));
  assert.equal(discriminant(1, 6, 10), -4);
  // lesson 7 reasons: z-(1+i) has only the root 1+i, and z^2-2z+2 has both; a quintic root count
  assert.ok(same(polyValue([1, -2, 2], c(1, 1)), c(0)) && same(polyValue([1, -2, 2], c(1, -1)), c(0)));
  // flip-it options
  assert.deepEqual(polyMul([1, 3], [1, 0, 4]).map((x) => x.re), [1, 3, 4, 12]);
});

// ---- arithmetic written anywhere on the page ----
/** A tiny reader for the page's maths shorthand, over complex numbers. It throws on anything it does not know. */
function evaluate(source, variables = {}) {
  // the Greek word alpha stands for one letter (j is not used on the page), so that alpha^2 squares all of it
  const text = source.replace(/\s+/g, '').replace(/alpha/g, 'j');
  const tokens = [];
  for (let at = 0; at < text.length;) {
    const rest = text.slice(at);
    let found;
    if ((found = /^\d+(?:\.\d+)?/.exec(rest))) tokens.push({ kind: 'number', value: Number(found[0]) });
    else if ((found = /^(frac|sqrt)(?=\()/.exec(rest))) tokens.push({ kind: 'function', value: found[0] });
    else if ((found = /^[a-zA-Z]/.exec(rest))) { if (/^[a-z]{2,}(?![a-z])/.test(rest) && /^(plusminus|sin|cos|tan|abs|sum|det|mat|dmat|ln|exp|log)/.test(rest)) throw new Error('unknown word'); tokens.push({ kind: 'letter', value: found[0] }); }
    else if ((found = /^[+\-*/^(),]/.exec(rest))) tokens.push({ kind: 'symbol', value: found[0] });
    else throw new Error(`unreadable ${rest.slice(0, 5)}`);
    at += found[0].length;
  }
  let position = 0;
  const peek = () => tokens[position];
  const take = () => tokens[position++];
  const startsAtom = (token) => token && (token.kind === 'number' || token.kind === 'letter' || token.kind === 'function' || (token.kind === 'symbol' && token.value === '('));
  function expression() {
    let total = term();
    while (peek() && peek().kind === 'symbol' && (peek().value === '+' || peek().value === '-')) total = take().value === '+' ? add(total, term()) : sub(total, term());
    return total;
  }
  function term() {
    let total = unary();
    for (;;) {
      const next = peek();
      if (next && next.kind === 'symbol' && (next.value === '*' || next.value === '/')) { take(); total = next.value === '*' ? mul(total, unary()) : div(total, unary()); }
      else if (startsAtom(next)) total = mul(total, powerTerm());
      else return total;
    }
  }
  function unary() {
    const next = peek();
    if (next && next.kind === 'symbol' && next.value === '-') { take(); return neg(unary()); }
    if (next && next.kind === 'symbol' && next.value === '+') { take(); return unary(); }
    return powerTerm();
  }
  function powerTerm() {
    const base = atom();
    if (peek() && peek().kind === 'symbol' && peek().value === '^') {
      take();
      const exponent = exponentValue();
      return power(base, exponent);
    }
    return base;
  }
  function exponentValue() {
    const next = peek();
    if (next.kind === 'number') { take(); return next.value; }
    if (next.kind === 'symbol' && next.value === '(') { take(); const value = expression(); assert.equal(take().value, ')'); assert.ok(isReal(value) && Number.isInteger(value.re) && value.re >= 0); return value.re; }
    throw new Error('exponent');
  }
  function atom() {
    const token = take();
    if (!token) throw new Error('unexpected end');
    if (token.kind === 'number') return c(token.value);
    if (token.kind === 'letter') {
      if (token.value === 'i') return I;
      if (!(token.value in variables)) throw new Error(`free letter ${token.value}`);
      return variables[token.value];
    }
    if (token.kind === 'function') {
      assert.equal(take().value, '(');
      const first = expression();
      if (token.value === 'frac') { assert.equal(take().value, ','); const second = expression(); assert.equal(take().value, ')'); return div(first, second); }
      assert.equal(take().value, ')');
      assert.ok(isReal(first), 'sqrt of a real number');
      return first.re >= 0 ? c(Math.sqrt(first.re)) : c(0, Math.sqrt(-first.re));
    }
    if (token.value === '(') { const value = expression(); const close = take(); if (!close || close.value !== ')') throw new Error('bracket'); return value; }
    throw new Error(`unexpected ${token.value}`);
  }
  const value = expression();
  if (position !== tokens.length) throw new Error('left over');
  return value;
}
const lettersOf = (source) => new Set([...source.replace(/frac|sqrt/g, '').replace(/alpha/g, 'j')].filter((ch) => /[a-z]/.test(ch) && ch !== 'i'));

test('every equation written in {m:...} on the page is true: numbers added up again, and identities in z tried at several values', () => {
  const POINTS = [c(1.3, 0.7), c(-0.4, 2.1), c(2.2, -1.1), c(0.6, 0.3)];
  let numbers = 0;
  let identities = 0;
  const bad = [];
  // the questions in "Spot the mistake" quote working that is wrong on purpose; each wrong step is tested in the next test
  const checkedText = SOURCE.replace(/<h2>Spot the mistake<\/h2>[\s\S]*?<\/section>/, (section) => section.replace(/<p class="qtext">[\s\S]*?<\/p>/g, ''));
  for (const found of checkedText.matchAll(/\{m:([^{}]*)\}/g)) {
    const expression = decode(found[1]);
    if (/[<>"]/.test(expression) || !expression.includes('=')) continue;
    const sides = expression.split('=').map((side) => side.trim());
    if (sides.some((side) => side === '')) continue;
    // numbers only (with i): every side that can be read must agree
    const values = sides.map((side) => { try { return lettersOf(side).size === 0 ? evaluate(side) : undefined; } catch { return undefined; } });
    const readable = values.filter((value) => value !== undefined);
    if (readable.length >= 2) {
      numbers += 1;
      if (!readable.every((value) => same(value, readable[0]))) bad.push(`numbers: ${expression}`);
    }
    // identities: every side has letters, the same letters, and none is 0
    const letterSets = sides.map((side) => [...lettersOf(side)].sort().join(''));
    if (letterSets.every((set) => set !== '' && set === letterSets[0]) && sides.every((side) => side !== '0') && sides.length >= 2) {
      const names = [...letterSets[0]];
      let readableAll = true;
      const results = POINTS.map((point, index) => {
        const environment = Object.fromEntries(names.map((name, k) => [name, POINTS[(index + k) % POINTS.length]]));
        try { return sides.map((side) => evaluate(side, environment)); } catch { readableAll = false; return []; }
      });
      if (!readableAll) continue;
      identities += 1;
      if (!results.every((row) => row.every((value) => same(value, row[0])))) bad.push(`identity: ${expression}`);
    }
  }
  assert.deepEqual(bad, []);
  assert.ok(numbers >= 150, `only ${numbers} number equations were checked`);
  assert.ok(identities >= 20, `only ${identities} identities were checked`);
});

test('every blank in a "Now you finish it" example is the value of the sum written just before it', () => {
  let checked = 0;
  const wrong = [];
  for (const found of SOURCE.matchAll(/\{m:([^{}]*)=\}<span class="blank" data-answers="([^"]*)">___<\/span>(\{m:i\})?/g)) {
    const pieces = decode(found[1]).split('=').map((piece) => piece.trim()).filter(Boolean);
    const last = pieces[pieces.length - 1];
    let value;
    try { value = lettersOf(last).size === 0 ? evaluate(last) : undefined; } catch { value = undefined; }
    if (value === undefined) continue;
    const expected = found[3] ? div(value, I) : value;
    checked += 1;
    if (!(isReal(expected) && near(expected.re, Number(found[2])))) wrong.push(`${found[1]} = ${JSON.stringify(expected)}, not ${found[2]}`);
  }
  assert.deepEqual(wrong, []);
  assert.ok(checked >= 6, `${checked} blanks checked`);
  assert.equal((SOURCE.match(/class="worked faded"/g) ?? []).length, 7);
  // every blank has an answer that is a plain number
  for (const found of SOURCE.matchAll(/<span class="blank" data-answers="([^"]*)">/g)) assert.ok(Number.isFinite(Number(found[1])), `blank ${found[1]}`);
});

test('every "Now you finish it" example and worked example is right in its working: spot checks of the printed facts', () => {
  // lesson 3: (z^2-2z+5)(z+p) with p = -2 is the cubic; (z^2-2z+2)(z+p) with p = -1; (z-2)(z^2+4)
  assert.deepEqual(polyMul([1, -2, 5], [1, -2]).map((x) => x.re), [1, -4, 9, -10]);
  assert.deepEqual(polyMul([1, -2, 2], [1, -1]).map((x) => x.re), [1, -3, 4, -2]);
  assert.deepEqual(polyMul([1, -2], [1, 0, 4]).map((x) => x.re), [1, -2, 4, -8]);
  assert.deepEqual(polyMul([1, -4, 5], [1, -3]).map((x) => x.re), [1, -7, 17, -15]);
  // lesson 4: the quartics
  assert.deepEqual(polyMul([1, -2, 2], [1, 0, 4]).map((x) => x.re), [1, -2, 6, -8, 8]);
  assert.deepEqual(polyMul([1, 0, 4], [1, -4, 3]).map((x) => x.re), [1, -4, 7, -16, 12]);
  assert.deepEqual(polyMul([1, -2, 2], [1, 2, 5]).map((x) => x.re), [1, 0, 3, -6, 10]);
  assert.deepEqual(polyMul([1, 0, 9], [1, -2, 2]).map((x) => x.re), [1, -2, 11, -18, 18]);
  // the quartic roots named in the worked examples
  assert.ok([c(1, 1), c(1, -1), c(0, 2), c(0, -2)].every((root) => same(polyValue([1, -2, 6, -8, 8], root), c(0))));
  assert.ok([c(0, 2), c(0, -2), c(1), c(3)].every((root) => same(polyValue([1, -4, 7, -16, 12], root), c(0))));
  assert.ok([c(3, 0), c(0, 3), c(0, -3), ...pair(c(1, 1))].slice(1).every((root) => same(polyValue([1, -2, 11, -18, 18], root), c(0))));
  // lesson 5: the worked unknown-coefficient examples
  assert.ok(same(polyValue([1, -4, 5], c(2, 1)), c(0)));
  assert.ok(same(polyValue([1, -4, 9, -10], c(1, 2)), c(0)));
  assert.ok(same(power(c(1, 2), 3), c(-11, -2)));
  assert.ok(same(polyValue([1, 2, 4, 8], c(0, 2)), c(0)));
  assert.deepEqual(polyMul([1, 2], [1, 0, 4]).map((x) => x.re), [1, 2, 4, 8]);
  assert.ok(same(polyValue([1, -2, 10], c(1, 3)), c(0)));
  assert.ok(same(power(c(1, 3), 2), c(-8, 6)));
  // lesson 6: the worked square roots
  for (const [w, root] of [[c(3, 4), c(2, 1)], [c(5, -12), c(3, -2)], [c(0, -8), c(2, -2)], [c(8, 6), c(3, 1)]]) assert.ok(same(power(root, 2), w));
  // lesson 7
  assert.ok(same(polyValue([1, 1, 1, 1], c(-1)), c(0)));
  assert.deepEqual(polyMul([1, 1], [1, 0, 1]).map((x) => x.re), [1, 1, 1, 1]);
  assert.deepEqual(polyMul([1, -1], [1, 0, 4]).map((x) => x.re), [1, -1, 4, -4]);
  // flip it: worked examples
  assert.deepEqual(real(polyMul([1, neg(c(5, 2))], [1, neg(c(5, -2))])), [1, -10, 29]);
  assert.deepEqual(polyMul([1, 1], [1, -4, 5]).map((x) => x.re), [1, -3, 1, 5]);
  assert.ok(same(power(c(1, 2), 2), c(-3, 4)));
  // the first-lesson worked and faded roots
  assert.ok(sameSet(quadraticRoots(1, 4, 13), pair(c(-2, 3))));
  assert.ok(sameSet(quadraticRoots(1, 0, 25), plusMinus(c(0, 5))));
  assert.ok(sameSet(quadraticRoots(2, -2, 5), pair(c(0.5, 1.5))));
  assert.ok(sameSet(quadraticRoots(1, 2, 4), pair(c(-1, Math.sqrt(3)))));
  assert.ok(sameSet(quadraticRoots(1, -6, 10), pair(c(3, 1))));
  // exam: the cubic f(z) = z^3 - 5z^2 + 8z - 6 at 1+i, written in two parts
  const z = c(1, 1);
  const total = add(add(add(power(z, 3), scale(-5, power(z, 2))), scale(8, z)), c(-6));
  assert.ok(same(total, c(0)));
  assert.ok(same(power(z, 3), c(-2, 2)));
  assert.equal(-2 + 8 - 6, 0);
  assert.equal(2 - 10 + 8, 0);
});

// ---- structure ----
test('every question has hints and a worked solution, and every multiple-choice question has one right option and a reason for each other option', () => {
  const problems = [];
  for (const question of QUESTIONS) {
    const name = plain(question.text).slice(0, 50);
    if (question.ladderSteps < 2) problems.push(`${name}: fewer than two hints`);
    if (!/<div class="solution">/.test(question.block)) problems.push(`${name}: no solution`);
    if (question.type === 'mc') {
      const rights = question.block.match(/<li data-correct>/g) ?? [];
      const reasons = question.block.match(/<li data-why="[^"]+">/g) ?? [];
      if (rights.length !== 1) problems.push(`${name}: ${rights.length} right options`);
      if (reasons.length < 2) problems.push(`${name}: fewer than two reasons`);
      for (const option of optionsOf(question)) if (!option.correct && option.why.length < 40) problems.push(`${name}: a reason is too short`);
      for (const option of optionsOf(question)) if (/^It is /.test(option.text) === false && /^\{m:/.test(option.text)) problems.push(`${name}: a pure-maths option must start "It is" so its visible text and its accessible name agree`);
    }
  }
  assert.deepEqual(problems, []);
});

test('the page has the sections and the minimum counts a Further Pure topic needs', () => {
  assert.ok(QUESTIONS.length >= 90, `${QUESTIONS.length} questions`);
  assert.ok((SOURCE.match(/<h2>Check your knowledge:/g) ?? []).length >= 9);
  for (const heading of ['Warm-up: what do you remember?', 'Flip it: from the roots back to the polynomial', 'Spot the mistake', 'Check your knowledge: mixed review', 'Exam style', 'Why it works', 'Common traps', 'I can&hellip;']) {
    assert.ok(SOURCE.includes(`<h2>${heading}</h2>`), heading);
  }
  const spot = SOURCE.split('<h2>Spot the mistake</h2>')[1].split('</section>')[0];
  assert.ok((spot.match(/<div class="q"/g) ?? []).length >= 6, 'six spot-the-mistake questions');
  assert.equal((spot.match(/data-type="mc"/g) ?? []).length, (spot.match(/<div class="q"/g) ?? []).length);
  const mixed = SOURCE.split('<h2>Check your knowledge: mixed review</h2>')[1].split('</section>')[0];
  assert.ok((mixed.match(/<div class="q"/g) ?? []).length >= 10, 'ten mixed-review questions');
  const flip = SOURCE.split('<h2>Check your knowledge: flip it</h2>')[1].split('</section>')[0];
  assert.ok((flip.match(/<div class="q"/g) ?? []).length >= 6, 'six flip-it questions');
  assert.ok(typed.length >= 55 && choices.length >= 20 && written.length >= 1, `${typed.length} typed, ${choices.length} multiple-choice, ${written.length} written`);
  assert.ok(SOURCE.includes('class="flip-grid"') && SOURCE.includes('class="exam-section"'));
});

test('every numbered lesson has a Key idea, a worked example and a "Now you finish it" example, followed by its own check set', () => {
  const numbers = [...SOURCE.matchAll(/<h2>(\d+)\.\s/g)].map((found) => found[1]);
  assert.deepEqual(numbers, ['1', '2', '3', '4', '5', '6', '7']);
  for (const chunk of SOURCE.split(/(?=<section[ >])/)) {
    const heading = /<h2>(\d+\.\s[\s\S]*?)<\/h2>/.exec(chunk)?.[1];
    if (!heading) continue;
    assert.match(chunk, /class="key"/, `${heading}: Key idea`);
    assert.match(chunk, /class="worked"/, `${heading}: worked example`);
    assert.match(chunk, /class="worked faded"/, `${heading}: faded example`);
    assert.match(chunk, /<h3>Worked example/, `${heading}: titled worked example`);
  }
  const lessonThenCheck = [...SOURCE.matchAll(/<h2>(\d+)\.[^<]*<\/h2>[\s\S]*?<h2>Check your knowledge: ([^<]*)<\/h2>/g)];
  assert.equal(lessonThenCheck.length, 7);
});

test('every exam part has a mark scheme with one line for each mark, and the marks in its text agree', () => {
  const examSection = SOURCE.split('<section class="exam-section">')[1].split('</section>')[0];
  const parts = QUESTIONS.filter((question) => examSection.includes(question.block.slice(0, 200)));
  assert.ok(parts.length >= 12, `${parts.length} exam parts`);
  let totalMarks = 0;
  for (const part of parts) {
    const lines = [...(/<ul class="markscheme">([\s\S]*?)<\/ul>/.exec(part.block)?.[1] ?? '').matchAll(/<li><b>([MAB])1<\/b>/g)];
    const stated = /\[(\d+) marks?\]/.exec(part.text);
    assert.ok(stated, `${plain(part.text).slice(0, 40)}: a mark total in the text`);
    assert.equal(part.marks, Number(stated[1]), 'data-marks agrees with the text');
    assert.equal(lines.length, part.marks, `${plain(part.text).slice(0, 40)}: one mark-scheme line per mark`);
    totalMarks += part.marks;
  }
  assert.ok(totalMarks >= 25, `${totalMarks} marks in all`);
  // parts are lettered in order inside each question: (a) then (b) then (c)
  const letters = parts.map((part) => /<b>\(([a-z])\)<\/b>/.exec(part.text)?.[1]);
  letters.forEach((letter, index) => { assert.ok(letter, `part ${index} has a letter`); if (index > 0 && letters[index] !== 'a') assert.equal(letter.charCodeAt(0), letters[index - 1].charCodeAt(0) + 1); });
  for (const proof of parts.filter((part) => part.type === 'show')) {
    const solution = /<div class="solution">([\s\S]*?)<ul class="markscheme">/.exec(proof.block)[1];
    assert.match(plain(solution), /is a root/, 'a written model answer ends with its conclusion');
  }
});

test('the page names the boards, the calculator advice and the later topic, links nowhere outside the site, and is plain ASCII', () => {
  assert.match(SOURCE, /Which exam boards need this\?<\/b> Every board: AQA, Edexcel, OCR A and OCR MEI/);
  assert.match(SOURCE, /<b>Calculator or by hand\?<\/b>/);
  assert.deepEqual(SOURCE.match(/href="https?:/g) ?? [], []);
  assert.doesNotMatch(SOURCE, /data-say|<iframe|<script/);
  // eslint-disable-next-line no-control-regex
  assert.doesNotMatch(SOURCE, /[^\x00-\x7f]/, 'only ASCII characters; use entities');
  assert.deepEqual(SOURCE.match(/\{fig:[^}]+\}/g), ['{fig:complex-equations-cubic-roots}'], 'one figure, the three roots of the cubic');
  assert.match(SOURCE, /next topic, Roots and coefficients/);
});

test('the first Key box links the topics the page builds on, and each exists', () => {
  const firstKey = /<div class="key">([\s\S]*?)<\/div>/.exec(SOURCE)[1];
  const links = [...firstKey.matchAll(/href="([^"]+)"/g)].map((found) => found[1]);
  assert.deepEqual(links, ['../a-level/quadratics.html', '../a-level/polynomials.html', 'complex-arithmetic.html']);
  for (const link of links) {
    const folder = link.startsWith('../a-level/') ? join(ROOT, 'src', 'pages', 'courses', 'a-level') : join(ROOT, 'src', 'pages', 'courses', 'further-pure');
    assert.ok(readFileSync(join(folder, link.split('/').pop()), 'utf8').length > 0, link);
  }
});

test('a How to type box comes before the first complex question, and every "Type it like" example is kept on one line', () => {
  const boxAt = SOURCE.indexOf('id="how-to-type"');
  const firstComplex = SOURCE.indexOf('data-mode="complex"');
  assert.ok(boxAt > 0 && boxAt < firstComplex, 'the box comes first');
  for (const found of SOURCE.matchAll(/<span class="typed">([^<]*)<\/span>/g)) assert.doesNotMatch(found[1], /\n/);
  const box = /id="how-to-type">([\s\S]*?)<\/div>/.exec(SOURCE)[1];
  assert.ok((box.match(/<li>/g) ?? []).length >= 4 && (box.match(/<li>/g) ?? []).length <= 6, 'a short bulleted list');
  assert.match(box, /commas between them, in any order/);
  // an answer with a fraction or a root in it shows an example of the same shape
  for (const question of typed.filter((entry) => entry.mode === 'complex')) {
    const example = /<span class="typed">([^<]*)<\/span>/.exec(question.text)?.[1];
    assert.ok(example, `${plain(question.text).slice(0, 40)}: an example of how to type it`);
    if (/\//.test(question.keys[0])) assert.match(example, /\//, `${plain(question.text).slice(0, 40)}: the example shows a fraction`);
    if (/sqrt/.test(question.keys[0])) assert.match(example, /sqrt/, `${plain(question.text).slice(0, 40)}: the example shows a root`);
  }
});

test('the page covers the syllabus row (quadratics, conjugate pairs, cubics and quartics with a root or factor, square roots) and leaves the later topics alone', () => {
  const words = plain(SOURCE);
  for (const word of ['discriminant', 'conjugate', 'cubic', 'quartic', 'square root', 'quadratic factor', 'comparing coefficients']) assert.ok(words.includes(word), word);
  // sums and products of roots, and symmetric expressions, are "Roots and coefficients": named once, as the next topic
  assert.doesNotMatch(words, /sum of the roots|product of the roots|sum of roots|product of roots|symmetric/i);
  // the Argand diagram, modulus and argument, and de Moivre are later topics
  assert.doesNotMatch(words, /modulus/i);
  // every data-why is plain words, with no maths markup
  assert.doesNotMatch(SOURCE, /data-why="[^"]*\{m:/);
});

test('the figure of the cubic marks its three roots, after the worked example that finds them', () => {
  const svg = FIGURES['complex-equations-cubic-roots']();
  const points = [...svg.matchAll(/class="argand-point" data-z="([^,]+),([^"]+)"/g)].map((match) => [Number(match[1]), Number(match[2])]);
  assert.equal(points.length, 3);
  const [a, b, c, d] = CUBIC.coefficients;
  for (const [re, im] of points) {
    // Horner's rule with complex numbers as pairs
    const value = [b, c, d].reduce(([x, y], coefficient) => [x * re - y * im + coefficient, x * im + y * re], [a, 0]);
    assert.ok(Math.hypot(...value) < 1e-9, `${re},${im} is a root`);
  }
  assert.ok(SOURCE.includes('z^3-4z^2+9z-10=0} has the root {m:1+2i}'));
  assert.ok(SOURCE.indexOf('{fig:complex-equations-cubic-roots}') > SOURCE.indexOf('The third factor is {m:z-2}'), 'after the answer');
  assert.equal(svg.match(/class="curve-b argand-segment"/g)?.length, 1, 'the conjugates are joined by a dashed line');
});
