// Checks for the Further Pure "Arc length and surface area of revolution" page
// (src/pages/courses/further-pure/arc-length-surface-area.html) that a general test cannot make.
//
// Every typed answer is worked out again here by NUMERICAL integration, and never read from the page's own working:
//   - a curve is written in this file as functions x(t), y(t) (a Cartesian curve is x = t, y = f(t); a polar curve is
//     x = r cos(t), y = r sin(t)). Its speed is measured by finite differences, so no derivative is copied from the page;
//   - a length is the integral of the speed, a surface area about the x-axis is 2 * the integral of y * speed (the k in S = k pi),
//     about the y-axis it is 2 * the integral of x * speed. The integral is composite Gauss-Legendre;
//   - a curve with a vertical tangent at an end (a square root at 0, a circle at its pole) is re-parametrised so that the
//     integrand is smooth;
//   - each named slip is written out here as its own number, and must be the wrong answer the page lists. No wrong answer is also a
//     right one, and every message states the value it produces.
// Every multiple-choice integral is evaluated numerically and compared with the true length or area, every claim in "Spot the
// mistake" is tested, and the numbers in the worked examples and the three figures are recomputed.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { matches } from '../public/js/book-answer.mjs';
import { FIGURES, chordCurve, CHORD_XS, cycloidX, cycloidY, polarStepCurve, POLAR_STEP, PIECE, BAND, bandWidth, bandRadius, stripLength } from '../src/book/further/figures/arc-length-surface-area.mjs';
import { withoutPushIt } from './support/further-push-it.mjs';

const ROOT = join(import.meta.dirname, '..');
const SOURCE = withoutPushIt(readFileSync(join(ROOT, 'src', 'pages', 'courses', 'further-pure', 'arc-length-surface-area.html'), 'utf8')); // the optional "Push it!" questions are checked in further-push-it.test.mjs

const ENTITIES = { quot: '"', lt: '<', gt: '>', amp: '&', minus: '-' };
const decode = (text) => text.replace(/&([a-z]+);/gi, (whole, name) => ENTITIES[name] ?? whole);
// a tag starts with "<" and a letter (or "/"), so "<=" inside the maths shorthand is left alone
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
      marks: read('data-marks') === undefined ? undefined : Number(read('data-marks')),
      keys: (read('data-answers') ?? '').split(';').map((entry) => entry.trim()).filter(Boolean),
      wrongs: [...(/<ul class="wrong">([\s\S]*?)<\/ul>/.exec(block)?.[1] ?? '').matchAll(/<li data-if="([^"]*)">([\s\S]*?)<\/li>/g)].map((found) => ({ values: decode(found[1]).split(';').map((value) => value.trim()).filter(Boolean), message: plain(found[2]) })),
      text: /<p class="qtext">([\s\S]*?)<\/p>/.exec(block)?.[1] ?? '',
      options: [...(/<ul class="options">([\s\S]*?)<\/ul>/.exec(block)?.[1] ?? '').matchAll(/<li( data-correct| data-why="([^"]*)")?>([\s\S]*?)<\/li>/g)].map((found) => ({ isCorrect: found[1] === ' data-correct', why: found[2], html: found[3] })),
      ladderSteps: (/<ol class="ladder">([\s\S]*?)<\/ol>/.exec(block)?.[1].match(/<li>/g) ?? []).length,
    };
  });
});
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

// ---- numerical tools: nothing here uses a formula from the page ----
const STEP = 1e-3;
const derivative = (fn, x) => (fn(x - 2 * STEP) - 8 * fn(x - STEP) + 8 * fn(x + STEP) - fn(x + 2 * STEP)) / (12 * STEP);
const close = (a, b, tolerance = 1e-7) => Math.abs(a - b) <= tolerance * (1 + Math.abs(a) + Math.abs(b));
const { PI, sqrt, sin, cos, exp, log, sinh, cosh, hypot } = Math;
const asinh = Math.asinh;
const NODES = [[0, 0.5688888888888889], [0.5384693101056831, 0.4786286704993665], [-0.5384693101056831, 0.4786286704993665], [0.906179845938664, 0.2369268850561891], [-0.906179845938664, 0.2369268850561891]];
/** The integral of fn from a to b: composite 5-point Gauss-Legendre on 80 panels. */
function integrate(fn, a, b) {
  const panels = 80;
  const width = (b - a) / panels;
  let total = 0;
  for (let panel = 0; panel < panels; panel += 1) {
    const middle = a + (panel + 0.5) * width;
    for (const [node, weight] of NODES) total += weight * fn(middle + (node * width) / 2) * (width / 2);
  }
  return total;
}
/** A curve is [x(t), y(t)]. */
const cartesian = (fn) => [(t) => t, fn];
const polar = (radius) => [(t) => radius(t) * cos(t), (t) => radius(t) * sin(t)];
const speedOf = ([fx, fy]) => (t) => hypot(derivative(fx, t), derivative(fy, t));
const lengthOf = (curve, from, to) => integrate(speedOf(curve), from, to);
/** The number k in S = k pi, for a spin about the x-axis and about the y-axis. */
const areaAboutX = (curve, from, to) => 2 * integrate((t) => curve[1](t) * speedOf(curve)(t), from, to);
const areaAboutY = (curve, from, to) => 2 * integrate((t) => curve[0](t) * speedOf(curve)(t), from, to);
/** The volume as a multiple of pi: the integral of y squared dx. */
const volumeAboutX = (curve, from, to) => integrate((t) => curve[1](t) ** 2 * derivative(curve[0], t), from, to);
/** The value of t in [low, high] where fn(t) = target, for an increasing fn (bisection). */
function solveIncreasing(fn, target, low, high) {
  let lo = low;
  let hi = high;
  for (let step = 0; step < 80; step += 1) { const mid = (lo + hi) / 2; if (fn(mid) < target) lo = mid; else hi = mid; }
  return (lo + hi) / 2;
}
const roundTo3 = (value) => Math.round(value * 1000) / 1000;

// curves used more than once (re-parametrised where the gradient is vertical at an end)
const squareRootCurve = (limit) => [(u) => u * u, (u) => u, 0, sqrt(limit)]; // y = sqrt(x) for 0 <= x <= limit, as x = u^2, y = u
const power32 = [(u) => u * u, (u) => (2 / 3) * u ** 3]; // y = (2/3) x^(3/2), as x = u^2
const chordLength = (curve, a, b) => hypot(curve[0](b) - curve[0](a), curve[1](b) - curve[1](a));

// ---- the table: every typed question, its true answer, and every named slip ----
// number(fragments, truth, { wrongKey: slip }, within): for a decimal question the key is the truth rounded to 3 decimal places.
const CHECKS = [];
const number = (fragments, truth, slips = {}, within = '') => CHECKS.push({ within, fragments: [].concat(fragments), truth, slips });

// warm-up and recap
number('y=x^(3/2)}. Find the value', () => derivative((x) => x ** 1.5, 4), { 2: () => sqrt(4), 8: () => 4 ** 1.5 }, 'Warm-up');
number('int(0, ln 2) cosh(x) dx', () => integrate(cosh, 0, log(2)), { '5/4': () => cosh(log(2)) }, 'Warm-up');
number('The region under {m:y=sqrt(x)}', () => volumeAboutX([(u) => u * u, (u) => u], 0, 2), { 16: () => 4 ** 2, '16/3': () => integrate((u) => u * 2 * u, 0, 2) }, 'Warm-up');
number('(x+frac(1, 4x))^2-(x-frac(1, 4x))^2', () => (1.3 + 1 / (4 * 1.3)) ** 2 - (1.3 - 1 / (4 * 1.3)) ** 2, { '1/2': () => 2 * 1.3 * (1 / (4 * 1.3)), 0: () => 0 }, 'Warm-up');
number('The curve {m:r=2} is drawn', () => (0.5 * integrate(() => 4, 0, PI / 2)) / PI, { 2: () => integrate(() => 4, 0, PI / 2) / PI }, 'Warm-up');
// lesson 1
const LESSON_1 = 'Check your knowledge: arc length of a Cartesian';
number('The line {m:y=3x-2}', () => lengthOf(cartesian((x) => 3 * x - 2), 1, 5), { 12: () => 3 * 4, 40: () => (1 + 9) * 4 }, LESSON_1);
number('y=frac(2, 3)(1+x)^(3/2)}', () => lengthOf(cartesian((x) => (2 / 3) * (1 + x) ** 1.5), 2, 7), { 19: () => 27 - 8, '57/2': () => 1.5 * (27 - 8) }, LESSON_1);
number('frac(1, 2)ln x}', () => lengthOf(cartesian((x) => (x * x) / 4 - log(x) / 2), 1, 4), { 3.75: () => integrate((x) => x / 2, 1, 4), 5.136: () => integrate((x) => x / 2, 1, 4) + log(4) }, LESSON_1);
number('y=2cosh(frac(x, 2))}', () => lengthOf(cartesian((x) => 2 * cosh(x / 2)), 0, 2 * log(3)), { '4/3': () => sinh(log(3)), '10/3': () => 2 * cosh(log(3)) }, LESSON_1);
number('x=frac(2, 3)y^(3/2)}', () => lengthOf([(t) => (2 / 3) * t ** 1.5, (t) => t], 3, 15), { 56: () => 64 - 8, '104/3': () => (2 / 3) * 64 - 8 }, LESSON_1);
number('Find the length of {m:y=frac(x^2, 4)} from {m:x=0} to {m:x=8}', () => lengthOf(cartesian((x) => (x * x) / 4), 0, 8), { 50.667: () => integrate((x) => 1 + (x * x) / 4, 0, 8), 9.294: () => integrate((w) => sqrt(1 + w * w), 0, 4) }, LESSON_1);
number('(2x+1)^2}, with', () => integrate((x) => sqrt((2 * x + 1) ** 2), 0, 2), { '62/3': () => integrate((x) => (2 * x + 1) ** 2, 0, 2) }, LESSON_1);
// lesson 2
const LESSON_2 = 'Check your knowledge: arc length of a parametric';
number('Find the length of the line {m:x=4t}', () => lengthOf([(t) => 4 * t, (t) => 3 * t], 0, 2), { 14: () => 7 * 2, 50: () => 25 * 2 }, LESSON_2);
number('x=t^3-3t}, {m:y=3t^2} for {m:0<=t<=2}', () => lengthOf([(t) => t ** 3 - 3 * t, (t) => 3 * t * t], 0, 2), { '14/3': () => integrate((t) => t * t + 1, 0, 2), 30: () => 3 * (8 + 2) }, LESSON_2);
number('x=9(t-sin(t))}', () => lengthOf([(t) => 9 * (t - sin(t)), (t) => 9 * (1 - cos(t))], 0, (2 * PI) / 3), { 9: () => 18 * (1 - cos(PI / 3)) }, LESSON_2);
number('x=frac(t^2, 2)}, {m:y=frac(t^3, 6)', () => lengthOf([(t) => (t * t) / 2, (t) => t ** 3 / 6 - t / 2], 1, 3), { '32/3': () => integrate((t) => t * t + 1, 1, 3), 6: () => 0.5 * 12 }, LESSON_2);
number('x=t^3}, {m:y=frac(3, 2)t^2}', () => lengthOf([(t) => t ** 3, (t) => 1.5 * t * t], 0, sqrt(3)), { 8: () => (1 + 3) ** 1.5 }, LESSON_2);
number('x=e^t+e^(-t)}', () => lengthOf([(t) => exp(t) + exp(-t), (t) => 2 * t], 0, log(6)), { '25/6': () => 6 + 1 / 6 - 2 }, LESSON_2);
number('x=t^2}, {m:y=2t} for {m:0<=t<=frac(3, 2)}', () => lengthOf([(t) => t * t, (t) => 2 * t], 0, 1.5), { 5.25: () => 2 * (1.5 ** 2 / 2 + 1.5) }, LESSON_2);
// lesson 3
const LESSON_3 = 'Check your knowledge: arc length in polar';
number('The curve {m:r=5} is drawn', () => lengthOf(polar(() => 5), 0, PI / 3) / PI, { '25/6': () => (0.5 * integrate(() => 25, 0, PI / 3)) / PI }, LESSON_3);
number('r=e^(theta/2)}', () => lengthOf(polar((t) => exp(t / 2)), 0, 2 * log(3)), { 4: () => 2 * (3 - 1), 2.236: () => (sqrt(5) / 2) * 2 }, LESSON_3);
number('whole cardioid', () => lengthOf(polar((t) => 3 * (1 + cos(t))), -PI, PI), { 12: () => 24 / 2 }, LESSON_3);
number('r=theta^2}', () => lengthOf(polar((t) => t * t), 0, sqrt(5)), { 19: () => 27 - 8 }, LESSON_3);
number('Find the length of {m:r=theta} for', () => lengthOf(polar((t) => t), 0, 3.5), { 9.625: () => 3.5 ** 2 / 2 + 3.5 }, LESSON_3);
number('r=2sec(theta)}', () => lengthOf(polar((t) => 2 / cos(t)), 0, PI / 3), { 2.634: () => 2 * log(2 + sqrt(3)) }, LESSON_3);
// lesson 4
const LESSON_4 = 'Check your knowledge: surface area from a Cartesian curve';
number('y=frac(5, 12)x} for {m:0<=x<=12}', () => areaAboutX(cartesian((x) => (5 * x) / 12), 0, 12), { '65/2': () => 65 / 2, 60: () => 2 * integrate((x) => (5 * x) / 12, 0, 12) }, LESSON_4);
number('The curve {m:y=3 sqrt(x)} for {m:0<=x<=4}', () => areaAboutX([(u) => u * u, (u) => 3 * u], 0, 2), { '49/2': () => 49 / 2, '147/2': () => 2 * 3 * (6.25 ** 1.5 - 2.25 ** 1.5) }, LESSON_4);
number('y=sqrt(25-x^2)}', () => areaAboutX([(u) => 5 * cos(u), (u) => 5 * sin(u)], Math.acos(4 / 5), Math.acos(2 / 5)), { 10: () => 20 / 2, 60: () => 2 * 5 * (4 + 2) }, LESSON_4);
number('y=frac(x^2, 6)} for {m:0<=x<=6 sqrt(2)}', () => areaAboutY(cartesian((x) => (x * x) / 6), 0, 6 * sqrt(2)), { 78: () => 156 / 2, 52: () => 2 * (27 - 1) }, LESSON_4);
number('y=3cosh(frac(x, 3))} for {m:0<=x<=3}', () => areaAboutX(cartesian((x) => 3 * cosh(x / 3)), 0, 3), { 16.321: () => 4.5 * sinh(2), 19.881: () => 3 * (3 + sinh(2)) }, LESSON_4);
number('x=frac(1, 3)y^3}', () => areaAboutY([(u) => u ** 3 / 3, (u) => u], 0, 2), { 3.838: () => (17 ** 1.5 - 1) / 18, 30.708: () => 2 * (1 / 3) * (2 / 3) * (17 ** 1.5 - 1) }, LESSON_4);
// lesson 5
const LESSON_5 = 'Check your knowledge: surface area from parametric';
number('x=6cos(t)}, {m:y=6sin(t)}', () => areaAboutX([(t) => 6 * cos(t), (t) => 6 * sin(t)], 0, PI / 2), { 36: () => 72 / 2, 144: () => 2 * 72 }, LESSON_5);
number('x=t^3-3t}, {m:y=3t^2} for {m:0<=t<=1}', () => areaAboutX([(t) => t ** 3 - 3 * t, (t) => 3 * t * t], 0, 1), { '24/5': () => 48 / 5 / 2, '16/5': () => 2 * integrate((t) => 3 * t * t * (t * t + 1), 0, 1) }, LESSON_5);
number('x=2t}, {m:y=frac(t^2, 2)-ln t}', () => areaAboutY([(t) => 2 * t, (t) => (t * t) / 2 - log(t)], 1, 4), { 48: () => 96 / 2, 84: () => 2 * integrate((t) => 2 * t * t, 1, 4) }, LESSON_5);
number('The line {m:x=4t}, {m:y=3t} for {m:1<=t<=3}', () => areaAboutX([(t) => 4 * t, (t) => 3 * t], 1, 3), { 240: () => 2 * 15 * 8, 135: () => 2 * 15 * (9 / 2) }, LESSON_5);
number('x=e^t-t}, {m:y=4e^(t/2)}', () => areaAboutX([(t) => exp(t) - t, (t) => 4 * exp(t / 2)], 0, 2 * log(2)), { '80/3': () => 160 / 3 / 2 }, LESSON_5);
number('x=t^2}, {m:y=2t} for {m:0<=t<=1}', () => areaAboutX([(t) => t * t, (t) => 2 * t], 0, 1), { 2.438: () => areaAboutX([(t) => t * t, (t) => 2 * t], 0, 1) / 2 }, LESSON_5);
// flip it
const FLIP = 'Check your knowledge: flip it';
number('The curve {m:y=cosh(x)} has length', () => solveIncreasing((k) => lengthOf(cartesian(cosh), 0, k), 24 / 7, 0, 5), { 1.903: () => Math.acosh(24 / 7), '24/7': () => 24 / 7 }, FLIP);
number('The spiral {m:r=3e^theta}', () => solveIncreasing((end) => lengthOf(polar((t) => 3 * exp(t)), 0, end), 30 * sqrt(2), 0, 5), { 2.303: () => log(10), 3.434: () => log(31) }, FLIP);
number('and the surface area is {m:585 pi}', () => solveIncreasing((k) => areaAboutX(cartesian((x) => (5 * x) / 12), 0, k), 585, 0, 100), { 1296: () => 36 ** 2 }, FLIP);
number('frac(ds, dx)=sqrt(1+36x^4)', () => integrate((x) => sqrt((1 + 36 * x ** 4) - 1), 0, 4), { 96: () => sqrt((1 + 36 * 4 ** 4) - 1), 384: () => 6 * 4 ** 3 }, FLIP);
// mixed review
const MIXED = 'Check your knowledge: mixed review';
number('y=frac(x^4, 8)+frac(1, 4x^2)}', () => lengthOf(cartesian((x) => x ** 4 / 8 + 1 / (4 * x * x)), 1, 2), { '31/16': () => 2 - 1 / 16 }, MIXED);
number('x=3t^2}, {m:y=2t^3}', () => lengthOf([(t) => 3 * t * t, (t) => 2 * t ** 3], 0, sqrt(15)), { 63: () => 64 - 1, 128: () => 2 * 64 }, MIXED);
number('Find the length of {m:r=e^(2 theta)}', () => lengthOf(polar((t) => exp(2 * t)), 0, log(2)), { 6.708: () => 3 * sqrt(5), 1.5: () => (4 - 1) / 2 }, MIXED);
number('y=sqrt(16-x^2)}', () => areaAboutX([(u) => 4 * sin(u), (u) => 4 * cos(u)], 0, PI / 2), { 16: () => 32 / 2, 64: () => 2 * 32 }, MIXED);
number('The line {m:x=3t}, {m:y=4t} for {m:1<=t<=2}', () => areaAboutY([(t) => 3 * t, (t) => 4 * t], 1, 2), { 90: () => 2 * 15 * 3, '45/2': () => 45 / 2 }, MIXED);
number('y=frac(1, 2)cosh(2x)}', () => lengthOf(cartesian((x) => cosh(2 * x) / 2), 0, log(2)), { '15/8': () => sinh(2 * log(2)) }, MIXED);
number('The line {m:y=frac(3, 4)x} for {m:0<=x<=8}', () => { const line = cartesian((x) => (3 * x) / 4); return areaAboutX(line, 0, 8) / volumeAboutX(line, 0, 8); }, { '8/5': () => volumeAboutX(cartesian((x) => (3 * x) / 4), 0, 8) / areaAboutX(cartesian((x) => (3 * x) / 4), 0, 8) }, MIXED);
// exam style: question 1 is y = x^4/16 + 1/(2x^2), 1 <= x <= 2
const EXAM = 'Exam style';
const examOne = cartesian((x) => x ** 4 / 16 + 1 / (2 * x * x));
number('Find the gradient of the curve at', () => derivative(examOne[1], 1), { '5/4': () => 1 / 4 + 1 }, EXAM);
number('Find the exact length of this curve', () => lengthOf(examOne, 1, 2), { '7/8': () => 1 - 1 / 8 }, EXAM);
number('Find the length of the curve minus the length of the chord', () => lengthOf(examOne, 1, 2) - chordLength(examOne, 1, 2), { 1.147: () => chordLength(examOne, 1, 2) }, EXAM);
// question 2: x = (2/3)t^3 - 2t, y = 2t^2, 1 <= t <= 3
const examTwo = [(t) => (2 / 3) * t ** 3 - 2 * t, (t) => 2 * t * t];
number('Find {m:frac(dx, dt)} when {m:t=2}', () => derivative(examTwo[0], 2), { 8: () => 2 * 2 ** 2 }, EXAM);
number('Find the exact length of the curve', () => lengthOf(examTwo, 1, 3), { '32/3': () => integrate((t) => t * t + 1, 1, 3), '128/3': () => 2 * lengthOf(examTwo, 1, 3) }, EXAM);
number('Find its average speed', () => lengthOf(examTwo, 1, 3) / (3 - 1), { '64/3': () => lengthOf(examTwo, 1, 3) }, EXAM);
// question 3: r = e^(3 theta/4), 0 <= theta <= (4/3) ln 3
const examThree = polar((t) => exp((3 * t) / 4));
number('Find {m:frac(dr, d theta)} when', () => derivative((t) => exp((3 * t) / 4), 0), { '4/3': () => 4 / 3 }, EXAM);
number('Find the exact length of the spiral', () => lengthOf(examThree, 0, (4 / 3) * log(3)), { '15/8': () => (5 / 4) * (3 / 4) * 2, '5/2': () => (5 / 4) * 2 }, EXAM);
number('Find the length of the part from', () => lengthOf(examThree, (4 / 3) * log(2), (4 / 3) * log(6)), { 4: () => 6 - 2 }, EXAM);
// question 4: y = 2 sqrt(x), 0 <= x <= 3, spun about the x-axis (x = u^2, y = 2u)
const examFour = [(u) => u * u, (u) => 2 * u];
number('Find {m:frac(dy, dx)} when {m:x=frac(1, 4)}', () => derivative((x) => 2 * sqrt(x), 0.25), { 4: () => 1 / 0.25 }, EXAM);
number('The curved surface area of the bowl', () => areaAboutX(examFour, 0, sqrt(3)), { '28/3': () => areaAboutX(examFour, 0, sqrt(3)) / 2, 28: () => 4 * 7 }, EXAM);
number('The bowl is closed by a flat circular lid', () => areaAboutX(examFour, 0, sqrt(3)) + examFour[1](sqrt(3)) ** 2, { '56/3': () => areaAboutX(examFour, 0, sqrt(3)), '65/3': () => areaAboutX(examFour, 0, sqrt(3)) + sqrt(3) ** 2 }, EXAM);

// ---- multiple choice: the claims each option makes, in the order the page lists them (the correct option first). null = a claim in words only ----
const MC_CHECKS = [];
const mc = (fragments, claims) => MC_CHECKS.push({ fragments: [].concat(fragments), claims });
const trueLength = lengthOf(cartesian((x) => x ** 3), 0, 2);
mc('Which integral gives the length of {m:y=x^3}', [close(integrate((x) => sqrt(1 + 9 * x ** 4), 0, 2), trueLength), close(integrate((x) => sqrt(1 + x ** 6), 0, 2), trueLength), close(integrate((x) => sqrt(1 + 3 * x * x), 0, 2), trueLength)]);
mc('Why is there a {m:1} inside the square root', [null, null, null]);
const sampleCurve = [(t) => t * t, (t) => t ** 3];
const sampleLength = lengthOf(sampleCurve, 1, 2);
const sampleRates = (t) => [derivative(sampleCurve[0], t), derivative(sampleCurve[1], t)];
mc('Which expression is the small length', [
  close(integrate((t) => { const [a, b] = sampleRates(t); return sqrt(a * a + b * b); }, 1, 2), sampleLength),
  close(integrate((t) => { const [a, b] = sampleRates(t); return sqrt(a + b); }, 1, 2), sampleLength),
  close(integrate((t) => { const [a, b] = sampleRates(t); return sqrt(1 + a * a + b * b); }, 1, 2), sampleLength),
]);
const limitCurve = [(t) => t * t, (t) => t ** 3 / 3 - t];
mc('Which limits of {m:t} give the arc from', [close(limitCurve[0](1), 1) && close(limitCurve[0](3), 9), close(limitCurve[0](1), 1) && close(limitCurve[0](9), 9), close(limitCurve[0](-3), 1) && close(limitCurve[0](3), 9)]);
const sineLength = lengthOf(polar(sin), 0, PI);
mc('Which integral gives the length of the curve {m:r=sin(theta)}', [
  close(integrate((t) => sqrt(sin(t) ** 2 + cos(t) ** 2), 0, PI), sineLength),
  close(integrate((t) => sqrt(1 + sin(t) ** 2 + cos(t) ** 2), 0, PI), sineLength),
  close(0.5 * integrate((t) => sin(t) ** 2, 0, PI), sineLength),
]);
const polarSample = (t) => 2 + sin(t);
const polarSpeedSquared = speedOf(polar(polarSample))(0.7) ** 2;
const polarRateSquared = derivative(polarSample, 0.7) ** 2;
mc('A small step along a polar curve', [close(polarSpeedSquared, polarRateSquared + polarSample(0.7) ** 2), close(polarSpeedSquared, polarRateSquared + 1), close(polarSpeedSquared, polarRateSquared + polarSample(0.7) ** 4)]);
const parabolaArea = areaAboutX(cartesian((x) => x * x), 0, 1) * PI;
mc('The curve {m:y=x^2} for {m:0<=x<=1} is spun about the {m:x}-axis. Which integral', [
  close(2 * PI * integrate((x) => x * x * sqrt(1 + 4 * x * x), 0, 1), parabolaArea),
  close(2 * PI * integrate((x) => x * sqrt(1 + 4 * x * x), 0, 1), parabolaArea),
  close(2 * PI * integrate((x) => x * x * sqrt(1 + (x * x) ** 2), 0, 1), parabolaArea),
]);
mc('Why does the surface area formula contain', [null, null, null]);
const aboutYCurve = [(t) => t * t + 1, (t) => t];
const aboutYTruth = areaAboutY(aboutYCurve, 0, 1) * PI;
const aboutYSpeed = speedOf(aboutYCurve);
mc('is spun about the {m:y}-axis. Which integral gives the surface area?', [
  close(2 * PI * integrate((t) => aboutYCurve[0](t) * aboutYSpeed(t), 0, 1), aboutYTruth),
  close(2 * PI * integrate((t) => aboutYCurve[1](t) * aboutYSpeed(t), 0, 1), aboutYTruth),
  close(PI * integrate((t) => aboutYCurve[0](t) ** 2 * derivative(aboutYCurve[1], t), 0, 1), aboutYTruth),
]);
const rootTruth = areaAboutX(squareRootCurve(3).slice(0, 2), 0, sqrt(3)) * PI;
mc('is written as {m:x=t^2}, {m:y=t} with', [
  close(2 * PI * integrate((t) => t * sqrt(4 * t * t + 1), 0, sqrt(3)), rootTruth),
  close(2 * PI * integrate((t) => t * sqrt(4 * t * t + 1), 0, 3), rootTruth),
  close(2 * PI * integrate((t) => t * t * sqrt(4 * t * t + 1), 0, sqrt(3)), rootTruth),
]);
mc('Which curve has {m:frac(ds, dx)=cosh(x)}', [cosh, sinh, (x) => log(cosh(x))].map((fn) => close(speedOf(cartesian(fn))(0.8), cosh(0.8))));
// spot the mistake
const squareCurve = cartesian((x) => x * x);
mc('Ana says', [!close(integrate((x) => 1 + (2 * x) ** 2, 0, 1), lengthOf(squareCurve, 0, 1)) && close(integrate((x) => sqrt(1 + (2 * x) ** 2), 0, 1), lengthOf(squareCurve, 0, 1)), close(derivative(squareCurve[1], 0.6), 0.6), null]);
mc('Ben says', [close(derivative((x) => x ** 1.5, 1.7) ** 2, 2.25 * 1.7) && !close((1.7 ** 1.5) ** 2, 2.25 * 1.7), !close((1.7 ** 1.5) ** 2, 1.7 ** 3), null]);
const cleoCurve = [(u) => (u * u) / 2, (u) => u]; // y = sqrt(2x) for 0 <= x <= 12, as x = u^2/2, y = u with u up to sqrt(24)
const cleoTop = sqrt(24);
mc('Cleo says', [!close(areaAboutY(cleoCurve, 0, cleoTop), areaAboutX(cleoCurve, 0, cleoTop)), close(areaAboutX(cleoCurve, 0, cleoTop) / 2, areaAboutX(cleoCurve, 0, cleoTop)), close(2 * integrate((u) => u * u, 0, cleoTop), areaAboutX(cleoCurve, 0, cleoTop))]);
const danCurve = [(t) => t * t, (t) => t ** 3];
mc('Dan says', [
  close(speedOf(danCurve)(0.7) ** 2, 4 * 0.7 ** 2 + 9 * 0.7 ** 4) && !close(speedOf(danCurve)(0.7) ** 2, 2 * 0.7 + 3 * 0.7 ** 2),
  close(derivative(danCurve[1], 0.7), 0.7 ** 2),
  close(speedOf(danCurve)(0.7) ** 2, 1 + 4 * 0.7 ** 2 + 9 * 0.7 ** 4),
]);
const cardioid = polar((t) => 1 + cos(t));
mc('Eve says', [close(speedOf(cardioid)(4), 2 * Math.abs(cos(2))) && close(lengthOf(cardioid, 0, 2 * PI), 8), close(lengthOf(cardioid, 0, 2 * PI), 0), close(lengthOf(cardioid, 0, PI), 8)]);
// volume against surface: thin discs and thin frusta, summed directly
const spinCurve = (x) => 1 + x * x;
const PIECES = 20000;
let discTotal = 0;
let frustumTotal = 0;
for (let piece = 0; piece < PIECES; piece += 1) {
  const left = piece / PIECES;
  const right = (piece + 1) / PIECES;
  discTotal += PI * spinCurve((left + right) / 2) ** 2 * (right - left);
  frustumTotal += PI * (spinCurve(left) + spinCurve(right)) * hypot(right - left, spinCurve(right) - spinCurve(left));
}
const spinPair = cartesian(spinCurve);
mc('Which pair gives the quantity added up', [
  close(PI * volumeAboutX(spinPair, 0, 1), discTotal, 1e-6) && close(PI * areaAboutX(spinPair, 0, 1), frustumTotal, 1e-6),
  close(PI * areaAboutX(spinPair, 0, 1), discTotal, 1e-6),
  close(PI * integrate((x) => spinCurve(x) ** 2 * speedOf(spinPair)(x), 0, 1), frustumTotal, 1e-6),
]);

// ---- the numbers in the worked examples: [name, computed, claimed] ----
const WORKED = [
  ['lesson 1, a straight line', lengthOf(cartesian((x) => 2 * x + 1), 0, 3), 3 * sqrt(5)],
  ['lesson 1, a power with a neat root', lengthOf(power32, 0, sqrt(8)), 52 / 3],
  ['lesson 1, a perfect square', lengthOf(cartesian(chordCurve), 1, 2), 17 / 12],
  ['lesson 1, a perfect square with a bracket', lengthOf(cartesian((x) => ((x * x + 2) ** 1.5) / 3), 0, 3), 12],
  ['lesson 1, the hanging chain', lengthOf(cartesian(cosh), 0, log(3)), 4 / 3],
  ['lesson 1, x in terms of y', lengthOf([(t) => t ** 3 / 3 + 1 / (4 * t), (t) => t], 1, 2), 59 / 24],
  ['lesson 1, not a perfect square', lengthOf(cartesian((x) => (x * x) / 2), 0, 2), 2.958],
  ['lesson 1, finish it', lengthOf([(u) => 1 + u * u, (u) => (2 / 3) * u ** 3], 0, sqrt(3)), 14 / 3],
  ['lesson 2, a straight line', lengthOf([(t) => 5 * t, (t) => 12 * t], 0, 2), 26],
  ['lesson 2, a semicircle', lengthOf([(t) => 2 * cos(t), (t) => 2 * sin(t)], 0, PI), 2 * PI],
  ['lesson 2, a perfect square in t', lengthOf(limitCurve, 0, 3), 12],
  ['lesson 2, limits given as values of x', lengthOf(limitCurve, 2, 4), 62 / 3],
  ['lesson 2, the cycloid', lengthOf([cycloidX, cycloidY], 0, 2 * PI), 8],
  ['lesson 2, a spiral', lengthOf([(t) => exp(t) * cos(t), (t) => exp(t) * sin(t)], 0, log(3)), 2 * sqrt(2)],
  ['lesson 2, an astroid', lengthOf([(t) => cos(t) ** 3, (t) => sin(t) ** 3], 0, PI / 2), 3 / 2],
  ['lesson 2, finish it', lengthOf([(u) => 3 * u * u, (u) => 2 * u ** 3], 0, sqrt(3)), 14],
  ['lesson 3, a circle', lengthOf(polar(() => 3), 0, 2 * PI), 6 * PI],
  ['lesson 3, a circle through the pole', lengthOf(polar((t) => 4 * cos(t)), -PI / 2, PI / 2), 4 * PI],
  ['lesson 3, an exponential spiral', lengthOf(polar(exp), 0, log(4)), 3 * sqrt(2)],
  ['lesson 3, the whole cardioid', lengthOf(polar((t) => 2 * (1 + cos(t))), -PI, PI), 16],
  ['lesson 3, a straight line in disguise', lengthOf(polar((t) => 3 / cos(t)), 0, PI / 4), 3],
  ['lesson 3, an Archimedean spiral', lengthOf(polar((t) => t), 0, PI), 6.110],
  ['lesson 3, finish it', lengthOf(polar((t) => 5 * (1 - cos(t))), 0, 2 * PI), 40],
  ['lesson 4, a cone', areaAboutX(cartesian((x) => (4 * x) / 3), 0, 3), 20],
  ['lesson 4, y times ds simplifies', areaAboutX(squareRootCurve(2).slice(0, 2), 0, sqrt(2)), 13 / 3],
  ['lesson 4, a sphere', areaAboutX([(u) => 3 * cos(u), (u) => 3 * sin(u)], 0, PI), 36],
  ['lesson 4, a perfect square again', areaAboutX(cartesian(chordCurve), 1, 2), 47 / 16],
  ['lesson 4, about the y-axis', areaAboutY(cartesian((x) => (x * x) / 2), 0, sqrt(3)), 14 / 3],
  ['lesson 4, a bowl', PI * areaAboutY(cartesian((x) => x * x), 0, 1), 5.330],
  ['lesson 4, a hyperbolic identity', areaAboutX(cartesian(cosh), 0, log(2)), 1.631],
  ['lesson 4, finish it', areaAboutX(cartesian((x) => (3 * x) / 4), 0, 4), 15],
  ['lesson 5, a sphere', areaAboutX([(t) => 2 * cos(t), (t) => 2 * sin(t)], 0, PI), 16],
  ['lesson 5, about the y-axis', areaAboutY(limitCurve, 0, 3), 576 / 5],
  ['lesson 5, the cycloid', areaAboutX([cycloidX, cycloidY], 0, 2 * PI), 64 / 3],
  ['lesson 5, an astroid', areaAboutX([(t) => cos(t) ** 3, (t) => sin(t) ** 3], 0, PI / 2), 6 / 5],
  ['lesson 5, finish it', areaAboutX([(t) => 3 * t, (t) => 4 * t], 0, 2), 80],
  ['flip it, an unknown limit', lengthOf([(u) => u * u, (u) => (2 / 3) * u ** 3], 0, sqrt(3)), 14 / 3],
  ['flip it, a surface area to a limit', areaAboutX(cartesian((x) => (4 * x) / 3), 0, 6), 80],
];

// ================= the tests =================
const valueOfKey = (key) => { const fraction = /^(-?\d+)\/(\d+)$/.exec(key); return fraction ? Number(fraction[1]) / Number(fraction[2]) : Number(key); };
const isDecimalKey = (key) => key.includes('.');
/** A decimal answer must be at least 0.0003 from the point where the 3rd decimal place rounds the other way. */
const farFromRoundingEdge = (value) => Math.abs(((Math.abs(value) * 1000) % 1) - 0.5) >= 0.3;
const numbersIn = (key) => key.match(/\d+\/\d+|\d+(?:\.\d+)?/g) ?? [];
const mentionsValue = (message, wrongKey) => numbersIn(wrongKey).every((found) => {
  const fraction = /^(\d+)\/(\d+)$/.exec(found);
  return message.includes(found) || (fraction !== null && message.includes(`frac(${fraction[1]}, ${fraction[2]})`));
});
const covered = new Set();
const wrongFor = (question, wrongKey) => question.wrongs.find((wrong) => wrong.values.includes(wrongKey));

test('every typed question has a truth in the table, and the keys are that truth (by numerical integration)', () => {
  for (const check of CHECKS) {
    const question = findIn(check.within, ...check.fragments);
    assert.ok(!covered.has(question), `a question is checked twice: ${check.fragments.join(' + ')}`);
    covered.add(question);
    const truth = check.truth();
    assert.ok(question.keys.length > 0, `${check.fragments[0]}: has keys`);
    for (const key of question.keys) {
      const decimal = isDecimalKey(key);
      assert.ok(close(valueOfKey(key), truth, decimal ? 5e-4 : 1e-6), `${check.fragments[0]}: key ${key} should be ${truth}`);
      if (decimal) assert.ok(farFromRoundingEdge(truth), `${check.fragments[0]}: ${truth} is too near a rounding edge`);
    }
  }
  assert.equal(covered.size, typed.length, 'every typed question is in the table');
});

test('every wrong answer is a named slip with its own value, never also a right answer', () => {
  for (const check of CHECKS) {
    const question = findIn(check.within, ...check.fragments);
    const truth = check.truth();
    assert.equal(question.wrongs.length, Object.keys(check.slips).length, `${check.fragments[0]}: every wrong-answer message is in the table, and every slip has a message`);
    for (const [wrongKey, slip] of Object.entries(check.slips)) {
      const wrong = wrongFor(question, wrongKey);
      assert.ok(wrong, `${check.fragments[0]}: a message for ${wrongKey}`);
      assert.ok(mentionsValue(wrong.message, wrongKey), `${check.fragments[0]}: the message for ${wrongKey} states its value`);
      assert.ok(wrong.message.length > 40, `${check.fragments[0]}: the message for ${wrongKey} says what went wrong`);
      for (const value of wrong.values) {
        assert.ok(!matches(value, question.keys, question.mode), `${check.fragments[0]}: ${value} is not also a right answer`);
        const expected = slip();
        assert.ok(close(valueOfKey(value), expected, isDecimalKey(value) ? 5e-4 : 1e-6), `${check.fragments[0]}: the slip ${value} should be ${expected}`);
        assert.ok(!close(expected, truth, 1e-6), `${check.fragments[0]}: the slip ${value} differs from the truth`);
      }
    }
  }
});

test('typed answers are accepted in their other written forms', () => {
  assert.ok(matches('4.5', ['9/2', '4.5'], 'value'));
  assert.ok(matches('21/16', findIn(EXAM, 'Find the exact length of this curve').keys, 'value'));
  assert.ok(matches('1.3125', ['21/16', '1.3125'], 'value'));
});

test('every multiple-choice question has one true option, and every other option is false', () => {
  const seen = new Set();
  for (const check of MC_CHECKS) {
    const question = find(...check.fragments);
    seen.add(question);
    assert.equal(question.options.length, check.claims.length, `${check.fragments[0]}: one claim per option`);
    assert.equal(question.options.filter((option) => option.isCorrect).length, 1, `${check.fragments[0]}: one correct option`);
    assert.ok(question.options[0].isCorrect, `${check.fragments[0]}: the correct option is written first (the page shuffles them)`);
    check.claims.forEach((claim, index) => {
      if (index === 0) assert.notEqual(claim, false, `${check.fragments[0]}: the correct option is true`);
      else assert.notEqual(claim, true, `${check.fragments[0]}: option ${index} is false`);
    });
    const texts = question.options.map((option) => plain(option.html));
    assert.equal(new Set(texts).size, texts.length, `${check.fragments[0]}: no two options are the same`);
    const longestWrong = Math.max(...texts.slice(1).map((text) => text.length));
    assert.ok(texts[0].length <= longestWrong, `${check.fragments[0]}: the correct option is not visibly the longest`);
  }
  assert.equal(seen.size, choices.length, 'every multiple-choice question is checked');
});

test('every wrong option explains why it is wrong without giving away the right one', () => {
  for (const question of choices) {
    for (const option of question.options.filter((candidate) => !candidate.isCorrect)) {
      assert.ok(option.why && option.why.length >= 40, `${readableText(question).slice(0, 50)}: a reason of at least 40 characters`);
      assert.ok(!/[{}<>^_=]/.test(option.why), `${readableText(question).slice(0, 50)}: the reason is plain text`);
    }
  }
});

test('the numbers in every worked example are right', () => {
  for (const [name, computed, claimed] of WORKED) {
    const decimal = !Number.isInteger(claimed * 1000) || String(claimed).includes('.');
    assert.ok(close(computed, claimed, decimal && String(claimed).includes('.') ? 5e-4 : 1e-6), `worked example: ${name}: ${computed} should be ${claimed}`);
  }
  assert.equal(roundTo3(lengthOf(cartesian((x) => (x * x) / 2), 0, 2)), 2.958);
});

test('the three figures carry numbers that are true, and every curve in them is drawn from the right function', () => {
  const chordTotal = CHORD_XS.slice(1).reduce((sum, x, index) => sum + chordLength(cartesian(chordCurve), CHORD_XS[index], x), 0);
  assert.ok(Math.abs(chordTotal - 1.4125) < 5e-4, `the chords add up to ${chordTotal}`);
  assert.ok(chordTotal < 17 / 12, 'the chords are shorter than the curve');
  assert.ok(close(lengthOf(cartesian(chordCurve), 1, 2), 17 / 12));
  assert.ok(close(chordCurve(1), 2 / 3) && close(chordCurve(2), 19 / 12), 'the marked points');
  assert.ok(close(lengthOf([cycloidX, cycloidY], 0, 2 * PI), 8), 'the arch is 8 long');
  assert.ok(close(sqrt(2) ** 2, 2), 'the radius marked at x = 2 is sqrt(2)');
  for (const [id, build] of Object.entries(FIGURES)) {
    assert.ok(id.startsWith('arc-length-surface-area-'), `${id}: figure keys carry the topic name`);
    const svg = build();
    assert.ok(svg.includes(`aria-labelledby="${id}-t ${id}-d"`), `${id}: a title and a description`);
    assert.ok(/^[\x00-\x7f]*$/.test(svg.replace(/[\u0080-\uffff]/g, '')), `${id}: plain`);
    assert.ok(SOURCE.includes(`{fig:${id}}`), `${id}: the page uses it`);
  }
  assert.equal(Object.keys(FIGURES).length, 7);
});

test('the triangle of one piece, the band and the strip are drawn from their curves', () => {
  // the triangle: both ends of the chord are on the curve, and the curve stays below the chord, inside the triangle
  const [x1, y1, x2, y2] = /data-chord="([^"]*)"/.exec(FIGURES['arc-length-surface-area-piece']())[1].split(',').map(Number);
  assert.deepEqual([x1, x2], [PIECE.from, PIECE.to]);
  assert.ok(close(y1, chordCurve(x1), 1e-5) && close(y2, chordCurve(x2), 1e-5));
  for (const part of [0.1, 0.5, 0.9]) {
    const height = chordCurve(x1 + part * (x2 - x1));
    assert.ok(height < y1 + part * (y2 - y1) && height > y1);
  }
  // the band: ds joins two points of y = sqrt(x), dx is the distance straight across, and ds is the longer
  const band = FIGURES['arc-length-surface-area-band']();
  const ends = (name) => { const found = new RegExp(`data-measure="${name}" data-from="([^"]*)" data-to="([^"]*)"`).exec(band); return [found[1], found[2]].map((pair) => pair.split(',').map(Number)); };
  const [[fromX, fromY], [toX, toY]] = ends('ds');
  assert.ok(close(fromY, sqrt(fromX), 1e-5) && close(toY, sqrt(toX), 1e-5));
  const [acrossFrom, acrossTo, level] = /data-across="([^"]*)"/.exec(band)[1].split(',').map(Number);
  assert.ok(close(level, fromY, 1e-5), 'dx starts at the lower end of ds, so ds is the hypotenuse');
  assert.deepEqual([acrossFrom, acrossTo], [fromX, toX]);
  assert.deepEqual([fromX, toX], [BAND.from, BAND.to]);
  const ds = Math.hypot(toX - fromX, toY - fromY);
  assert.ok(ds > 1.37 * (toX - fromX), 'the slant shows');
  // the strip: as long as the circle of the middle radius, as wide as ds, so its area is that of the slanted band
  const [length, width] = /data-strip="([^"]*)"/.exec(FIGURES['arc-length-surface-area-strip']())[1].split(',').map(Number);
  assert.ok(close(width, ds, 1e-5) && close(width, bandWidth(), 1e-5));
  assert.ok(close(length, PI * (fromY + toY), 1e-5) && close(length, stripLength(), 1e-5) && close(bandRadius(), (fromY + toY) / 2, 1e-5));
  const chordBand = PI * (fromY + toY) * ds; // the curved area of a cone with its tip cut off
  assert.ok(close(length * width, chordBand, 1e-5));
  // each picture comes after the words it draws
  for (const [before, after] of [['chords', 'piece'], ['spin', 'band'], ['band', 'strip']]) {
    assert.ok(SOURCE.indexOf(`{fig:arc-length-surface-area-${before}}`) < SOURCE.indexOf(`{fig:arc-length-surface-area-${after}}`));
  }
});

test('the polar step is drawn from its curve: the arc is r d theta long, at right angles to dr, and the pieces nearly obey Pythagoras', () => {
  const svg = FIGURES['arc-length-surface-area-polar-step']();
  const [start, end, r, rEnd] = /data-polar-step="([^"]*)"/.exec(svg)[1].split(',').map(Number);
  assert.ok(close(start, POLAR_STEP.start, 1e-5) && close(end, POLAR_STEP.start + POLAR_STEP.step, 1e-5));
  assert.ok(close(r, polarStepCurve(start), 1e-5) && close(rEnd, polarStepCurve(end), 1e-5) && rEnd > r, 'both ends are on the curve');
  // for a small step, the true length of the curve is close to the root of (r d theta)^2 + dr^2
  const small = 1e-4;
  const trueLength = lengthOf([(t) => polarStepCurve(t) * cos(t), (t) => polarStepCurve(t) * sin(t)], start, start + small);
  assert.ok(Math.abs(trueLength / Math.hypot(r * small, polarStepCurve(start + small) - r) - 1) < 1e-3);
  for (const words of ['>ds<', '>dr<', 'r dθ', 'angle θ + dθ']) assert.ok(svg.includes(words), words);
});

test('the solutions in the spot-the-mistake and flip-it options quote true numbers', () => {
  // Ana: the right integral is (1/4)(2 sqrt(5) + asinh 2) = 1.479, and the half-version the page used to print is 1.840
  const anaLength = lengthOf(cartesian((x) => x * x), 0, 1);
  assert.ok(close(anaLength, (2 * sqrt(5) + asinh(2)) / 4) && roundTo3(anaLength) === 1.479);
  assert.ok(!close(anaLength, (sqrt(5) + asinh(2)) / 2) && roundTo3((sqrt(5) + asinh(2)) / 2) === 1.84);
  assert.ok(close(sqrt(5) * 2, 4.4721, 1e-4) && close(asinh(2), 1.4436, 1e-4));
  // flip it: ds/dx = cosh x. For y = ln(cosh x) at x = 1 the root is about 1.58 and cosh squared is about 2.38 (at x = 0 both are 1)
  const chainSpeedSquared = speedOf(cartesian((x) => log(cosh(x))))(1) ** 2;
  assert.ok(close(chainSpeedSquared, 1.58, 3e-3) && close(cosh(1) ** 2, 2.38, 3e-3));
  assert.ok(close(speedOf(cartesian((x) => log(cosh(x))))(0) ** 2, cosh(0) ** 2, 1e-6));
  // Cleo: y = sqrt(2x) on 0 <= x <= 12 has S = 248 pi / 3 (about 259.7), and y times the root is sqrt(2x + 1)
  assert.ok(close(areaAboutX(cleoCurve, 0, cleoTop) * PI, (248 * PI) / 3) && Math.abs((248 * PI) / 3 - 259.7) < 0.05);
  for (const x of [0.5, 3, 11]) assert.ok(close(sqrt(2 * x) * speedOf(cartesian((u) => sqrt(2 * u)))(x), sqrt(2 * x + 1), 1e-6));
  // r = theta on 0 to 3.5 is 7.353, and a student who rounds as they go (3dp intermediates) lands on the same answer
  const rounded = (roundTo3(3.5 * sqrt(13.25)) + roundTo3(asinh(3.5))) / 2;
  assert.equal(roundTo3(rounded), 7.353);
  assert.equal(roundTo3(roundTo3(4 * sqrt(17)) + roundTo3(asinh(4))), 18.587);
});

test('every typed decimal answer is at least 0.0003 from a rounding boundary', () => {
  let decimals = 0;
  for (const check of CHECKS) {
    const question = findIn(check.within, ...check.fragments);
    if (!question.keys.some(isDecimalKey)) continue;
    decimals += 1;
    const value = check.truth();
    const distance = Math.abs(((Math.abs(value) * 1000) % 1) - 0.5) / 1000;
    assert.ok(distance >= 0.0003, `${check.fragments[0]}: ${value} is only ${distance} from a rounding boundary`);
  }
  assert.ok(decimals >= 10, 'the decimal questions were found');
});

test('the page has the planned shape: questions, check sets, help and mark schemes', () => {
  assert.equal(choices.length, 17, 'multiple-choice questions');
  assert.equal(written.length, 8, 'written show-that questions');
  assert.equal(CHECKS.length, typed.length, 'every typed question is in the table');
  for (const question of QUESTIONS) {
    assert.ok(question.ladderSteps >= 2, `${readableText(question).slice(0, 60)}: a help ladder of at least two steps`);
    assert.ok(question.block.includes('class="solution"'), `${readableText(question).slice(0, 60)}: a solution`);
  }
  for (const question of typed) assert.ok(question.wrongs.length >= 1, `${readableText(question).slice(0, 60)}: at least one wrong-answer message`);
  const counts = {
    'Warm-up: what do you remember?': 5,
    'Check your knowledge: arc length of a Cartesian curve': 9,
    'Check your knowledge: arc length of a parametric curve': 9,
    'Check your knowledge: arc length in polar coordinates': 8,
    'Check your knowledge: surface area from a Cartesian curve': 8,
    'Check your knowledge: surface area from parametric equations': 8,
    'Check your knowledge: prove it': 4,
    'Check your knowledge: flip it': 5,
    'Spot the mistake': 5,
    'Check your knowledge: mixed review': 8,
    'Exam style': 16,
  };
  for (const [heading, count] of Object.entries(counts)) assert.equal(QUESTIONS.filter((question) => question.heading === heading).length, count, `${heading}: ${count} questions`);
  assert.equal(QUESTIONS.length, Object.values(counts).reduce((sum, count) => sum + count, 0), 'no question sits outside a counted section');
  assert.equal(SOURCE.match(/class="worked"/g).length + SOURCE.match(/class="worked faded"/g).length, 40, 'worked examples (including 5 faded ones)');
});

test('the exam-style questions have four ten-mark questions, each part with a matching mark scheme', () => {
  const examParts = QUESTIONS.filter((question) => question.heading === 'Exam style');
  for (let at = 0; at < examParts.length; at += 4) {
    const total = examParts.slice(at, at + 4).reduce((sum, part) => sum + part.marks, 0);
    assert.equal(total, 10, `exam question ${at / 4 + 1} is worth 10 marks`);
  }
  for (const part of QUESTIONS.filter((question) => question.block.includes('class="markscheme"'))) {
    const scheme = /<ul class="markscheme">([\s\S]*?)<\/ul>/.exec(part.block)[1];
    assert.equal((scheme.match(/<li><b>(?:M|A|B)1<\/b>/g) ?? []).length, part.marks, `${readableText(part).slice(0, 60)}: one mark-scheme line per mark`);
  }
  assert.equal(examParts.filter((question) => question.type === 'show').length, 4);
});

test('every exam show-that part is true, tested with numbers', () => {
  // Q1(b): 1 + y'^2 = (x^3/4 + 1/x^3)^2
  for (const x of [1, 1.4, 2]) assert.ok(close(speedOf(examOne)(x) ** 2, (x ** 3 / 4 + 1 / x ** 3) ** 2, 1e-6));
  // Q2(b): x'^2 + y'^2 = 4 (t^2 + 1)^2
  for (const t of [1, 2, 2.7]) assert.ok(close(speedOf(examTwo)(t) ** 2, 4 * (t * t + 1) ** 2, 1e-6));
  // Q3(b): r^2 + r'^2 = (25/16) e^(3 theta/2)
  for (const t of [0, 0.5, 1.2]) assert.ok(close(speedOf(examThree)(t) ** 2, (25 / 16) * exp((3 * t) / 2), 1e-6));
  // Q4(b): y * ds/dx = 2 sqrt(x + 1)
  for (const x of [0.5, 2, 3]) assert.ok(close(2 * sqrt(x) * speedOf(cartesian((u) => 2 * sqrt(u)))(x), 2 * sqrt(x + 1), 1e-6));
  // prove it: the sphere of radius R has area 4 pi R^2, a polar curve has speed^2 = r^2 + r'^2, cosh has length sinh
  for (const radius of [1, 2.5]) assert.ok(close(PI * areaAboutX([(u) => radius * cos(u), (u) => radius * sin(u)], 0, PI), 4 * PI * radius * radius, 1e-6));
  assert.ok(close(lengthOf(cartesian(cosh), 0, 1.7), sinh(1.7), 1e-6));
  const wobble = (t) => 3 + sin(2 * t);
  assert.ok(close(speedOf(polar(wobble))(0.9) ** 2, wobble(0.9) ** 2 + derivative(wobble, 0.9) ** 2, 1e-6));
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
});

test('the maths shorthand follows the rules', () => {
  const shorthand = [...SOURCE.matchAll(/\{m:((?:[^{}]|\{[^{}]*\})*)\}/g)].map((found) => found[1]);
  assert.ok(shorthand.length > 400, 'the page uses the maths shorthand');
  for (const text of shorthand) {
    assert.ok(text.length <= 110, `at most 110 characters: ${text}`);
    assert.ok(!/!=/.test(text), `no "!=" : ${text}`);
    assert.ok(!/\bint\b(?!\()/.test(text), `an integral is written int(...): ${text}`);
    for (const equation of text.split(/[,;]/)) {
      const sides = equation.split('=');
      if (sides.length === 2) assert.notEqual(sides[0].trim(), sides[1].trim(), `no tautology: ${text}`);
    }
  }
  assert.ok(!/(data-why|data-if)="[^"]*\{m:/.test(SOURCE), 'no shorthand inside an attribute');
  assert.ok(!/(data-why|data-if)="[^"]*>/.test(SOURCE), 'no ">" inside an attribute');
});

test('the page builds on its three prerequisites, and the topic row and extras are in place', () => {
  const firstKeyBox = /<div class="key">([\s\S]*?)<\/div>/.exec(SOURCE)[1];
  assert.deepEqual([...firstKeyBox.matchAll(/href="([^"#]*)(?:#[^"]*)?"/g)].map((found) => found[1]).filter((link) => link.endsWith('.html')).sort(), ['hyperbolic-calculus.html', 'polar-area.html', 'volumes-of-revolution.html']);
  const topics = readFileSync(join(ROOT, 'src', 'book', 'further', 'topics.mjs'), 'utf8');
  assert.match(topics, /t\('arc-length-surface-area'/);
  const extras = readFileSync(join(ROOT, 'src', 'book', 'further', 'topics', 'arc-length-surface-area.mjs'), 'utf8');
  assert.ok(/^[\x00-\x7f]*$/.test(extras), 'the extras file is plain ASCII');
  assert.match(extras, /surface area of revolution/);
  const figures = readFileSync(join(ROOT, 'src', 'book', 'further', 'figures', 'arc-length-surface-area.mjs'), 'utf8');
  assert.ok(/^[\x00-\x7f]*$/.test(figures), 'the figures file is plain ASCII');
});
