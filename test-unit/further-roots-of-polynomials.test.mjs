// Checks for the Further Pure "Roots and coefficients" page (src/pages/courses/further-pure/roots-of-polynomials.html)
// that a general test cannot make.
//
// Every typed answer is worked out again here from the polynomial printed in the question, by FINDING ITS ROOTS with a
// numerical solver written for this file and then adding up, multiplying and transforming the roots (it shares nothing
// with the page's own method, which reads the coefficients). Every wrong answer that has its own message is checked to
// be the value its slip gives, every equation written in the page's maths shorthand is added up or multiplied out
// again, and every claim in a multiple-choice option or a spot-the-mistake reason is tested on the numbers.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { matches } from '../public/js/book-answer.mjs';
import { withoutPushIt } from './support/further-push-it.mjs';

const ROOT = join(import.meta.dirname, '..');
// A glossary link {term:id|shown words} reads as its shown words.
const SOURCE = withoutPushIt(readFileSync(join(ROOT, 'src', 'pages', 'courses', 'further-pure', 'roots-of-polynomials.html'), 'utf8')).replace(/\{term:[a-z0-9-]+\|([^}]*)\}/g, '$1'); // the optional "Push it!" questions are checked in further-push-it.test.mjs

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


// ---- a complex-number calculator and a root finder, independent of the book's code ----
const c = (re, im = 0) => ({ re, im });
const add = (a, b) => c(a.re + b.re, a.im + b.im);
const sub = (a, b) => c(a.re - b.re, a.im - b.im);
const mul = (a, b) => c(a.re * b.re - a.im * b.im, a.re * b.im + a.im * b.re);
const scale = (k, a) => c(k * a.re, k * a.im);
const neg = (a) => scale(-1, a);
const conj = (a) => c(a.re, -a.im);
const div = (a, b) => { const size = b.re * b.re + b.im * b.im; return scale(1 / size, mul(a, conj(b))); };
const power = (a, n) => { let result = c(1); for (let step = 0; step < n; step += 1) result = mul(result, a); return result; };
const near = (a, b) => Math.abs(a - b) <= 1e-8 * Math.max(1, Math.abs(a), Math.abs(b));
const same = (a, b) => near(a.re, b.re) && near(a.im, b.im);
const isReal = (a) => near(a.im, 0);
const I = c(0, 1);
const polyValue = (coefficients, z) => coefficients.reduce((total, coefficient) => add(mul(total, z), typeof coefficient === 'number' ? c(coefficient) : coefficient), c(0));
const sameSet = (left, right) => left.length === right.length && left.every((x) => right.some((y) => same(x, y))) && right.every((y) => left.some((x) => same(x, y)));
function range(from, to) { return Array.from({ length: to - from + 1 }, (_, i) => from + i); }

/** All the roots of a polynomial (coefficients highest power first), by the Durand-Kerner iteration. */
function rootsOf(coefficients) {
  const degree = coefficients.length - 1;
  const monic = coefficients.map((x) => x / coefficients[0]);
  const roots = Array.from({ length: degree }, (_, k) => power(c(0.4, 0.9), k));
  for (let round = 0; round < 800; round += 1) {
    for (let i = 0; i < degree; i += 1) {
      let others = c(1);
      for (let j = 0; j < degree; j += 1) if (j !== i) others = mul(others, sub(roots[i], roots[j]));
      roots[i] = sub(roots[i], div(polyValue(monic, roots[i]), others));
    }
  }
  roots.forEach((root) => assert.ok(near(polyValue(monic, root).re, 0) && near(polyValue(monic, root).im, 0), `${JSON.stringify(root)} is a root of ${coefficients}`));
  return roots;
}
/** The monic polynomial with the given roots, with real coefficients (highest power first). */
function polyFromRoots(roots) {
  let poly = [c(1)];
  for (const root of roots) {
    const next = Array.from({ length: poly.length + 1 }, () => c(0));
    poly.forEach((coefficient, i) => { next[i] = add(next[i], coefficient); next[i + 1] = sub(next[i + 1], mul(coefficient, root)); });
    poly = next;
  }
  return poly.map((x) => { assert.ok(isReal(x), 'a real coefficient'); return Math.round(x.re * 1e9) / 1e9; });
}
/** The total of f over the roots of the polynomial, which must come out real. */
function total(coefficients, f) {
  const sum = rootsOf(coefficients).reduce((running, root) => add(running, f(root)), c(0));
  assert.ok(isReal(sum), `a real total for ${coefficients}`);
  return sum.re;
}
/** The product of f over the roots. */
function allProduct(coefficients, f = (root) => root) {
  const product = rootsOf(coefficients).reduce((running, root) => mul(running, f(root)), c(1));
  assert.ok(isReal(product));
  return product.re;
}
/** The sum of the products of the roots taken `size` at a time. */
function symmetric(coefficients, size) {
  const roots = rootsOf(coefficients);
  const pick = (start, left) => (left === 0 ? c(1) : roots.slice(start).reduce((running, root, offset) => add(running, mul(root, pick(start + offset + 1, left - 1))), c(0)));
  const result = pick(0, size);
  assert.ok(isReal(result));
  return result.re;
}
const numberOf = (text) => { const [top, bottom = '1'] = text.trim().split('/'); return Number(top) / Number(bottom); };

// ---- expectations ----
const covered = new Set();
/** A question whose key is one number: the key and each wrong answer with a message. */
function expectNumber(fragments, answer, slips = []) {
  const question = find(...[fragments].flat());
  covered.add(question);
  assert.equal(question.mode, 'value', fragments);
  assert.equal(question.keys.length, 1, `${fragments}: one key`);
  assert.ok(near(numberOf(question.keys[0]), answer), `${fragments}: key ${question.keys[0]} should be ${answer}`);
  const wrongNumbers = question.wrongs.map((wrong) => numberOf(wrong.value)).sort((x, y) => x - y);
  const expected = [...slips].sort((x, y) => x - y);
  assert.equal(wrongNumbers.length, expected.length, `${fragments}: wrong answers ${wrongNumbers} against ${expected}`);
  wrongNumbers.forEach((value, i) => assert.ok(near(value, expected[i]), `${fragments}: wrong answers ${wrongNumbers} against ${expected}`));
  for (const slip of slips) assert.ok(!near(slip, answer), `${fragments}: slip ${slip} equals the answer`);
}
const P = (...coefficients) => coefficients;

test('every typed answer is worked out again from the roots of the printed polynomial, and each wrong answer is a real slip (warm-up to lesson 3)', () => {
  // warm-up and recap
  expectNumber('Expand {m:(x-2)(x+5)}', polyFromRoots([c(2), c(-5)])[1], [7, -3]);
  expectNumber('Solve {m:x^2-7x+10=0}', Math.max(...rootsOf(P(1, -7, 10)).map((root) => root.re)), [2, -5]);
  expectNumber('Work out {m:frac(-b, a)}', -(-7) / 2, [-7 / 2, 7]);
  expectNumber('Expand {m:(x+1)^3}', polyFromRoots([c(-1), c(-1), c(-1)])[1], [1]);
  expectNumber('Expand {m:(x-2)(x-3)} to get', polyFromRoots([c(2), c(3)])[2], [-6, -5]);
  // lesson 1
  expectNumber('Find the sum of the roots of {m:2x^2-9x+5=0}', total(P(2, -9, 5), (r) => r), [-9 / 2, 9]);
  expectNumber('Find the product of the roots of {m:2x^2-9x+5=0}', allProduct(P(2, -9, 5)), [5, -5 / 2]);
  expectNumber('Find the sum of the roots of {m:4x^2+6x-5=0}', total(P(4, 6, -5), (r) => r), [3 / 2, -6]);
  expectNumber('{m:3x^2+6x+13=0} has no real roots', allProduct(P(3, 6, 13)), [13, -13 / 3]);
  assert.ok(rootsOf(P(3, 6, 13)).every((root) => !isReal(root)), 'the roots of 3x^2+6x+13 are not real');
  // alpha = 2 beta and the sum is 9: beta = 3, alpha = 6, k = 18
  const kRoots = rootsOf(P(1, -9, 18)).map((root) => root.re).sort((x, y) => x - y);
  assert.ok(near(kRoots[1], 2 * kRoots[0]), 'the roots of x^2-9x+18 are in the ratio 2 : 1');
  expectNumber('{m:alpha=2beta}. Find {m:k}', allProduct(P(1, -9, 18)), [kRoots[0], kRoots[1]]);
  assert.ok(near(total(P(1, 7, 12), (r) => r), -7), 'x^2+7x+12 has roots with sum -7');
  expectNumber('have sum {m:7}. Find {m:k}', 7 * -1, [7, 12]);
  assert.ok(near(total(P(1, -7, 12), (r) => r), 7), 'x^2-7x+12 has roots with sum 7, so k = -7');
  // lesson 2
  expectNumber('{m:x^2-8x+5=0}. Find {m:alpha^2+beta^2}', total(P(1, -8, 5), (r) => power(r, 2)), [64 - 5, 64 + 10, 64]);
  expectNumber('{m:2x^2+3x-4=0}. Find {m:alpha^2+beta^2}', total(P(2, 3, -4), (r) => power(r, 2)), [9 / 4 - 4, 9 / 4 + 8]);
  expectNumber('{m:x^2-7x+5=0}. Find {m:frac(1, alpha)+frac(1, beta)}', total(P(1, -7, 5), (r) => div(c(1), r)), [5 / 7, 7]);
  const gapRoots = rootsOf(P(1, 2, -8)).map((root) => root.re);
  expectNumber('Find {m:(alpha-beta)^2}. Type', power(c(gapRoots[0] - gapRoots[1]), 2).re, [4 - 32, 4 + 16]);
  expectNumber('Find {m:alpha^3+beta^3}', total(P(1, -3, 1), (r) => power(r, 3)), [27 - 3, 27 + 9]);
  assert.ok(near(total(P(1, -6, 8), (r) => power(r, 2)), 20), 'x^2-6x+8 has roots with squares adding to 20, so k = 8');
  expectNumber('{m:alpha^2+beta^2=20}. Find {m:k}', allProduct(P(1, -6, 8)), [36 - 20, (36 + 20) / 2]);
  // lesson 3
  expectNumber('Find the sum of the roots {m:4alpha}', total(P(1, -7, 3), (r) => scale(4, r)), [7, 4 + 7]);
  expectNumber('Find the product of the roots {m:4alpha}', allProduct(P(1, -7, 3), (r) => scale(4, r)), [4 * 3, 3 + 4]);
  expectNumber('Find the product of the roots {m:alpha+2}', allProduct(P(1, -6, 7), (r) => add(r, c(2))), [7 + 2, 7 + 4]);
  expectNumber('Find the sum of the roots {m:frac(1, alpha)}', total(P(1, -6, 4), (r) => div(c(1), r)), [6, 4 / 6]);
  expectNumber('The equation with roots {m:alpha^2} and {m:beta^2} is {m:x^2+bx+c=0}. Find {m:b}', -total(P(1, -3, 1), (r) => power(r, 2)), [7, -9]);
  expectNumber('Find the product of the roots {m:2alpha-1}', allProduct(P(1, -5, 2), (r) => sub(scale(2, r), c(1))), [4 * 2 + 2 * 5 + 1, 2 - 2 * 5 + 1]);
});

test('every typed answer is worked out again from the roots of the printed polynomial, and each wrong answer is a real slip (lessons 4 to 7)', () => {
  // lesson 4
  expectNumber('Find the sum of the roots of {m:4x^3-6x^2+10x-7=0}', total(P(4, -6, 10, -7), (r) => r), [-6 / 4, 6]);
  expectNumber('Find &Sigma;{m:alpha beta} for {m:4x^3-6x^2+10x-7=0}', symmetric(P(4, -6, 10, -7), 2), [10, -10 / 4]);
  expectNumber('Find {m:alpha beta gamma} for {m:4x^3-6x^2+10x-7=0}', allProduct(P(4, -6, 10, -7)), [-7 / 4, 7]);
  // roots 2, 3 and gamma: the sum is 10 and the product is 30 on the same cubic
  const cubic4 = P(1, -10, 31, -30);
  assert.ok(sameSet(rootsOf(cubic4), [c(2), c(3), c(5)]), 'x^3-10x^2+31x-30 has the roots 2, 3 and 5');
  expectNumber('Find {m:gamma}. Type only the number.', 10 - 2 - 3, [10 + 5, 30 / 3]);
  expectNumber('has the roots {m:2}, {m:3} and {m:5}. Find {m:k}', symmetric(cubic4, 2), [2 + 3 + 5, 2 * 3 * 5]);
  const complexCubic = P(1, -5, 9, -5);
  const others = rootsOf(complexCubic).filter((root) => !same(root, c(1)));
  assert.equal(others.length, 2);
  assert.ok(others.every((root) => !isReal(root)), 'the other two roots are not real');
  expectNumber('Find the product of those two roots', mul(others[0], others[1]).re, [-5]);
  // lesson 5
  const cubic5 = P(1, -5, 3, -7);
  expectNumber('{m:x^3-5x^2+3x-7=0}. Find {m:alpha^2+beta^2+gamma^2}', total(cubic5, (r) => power(r, 2)), [25 + 6, 25 - 3]);
  expectNumber('{m:x^3+4x^2+x-3=0}. Find {m:alpha^2+beta^2+gamma^2}', total(P(1, 4, 1, -3), (r) => power(r, 2)), [16 + 2, 16 - 1]);
  expectNumber('{m:x^3-5x^2+3x-7=0}. Find {m:frac(1, alpha)', total(cubic5, (r) => div(c(1), r)), [7 / 3, -3 / 7]);
  expectNumber('{m:2x^3+x^2-6x-3=0}. Find {m:frac(1, alpha)', total(P(2, 1, -6, -3), (r) => div(c(1), r)), [2]);
  expectNumber('{m:x^3-5x^2+3x-7=0}. Find {m:alpha^3+beta^3+gamma^3}', total(cubic5, (r) => power(r, 3)), [125 - 45, 125 - 45 - 21]);
  assert.ok(near(total(P(1, -6, 5, -8), (r) => power(r, 2)), 26), 'x^3-6x^2+5x-8 has squares adding to 26, so k = 5');
  expectNumber('{m:alpha^2+beta^2+gamma^2=26}. Find {m:k}', 5, [10, (36 + 26) / 2]);
  // lesson 6: the equation with roots f(root), monic
  const base6 = P(1, -2, 3, -5);
  const transformed = (f) => polyFromRoots(rootsOf(base6).map(f));
  expectNumber('{m:3gamma} is {m:y^3+by^2+cy+d=0}. Find {m:b}', transformed((r) => scale(3, r))[1], [-2, 6]);
  expectNumber('{m:3gamma} is {m:y^3+by^2+cy+d=0}. Find {m:d}', transformed((r) => scale(3, r))[3], [-15, -45]);
  expectNumber('{m:alpha-2}, {m:beta-2} and {m:gamma-2} is {m:y^3+by^2+cy+d=0}. Find {m:b}', transformed((r) => sub(r, c(2)))[1], [-8, -2]);
  expectNumber('{m:alpha-2}, {m:beta-2} and {m:gamma-2} is {m:y^3+by^2+cy+d=0}. Find {m:d}', transformed((r) => sub(r, c(2)))[3], [-27, -5]);
  expectNumber('Find the sum of the roots of the equation with roots {m:frac(1, alpha)}', total(P(1, -3, 2, -4), (r) => div(c(1), r)), [3, 2]);
  expectNumber('{m:alpha+3} and {m:beta+3} is {m:y^2+by+c=0}', polyFromRoots(rootsOf(P(1, -6, 4)).map((r) => add(r, c(3))))[1], [12, -6]);
  // lesson 7
  const quartic7 = P(2, -6, 5, -4, 3);
  expectNumber('Find {m:alpha+beta+gamma+delta}', total(quartic7, (r) => r), [-3, 6]);
  expectNumber('find the sum of the products of the roots two at a time', symmetric(quartic7, 2), [5, -5 / 2]);
  expectNumber('three at a time', symmetric(quartic7, 3), [-2, 4]);
  expectNumber('find the product of the four roots', allProduct(quartic7), [-3 / 2, 3]);
  expectNumber('{m:x^4-4x^3+7x^2-6x+2=0}. Find', total(P(1, -4, 7, -6, 2), (r) => power(r, 2)), [16 + 14, 16 - 7]);
  assert.ok(sameSet(rootsOf(P(1, -10, 35, -50, 24)), [c(1), c(2), c(3), c(4)]));
  assert.ok(sameSet(rootsOf(P(1, -12, 49, -78, 40)), [c(1), c(2), c(4), c(5)]), 'x^4-12x^3+49x^2-78x+40 has the roots 1, 2, 4 and 5');
  expectNumber('{m:x^4-12x^3+kx^2-78x+40=0} has the roots {m:1}, {m:2}, {m:4} and {m:5}. Find {m:k}', symmetric(P(1, -12, 49, -78, 40), 2), [2 + 4 + 8, symmetric(P(1, -12, 49, -78, 40), 3)]);
});

test('every typed answer is worked out again from the roots of the printed polynomial, and each wrong answer is a real slip (flip it, mixed review, exam)', () => {
  // flip it
  expectNumber('have sum {m:7} and product {m:10}. Find {m:b}', -7, [7, 10]);
  assert.ok(sameSet(rootsOf(P(1, -7, 10)), [c(2), c(5)]));
  expectNumber('{m:2x^2+bx+c=0} has the roots {m:3} and {m:frac(1, 2)}', polyFromRoots([c(3), c(0.5)])[1] * 2, [7, -7 / 2]);
  expectNumber('has the roots {m:1}, {m:2} and {m:-3}. Find {m:c}', polyFromRoots([c(1), c(2), c(-3)])[2], [7, -6]);
  // sum 4, pairs -1, product -6: the monic cubic is x^3 - 4x^2 - x + 6, and its roots do have those sums
  const flipCubic = P(1, -4, -1, 6);
  assert.ok(near(symmetric(flipCubic, 1), 4) && near(symmetric(flipCubic, 2), -1) && near(symmetric(flipCubic, 3), -6));
  expectNumber('product {m:-6}. Find {m:d}', flipCubic[3], [-6, -4]);
  const flipQuartic = polyFromRoots([c(1), c(-1), c(2), c(-2)]);
  expectNumber('{m:x^4+bx^3+cx^2+dx+e=0}. Find {m:c}', flipQuartic[2], [5, 0]);
  expectNumber('find {m:e}, the constant term', flipQuartic[4], [-4]);
  assert.ok(sameSet(rootsOf(P(1, 0, 5, 0, 4).map((x, i) => (i === 2 ? -5 : x))), [c(1), c(-1), c(2), c(-2)]), 'x^4-5x^2+4');
  const conjugatePair = polyFromRoots([c(2, -3), c(2, 3)]);
  expectNumber('has the root {m:2-3i}. Find {m:c}', conjugatePair[2], [2 * 2 - 3 * 3, 4]);
  // mixed review
  expectNumber('{m:x^2-8x+13=0}. Find {m:alpha^2+beta^2}', total(P(1, -8, 13), (r) => power(r, 2)), [64 + 26, 64 - 13]);
  expectNumber('Find the sum of the roots of {m:5x^3+10x^2-15x+20=0}', total(P(5, 10, -15, 20), (r) => r), [2, -10]);
  const ratioRoots = rootsOf(P(1, -10, 4));
  expectNumber('Find {m:frac(alpha, beta)+frac(beta, alpha)}. Type only', add(div(ratioRoots[0], ratioRoots[1]), div(ratioRoots[1], ratioRoots[0])).re, [100 / 4, 92]);
  expectNumber('{m:2x^3+4x^2-6x-1=0}. Find {m:alpha^2+beta^2+gamma^2}', total(P(2, 4, -6, -1), (r) => power(r, 2)), [4 - 6, 4 + 3]);
  expectNumber('Use the cubes formula of lesson 5 to find', total(P(1, -5, 2, 8), (r) => power(r, 3)), [125 - 30 + 24, 125 - 30]);
  expectNumber('which has no real roots. Find {m:alpha^2+beta^2}', total(P(1, -6, 25), (r) => power(r, 2)), [36 + 50, 36 - 100]);
  expectNumber('{m:2alpha}, {m:2beta} and {m:2gamma} is {m:y^3+by^2+cy+d=0}. Find {m:c}', polyFromRoots(rootsOf(P(1, -4, 1, -2)).map((r) => scale(2, r)))[2], [1, 2]);
  expectNumber('{m:x^4-2x^3-7x^2+8x+12=0}. Find', total(P(1, -2, -7, 8, 12), (r) => power(r, 2)), [4 - 14]);
  const differing = rootsOf(P(1, -11, 28)).map((root) => root.re);
  assert.ok(near(Math.abs(differing[0] - differing[1]), 3), 'x^2-11x+28 has roots 3 apart');
  expectNumber('differ by 3. Find {m:k}', allProduct(P(1, -11, 28)), [Math.min(...differing), (121 - 9)]);
  assert.ok(sameSet(rootsOf(P(1, -9, 20, -12)), [c(1), c(2), c(6)]), 'x^3-9x^2+20x-12 has the roots 1, 2 and 6');
  expectNumber('has the roots {m:1}, {m:2} and {m:gamma}. Find {m:b}', -total(P(1, -9, 20, -12), (r) => r), [9, 6]);
  // exam style
  expectNumber('Write down {m:alpha+beta}', total(P(1, -7, 2), (r) => r), [-7]);
  expectNumber('<b>(b)</b> [2 marks] For the same equation, find {m:alpha^2+beta^2}.', total(P(1, -7, 2), (r) => power(r, 2)), [49 - 2, 49 + 4]);
  expectNumber('For the same equation, find {m:frac(alpha, beta)+frac(beta, alpha)}', (() => { const [first, second] = rootsOf(P(1, -7, 2)); return add(div(first, second), div(second, first)).re; })(), [45, 2 / 45]);
  expectNumber('Write down {m:alpha beta gamma}', allProduct(P(1, -5, 2, 8)), [8]);
  expectNumber('<b>(b)</b> [2 marks] For the same equation, find {m:alpha^2+beta^2+gamma^2}', total(P(1, -5, 2, 8), (r) => power(r, 2)), [25 + 4, 25 - 2]);
  expectNumber('with roots {m:alpha+1}, {m:beta+1} and {m:gamma+1} is {m:y^3+by^2+cy+d=0}. Find {m:c}', polyFromRoots(rootsOf(P(1, -5, 2, 8)).map((r) => add(r, c(1))))[2], [-5, 2]);
  // x^3 + p x^2 + q x + 10 with the root 1 + 2i: the roots are 1 + 2i, 1 - 2i and the real root; p = 0 and q = 1
  const examRoots = [c(1, 2), c(1, -2), c(-2)];
  const examCubic = polyFromRoots(examRoots);
  assert.deepEqual(examCubic, [1, 0, 1, 10], 'the exam cubic is x^3 + x + 10');
  assert.ok(rootsOf(examCubic).some((root) => same(root, c(1, 2))));
  expectNumber('Find the real root. Type only the number.', rootsOf(examCubic).find((root) => isReal(root)).re, [2]);
  expectNumber('For the same equation, find {m:c}. Type only the number.', examCubic[2], [5 + 4]);
  expectNumber('<b>(c)</b> [2 marks] For the same equation, find {m:alpha^2+beta^2+gamma^2}', total(examCubic, (r) => power(r, 2)), [2]);
  // 2x^4 - 8x^3 + 3x^2 + 7x - 5
  const examQuartic = P(2, -8, 3, 7, -5);
  expectNumber('Write down {m:alpha+beta+gamma+delta}', total(examQuartic, (r) => r), [-4]);
  expectNumber('<b>(b)</b> [2 marks] For the same equation, find {m:alpha^2+beta^2+gamma^2+delta^2}', total(examQuartic, (r) => power(r, 2)), [16 + 3, 16 - 3 / 2]);
  // x^2 - 8x + k with alpha^2 + beta^2 = 40: k = 12, and the roots 2 and 6 are 4 apart
  assert.ok(near(total(P(1, -8, 12), (r) => power(r, 2)), 40));
  expectNumber('and {m:alpha^2+beta^2=40}. Find {m:k}', allProduct(P(1, -8, 12)), [(64 - 40), (64 + 40) / 2]);
  const gap = rootsOf(P(1, -8, 12)).map((root) => root.re);
  expectNumber('For {m:k=12}, find the positive difference', Math.abs(gap[0] - gap[1]), [16]);
});

test('every typed question was visited by an expectation above, and the check is not vacuous', () => {
  const missed = typed.filter((question) => !covered.has(question)).map((question) => plain(question.text).slice(0, 70));
  assert.deepEqual(missed, []);
  assert.ok(covered.size >= 70, `${covered.size} typed questions were checked`);
});

test('no wrong answer with its own message is also a right answer, and every message says something', () => {
  const clashes = [];
  for (const question of typed) {
    for (const wrong of question.wrongs) {
      if (matches(wrong.value, question.keys, question.mode)) clashes.push(`"${wrong.value}" is also right for ${question.keys.join(' ; ')}`);
      assert.ok(plain(wrong.message).length > 25, `message for ${wrong.value} is too short`);
    }
  }
  assert.deepEqual(clashes, []);
  const withMessages = typed.filter((question) => question.wrongs.length > 0).length;
  assert.ok(withMessages >= typed.length - 4, `${withMessages} of ${typed.length} typed questions have wrong-answer messages`);
});

test('every accepted answer is accepted by the checker, in value mode, and a fraction is accepted as a decimal', () => {
  const rejected = [];
  for (const question of typed) for (const key of question.keys) if (!matches(key, question.keys, question.mode)) rejected.push(key);
  assert.deepEqual(rejected, []);
  assert.deepEqual([...new Set(typed.map((question) => question.mode))], ['value']);
  assert.doesNotMatch(SOURCE, /data-mode="(?:matrix|exact|complex|modarg)"/, 'only plain number answers on this page');
  assert.ok(matches('3.5', ['7/2'], 'value'));
  assert.ok(matches('-1.5', ['-3/2'], 'value'));
});

// ---- the multiple-choice questions: each claim is tested on the numbers ----
const optionsOf = (question) => [...question.block.matchAll(/<li data-(correct|why="[^"]*")>([\s\S]*?)<\/li>/g)].map((found) => ({ correct: found[1] === 'correct', text: found[2], why: found[1] === 'correct' ? '' : found[1].slice(5, -1) }));
const mathOf = (optionText) => /^It is \{m:([^{}]+)\}$/.exec(optionText)?.[1];
/** Read a polynomial written as {m:...} (digits, one letter, powers, + and -, optionally "=0") into coefficients, highest power first. */
function polynomialOf(source, variable = 'x') {
  const terms = source.replace(/=0$/, '').replace(/\s+/g, '').replace(/-/g, '+-').split('+').filter(Boolean);
  const byPower = new Map();
  for (const term of terms) {
    const parsed = new RegExp(`^(-?)(\\d*)(${variable}?)(?:\\^(\\d+))?$`).exec(term);
    assert.ok(parsed, `cannot read the term ${term}`);
    const [, sign, digits, letter, exponent] = parsed;
    const exponentValue = letter ? Number(exponent ?? 1) : 0;
    byPower.set(exponentValue, (byPower.get(exponentValue) ?? 0) + (sign ? -1 : 1) * (digits === '' ? 1 : Number(digits)));
  }
  const top = Math.max(...byPower.keys());
  return Array.from({ length: top + 1 }, (_, i) => byPower.get(top - i) ?? 0);
}
/** The same variable letters as the page writes them, so a written expression can be evaluated with names. */
const withNames = (source) => source.replace(/alpha/g, 'A').replace(/beta/g, 'B').replace(/gamma/g, 'G');
const SAMPLES = [{ A: c(1.3, 0.7), B: c(-0.4, 2.1), G: c(2.2, -1.1) }, { A: c(0.6, 0.3), B: c(1.9, -0.8), G: c(-1.2, 0.5) }, { A: c(-2, 1), B: c(0.5, 0.5), G: c(1, 3) }];

test('the options of the multiple-choice questions are true or false for the numbers, as the question says', () => {
  const options = (...fragments) => optionsOf(find(...fragments));
  const only = (list, test2) => { const flags = list.map(test2); assert.deepEqual(flags, list.map((option) => option.correct), 'exactly the option marked right passes'); };
  // sum 3 and product -2
  only(options('Which equation has roots with sum'), (option) => { const p = polynomialOf(mathOf(option.text)); return p.length === 3 && p[0] === 1 && near(-p[1], 3) && near(p[2], -2); });
  // squares: alpha^2 + beta^2, and alpha^2 + beta^2 + gamma^2
  const squares = (size, option) => SAMPLES.every((sample) => { const claimed = evaluate(withNames(mathOf(option.text)), sample); const names = ['A', 'B', 'G'].slice(0, size); return same(claimed, names.reduce((running, name) => add(running, power(sample[name], 2)), c(0))); });
  only(options('Which expression equals {m:alpha^2+beta^2}?'), (option) => squares(2, option));
  only(options('Which expression equals {m:alpha^2+beta^2+gamma^2}?'), (option) => squares(3, option));
  // the equation with roots alpha + 2 and beta + 2, where alpha and beta are the roots of x^2-6x+7
  const shifted = rootsOf(P(1, -6, 7)).map((root) => add(root, c(2)));
  only(options('Which equation has the roots {m:alpha+2} and {m:beta+2}?'), (option) => shifted.every((root) => same(polyValue(polynomialOf(mathOf(option.text)), root), c(0))));
  // the equation with roots 1/alpha and 1/beta
  const reciprocals = rootsOf(P(1, -6, 4)).map((root) => div(c(1), root));
  only(options('Which equation has the roots {m:frac(1, alpha)} and {m:frac(1, beta)}?'), (option) => reciprocals.every((root) => same(polyValue(polynomialOf(mathOf(option.text)), root), c(0))));
  // 3x^3 - 2x^2 + 5x + 7: the sum and the product of the roots
  only(options('Which statement is true?'), (option) => { const [sum, product] = [...option.text.matchAll(/\{m:([^{}]+)\}/g)].map((found) => evaluate(found[1])); return near(sum.re, total(P(3, -2, 5, 7), (r) => r)) && near(product.re, allProduct(P(3, -2, 5, 7))); });
  // the monic cubic with e1 = 3, e2 = -2, e3 = 5
  only(options('Which is the monic cubic with these sums?'), (option) => { const p = polynomialOf(mathOf(option.text)); return near(symmetric(p, 1), 3) && near(symmetric(p, 2), -2) && near(symmetric(p, 3), 5); });
  // y = 2x + 1: the substitution must give x back, for every x
  only(options('Which substitution do you use in the old equation?'), (option) => [c(0.7), c(-1.4), c(3)].every((x) => same(evaluate(/^x=(.*)$/.exec(mathOf(option.text))[1], { y: add(scale(2, x), c(1)) }), x)));
  // a quartic with real coefficients and the roots 1+2i and -1+i: the four roots must be closed under conjugation
  const closedSet = (roots) => roots.every((root) => roots.some((other) => same(other, conj(root))));
  only(options('Which could be its other two roots?'), (option) => { const found = [...option.text.matchAll(/\{m:([^{}]+)\}/g)].map((hit) => evaluate(hit[1])); return found.length === 2 && closedSet([c(1, 2), c(-1, 1), ...found]); });
  // a cubic with the roots 2 and 1+i
  only(options('What is its third root?'), (option) => closedSet([c(2), c(1, 1), evaluate(mathOf(option.text))]));
});

test('the claims in the spot-the-mistake questions and their reasons are true on the numbers', () => {
  // Ana: 2x^2-5x+3 has the roots 1 and 3/2, so the sum is 5/2 (positive), which is -b/a
  assert.ok(sameSet(rootsOf(P(2, -5, 3)), [c(1), c(1.5)]));
  assert.ok(near(total(P(2, -5, 3), (r) => r), 5 / 2));
  // Ben: x^2-4x+1: alpha^2 + beta^2 = 14, not 16; and for the roots 1 and 3 the squares add to 10 while the sum squared is 16 and 16 + 2 = 18
  assert.ok(near(total(P(1, -4, 1), (r) => power(r, 2)), 14));
  assert.ok(1 + 9 === 10 && (1 + 3) ** 2 === 16);
  // Cara: 2x^2+3x-4 divided by 2 is x^2 + 3/2 x - 2, and the product is -2
  assert.ok(near(allProduct(P(2, 3, -4)), -2));
  // Dev: doubling the roots of x^2-5x+3 gives sum 10 and product 12
  assert.ok(near(total(P(1, -5, 3), (r) => scale(2, r)), 10) && near(allProduct(P(1, -5, 3), (r) => scale(2, r)), 12));
  // Eve: x^3-4x^2+x+6 has the roots -1, 2 and 3, with product -6
  assert.ok(sameSet(rootsOf(P(1, -4, 1, 6)), [c(-1), c(2), c(3)]));
  assert.ok(near(allProduct(P(1, -4, 1, 6)), -6));
  // Finn: the roots 1, 2, 3 have reciprocals adding to 11/6, not 1/6 and not 3/6
  assert.ok(near(1 + 1 / 2 + 1 / 3, 11 / 6) && near(1 / (1 + 2 + 3), 1 / 6) && near(3 / (1 + 2 + 3), 1 / 2));
  assert.ok(near(total(P(1, -6, 11, -6), (r) => div(c(1), r)), 11 / 6));
  // Gia: roots alpha + 2 of x^2-6x+7: x = y - 2 gives y^2 - 10y + 23, and the old root 3 gives 5, 5 - 2 = 3 and 5 + 2 = 7
  assert.deepEqual(polyFromRoots(rootsOf(P(1, -6, 7)).map((root) => add(root, c(2)))).map((x) => Math.round(x)), [1, -10, 23]);
  assert.ok(3 + 2 === 5 && 5 - 2 === 3 && 5 + 2 === 7);
  // Hal: x^4+8x^2+16x+20 has the roots 1 +- 3i and -1 +- i, and the squares add to -16 (the worked example, x^4+3x^2+6x+10, adds to -6)
  const halRoots = rootsOf(P(1, 0, 8, 16, 20));
  assert.ok(sameSet(halRoots, [c(1, 3), c(1, -3), c(-1, 1), c(-1, -1)]));
  assert.ok(near(total(P(1, 0, 8, 16, 20), (r) => power(r, 2)), -16));
  assert.ok(same(power(c(1, 3), 2), c(-8, 6)));
});

// ---- arithmetic written anywhere on the page ----
function evaluate(source, variables = {}) {
  const text = source.replace(/\s+/g, '');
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
const lettersOf = (source) => new Set([...source.replace(/frac|sqrt/g, '')].filter((ch) => /[a-z]/.test(ch) && ch !== 'i'));

test('every equation written in {m:...} on the page is true: numbers added up again, and identities in z tried at several values', () => {
  const POINTS = [c(1.3, 0.7), c(-0.4, 2.1), c(2.2, -1.1), c(0.6, 0.3)];
  let numbers = 0;
  let identities = 0;
  const bad = [];
  // the questions in "Spot the mistake" quote working that is wrong on purpose; each wrong step is tested in the next test
  const checkedText = SOURCE.replace(/<h2>Spot the mistake<\/h2>[\s\S]*?<\/section>/, (section) => section.replace(/<p class="qtext">[\s\S]*?<\/p>/g, ''));
  for (const found of checkedText.matchAll(/\{m:([^{}]*)\}/g)) {
    const expression = decode(found[1]).replace(/alpha/g, 'A').replace(/beta/g, 'B').replace(/gamma/g, 'G').replace(/delta/g, 'D');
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
  for (const heading of ['Warm-up: what do you remember?', 'Flip it: from the sums and products back to the equation', 'Spot the mistake', 'Check your knowledge: mixed review', 'Exam style', 'Why it works', 'Common traps', 'I can&hellip;']) {
    assert.ok(SOURCE.includes(`<h2>${heading}</h2>`), heading);
  }
  const spot = SOURCE.split('<h2>Spot the mistake</h2>')[1].split('</section>')[0];
  assert.ok((spot.match(/<div class="q"/g) ?? []).length >= 6, 'six spot-the-mistake questions');
  assert.equal((spot.match(/data-type="mc"/g) ?? []).length, (spot.match(/<div class="q"/g) ?? []).length);
  const mixed = SOURCE.split('<h2>Check your knowledge: mixed review</h2>')[1].split('</section>')[0];
  assert.ok((mixed.match(/<div class="q"/g) ?? []).length >= 10, 'ten mixed-review questions');
  const flip = SOURCE.split('<h2>Check your knowledge: flip it</h2>')[1].split('</section>')[0];
  assert.ok((flip.match(/<div class="q"/g) ?? []).length >= 6, 'six flip-it questions');
  assert.ok(typed.length >= 55 && choices.length >= 15 && written.length >= 1, `${typed.length} typed, ${choices.length} multiple-choice, ${written.length} written`);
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
  const typedParts = parts.filter((part) => /<b>\(([a-z])\)<\/b>/.test(part.text));
  const letters = typedParts.map((part) => /<b>\(([a-z])\)<\/b>/.exec(part.text)[1]);
  letters.forEach((letter, index) => { if (index > 0 && letter !== 'a') assert.equal(letter.charCodeAt(0), letters[index - 1].charCodeAt(0) + 1, `part ${index}`); });
  for (const proof of parts.filter((part) => part.type === 'show')) {
    const solution = /<div class="solution">([\s\S]*?)<ul class="markscheme">/.exec(proof.block)[1];
    assert.match(plain(solution), /as required\.$/, 'a written model answer ends with its conclusion');
  }
});

test('the page names the boards and the calculator advice, links nowhere outside the site, and is plain ASCII', () => {
  assert.match(SOURCE, /Which exam boards need this\?<\/b> Every board: AQA, Edexcel, OCR A and OCR MEI/);
  assert.match(SOURCE, /<b>Calculator or by hand\?<\/b>/);
  assert.deepEqual(SOURCE.match(/href="https?:/g) ?? [], []);
  assert.doesNotMatch(SOURCE, /data-say|<iframe|<script/);
  // eslint-disable-next-line no-control-regex
  assert.doesNotMatch(SOURCE, /[^\x00-\x7f]/, 'only ASCII characters; use entities');
  assert.doesNotMatch(SOURCE, /\{fig:/, 'no figure in this topic');
});

test('the first Key box links the topics the page builds on, and each exists', () => {
  const firstKey = /<div class="key">([\s\S]*?)<\/div>/.exec(SOURCE)[1];
  const links = [...firstKey.matchAll(/href="([^"]+)"/g)].map((found) => found[1]);
  assert.deepEqual(links, ['../a-level/polynomials.html', 'complex-equations.html']);
  for (const link of links) {
    const folder = link.startsWith('../a-level/') ? join(ROOT, 'src', 'pages', 'courses', 'a-level') : join(ROOT, 'src', 'pages', 'courses', 'further-pure');
    assert.ok(readFileSync(join(folder, link.split('/').pop()), 'utf8').length > 0, link);
  }
});

test('a How to type box comes before the first typed question of the first check set, and every "Type it like" example is kept on one line', () => {
  const boxAt = SOURCE.indexOf('id="how-to-type"');
  const firstCheckSet = SOURCE.indexOf('<h2>Check your knowledge: sum and product of quadratic roots');
  assert.ok(boxAt > firstCheckSet && boxAt < SOURCE.indexOf('<div class="q"', firstCheckSet), 'the box comes first in the first check set');
  for (const found of SOURCE.matchAll(/<span class="typed">([^<]*)<\/span>/g)) assert.doesNotMatch(found[1], /\n/);
  const box = /id="how-to-type">([\s\S]*?)<\/div>/.exec(SOURCE)[1];
  assert.ok((box.match(/<li>/g) ?? []).length >= 3 && (box.match(/<li>/g) ?? []).length <= 6, 'a short bulleted list');
  // a question with a fraction answer says how to type a fraction
  for (const question of typed.filter((entry) => entry.keys[0].includes('/'))) assert.match(question.text, /Type a fraction like <span class="typed">3\/4<\/span>, or a decimal\./, `${plain(question.text).slice(0, 40)}: says how to type a fraction`);
});

test('the page covers the syllabus row (quadratics to quartics, symmetric expressions, a new equation by substitution) and leaves the later topics alone', () => {
  const words = plain(SOURCE);
  for (const word of ['sum of the products', 'quadratic', 'cubic', 'quartic', 'symmetric', 'substitution', 'not real', 'without solving']) assert.ok(words.includes(word), word);
  // every question text is about a polynomial, so the other topics' words stay out of the questions
  assert.doesNotMatch(words, /modulus/i);
  assert.doesNotMatch(SOURCE, /data-why="[^"]*\{m:/, 'every data-why is plain words, with no maths markup');
  // the page names the next topics it feeds, and every one of them is in the topic graph
  assert.match(words, /Eigenvalues and eigenvectors/);
});
