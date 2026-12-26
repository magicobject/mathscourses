// Checks for the Further Pure page "Further complex loci and transformations" (src/pages/courses/further-pure/further-loci-transformations.html).
//
// Every typed answer is worked out again here, and never read from the page's own working. The tools below are numerical:
//   - complex numbers are a small calculator written for this file (add, multiply, divide, modulus, argument);
//   - a map is applied to sample points of a locus, and the image is FITTED: a circle through three of the mapped points (checked on two
//     more), or a straight line if the three are in one straight line. Its centre, radius, gradient and intercept are read from the fit;
//   - a locus |z - p| = lambda |z - q| is found by bisection on the line through p and q (its two ends), and checked at more points;
//   - a locus arg((z - p)/(z - q)) = theta is found by bisection on the imaginary axis, and the circle through p, q and that point is fitted;
//   - the square root of a number is found from its modulus and half its argument, and squared again to check;
//   - an area is found by adding up small pieces (the area of a region mapped by w = z^2 uses |2z|^2 as the scale factor);
//   - each named slip (i squared taken as +1, a shift left out, a diameter for a radius, a centre for a radius ...) is written out here as
//     its own number, and must be what the wrong answer in the page says it is. No wrong answer is also a right answer, and every
//     message gives the value it produces.
// Every multiple-choice question has exactly one true option, written first (the page shuffles them), no two options are the same, the
// correct option is neither the longest nor (in more than 20% of the questions) the strict shortest, every claim in "Spot the mistake" is
// tested with numbers, and every worked example, faded blank and show-that part is tested with numbers.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { matches } from '../public/js/book-answer.mjs';
import { expandMath } from '../scripts/book-math.mjs';
import { readComplexAnswer } from '../public/js/book-answer-complex.mjs';
import { assessModArg, readModArg, readModArgSettings } from '../public/js/book-answer-modarg.mjs';
import {
  FIGURES, INVERSE_CIRCLE_THROUGH_ORIGIN, INVERSE_CIRCLE, MOBIUS_START, mobiusStage, RING_PART, ringPartEdge, ringPartImage, circlePoint, SHIFT_TURN, INVERSE_LINE, APOLLONIUS, ARC, SEMICIRCLE, SMALL_ARC, SQUARE, squareImageHeight, QUESTION_CIRCLE, QUESTION_PARABOLA, questionParabolaHeight,
} from '../src/book/further/figures/further-loci-transformations.mjs';
import { withoutPushIt } from './support/further-push-it.mjs';

const ROOT = join(import.meta.dirname, '..');
const SOURCE = withoutPushIt(readFileSync(join(ROOT, 'src', 'pages', 'courses', 'further-pure', 'further-loci-transformations.html'), 'utf8')); // the optional "Push it!" questions are checked in further-push-it.test.mjs

const ENTITIES = { quot: '"', lt: '<', gt: '>', amp: '&', minus: '-', rsquo: "'", ldquo: '"', rdquo: '"', hellip: '...', ouml: 'o' };
const decode = (text) => text.replace(/&([a-z]+);/gi, (whole, name) => ENTITIES[name] ?? whole);
const plain = (text) => text.replace(/<\/?[a-z][^>]*>/gi, ' ').replace(/\s+/g, ' ').trim();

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
      asks: read('data-asks'),
      marks: read('data-marks') === undefined ? undefined : Number(read('data-marks')),
      keys: (read('data-answers') ?? '').split(';').map((entry) => entry.trim()).filter(Boolean),
      wrongs: [...(/<ul class="wrong">([\s\S]*?)<\/ul>/.exec(block)?.[1] ?? '').matchAll(/<li data-if="([^"]*)">([\s\S]*?)<\/li>/g)].map((found) => ({ values: decode(found[1]).split(';').map((value) => value.trim()).filter(Boolean), message: plain(found[2]), html: found[2] })),
      text: /<p class="qtext">([\s\S]*?)<\/p>/.exec(block)?.[1] ?? '',
      options: [...(/<ul class="options">([\s\S]*?)<\/ul>/.exec(block)?.[1] ?? '').matchAll(/<li( data-correct| data-why="([^"]*)")?>([\s\S]*?)<\/li>/g)].map((found) => ({ isCorrect: found[1] === ' data-correct', why: found[2], html: found[3] })),
      ladderSteps: (/<ol class="ladder">([\s\S]*?)<\/ol>/.exec(block)?.[1].match(/<li>/g) ?? []).length,
    };
  });
});
/** The text a student sees: the maths shorthand drawn as MathML, then the tags taken away. */
const renderedText = (html) => decode(plain(expandMath(html)));
const typed = QUESTIONS.filter((question) => question.type === undefined);
const choices = QUESTIONS.filter((question) => question.type === 'mc');
const written = QUESTIONS.filter((question) => question.type === 'show');

const readableText = (question) => plain(question.text.replace(/<span class="typed">[^<]*<\/span>/g, 'TYPED')).replace(/^(?:\([a-d]\) )?(?:\[\d+ marks?\] )?/, '');
const findIn = (headingStart, ...fragments) => {
  const hits = QUESTIONS.filter((question) => question.heading.startsWith(headingStart) && fragments.every((fragment) => readableText(question).includes(fragment)));
  assert.equal(hits.length, 1, `exactly one question in "${headingStart}" contains ${fragments.join(' + ')} (found ${hits.length})`);
  return hits[0];
};
const find = (...fragments) => findIn('', ...fragments);

const HEADINGS = {
  warm: 'Warm-up',
  shift: 'Check your knowledge: maps of the form {m:w=a z+b}',
  inverse: 'Check your knowledge: the map {m:w=frac(1, z)}',
  mobius: 'Check your knowledge: maps of the form',
  loci: 'Check your knowledge: circles and arcs in the z-plane',
  square: 'Check your knowledge: the map {m:w=z^2}',
  prove: 'Check your knowledge: prove it',
  flip: 'Check your knowledge: flip it',
  mixed: 'Check your knowledge: mixed review',
  reading: 'Check your knowledge: reading a figure',
  exam: 'Exam style',
};

// ---- a small complex-number calculator (it shares nothing with the book's answer checker, which is used only to READ the keys) ----
const { sin, cos, sqrt, hypot, abs, atan2, PI } = Math;
const c = (re, im = 0) => ({ re, im });
const add = (p, q) => c(p.re + q.re, p.im + q.im);
const sub = (p, q) => c(p.re - q.re, p.im - q.im);
const mul = (p, q) => c(p.re * q.re - p.im * q.im, p.re * q.im + p.im * q.re);
const div = (p, q) => { const size = q.re * q.re + q.im * q.im; return c((p.re * q.re + p.im * q.im) / size, (p.im * q.re - p.re * q.im) / size); };
const scale = (p, factor) => c(p.re * factor, p.im * factor);
const conj = (p) => c(p.re, -p.im);
const neg = (p) => c(-p.re, -p.im);
const modulus = (p) => hypot(p.re, p.im);
const argument = (p) => atan2(p.im, p.re);
const polar = (radius, angle) => c(radius * cos(angle), radius * sin(angle));
const near = (a, b, tolerance = 1e-9) => abs(a - b) <= tolerance * (1 + abs(a) + abs(b));
const same = (p, q, tolerance = 1e-9) => near(p.re, q.re, tolerance) && near(p.im, q.im, tolerance);
/** What a slip gives when i squared is taken as +1 instead of -1. */
const multiplyWithIsquaredPlusOne = (p, q) => c(p.re * q.re + p.im * q.im, p.re * q.im + p.im * q.re);
/** What a slip gives when the term in i squared is left out. */
const multiplyWithoutIsquaredTerm = (p, q) => c(p.re * q.re, p.re * q.im + p.im * q.re);
const turnsApart = (angle, other) => { const difference = ((angle - other) % (2 * PI) + 3 * PI) % (2 * PI) - PI; return abs(difference); };
function bisect(fn, lo, hi) {
  let low = lo;
  let high = hi;
  const lowSign = Math.sign(fn(low));
  assert.notEqual(lowSign, 0, 'the end of the range is not already a root');
  assert.notEqual(Math.sign(fn(high)), lowSign, `the function changes sign between ${lo} and ${hi}`);
  for (let step = 0; step < 200; step += 1) {
    const middle = (low + high) / 2;
    if (Math.sign(fn(middle)) === lowSign) low = middle; else high = middle;
  }
  return (low + high) / 2;
}

// ---- the maps ----
const affine = (a, b) => (z) => add(mul(a, z), b);
const reciprocal = (z) => div(c(1), z);
const mobius = (a, b, cc, d) => (z) => div(add(mul(c(a), z), c(b)), add(mul(c(cc), z), c(d)));
const squaring = (z) => mul(z, z);

// ---- fitting the image of a circle or a line ----
function circleThrough(p, q, r) {
  const d = 2 * (p.re * (q.im - r.im) + q.re * (r.im - p.im) + r.re * (p.im - q.im));
  if (abs(d) <= 1e-9 * modulus(sub(p, q)) * modulus(sub(q, r))) return null;
  const sizes = [p, q, r].map((point) => point.re * point.re + point.im * point.im);
  const centre = c(
    (sizes[0] * (q.im - r.im) + sizes[1] * (r.im - p.im) + sizes[2] * (p.im - q.im)) / d,
    (sizes[0] * (r.re - q.re) + sizes[1] * (p.re - r.re) + sizes[2] * (q.re - p.re)) / d,
  );
  return { centre, radius: modulus(sub(p, centre)) };
}
/** The shape through the mapped points: a circle {centre, radius}, or a line {line: true, from, to}. Two more points must agree. */
function shapeThrough(images) {
  const [first, second, third, ...others] = images;
  const circle = circleThrough(first, second, third);
  if (circle === null) {
    const direction = sub(second, first);
    for (const other of [third, ...others]) assert.ok(abs(direction.re * (other.im - first.im) - direction.im * (other.re - first.re)) < 1e-7 * (1 + modulus(direction) * modulus(sub(other, first))), 'the image is a straight line');
    return { line: true, from: first, to: second, gradient: (second.im - first.im) / (second.re - first.re) };
  }
  for (const other of others) assert.ok(near(modulus(sub(other, circle.centre)), circle.radius, 1e-7), 'the image is a circle');
  return circle;
}
const circleSamples = (centre, radius) => [0.4, 2.3, 3.4, 4.6, 5.9].map((angle) => add(centre, polar(radius, angle)));
const lineSamples = (point, direction) => [-7.3, 0.9, 2.6, 4.1, 6.8].map((step) => add(point, scale(direction, step)));
const imageOfCircle = (map, centre, radius) => shapeThrough(circleSamples(centre, radius).map(map));
const imageOfLine = (map, point, direction) => shapeThrough(lineSamples(point, direction).map(map));
const circleImageIsCircleThroughOrigin = (shape) => !shape.line && near(modulus(shape.centre), shape.radius, 1e-9);

// ---- loci ----
/** |z - p| = lambda |z - q| (lambda is not 1): its two ends on the line pq are found by bisection, and four more points are checked. */
function apolloniusCircle(p, lambda, q) {
  const along = (t) => add(q, scale(sub(p, q), t));
  const miss = (t) => abs(t - 1) - lambda * abs(t);
  const roots = [];
  for (let t = -60; t < 60; t += 0.01) if (Math.sign(miss(t)) !== Math.sign(miss(t + 0.01)) && miss(t) !== 0) roots.push(bisect(miss, t, t + 0.01));
  assert.equal(roots.length, 2, 'two ends of the diameter');
  const [first, second] = roots.map(along);
  const centre = scale(add(first, second), 1 / 2);
  const radius = modulus(sub(first, second)) / 2;
  for (const angle of [0.7, 1.9, 3.3, 5.2]) {
    const z = add(centre, polar(radius, angle));
    assert.ok(near(modulus(sub(z, p)), lambda * modulus(sub(z, q)), 1e-9), 'the points of the circle obey the rule');
  }
  return { centre, radius, ends: [first, second] };
}
/** arg((z - p)/(z - q)) = theta for p = a and q = -a (a real): the point iy on the arc is found by bisection, and the circle through p, q and iy is fitted. */
function arcCircle(a, theta) {
  const p = c(a);
  const q = c(-a);
  const height = bisect((y) => argument(div(sub(c(0, y), p), sub(c(0, y), q))) - theta, 1e-6, 1e6);
  const circle = circleThrough(p, q, c(0, height));
  assert.ok(circle !== null, 'a circle');
  return { ...circle, height };
}
/** The square root with the positive real part (or the positive imaginary part if the real part is 0), found from the modulus and half the argument. */
function principalRoot(z) {
  const root = polar(sqrt(modulus(z)), argument(z) / 2);
  assert.ok(same(squaring(root), z, 1e-9), 'the root squares back');
  return root;
}
/** The area of the image of {z: |z| <= radius, 0 <= arg z <= angle} under w = z^2: the sum of |2z|^2 over small pieces of the region. */
function areaOfSquaredSector(radius, angle) {
  const steps = 1000;
  let total = 0;
  for (let i = 0; i < steps; i += 1) for (let j = 0; j < 40; j += 1) {
    const r = ((i + 0.5) * radius) / steps;
    total += (4 * r * r) * r * (radius / steps) * (angle / 40);
  }
  return total;
}

// ---- reading the keys ----
const valueOfKey = (key) => {
  const found = /^(-?)(\d*(?:\.\d+)?)(?:sqrt\((\d+)\))?(pi)?(?:\/(\d+(?:\.\d+)?))?$/.exec(key.trim());
  assert.ok(found, `a readable number: ${key}`);
  const coefficient = found[2] === '' ? 1 : Number(found[2]);
  assert.ok(found[2] !== '' || found[3] !== undefined || found[4] !== undefined, `a number, not nothing: ${key}`);
  const value = (coefficient * (found[3] === undefined ? 1 : sqrt(Number(found[3]))) * (found[4] === undefined ? 1 : PI)) / (found[5] === undefined ? 1 : Number(found[5]));
  return found[1] === '-' ? -value : value;
};
const complexOfKey = (key) => { const read = readComplexAnswer(key); assert.ok(read.ok && read.values.length === 1, `one readable complex number: ${key}`); return c(read.values[0].re, read.values[0].im); };
const isDecimalKey = (key) => key.includes('.');
const farFromRoundingEdge = (value) => abs(((abs(value) * 1000) % 1) - 0.5) > 0.05;
const numbersIn = (key) => key.match(/\d+\/\d+|\d+(?:\.\d+)?/g) ?? [];
const mentionsValue = (message, wrongKey) => numbersIn(wrongKey).every((found) => {
  const fraction = /^(\d+)\/(\d+)$/.exec(found);
  return message.includes(found) || (fraction !== null && message.includes(`frac(${fraction[1]}, ${fraction[2]})`));
});
const wrongFor = (question, wrongKey) => question.wrongs.find((wrong) => wrong.values.includes(wrongKey));
const covered = new Set();

// ---- the table: every typed question, its true answer, and every named slip ----
const CHECKS = [];
const check = (mode, within, fragments, truth, slips = {}) => CHECKS.push({ mode, within, fragments: [].concat(fragments), truth, slips });
const number = (within, fragments, truth, slips) => check('value', within, fragments, truth, slips);
const exactNumber = (within, fragments, truth, slips) => check('exact', within, fragments, truth, slips);
const complexNumber = (within, fragments, truth, slips) => check('complex', within, fragments, truth, slips);
const angle = (within, fragments, truth, slips) => check('modarg', within, fragments, truth, slips);

// warm-up
complexNumber(HEADINGS.warm, '(3+2i)(1-i)', () => mul(c(3, 2), c(1, -1)), { '1-i': () => multiplyWithIsquaredPlusOne(c(3, 2), c(1, -1)), '3-i': () => multiplyWithoutIsquaredTerm(c(3, 2), c(1, -1)) });
complexNumber(HEADINGS.warm, 'abs(z+3-2i)=5', () => neg(c(3, -2)), { '3-2i': () => c(3, -2), '-3-2i': () => c(-3, -2) });
const warmCircle = (() => {
  const F = (x, y) => x * x + y * y - 6 * x + 8 * y - 11;
  const roots = (y) => { const half = sqrt(9 - (y * y + 8 * y - 11)); return [3 - half, 3 + half]; };
  for (const y of [0, -4, -9]) for (const x of roots(y)) assert.ok(abs(F(x, y)) < 1e-9, 'a point of the curve');
  return circleThrough(c(roots(0)[1], 0), c(roots(-4)[1], -4), c(roots(-4)[0], -4));
})();
number(HEADINGS.warm, 'x^2+y^2-6x+8y=11', () => warmCircle.radius, { 36: () => warmCircle.radius ** 2, 'sqrt(11)': () => sqrt(11) });
number(HEADINGS.warm, 'frac(1, 2+i)', () => div(c(1), c(2, 1)).re, { '1/2': () => 1 / 2, '1/5': () => abs(div(c(1), c(2, 1)).im) });
number(HEADINGS.warm, 'abs(-5+12i)', () => modulus(c(-5, 12)), { 169: () => -5 * -5 + 12 * 12, 7: () => -5 + 12 });
angle(HEADINGS.warm, 'Find the argument of', () => argument(c(3, -3)), { 'pi/4': () => PI / 4, '3pi/4': () => argument(c(-3, 3)) });
// lesson 1
complexNumber(HEADINGS.shift, 'w=(2-i)z+3', () => affine(c(2, -1), c(3))(c(4, -1)), { '12-6i': () => add(multiplyWithIsquaredPlusOne(c(2, -1), c(4, -1)), c(3)), '7-6i': () => mul(c(2, -1), c(4, -1)) });
number(HEADINGS.shift, 'w=(3-4i)z+2i', () => { const map = affine(c(3, -4), c(0, 2)); return modulus(sub(map(c(1)), map(c(0)))); }, { 25: () => 3 * 3 + 4 * 4, 7: () => 3 + 4 });
angle(HEADINGS.shift, 'w=(-1+i)z+5', () => argument(sub(affine(c(-1, 1), c(5))(c(1)), affine(c(-1, 1), c(5))(c(0)))), { '-pi/4': () => Math.atan(1 / -1), 'pi/4': () => Math.atan(1) });
complexNumber(HEADINGS.shift, 'abs(z-1+2i)=3', () => imageOfCircle(affine(c(4), c(0, 1)), c(1, -2), 3).centre, { '-4+9i': () => affine(c(4), c(0, 1))(c(-1, 2)), '4-8i': () => mul(c(4), c(1, -2)) });
number(HEADINGS.shift, 'w=(1-i)z+5', () => imageOfCircle(affine(c(1, -1), c(5)), c(0), 2).radius, { 2: () => 2, 4: () => 2 * (1 * 1 + 1 * 1) });
number(HEADINGS.shift, 'y=2x', () => imageOfLine(affine(c(0, 1), c(0)), c(0), c(1, 2)).gradient, { 2: () => 2, '1/2': () => abs(imageOfLine(affine(c(0, 1), c(0)), c(0), c(1, 2)).gradient) });
complexNumber(HEADINGS.shift, 'w=2z-6+8i', () => { const g = (z) => sub(affine(c(2), c(-6, 8))(z), z); return neg(div(g(c(0)), sub(g(c(1)), g(c(0))))); }, { '3-4i': () => { const g = affine(c(2), c(-6, 8)); return neg(div(g(c(0)), sub(g(c(1)), g(c(0))))); }, '-6+8i': () => c(-6, 8) });
// lesson 2
number(HEADINGS.inverse, 'when {m:z=3-4i}', () => reciprocal(c(3, -4)).re, { '3/5': () => 3 / modulus(c(3, -4)), '4/25': () => abs(reciprocal(c(3, -4)).im) });
number(HEADINGS.inverse, 'abs(z)=5', () => imageOfCircle(reciprocal, c(0), 5).radius, { 5: () => 5, '1/25': () => 1 / 25 });
angle(HEADINGS.inverse, 'frac(2pi, 3)', () => argument(reciprocal(polar(2, (2 * PI) / 3))), { '2pi/3': () => (2 * PI) / 3, 'pi/3': () => PI - (2 * PI) / 3 });
number(HEADINGS.inverse, 'y=3x', () => imageOfLine(reciprocal, c(0), c(1, 3)).gradient, { 3: () => 3, '-1/3': () => -1 / 3 });
complexNumber(HEADINGS.inverse, 'x+y=1', () => imageOfLine(reciprocal, c(1), c(1, -1)).centre, { '1/2+i/2': () => conj(imageOfLine(reciprocal, c(1), c(1, -1)).centre), '1-i': () => scale(imageOfLine(reciprocal, c(1), c(1, -1)).centre, 2) });
complexNumber(HEADINGS.inverse, 'y=-2', () => imageOfLine(reciprocal, c(0, -2), c(1)).centre, { '-i/4': () => neg(imageOfLine(reciprocal, c(0, -2), c(1)).centre) });
number(HEADINGS.inverse, 'abs(z-4)=4', () => { const line = imageOfCircle(reciprocal, c(4), 4); assert.ok(line.line, 'a line'); assert.ok(near(line.from.re, line.to.re), 'a vertical line'); return line.from.re; }, { 8: () => 8, '1/4': () => 1 / 4 });
number(HEADINGS.inverse, 'abs(z-3)=1', () => imageOfCircle(reciprocal, c(3), 1).centre.re, { '1/3': () => 1 / 3, '3/4': () => 1 / 4 + 1 / 2 });
// lesson 3
number(HEADINGS.mobius, 'w=frac(2z+1, z-3)', () => mobius(2, 1, 1, -3)(c(1)).re, { '3/2': () => 3 / 2, '-2/3': () => -2 / 3 });
number(HEADINGS.mobius, 'w=frac(3z-1, z+2)', () => { const map = mobius(3, -1, 1, 2); assert.ok(modulus(map(c(-2 + 1e-9))) > 1e8, 'the image runs off to infinity there'); return -2; }, { 2: () => 2, '1/3': () => 1 / 3 });
number(HEADINGS.mobius, 'w=frac(2z+1, z+3)', () => mobius(2, 1, 1, 3)(c(1e9)).re, { '1/3': () => 1 / 3, '-3': () => -3 });
number(HEADINGS.mobius, 'z=frac(w+3, w-2)', () => bisect((x) => mobius(2, 3, 1, -1)(c(x)).re - 5, 1.0001, 100), { '3/8': () => 3 / 8, '8/7': () => (5 + 3) / (5 + 2) });
number(HEADINGS.mobius, '"Re"~z=3', () => imageOfLine(mobius(1, -1, 1, 1), c(3), c(0, 1)).radius, { '1/2': () => 2 * imageOfLine(mobius(1, -1, 1, 1), c(3), c(0, 1)).radius, '3/4': () => imageOfLine(mobius(1, -1, 1, 1), c(3), c(0, 1)).centre.re });
number(HEADINGS.mobius, 'abs(z+1)=5', () => imageOfCircle(mobius(2, 3, 1, 1), c(-1), 5).radius, { 5: () => 5, 2: () => imageOfCircle(mobius(2, 3, 1, 1), c(-1), 5).centre.re });
// lesson 4
number(HEADINGS.loci, '{m:abs(z-12)=3abs(z)} is a circle of radius', () => apolloniusCircle(c(12), 3, c(0)).radius, { 9: () => 2 * apolloniusCircle(c(12), 3, c(0)).radius, '3/2': () => modulus(apolloniusCircle(c(12), 3, c(0)).centre) });
complexNumber(HEADINGS.loci, 'abs(z-15)=4abs(z)', () => apolloniusCircle(c(15), 4, c(0)).centre, { 1: () => neg(apolloniusCircle(c(15), 4, c(0)).centre), '-5': () => apolloniusCircle(c(15), 4, c(0)).ends.find((end) => end.re < 0) });
number(HEADINGS.loci, 'w=frac(z+4, z-1)', () => imageOfCircle(mobius(1, 4, 1, -1), c(0), 2).radius, { '20/3': () => 2 * imageOfCircle(mobius(1, 4, 1, -1), c(0), 2).radius, '8/3': () => imageOfCircle(mobius(1, 4, 1, -1), c(0), 2).centre.re });
complexNumber(HEADINGS.loci, 'abs(z-9i)=2abs(z)', () => apolloniusCircle(c(0, 9), 2, c(0)).centre, { '3i': () => neg(apolloniusCircle(c(0, 9), 2, c(0)).centre), '-9i': () => apolloniusCircle(c(0, 9), 2, c(0)).ends.find((end) => end.im < 0) });
number(HEADINGS.loci, 'crosses the positive real axis', () => apolloniusCircle(c(10), 4, c(0)).ends.find((end) => end.re > 0).re, { '-10/3': () => apolloniusCircle(c(10), 4, c(0)).ends.find((end) => end.re < 0).re, '5/2': () => 10 / 4 });
// 4i and -4i are the points 4 and -4 turned through a right angle, so the radius is the one for 4 and -4
number(HEADINGS.loci, 'frac(pi, 2)} is a semicircle', () => arcCircle(4, PI / 2).radius, { 8: () => 2 * arcCircle(4, PI / 2).radius });
number(HEADINGS.loci, 'frac(pi, 4)} is an arc', () => arcCircle(3, PI / 4).radius, { 3: () => 3, 6: () => 6 });
// lesson 5
complexNumber(HEADINGS.square, 'z=2-3i', () => squaring(c(2, -3)), { '13-12i': () => multiplyWithIsquaredPlusOne(c(2, -3), c(2, -3)), '-5+12i': () => conj(squaring(c(2, -3))) });
number(HEADINGS.square, 'abs(z)=7', () => imageOfCircle(squaring, c(0), 7).radius, { 7: () => 7, 14: () => 2 * 7 });
angle(HEADINGS.square, 'frac(3pi, 4)', () => argument(squaring(polar(1, (3 * PI) / 4))), { '3pi/2': () => 2 * ((3 * PI) / 4), '3pi/8': () => (3 * PI) / 8 });
number(HEADINGS.square, '"Re"~z=5', () => Math.max(...[-3, -1, 0, 1, 3].map((y) => squaring(c(5, y)).re)), { 5: () => 5, 10: () => 2 * 5 });
number(HEADINGS.square, '"Im"~z=3', () => { const n = (x) => { const w = squaring(c(x, 3)); return w.im ** 2 / (w.re + 9); }; assert.ok(near(n(2.5), n(1.5), 1e-9), 'n is the same at every point'); return n(2.5); }, { 12: () => 4 * 3, 18: () => 2 * 3 * 3 });
complexNumber(HEADINGS.square, 'z^2=8+6i', () => principalRoot(c(8, 6)), { '-3-i': () => neg(principalRoot(c(8, 6))), '4+3i': () => c(8 / 2, 6 / 2) });
// flip it
complexNumber(HEADINGS.flip, 'z=0} to {m:1+i', () => sub(c(2, 3), c(1, 1)), { '2+3i': () => c(2, 3), '-1-2i': () => sub(c(1, 1), c(2, 3)) });
number(HEADINGS.flip, 'abs(z-1)=r', () => 15 / modulus(c(3, -4)), { 75: () => 15 * modulus(c(3, -4)), 15: () => 15 });
const radiusForP = (p) => apolloniusCircle(c(p), 2, c(0)).radius; // the radius is in proportion to p
number(HEADINGS.flip, 'is a circle of radius 8', () => 8 / radiusForP(1), { 6: () => (8 / 2) / radiusForP(1), 24: () => 16 / (1 - 1 / 3) });
number(HEADINGS.flip, 'abs(w)=3', () => imageOfCircle(mobius(1, 1, -1, 1), c(0), 3).radius, { '5/4': () => modulus(imageOfCircle(mobius(1, 1, -1, 1), c(0), 3).centre), 3: () => 3 });
number(HEADINGS.flip, 'w=2i z', () => 3 / (affine(c(0, 2), c(0))(c(1)).im), { 3: () => 3, 6: () => 3 * affine(c(0, 2), c(0))(c(1)).im });
// mixed review
complexNumber(HEADINGS.mixed, 'w=3i z-2', () => affine(c(0, 3), c(-2))(c(1, -1)), { '-5+3i': () => add(multiplyWithIsquaredPlusOne(c(0, 3), c(1, -1)), c(-2)), '3+3i': () => mul(c(0, 3), c(1, -1)) });
number(HEADINGS.mixed, 'y=-1', () => imageOfLine(reciprocal, c(0, -1), c(1)).radius, { 1: () => 2 * imageOfLine(reciprocal, c(0, -1), c(1)).radius, 2: () => 1 / imageOfLine(reciprocal, c(0, -1), c(1)).radius });
number(HEADINGS.mixed, 'w=frac(3z-2, z+1)', () => mobius(3, -2, 1, 1)(c(3)).re, { '7/2': () => mobius(3, -2, 1, -1)(c(3)).re, '4/7': () => 1 / mobius(3, -2, 1, 1)(c(3)).re });
number(HEADINGS.mixed, 'abs(z-2)=3abs(z+2)', () => apolloniusCircle(c(2), 3, c(-2)).radius, { 3: () => 2 * apolloniusCircle(c(2), 3, c(-2)).radius, '5/2': () => modulus(apolloniusCircle(c(2), 3, c(-2)).centre) });
complexNumber(HEADINGS.mixed, 'z=1-2i', () => squaring(c(1, -2)), { '5-4i': () => multiplyWithIsquaredPlusOne(c(1, -2), c(1, -2)), '-3+4i': () => conj(squaring(c(1, -2))) });
angle(HEADINGS.mixed, 'z=-3-3i', () => argument(squaring(c(-3, -3))), { '-3pi/2': () => 2 * argument(c(-3, -3)), '-3pi/8': () => argument(c(-3, -3)) / 2 });
number(HEADINGS.mixed, 'w=5+frac(3, z)', () => imageOfCircle((z) => add(c(5), div(c(3), z)), c(0), 6).radius, { 2: () => 6 / 3, 18: () => 3 * 6 });
// reading a figure
complexNumber(HEADINGS.reading, 'w=i z+3', () => imageOfCircle(affine(c(0, 1), c(3)), c(...QUESTION_CIRCLE.centre), QUESTION_CIRCLE.radius).centre, { '-1-2i': () => mul(c(0, 1), c(...QUESTION_CIRCLE.centre)), '4+2i': () => affine(c(0, 1), c(3))(c(2, -1)) });
number(HEADINGS.reading, 'Find {m:h}', () => bisect((h) => squaring(c(h)).re - QUESTION_PARABOLA.vertex, 0.01, 100), { 9: () => QUESTION_PARABOLA.vertex, 81: () => QUESTION_PARABOLA.vertex ** 2 });
// exam style
const examMap = affine(c(5, 12), c(18, -26));
complexNumber(HEADINGS.exam, 'Find the image of {m:z=1+i}', () => examMap(c(1, 1)), { '-7+17i': () => mul(c(5, 12), c(1, 1)), '35-9i': () => add(multiplyWithIsquaredPlusOne(c(5, 12), c(1, 1)), c(18, -26)) });
number(HEADINGS.exam, 'multiplies every length', () => modulus(sub(examMap(c(1)), examMap(c(0)))), { 169: () => 5 * 5 + 12 * 12, 17: () => 5 + 12 });
complexNumber(HEADINGS.exam, 'abs(z-2)=4', () => imageOfCircle(examMap, c(2), 4).centre, { '10+24i': () => mul(c(5, 12), c(2)), '-8+50i': () => sub(mul(c(5, 12), c(2)), c(18, -26)) });
number(HEADINGS.exam, 'imaginary part of', () => reciprocal(c(1, 2)).im, { '2/5': () => abs(reciprocal(c(1, 2)).im), '-2': () => -2 });
number(HEADINGS.exam, 'passes through the origin', () => { const line = imageOfCircle(reciprocal, c(6), 6); assert.ok(line.line && near(line.from.re, line.to.re), 'a vertical line'); return line.from.re; }, { 12: () => 12, '1/6': () => 1 / 6 });
angle(HEADINGS.exam, 'frac(3pi, 8)} goes', () => argument(reciprocal(polar(1, (3 * PI) / 8))), { '3pi/8': () => (3 * PI) / 8, '5pi/8': () => PI - (3 * PI) / 8 });
const examLocus = apolloniusCircle(c(-6), 2, c(3));
number(HEADINGS.exam, 'larger of their imaginary', () => bisect((y) => modulus(c(3 + 6, y)) - 2 * modulus(c(0, y)), 1e-6, 1e3), { 27: () => examLocus.radius ** 2 - 3 ** 2, 6: () => examLocus.radius });
complexNumber(HEADINGS.exam, 'frac(z-5, z+5)', () => arcCircle(5, (3 * PI) / 4).centre, { '5i': () => arcCircle(5, PI / 4).centre, 0: () => arcCircle(5, PI / 2).centre });
exactNumber(HEADINGS.exam, 'The region {m:R}', () => PI * examLocus.radius ** 2, { '6pi': () => PI * examLocus.radius, '12pi': () => 2 * PI * examLocus.radius });
complexNumber(HEADINGS.exam, 'z=3-2i', () => squaring(c(3, -2)), { '13-12i': () => multiplyWithIsquaredPlusOne(c(3, -2), c(3, -2)), '5+12i': () => conj(squaring(c(3, -2))) });
number(HEADINGS.exam, 'meets the line {m:u=12}', () => bisect((x) => squaring(c(x, 2)).re - 12, 1e-6, 100) * 2 * 2, { 256: () => 16 * (12 + 4), '8sqrt(3)': () => sqrt(16 * 12) });
exactNumber(HEADINGS.exam, 'The region {m:S}', () => areaOfSquaredSector(2, PI / 6), { 'pi/3': () => (1 / 2) * 2 * 2 * (PI / 6), '16pi/3': () => 4 * 4 * ((2 * PI) / 6) });

const readExpected = (mode, key) => (mode === 'complex' ? complexOfKey(key) : valueOfKey(key));
const expectedMatches = (mode, key, expected) => (mode === 'complex' ? same(complexOfKey(key), expected, 1e-9) : near(valueOfKey(key), expected, isDecimalKey(key) ? 5e-4 : 1e-5));
const modargSettings = readModArgSettings({ asks: 'argument' });

test('every typed question has a truth in the table, and the keys are that truth', () => {
  for (const item of CHECKS) {
    const question = findIn(item.within, ...item.fragments);
    assert.ok(!covered.has(question), `a question is checked twice: ${item.fragments.join(' + ')}`);
    covered.add(question);
    assert.ok(question.keys.length > 0, `${item.fragments[0]}: has keys`);
    assert.equal(question.mode, item.mode, `${item.fragments[0]}: marked by ${item.mode}`);
    const truth = item.truth();
    for (const key of question.keys) {
      if (item.mode === 'modarg') {
        assert.equal(question.asks, 'argument', `${item.fragments[0]}: asks for an argument`);
        const read = readModArg(key, modargSettings, true);
        assert.ok(read.ok && turnsApart(read.angle.base, truth) < 1e-9, `${item.fragments[0]}: key ${key} is ${truth}`);
        assert.ok(truth > -PI + 1e-9 && truth <= PI + 1e-9, `${item.fragments[0]}: the key is in the principal range`);
        continue;
      }
      assert.ok(expectedMatches(item.mode, key, truth), `${item.fragments[0]}: key ${key} is ${JSON.stringify(truth)}`);
      if (isDecimalKey(key)) assert.ok(farFromRoundingEdge(readExpected(item.mode, key).re ?? readExpected(item.mode, key)) || key.split('.')[1].replace(/\D/g, '').length <= 2, `${item.fragments[0]}: ${key} is too near a rounding edge`);
    }
    assert.equal(matches(question.keys[0], question.keys, item.mode, '', item.mode === 'modarg' ? modargSettings : {}), true, `${item.fragments[0]}: the key is accepted`);
  }
  assert.equal(covered.size, typed.length, 'every typed question is in the table');
});

test('every wrong answer is a named slip with its own value, never also a right answer', () => {
  for (const item of CHECKS) {
    const question = findIn(item.within, ...item.fragments);
    const truth = item.truth();
    assert.equal(question.wrongs.length, Object.keys(item.slips).length, `${item.fragments[0]}: every wrong-answer message is in the table, and every slip has a message`);
    for (const [wrongKey, slip] of Object.entries(item.slips)) {
      const wrong = wrongFor(question, wrongKey);
      assert.ok(wrong, `${item.fragments[0]}: a message for ${wrongKey}`);
      assert.ok(mentionsValue(wrong.message, wrongKey), `${item.fragments[0]}: the message for ${wrongKey} states its value`);
      assert.ok(wrong.message.length > 40, `${item.fragments[0]}: the message for ${wrongKey} says what went wrong`);
      const expected = slip();
      for (const value of wrong.values) {
        if (item.mode === 'modarg') {
          const read = readModArg(value, modargSettings, true);
          assert.ok(read.ok && turnsApart(read.angle.base, expected) < 1e-9, `${item.fragments[0]}: the slip ${value} is the angle ${expected}`);
          assert.notEqual(assessModArg(value, question.keys, modargSettings).verdict, 'right', `${item.fragments[0]}: ${value} is not marked right`);
        } else {
          assert.ok(!matches(value, question.keys, item.mode), `${item.fragments[0]}: ${value} is not also a right answer`);
          assert.ok(expectedMatches(item.mode, value, expected), `${item.fragments[0]}: the slip ${value} is ${JSON.stringify(expected)}`);
          const differs = item.mode === 'complex' ? !same(expected, truth, 1e-6) : !near(expected, truth, 1e-6);
          assert.ok(differs, `${item.fragments[0]}: the slip ${value} differs from the truth`);
        }
      }
    }
  }
});

test('typed answers are accepted in their other written forms, and no typed question is asked twice', () => {
  assert.ok(matches('0.4', findIn(HEADINGS.warm, 'frac(1, 2+i)').keys, 'value'));
  assert.ok(matches('4/10', findIn(HEADINGS.warm, 'frac(1, 2+i)').keys, 'value'));
  assert.ok(!matches('5/2', findIn(HEADINGS.warm, 'frac(1, 2+i)').keys, 'value'));
  assert.ok(matches('sqrt(8)', findIn(HEADINGS.shift, 'w=(1-i)z+5').keys, 'value'));
  assert.ok(matches('0.25i', findIn(HEADINGS.inverse, 'y=-2').keys, 'complex'));
  assert.ok(matches('3sqrt(2)', findIn(HEADINGS.loci, 'frac(pi, 4)} is an arc').keys, 'value'));
  assert.ok(matches('1/12', findIn(HEADINGS.exam, 'passes through the origin').keys, 'value'));
  const texts = typed.map((question) => readableText(question));
  assert.equal(new Set(texts).size, texts.length, 'no two typed questions have the same text');
  const keys = typed.map((question) => `${question.keys.join(';')}|${question.wrongs.map((wrong) => wrong.values.join(',')).join('|')}`);
  assert.ok(new Set(keys).size >= keys.length - 6, 'the typed questions do not repeat each other\'s keys and slips');
});

// ---- multiple choice: the claims each option makes, in the order the page lists them (the correct option first) ----
const MC_CHECKS = [];
const mc = (fragments, claims) => MC_CHECKS.push({ fragments: [].concat(fragments), claims });
// w = -2z + 5: how long every length becomes, and how far the plane turns
const doubled = affine(c(-2), c(5));
const growth = modulus(sub(doubled(c(1)), doubled(c(0))));
const turn = argument(sub(doubled(c(1)), doubled(c(0))));
mc('describes the map {m:w=-2z+5}', [near(growth, 2) && near(abs(turn), PI), near(growth, 2) && near(abs(turn), PI / 2), near(growth, -2)]);
// x = 1 under w = 1/z
const imageOfX1 = imageOfLine(reciprocal, c(1), c(0, 1));
mc('The line {m:x=1} is mapped', [circleImageIsCircleThroughOrigin(imageOfX1), imageOfX1.line === true, !imageOfX1.line && !circleImageIsCircleThroughOrigin(imageOfX1)]);
// what a circle can become under a map with c not 0: both a circle and a line occur
const kindsOfImage = [[c(-2), 1], [c(5), 1], [c(-3, 4), 2]].map(([centre, radius]) => imageOfCircle(mobius(2, 1, 1, 3), centre, radius));
const someLine = kindsOfImage.some((shape) => shape.line);
const someCircle = kindsOfImage.some((shape) => !shape.line);
mc('what can the image of a circle be', [someLine && someCircle, !someLine, !someCircle]);
// arg((z - p)/(z - q)) = pi/2 for two points: the half of the circle on pq on one side
const diameterCircle = (p, q) => ({ centre: scale(add(p, q), 1 / 2), radius: modulus(sub(p, q)) / 2 });
const halves = [[c(3), c(-1, 2)], [c(-2, 1), c(4, -3)]].map(([p, q]) => {
  const { centre, radius } = diameterCircle(p, q);
  const direction = sub(q, p);
  const sideOf = (z) => Math.sign(direction.re * (z.im - p.im) - direction.im * (z.re - p.re));
  const angles = [0.2, 0.9, 1.7, 2.6, 3.3, 4.1, 5.0, 5.9].map((step) => add(centre, polar(radius, step)));
  const quotientArguments = angles.map((z) => ({ side: sideOf(z), argument: argument(div(sub(z, p), sub(z, q))) }));
  const bisector = [-3, -1, 0.4, 2, 5].map((step) => add(centre, scale(c(-direction.im, direction.re), step / modulus(direction))));
  return {
    sideNeeded: quotientArguments.filter(({ argument: value }) => near(value, PI / 2)).every(({ side }) => side === quotientArguments.find(({ argument: value }) => near(value, PI / 2)).side),
    halfOnly: quotientArguments.some(({ argument: value }) => near(value, PI / 2)) && quotientArguments.some(({ argument: value }) => near(value, -PI / 2)),
    bisectorAllRightAngle: bisector.every((z) => near(argument(div(sub(z, p), sub(z, q))), PI / 2, 1e-6)),
  };
});
mc('Which description fits the locus', [halves.every((half) => half.sideNeeded && half.halfOnly), halves.every((half) => half.bisectorAllRightAngle), halves.every((half) => !half.halfOnly)]);
// the first quarter under w = z^2
const quarterImages = [0, 0.3, 0.7, 1.1, 1.5, PI / 2].flatMap((step) => [0.2, 1, 3].map((radius) => squaring(polar(radius, step))));
const upperPlanePoints = [c(1, 0), c(-2, 0.001), c(-3, 4), c(0.5, 2), c(5, 1), c(-0.1, 9)];
const upperHalfIsCovered = upperPlanePoints.every((w) => { const z = principalRoot(w); return z.re >= -1e-9 && z.im >= -1e-9; });
mc('first quarter of the plane', [quarterImages.every((w) => w.im >= -1e-9) && upperHalfIsCovered, quarterImages.every((w) => w.re >= -1e-9), quarterImages.some((w) => w.im < -1e-9)]);
// which half-lines go to arg w = pi/2
const goesToQuarterTurn = Array.from({ length: 24 }, (_, step) => -PI + (step + 1) * (PI / 12)).filter((theta) => near(argument(squaring(polar(1, theta))), PI / 2, 1e-9));
const sameDirections = (found, wanted) => found.length === wanted.length && wanted.every((theta) => found.some((other) => turnsApart(other, theta) < 1e-9));
mc('which half-lines', [sameDirections(goesToQuarterTurn, [PI / 4, (-3 * PI) / 4]), sameDirections(goesToQuarterTurn, [PI / 4]), sameDirections(goesToQuarterTurn, [PI / 2, -PI / 2])]);
// spot the mistake
const ana = imageOfCircle(affine(c(2), c(3)), c(1), 2);
mc('Ana says', [same(ana.centre, c(5)) && near(ana.radius, 4), same(ana.centre, c(2 * 1 - 3)), same(ana.centre, c(1 + 3))]);
const ben = imageOfLine(reciprocal, c(3), c(0, 1));
mc('Ben says', [same(ben.centre, c(1 / 6)) && near(ben.radius, 1 / 6) && near(modulus(ben.centre), ben.radius), 3 === 0, ben.radius > 1]);
const cleo = apolloniusCircle(c(9), 2, c(0));
mc('Cleo says', [same(cleo.centre, c(-3)) && near(cleo.radius, 6), same(cleo.centre, c(4.5)) && near(cleo.radius, 4.5), cleo.ends.every((end) => near(end.re, 4.5))]);
const danImage = argument(squaring(polar(1, PI / 3)));
mc('Dan says', [near(danImage, (2 * PI) / 3), near(danImage, PI / 3), near(danImage, PI)]);
const eve = reciprocal(c(3, 1));
mc('Eve says', [same(eve, c(3 / 10, -1 / 10)), same(eve, c(3, 1)), same(eve, c(-3, 1))]);
const unitInverse = imageOfCircle(reciprocal, c(0), 1);
mc('image of the circle {m:abs(z)=1}', [!unitInverse.line && same(unitInverse.centre, c(0)) && near(unitInverse.radius, 1) && circleSamples(c(0), 1).every((z) => same(reciprocal(z), conj(z))), unitInverse.line === true, near(unitInverse.radius, 1 / 2)]);

test('every multiple-choice question has one true option, written first, and a correct option that does not give itself away by its length', () => {
  const seen = new Set();
  for (const item of MC_CHECKS) {
    const question = find(...item.fragments);
    assert.ok(!seen.has(question), `a question is checked twice: ${item.fragments[0]}`);
    seen.add(question);
    assert.equal(question.options.length, item.claims.length, `${item.fragments[0]}: one claim per option`);
    assert.equal(question.options.filter((option) => option.isCorrect).length, 1, `${item.fragments[0]}: exactly one correct option`);
    assert.ok(question.options[0].isCorrect, `${item.fragments[0]}: the correct option is written first (the page shuffles them)`);
    item.claims.forEach((claim, index) => {
      if (index === 0) assert.equal(claim, true, `${item.fragments[0]}: the correct option is true`);
      else assert.equal(claim, false, `${item.fragments[0]}: option ${index} is false`);
    });
    const texts = question.options.map((option) => renderedText(option.html));
    assert.equal(new Set(texts).size, texts.length, `${item.fragments[0]}: no two options are the same`);
    const longestWrong = Math.max(...texts.slice(1).map((text) => text.length));
    assert.ok(texts[0].length < longestWrong, `${item.fragments[0]}: the correct option (${texts[0].length} characters) is not the longest (${longestWrong})`);
  }
  assert.equal(seen.size, choices.length, 'every multiple-choice question is checked');
  const strictlyShortest = choices.filter((question) => { const lengths = question.options.map((option) => renderedText(option.html).length); return lengths[0] < Math.min(...lengths.slice(1)); });
  assert.ok(strictlyShortest.length <= 0.2 * choices.length, `the correct option is the strict shortest in ${strictlyShortest.length} of ${choices.length} questions (at most 20% allowed)`);
});

test('no wrong-answer message both says "That is" and "The slip gives"', () => {
  for (const question of typed) for (const wrong of question.wrongs) assert.ok(!(wrong.message.includes('That is') && wrong.message.includes('The slip gives')), `${readableText(question).slice(0, 50)}: "${wrong.message.slice(0, 40)}"`);
});

test('no check question repeats the maths of a worked example, a flip example or a prerequisite page', () => {
  const mathsOf = (html) => [...html.matchAll(/\{m:((?:[^{}]|\{[^{}]*\})*)\}/g)].map((found) => found[1].trim());
  const worked = [...SOURCE.matchAll(/<div class="worked[^"]*">[\s\S]*?<\/div>/g)].flatMap((found) => mathsOf(found[0]));
  const flipExample = mathsOf(/<section class="flip-section"[\s\S]*?<\/section>/.exec(SOURCE)?.[0] ?? '');
  const prerequisites = ['complex-loci', 'complex-exponential-form'].flatMap((name) => [...readFileSync(join(ROOT, 'src', 'pages', 'courses', 'further-pure', `${name}.html`), 'utf8').matchAll(/<p class="qtext">([\s\S]*?)<\/p>/g)].flatMap((found) => mathsOf(found[1])));
  const seenElsewhere = new Set([...worked, ...flipExample, ...prerequisites]);
  const substantial = (text) => text.length >= 9 && /\d/.test(text) && /[=(]/.test(text) && !text.startsWith('w=') && !text.startsWith('z=frac('); // a map is the subject of a whole lesson, so its definition may come back: the loci, points and numbers may not
  for (const question of typed.filter((candidate) => !candidate.heading.startsWith(HEADINGS.warm))) {
    for (const text of mathsOf(question.text).filter(substantial)) assert.ok(!seenElsewhere.has(text), `${readableText(question).slice(0, 60)}: "${text}" is in a worked example, a flip example or a prerequisite question`);
  }
});

test('every wrong option explains why it is wrong without giving away the right one', () => {
  for (const question of choices) {
    for (const option of question.options.filter((candidate) => !candidate.isCorrect)) {
      assert.ok(option.why && option.why.length >= 40, `${readableText(question).slice(0, 50)}: a reason of at least 40 characters`);
      assert.ok(!/[{}<>^_=]/.test(option.why), `${readableText(question).slice(0, 50)}: the reason is plain text`);
    }
  }
});

test('the show-that parts are true: tested with numbers', () => {
  // prove it 1: w = a z + b sends |z - p| = r to |w - (a p + b)| = |a| r
  for (const [a, b, p, r] of [[c(2, 1), c(-3, 4), c(1, -2), 3], [c(-1, 2), c(0.5, 0.5), c(-2, 3), 0.7], [c(0, 3), c(1), c(0), 2]]) {
    const image = imageOfCircle(affine(a, b), p, r);
    assert.ok(same(image.centre, add(mul(a, p), b)) && near(image.radius, modulus(a) * r), 'circle to circle');
  }
  // prove it 2: w = 1/z sends Re z = h to the circle with centre 1/(2h) and radius 1/(2|h|)
  for (const h of [2, -3, 0.7, 5]) {
    const image = imageOfLine(reciprocal, c(h), c(0, 1));
    assert.ok(same(image.centre, c(1 / (2 * h))) && near(image.radius, 1 / (2 * abs(h))), `h = ${h}`);
  }
  // prove it 3: w = (z - 1)/(z + 1) sends e^(i theta) to i tan(theta / 2), a point of the imaginary axis
  for (const theta of [0.4, 1.3, 2.2, -1.1, -2.6]) assert.ok(same(mobius(1, -1, 1, 1)(polar(1, theta)), c(0, Math.tan(theta / 2)), 1e-9), `theta = ${theta}`);
  // prove it 4: w = z^2 sends Im z = g and Im z = -g to the same parabola u = v^2 / (4 g^2) - g^2
  for (const g of [1, -2, 0.5, -3]) for (const x of [-2, 0.3, 1.7, 4]) { const w = squaring(c(x, g)); assert.ok(near(w.re, (w.im * w.im) / (4 * g * g) - g * g, 1e-9), `g = ${g}, x = ${x}`); }
  // exam 1(d): the map leaves 3/2 + 2i unchanged
  assert.ok(same(examMap(c(3 / 2, 2)), c(3 / 2, 2)), 'the fixed point');
  // exam 2(c): Im z = 1/6 goes to |w + 3i| = 3
  const sixth = imageOfLine(reciprocal, c(0, 1 / 6), c(1));
  assert.ok(same(sixth.centre, c(0, -3)) && near(sixth.radius, 3), 'Im z = 1/6');
  // exam 3(a): |z + 6| = 2|z - 3| is the circle |z - 6| = 6
  assert.ok(same(examLocus.centre, c(6)) && near(examLocus.radius, 6), 'the locus is |z - 6| = 6');
  // exam 4(b): Im z = 2 goes to u = v^2/16 - 4
  for (const x of [-3, -0.5, 1, 2.5]) { const w = squaring(c(x, 2)); assert.ok(near(w.re, (w.im * w.im) / 16 - 4, 1e-9), `x = ${x}`); }
});

test('every number printed in the lessons (the worked examples and the faded blanks) is added up again', () => {
  // lesson 1: w = 2i z + 1 + i
  const lessonOne = affine(c(0, 2), c(1, 1));
  assert.ok(same(lessonOne(c(-2)), c(1, -3)) && same(lessonOne(c(-2, 1)), c(-1, -3)), 'two points');
  const lessonCircle = imageOfCircle(lessonOne, c(-2), 1);
  assert.ok(same(lessonCircle.centre, c(1, -3)) && near(lessonCircle.radius, 2), '|z + 2| = 1 goes to |w - 1 + 3i| = 2');
  for (const y of [-4, 0.5, 3]) { const w = affine(c(1, 1), c(0))(c(3, y)); assert.ok(near(w.re + w.im, 6, 1e-9), 'Re z = 3 goes to u + v = 6'); }
  for (const length of [0.5, 2, 6]) assert.ok(near(argument(sub(affine(c(0, 2), c(0))(add(c(1), polar(length, PI / 3))), c(0, 2))), (5 * PI) / 6, 1e-9), 'arg(z - 1) = pi/3 goes to arg(w - 2i) = 5pi/6');
  const quarterTurn = imageOfCircle(affine(c(0, 1), c(4)), c(0, 2), 1);
  assert.ok(same(quarterTurn.centre, c(2)) && near(quarterTurn.radius, 1), '|z - 2i| = 1 goes to |w - 2| = 1');
  const fadedOne = imageOfCircle(affine(c(3), c(0, -4)), c(3), 2);
  assert.ok(same(fadedOne.centre, c(9, -4)) && near(fadedOne.radius, 6), 'the faded example in lesson 1');
  // lesson 2: w = 1/z
  const lineTwo = imageOfLine(reciprocal, c(2), c(0, 1));
  assert.ok(same(lineTwo.centre, c(1 / 4)) && near(lineTwo.radius, 1 / 4), 'x = 2');
  const lineThree = imageOfLine(reciprocal, c(0, 3), c(1));
  assert.ok(same(lineThree.centre, c(0, -1 / 6)) && near(lineThree.radius, 1 / 6), 'y = 3');
  const lineThroughOne = imageOfCircle(reciprocal, c(1), 1);
  assert.ok(lineThroughOne.line && near(lineThroughOne.from.re, 1 / 2) && near(lineThroughOne.to.re, 1 / 2), '|z - 1| = 1 goes to u = 1/2');
  const missesOrigin = imageOfCircle(reciprocal, c(2), 1);
  assert.ok(same(missesOrigin.centre, c(2 / 3)) && near(missesOrigin.radius, 1 / 3), '|z - 2| = 1');
  const fadedTwo = imageOfLine(reciprocal, c(5), c(0, 1));
  assert.ok(same(fadedTwo.centre, c(1 / 10)) && near(fadedTwo.radius, 1 / 10), 'the faded example in lesson 2');
  // lesson 3
  const lessonThree = mobius(1, -1, 1, 1);
  assert.ok(same(lessonThree(c(0)), c(-1)) && same(lessonThree(c(1)), c(0)) && same(lessonThree(c(0, 1)), c(0, 1)), 'three points');
  const imaginaryAxis = imageOfLine(lessonThree, c(0), c(0, 1));
  assert.ok(same(imaginaryAxis.centre, c(0)) && near(imaginaryAxis.radius, 1), 'Re z = 0 goes to |w| = 1');
  const unitCircle = imageOfCircle(lessonThree, c(0), 1);
  assert.ok(unitCircle.line && near(unitCircle.from.re, 0) && near(unitCircle.to.re, 0), '|z| = 1 goes to Re w = 0');
  const secondMap = mobius(1, 3, 1, -1);
  const secondCircle = imageOfCircle(secondMap, c(1), 2);
  assert.ok(same(secondCircle.centre, c(1)) && near(secondCircle.radius, 2), '|z - 1| = 2 goes to |w - 1| = 2');
  const secondLine = imageOfLine(secondMap, c(2), c(0, 1));
  assert.ok(same(secondLine.centre, c(3)) && near(secondLine.radius, 2), 'Re z = 2 goes to centre 3, radius 2');
  const fadedThree = imageOfCircle((z) => add(c(3), div(c(2), add(z, c(1)))), c(-1), 4);
  assert.ok(same(fadedThree.centre, c(3)) && near(fadedThree.radius, 1 / 2), 'the faded example in lesson 3');
  // lesson 4
  const first = apolloniusCircle(c(6), 2, c(0));
  assert.ok(same(first.centre, c(-2)) && near(first.radius, 4), '|z - 6| = 2|z|');
  const second = apolloniusCircle(c(0, 4), 3, c(0));
  assert.ok(same(second.centre, c(0, -1 / 2)) && near(second.radius, 3 / 2), '|z - 4i| = 3|z|');
  const third = apolloniusCircle(c(-1), 2, c(2));
  assert.ok(same(third.centre, c(3)) && near(third.radius, 2), '|z + 1| = 2|z - 2|');
  const semicircle = arcCircle(2, PI / 2);
  assert.ok(same(semicircle.centre, c(0)) && near(semicircle.radius, 2), 'arg = pi/2 gives |z| = 2');
  const arc = arcCircle(2, PI / 4);
  assert.ok(same(arc.centre, c(0, 2)) && near(arc.radius, 2 * sqrt(2)), 'arg = pi/4 gives centre 2i, radius 2 sqrt 2');
  assert.ok(same(div(c(-2, 10), c(2, 10)), c(96 / 104, 40 / 104)) && same(div(c(-2, -10), c(2, -10)), c(96 / 104, -40 / 104)), 'the two test points 10i and -10i');
  const smallerArc = arcCircle(2, (3 * PI) / 4);
  assert.ok(same(smallerArc.centre, c(0, -2)) && near(smallerArc.radius, 2 * sqrt(2)), 'arg = 3pi/4 gives centre -2i, radius 2 sqrt 2');
  assert.ok(near(smallerArc.height, 2 * sqrt(2) - 2) && abs(smallerArc.height - 0.83) < 0.005, 'its highest point');
  const bothSections = imageOfCircle(mobius(1, 3, 1, -1), c(0), 3);
  assert.ok(same(bothSections.centre, c(3 / 2)) && near(bothSections.radius, 3 / 2), '|z| = 3 goes to centre 3/2, radius 3/2');
  assert.ok(same(div(c(-4, -4), c(-4, 4)), c(0, 1)), 'the semicircle on 4i and -4i is to the left of the imaginary axis');
  const fadedFour = apolloniusCircle(c(8), 3, c(0));
  assert.ok(same(fadedFour.centre, c(-1)) && near(fadedFour.radius, 3), '(x + 1)^2 + y^2 = 9');
  // (x - 8)^2 + y^2 = 9(x^2 + y^2) is x^2 + 2x + y^2 = 8: adding 1 to both sides gives (x + 1)^2 + y^2 = 9
  for (const angle of [0.5, 2, 4]) { const z = add(fadedFour.centre, polar(3, angle)); assert.ok(near((z.re + 1) ** 2 + z.im ** 2, 9, 1e-9), 'a point of the circle obeys (x + 1)^2 + y^2 = 9'); }
  // lesson 5
  assert.ok(same(squaring(c(3, 4)), c(-7, 24)), '(3 + 4i)^2');
  assert.ok(same(squaring(polar(2, (2 * PI) / 3)), polar(4, (-2 * PI) / 3)), '2e^(2 pi i/3) goes to 4e^(-2 pi i/3)');
  for (const y of [-2, 0.5, 3]) { const w = squaring(c(2, y)); assert.ok(near(w.re, 4 - (w.im * w.im) / 16, 1e-9), 'Re z = 2'); }
  for (const x of [-2, 0.5, 3]) { const w = squaring(c(x, 1)); assert.ok(near(w.re, (w.im * w.im) / 4 - 1, 1e-9), 'Im z = 1'); }
  assert.ok(same(principalRoot(c(-3, 4)), c(1, 2)) || same(neg(principalRoot(c(-3, 4))), c(1, 2)), 'the roots of -3 + 4i are plus or minus 1 + 2i');
  for (const y of [-2, 0.5, 3]) { const w = squaring(c(3, y)); assert.ok(near(w.re, 9 - (w.im * w.im) / 36, 1e-9), 'the faded example in lesson 5'); }
});

test('the faded blanks hold the numbers worked out above', () => {
  const blanks = [...SOURCE.matchAll(/<span class="blank" data-answers="([^"]*)">/g)].map((found) => found[1].split(';').map(valueOfKey));
  assert.deepEqual(blanks.map((keys) => keys[0]), [9, 6, 0.1, 0.1, 0.5, 3, 1, 9, 9, 36]);
  for (const keys of blanks) for (const key of keys) assert.ok(near(key, keys[0], 1e-9), 'the forms of one blank agree');
});

test('the figures are drawn from curves that satisfy their equations, with the dots where the page says', () => {
  assert.deepEqual(Object.keys(FIGURES).sort(), ['further-loci-transformations-apollonius', 'further-loci-transformations-arc', 'further-loci-transformations-inverse-circle', 'further-loci-transformations-inverse-circle-origin', 'further-loci-transformations-inverse-line', 'further-loci-transformations-ring-w', 'further-loci-transformations-ring-z', 'further-loci-transformations-semicircle', 'further-loci-transformations-shift-turn', 'further-loci-transformations-small-arc', 'further-loci-transformations-square', 'further-loci-transformations-steps-1', 'further-loci-transformations-steps-2', 'further-loci-transformations-steps-3', 'further-loci-transformations-steps-4', 'further-loci-transformations-which-circle', 'further-loci-transformations-which-parabola']);
  // shift-turn
  const shifted = imageOfCircle(affine(c(0, 2), c(1, 1)), c(...SHIFT_TURN.centre), SHIFT_TURN.radius);
  assert.ok(same(shifted.centre, c(...SHIFT_TURN.imageCentre)) && near(shifted.radius, SHIFT_TURN.imageRadius), 'the image circle');
  for (const t of [0, 1.3, 4.4]) { const [x, y] = circlePoint(SHIFT_TURN.centre, SHIFT_TURN.radius)(t); assert.ok(near(modulus(sub(c(x, y), c(-2))), 1, 1e-9)); }
  // inverse-line
  const inverted = imageOfLine(reciprocal, c(INVERSE_LINE.lineX), c(0, 1));
  assert.ok(same(inverted.centre, c(...INVERSE_LINE.imageCentre)) && near(inverted.radius, INVERSE_LINE.imageRadius), 'the image of x = 2');
  assert.ok(same(reciprocal(c(...INVERSE_LINE.point)), c(...INVERSE_LINE.imagePoint)), 'P goes to P dash');
  // apollonius
  const locus = apolloniusCircle(c(...APOLLONIUS.p), 2, c(...APOLLONIUS.q));
  assert.ok(same(locus.centre, c(...APOLLONIUS.centre)) && near(locus.radius, APOLLONIUS.radius), 'the circle |z - 6| = 2|z|');
  assert.ok(APOLLONIUS.ends.every((end) => locus.ends.some((found) => same(found, c(...end)))), 'the two ends on the real axis');
  // arc
  const arcSolved = arcCircle(2, PI / 4);
  assert.ok(same(arcSolved.centre, c(...ARC.centre)) && near(arcSolved.radius, ARC.radius), 'the arc circle');
  const onArc = circlePoint(ARC.centre, ARC.radius);
  for (const t of [-0.6, 0, 0.8, 1.6, 2.4, 3.2, 3.8]) {
    const [x, y] = onArc(t);
    assert.ok(y >= -1e-9 && t > ARC.from && t < ARC.to, 'the arc is above the real axis');
    assert.ok(near(argument(div(sub(c(x, y), c(2)), add(c(x, y), c(2)))), PI / 4, 1e-9), 'every point of the arc has arg = pi/4');
  }
  assert.ok(same(c(...onArc(ARC.from)), c(...ARC.p), 1e-9) && same(c(...onArc(ARC.to)), c(...ARC.q), 1e-9), 'the arc runs from p to q');
  assert.ok(near(argument(div(sub(c(...ARC.sample), c(2)), add(c(...ARC.sample), c(2)))), PI / 4, 1e-9), 'the labelled point is on the arc');
  // the three angle loci: every point of the solid part has the argument, no point of the dotted part has, and the marked angles are the ones in the text
  const argumentAt = ([x, y]) => argument(div(sub(c(x, y), c(2)), add(c(x, y), c(2))));
  for (const [name, locus, angleAtCentre] of [['semicircle', SEMICIRCLE, null], ['arc', ARC, PI / 2], ['small-arc', SMALL_ARC, PI / 2]]) {
    const onCircle = circlePoint(locus.centre, locus.radius);
    for (const part of [0.05, 0.3, 0.6, 0.95]) {
      assert.ok(near(argumentAt(onCircle(locus.from + part * (locus.to - locus.from))), locus.theta, 1e-9), `${name}: a solid point has the argument`);
      assert.ok(near(argumentAt(onCircle(locus.to + part * (2 * PI - locus.to + locus.from))), locus.theta - PI, 1e-9), `${name}: a dotted point does not`);
    }
    assert.ok(near(argumentAt(locus.sample), locus.theta, 1e-9) && near(Math.hypot(locus.sample[0] - locus.centre[0], locus.sample[1] - locus.centre[1]), locus.radius, 1e-9), `${name}: z is on the arc`);
    const marks = Object.fromEntries([...FIGURES[`further-loci-transformations-${name}`]().matchAll(/angle-mark" data-name="(\w+)" data-angle="([\d.]+)"/g)].map((found) => [found[1], Number(found[2])]));
    assert.ok(near(marks.z, locus.theta, 1e-5), `${name}: the angle marked at z`);
    if (angleAtCentre === null) assert.equal(marks.centre, undefined); else assert.ok(near(marks.centre, angleAtCentre, 1e-5), `${name}: the angle marked at the centre`);
  }
  // square
  for (const v of [-9, -4, 0, 5, 9]) { const y = v / 4; const w = squaring(c(SQUARE.lineX, y)); assert.ok(near(w.im, v, 1e-9) && near(w.re, squareImageHeight(v), 1e-9), `v = ${v}`); }
  assert.ok(near(squareImageHeight(0), SQUARE.vertex), 'the vertex');
  assert.ok(same(squaring(c(...SQUARE.point)), c(...SQUARE.imagePoint)), 'P goes to P dash');
  assert.ok(SQUARE.vRange[0] <= SQUARE.imagePoint[1] && SQUARE.imagePoint[1] <= SQUARE.vRange[1], 'P dash is inside the drawn range');
  // the two question figures
  assert.deepEqual([QUESTION_CIRCLE.centre, QUESTION_CIRCLE.radius], [[-2, 1], 2]);
  for (const v of [-12, -5, 0, 7, 12]) { const w = squaring(c(3, v / 6)); assert.ok(near(w.im, v, 1e-9) && near(w.re, questionParabolaHeight(v), 1e-9), `v = ${v}`); }
  for (const id of Object.keys(FIGURES)) {
    assert.equal((SOURCE.match(new RegExp(`\\{fig:${id}\\}`, 'g')) ?? []).length, 1, `the page places ${id} once`);
    const svg = FIGURES[id]();
    assert.match(svg, new RegExp(`<title id="${id}-t">[^<]{20,}</title>`));
    assert.match(svg, new RegExp(`<desc id="${id}-d">[^<]{80,}</desc>`));
  }
  for (const id of ['further-loci-transformations-which-circle', 'further-loci-transformations-which-parabola']) {
    const svg = FIGURES[id]();
    const spokenText = [/<title[^>]*>([^<]*)<\/title>/.exec(svg)[1], /<desc[^>]*>([^<]*)<\/desc>/.exec(svg)[1]].join(' ');
    assert.ok(!/parabola|vertex|centre|radius|image|equation|answer/i.test(spokenText),`${id}: the title and description do not give the answer away`);
    assert.match(SOURCE, new RegExp(`<figure class="figure qfig qfig-lg">\\{fig:${id}\\}`), `${id} is a large question figure`);
  }
});

test('the pictures of 1/z, of the steps and of the region are drawn from the maps', () => {
  // w = 1/z on a circle through the origin, and on one that misses it
  const { centre, radius, imageLineX, point, imagePoint } = INVERSE_CIRCLE_THROUGH_ORIGIN;
  assert.ok(near(Math.hypot(...centre), radius), 'the first circle passes through the origin');
  for (const t of [0, 0.7, 1.9, 2.8, 4.4]) assert.ok(near(reciprocal(c(...circlePoint(centre, radius)(t))).re, imageLineX, 1e-9), 'every image point has u = 1/2');
  assert.ok(same(reciprocal(c(...point)), c(...imagePoint)), 'P goes to P dash');
  const missing = imageOfCircle(reciprocal, c(...INVERSE_CIRCLE.centre), INVERSE_CIRCLE.radius);
  assert.ok(same(missing.centre, c(...INVERSE_CIRCLE.imageCentre)) && near(missing.radius, INVERSE_CIRCLE.imageRadius), 'the image of |z - 2| = 1');
  INVERSE_CIRCLE.ends.forEach((end, at) => assert.ok(same(reciprocal(c(...end)), c(...INVERSE_CIRCLE.imageEnds[at])), 'the ends of the diameter'));
  // the four stages of w = (z + 3)/(z - 1)
  const { centre: startCentre, radius: startRadius } = MOBIUS_START;
  const stages = [(z) => z, (z) => sub(z, c(1)), (z) => reciprocal(sub(z, c(1))), mobius(1, 3, 1, -1)];
  const expected = [[1, 2, '3', '1 + 2i'], [0, 2, '2', '2i'], [0, 0.5, '1/2', '\u2212i/2'], [1, 2, '3', '1 \u2212 2i']];
  stages.forEach((map, at) => {
    const stage = mobiusStage(at);
    for (const t of [0, 0.9, 2.2, 3.5, 5.1]) assert.ok(same(c(...stage.at(t)), map(c(...circlePoint(startCentre, startRadius)(t))), 1e-9), `stage ${at + 1} is the map`);
    const [middle, size, right, top] = expected[at];
    const shape = imageOfCircle(map, c(...startCentre), startRadius);
    assert.ok(same(shape.centre, c(middle), 1e-9) && near(shape.radius, size, 1e-9), `stage ${at + 1}: centre and radius`);
    assert.ok(same(c(...stage.right), map(c(3)), 1e-9) && same(c(...stage.top), map(c(1, 2)), 1e-9), `stage ${at + 1}: the marked points`);
    const svg = FIGURES[`further-loci-transformations-steps-${at + 1}`]();
    for (const words of [right, top]) assert.ok(svg.includes(`>${words}</text>`), `stage ${at + 1} labels ${words}`);
  });
  // the region and its image under z^2
  const edge = ringPartEdge(RING_PART);
  ringPartImage().forEach((moved, at) => assert.ok(same(c(...moved), squaring(c(...edge[at])), 1e-9), 'the image edge is the squares of the edge'));
  for (const [x, y] of edge) assert.ok(hypot(x, y) > 1 - 1e-9 && hypot(x, y) < 2 + 1e-9 && atan2(y, x) > -1e-9 && atan2(y, x) < PI / 3 + 1e-9, 'the edge stays in the region');
  const readRing = (id) => ['inner', 'outer', 'angle'].map((name) => Number(new RegExp(`data-${name}="([^"]*)"`).exec(FIGURES[id]())[1]));
  const [before, after] = [readRing('further-loci-transformations-ring-z'), readRing('further-loci-transformations-ring-w')];
  assert.ok(before[0] === 1 && before[1] === 2 && near(before[2], PI / 3, 1e-5), 'the region');
  assert.ok(after[0] === 1 && after[1] === 4 && near(after[2], (2 * PI) / 3, 1e-5), 'its image');
  // each picture comes after the example it shows, and before the next one
  const examples = [['a circle through the origin', ['inverse-circle-origin']], ['a circle that misses the origin', ['inverse-circle']], ['splitting into steps', ['steps-1', 'steps-2', 'steps-3', 'steps-4']], ['a region', ['ring-z', 'ring-w']]];
  for (const [example, ids] of examples) {
    let place = SOURCE.indexOf(`<h3>Worked example: ${example}</h3>`);
    assert.ok(place > 0, example);
    const next = SOURCE.indexOf('<h3>', place + 5);
    for (const id of ids) {
      const figure = SOURCE.indexOf(`{fig:further-loci-transformations-${id}}`);
      assert.ok(figure > place && figure < next, `${id} follows its example`);
      place = figure;
    }
  }
});

test('the page has the planned shape: questions, check sets, help and mark schemes', () => {
  assert.equal(CHECKS.length, typed.length, 'every typed question is in the table');
  assert.equal(typed.length, 66, 'typed questions');
  assert.equal(choices.length, 12, 'multiple-choice questions');
  assert.equal(written.length, 8, 'written show-that questions');
  for (const question of QUESTIONS) {
    assert.ok(question.ladderSteps >= 2, `${readableText(question).slice(0, 60)}: a help ladder of at least two steps`);
    assert.ok(question.block.includes('class="solution"'), `${readableText(question).slice(0, 60)}: a solution`);
  }
  for (const question of typed) assert.ok(question.wrongs.length >= 1, `${readableText(question).slice(0, 60)}: at least one wrong-answer message`);
  for (const heading of [HEADINGS.shift, HEADINGS.inverse, HEADINGS.mobius, HEADINGS.loci, HEADINGS.square]) assert.ok(QUESTIONS.filter((question) => question.heading.startsWith(heading)).length >= 7, `${heading}: at least 7 questions`);
  assert.equal(QUESTIONS.filter((question) => question.heading === HEADINGS.prove).length, 4);
  assert.equal(QUESTIONS.filter((question) => question.heading.startsWith(HEADINGS.flip)).length, 6);
  assert.equal(QUESTIONS.filter((question) => question.heading === 'Spot the mistake').length, 5);
  assert.equal(QUESTIONS.filter((question) => question.heading === HEADINGS.exam).length, 16);
  assert.equal(SOURCE.match(/class="worked faded"/g).length, 5, 'one "Now you finish it" in each lesson');
  assert.equal((SOURCE.match(/<details class="recap">/g) ?? []).length, 1);
  assert.equal((SOURCE.match(/<div/g) ?? []).length, (SOURCE.match(/<\/div>/g) ?? []).length, 'balanced div tags');
});

test('the exam-style questions have four ten-mark questions, each part with a matching mark scheme', () => {
  const examParts = QUESTIONS.filter((question) => question.heading === HEADINGS.exam);
  for (let at = 0; at < examParts.length; at += 4) {
    const total = examParts.slice(at, at + 4).reduce((sum, part) => sum + part.marks, 0);
    assert.equal(total, 10, `exam question ${at / 4 + 1} is worth 10 marks`);
  }
  assert.equal((SOURCE.match(/<h3>Question \d \(10 marks\)<\/h3>/g) ?? []).length, 4, 'four exam questions');
  for (const part of QUESTIONS.filter((question) => question.block.includes('class="markscheme"'))) {
    const scheme = /<ul class="markscheme">([\s\S]*?)<\/ul>/.exec(part.block)[1];
    assert.equal((scheme.match(/<li><b>(?:M|A|B)1<\/b>/g) ?? []).length, part.marks, `${readableText(part).slice(0, 60)}: one mark-scheme line per mark`);
  }
  assert.equal(QUESTIONS.filter((question) => question.type === 'show' && question.heading === HEADINGS.exam).length, 4);
});

test('the page wording follows the house style', () => {
  const words = plain(SOURCE.replace(/\{m:[^}]*\}/g, ' '));
  assert.match(words, /numerator/);
  assert.match(words, /denominator/);
  for (const banned of ['top', 'bottom', 'simply', 'obviously', 'easy', 'clearly']) assert.ok(!new RegExp(`\\b${banned}\\b`, 'i').test(words), `the page does not say "${banned}"`);
  assert.ok(/^[\x00-\x7f]*$/.test(SOURCE), 'the page source is plain ASCII');
  assert.ok(!/href="https?:/.test(SOURCE) && !/src="https?:/.test(SOURCE), 'no outside links or files');
  assert.ok(!/data-say/.test(SOURCE), 'no data-say attributes');
  assert.ok(!new RegExp(['Wri', 'ght', 'Maths'].join(''), 'i').test(SOURCE), 'the page never names the sister site');
  assert.ok(!/factorial|n!/.test(SOURCE), 'no factorials on this page');
});

test('the maths shorthand follows the rules', () => {
  const shorthand = [...SOURCE.matchAll(/\{m:((?:[^{}]|\{[^{}]*\})*)\}/g)].map((found) => found[1]);
  assert.ok(shorthand.length > 600, 'the page uses the maths shorthand');
  for (const text of shorthand) {
    assert.ok(text.length <= 110, `at most 110 characters: ${text}`);
    assert.ok(!/\bint\b/.test(text), `no integral on this page: ${text}`);
    assert.ok(!/!=/.test(text), `no "!=" on this page: ${text}`);
    for (const equation of text.split(/[,;]/)) {
      const sides = equation.split('=');
      if (sides.length === 2) assert.notEqual(sides[0].trim(), sides[1].trim(), `no tautology: ${text}`);
    }
  }
  assert.ok(!/(data-why|data-if)="[^"]*\{m:/.test(SOURCE), 'no shorthand inside an attribute');
  assert.ok(!/(data-why|data-if)="[^"]*>/.test(SOURCE), 'no ">" inside an attribute');
});

test('the page builds on its two prerequisites, and the topic row is in place', () => {
  const firstKeyBox = /<div class="key">([\s\S]*?)<\/div>/.exec(SOURCE)[1];
  assert.deepEqual([...firstKeyBox.matchAll(/href="([^"]*)"/g)].map((found) => found[1]), ['complex-loci.html', 'complex-exponential-form.html']);
  const topics = readFileSync(join(ROOT, 'src', 'book', 'further', 'topics.mjs'), 'utf8');
  assert.match(topics, /'further-loci-transformations'/);
  for (const file of ['topics', 'figures']) {
    const extras = readFileSync(join(ROOT, 'src', 'book', 'further', file, 'further-loci-transformations.mjs'), 'utf8');
    assert.ok(/^[\x00-\x7f]*$/.test(extras), `the ${file} file is plain ASCII`);
  }
});
