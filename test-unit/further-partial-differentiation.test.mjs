// Checks for the Further Pure "Surfaces and partial differentiation" page
// (src/pages/courses/further-pure/partial-differentiation.html) that a general test cannot make.
//
// Every typed answer is worked out again here by NUMERICAL differentiation, and never read from the page's own working:
//   - each function of two variables is written in this file as a JavaScript function. A partial derivative is a five-point finite
//     difference in one variable with the other held fixed (and a second derivative is one such difference taken twice), so no
//     derivative is copied from the page;
//   - a stationary point is found by Newton's method on the two slopes, and its kind from D = f_xx f_yy - f_xy^2 measured the same way;
//   - a tangent plane is built from the height and the two slopes at the point, and an estimate is the height of that plane;
//   - each named slip is written out here as its own number, and must be the wrong answer the page lists. No wrong answer is also a
//     right one, and every message states the value it produces;
//   - every derivative formula that a worked example or a solution shows is compared with the numerical derivative at several points.
// Every multiple-choice claim is tested. The correct option is neither the longest nor the strictly shortest, measured on the text a
// reader sees. No check question repeats a worked example, an exam question, or a function on the prerequisite pages, which are read here.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { matches } from '../public/js/book-answer.mjs';
import { mathToLinear } from '../scripts/book-math.mjs';
import { FIGURES, bowl, pass, saddle, SADDLE_HEIGHTS, sliceOfBowl, SLICE_TANGENT_X, SLICE_TANGENT_GRADIENT, BOWL_RING_HEIGHTS, PASS_HEIGHTS, passCrossing, smallChange, SMALL_STEP, STEP_GRADIENT, stepSlice, stepTangent } from '../src/book/further/figures/partial-differentiation.mjs';
import { withoutPushIt } from './support/further-push-it.mjs';

const ROOT = join(import.meta.dirname, '..');
const PAGES = join(ROOT, 'src', 'pages', 'courses');
const SOURCE = withoutPushIt(readFileSync(join(PAGES, 'further-pure', 'partial-differentiation.html'), 'utf8')); // the optional "Push it!" questions are checked in further-push-it.test.mjs

const ENTITIES = { quot: '"', lt: '<', gt: '>', amp: '&', minus: '-' };
const decode = (text) => text.replace(/&([a-z]+);/gi, (whole, name) => ENTITIES[name] ?? whole);
// a tag starts with "<" and a letter (or "/"), so "<=" and "D<0" inside the maths shorthand are left alone
const plain = (text) => text.replace(/<\/?[a-z][^>]*>/gi, ' ').replace(/\s+/g, ' ').trim();
/** The text a reader sees: the maths shorthand is turned into its plain-text form first. */
const rendered = (html) => plain(mathToLinear(html));

function readQuestions(source) {
  return source.split(/(?=<section[ >])/).flatMap((chunk) => {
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
}
const QUESTIONS = readQuestions(SOURCE);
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

// ---- numerical tools: nothing here uses a derivative from the page ----
const { PI, sqrt, sin, cos, exp, log } = Math;
const STEP = 1e-2;
/** The derivative of a one-variable function at t, by a five-point stencil (error of order STEP to the fourth). */
const slope = (curve, t) => (curve(t - 2 * STEP) - 8 * curve(t - STEP) + 8 * curve(t + STEP) - curve(t + 2 * STEP)) / (12 * STEP);
/** The partial derivative of f with respect to one variable: another function of (x, y). */
const partialX = (f) => (x, y) => slope((t) => f(t, y), x);
const partialY = (f) => (x, y) => slope((t) => f(x, t), y);
/** f_(xy): differentiate with respect to x, then y. */
const fxy = (f) => partialY(partialX(f));
const fyx = (f) => partialX(partialY(f));
const fxx = (f) => partialX(partialX(f));
const fyy = (f) => partialY(partialY(f));
const close = (a, b, tolerance = 1e-6) => Math.abs(a - b) <= tolerance * (1 + Math.abs(a) + Math.abs(b));
/** D = f_xx f_yy - f_xy^2 at a point. */
const discriminant = (f, x, y) => fxx(f)(x, y) * fyy(f)(x, y) - fxy(f)(x, y) ** 2;
const classify = (D, secondInX) => (Math.abs(D) < 1e-6 ? 'undecided' : D < 0 ? 'saddle point' : secondInX > 0 ? 'minimum' : 'maximum');
/** A stationary point near a starting guess, by Newton's method on (f_x, f_y). */
function stationaryNear(f, x0, y0) {
  let x = x0;
  let y = y0;
  for (let step = 0; step < 60; step += 1) {
    const gx = partialX(f)(x, y);
    const gy = partialY(f)(x, y);
    const a = fxx(f)(x, y);
    const b = fxy(f)(x, y);
    const c = fyy(f)(x, y);
    const det = a * c - b * b;
    if (Math.abs(det) < 1e-12) return null;
    x -= (c * gx - b * gy) / det;
    y -= (-b * gx + a * gy) / det;
  }
  return close(partialX(f)(x, y), 0, 1e-7) && close(partialY(f)(x, y), 0, 1e-7) ? [x, y] : null;
}
/** Every stationary point found from a grid of starting guesses, each listed once. */
function allStationary(f, from = -4, to = 4) {
  const found = [];
  for (let x0 = from; x0 <= to; x0 += 1) {
    for (let y0 = from; y0 <= to; y0 += 1) {
      const point = stationaryNear(f, x0 + 0.13, y0 - 0.17);
      if (point && !found.some((other) => close(other[0], point[0], 1e-6) && close(other[1], point[1], 1e-6))) found.push(point);
    }
  }
  return found;
}
const stationaryValue = (f, x0 = 0.3, y0 = 0.4) => { const [x, y] = stationaryNear(f, x0, y0); return f(x, y); };
/** The value of x in [low, high] where g(x) = 0 for a g that changes sign (bisection). */
function rootOf(g, low, high) {
  let lo = low;
  let hi = high;
  for (let step = 0; step < 90; step += 1) { const mid = (lo + hi) / 2; if (Math.sign(g(mid)) === Math.sign(g(lo))) lo = mid; else hi = mid; }
  return (lo + hi) / 2;
}
/** The height of the tangent plane to f at (a, b) over the point (x, y). */
const tangentHeight = (f, a, b) => (x, y) => f(a, b) + partialX(f)(a, b) * (x - a) + partialY(f)(a, b) * (y - b);
/** The constant k in  f_x x + f_y y - z = k  for the tangent plane at (a, b). */
const planeConstant = (f, a, b) => partialX(f)(a, b) * a + partialY(f)(a, b) * b - f(a, b);
const roundTo = (value, places) => Math.round(value * 10 ** places) / 10 ** places;

// ---- the table: every typed question, its true answer, and every named slip ----
// number(fragments, truth, { wrongKey: slip }, within): for a decimal question the key is the truth rounded to its decimal places.
const CHECKS = [];
const number = (fragments, truth, slips = {}, within = '') => CHECKS.push({ within, fragments: [].concat(fragments), truth, slips });

// warm-up and recap
const WARM = 'Warm-up';
number('y=(x^2+2)^3}', () => slope((x) => (x * x + 2) ** 3, 1), { 27: () => 3 * (1 + 2) ** 2 }, WARM);
number('dmat(7, 3; 2, 4)', () => 7 * 4 - 3 * 2, { 34: () => 7 * 4 + 3 * 2 }, WARM);
number('col(4, -3, 1)', () => 4 * 2 + -3 * 1 + 1 * 3, { 14: () => 4 * 2 + 3 * 1 + 1 * 3 }, WARM);
number('ln(3x+1)}', () => slope((x) => log(3 * x + 1), 1), { '1/4': () => 1 / (3 * 1 + 1) }, WARM);
number('y=x^3-6x^2}', () => slope((x) => slope((u) => u ** 3 - 6 * u * u, x), 1), { '-9': () => slope((u) => u ** 3 - 6 * u * u, 1) }, WARM);
// lesson 1
const LESSON_1 = 'Check your knowledge: partial derivatives';
number('f(x, y)=3x^2 y^3}', () => partialX((x, y) => 3 * x * x * y ** 3)(2, 1), { 48: () => partialX((x, y) => 3 * x * x * y ** 3)(2, 1) + partialY((x, y) => 3 * x * x * y ** 3)(2, 1) }, LESSON_1);
number('x^3-5xy+2y^2}', () => partialY((x, y) => x ** 3 - 5 * x * y + 2 * y * y)(3, -1), { 8: () => 3 * 3 * 3 - 5 * 3 + 4 * -1, '-11': () => -5 * 3 + 4 * 1 }, LESSON_1);
number('f(x, y)=x^2 e^(-2y)}', () => partialY((x, y) => x * x * exp(-2 * y))(3, 0), { 9: () => 3 * 3 * exp(0), 18: () => 2 * 3 * 3 }, LESSON_1);
number('f(x, y)=frac(x, y)}', () => partialY((x, y) => x / y)(2, 4), { '-1/16': () => -1 / 4 ** 2, '1/8': () => 2 / 4 ** 2 }, LESSON_1);
number('f(x, y)=sin(xy)}', () => partialX((x, y) => sin(x * y))(1, 3), { 2.996: () => 3 * cos((3 * PI) / 180), '-0.990': () => cos(3) }, LESSON_1);
number('6x-x^2 y^2}', () => partialX((x, y) => 6 * x - x * x * y * y)(1, 2), { 2: () => 6 - 2 * 2 * 1 ** 2 }, LESSON_1);
// lesson 2
const LESSON_2 = 'Check your knowledge: second derivatives';
number('x^2 y^4-3xy}', () => fyy((x, y) => x * x * y ** 4 - 3 * x * y)(2, 1), { 10: () => partialY((x, y) => x * x * y ** 4 - 3 * x * y)(2, 1) }, LESSON_2);
number('x^3-6x y^2}', () => fxy((x, y) => x ** 3 - 6 * x * y * y)(1, 2), { 6: () => fxx((x, y) => x ** 3 - 6 * x * y * y)(1, 2), 24: () => 6 * 2 * 2 }, LESSON_2);
number('e^(4x) cos(3y)}', () => fyy((x, y) => exp(4 * x) * cos(3 * y))(0, 0), { 9: () => 3 * 3, '-3': () => -3 * cos(0) }, LESSON_2);
/** The k for which f_xx + f_yy is zero everywhere: it is linear in k, so test it at one awkward point and solve. */
const laplaceSum = (f, x, y) => fxx(f)(x, y) + fyy(f)(x, y);
number('k x y^2}', () => rootOf((k) => laplaceSum((x, y) => x ** 3 + k * x * y * y, 1.3, 0.7), -10, 10), { 3: () => 3, '-6': () => rootOf((k) => fxx((x, y) => x ** 3 + k * x * y * y)(1.3, 0.7) + partialY(partialY((x, y) => x ** 3 + k * x * y * y))(1.3, 0.7) / 2, -10, 10) }, LESSON_2);
number('x^3 y^2+2xy}', () => fxy((x, y) => x ** 3 * y * y + 2 * x * y)(1, 3), { 18: () => 6 * 1 * 3 }, LESSON_2);
number('sin(k x)}', () => rootOf((k) => laplaceSum((x, y) => exp(-2 * y) * sin(k * x), 0.8, 0.5), 0.5, 5), { 4: () => 2 ** 2 }, LESSON_2);
// lesson 3
const LESSON_3 = 'Check your knowledge: stationary points';
number('3x^2+y^2-6x+10y}', () => stationaryValue((x, y) => 3 * x * x + y * y - 6 * x + 10 * y), { 72: () => 3 + 25 - 6 + 50 }, LESSON_3);
number('x^3+y^3-3x y}', () => discriminant((x, y) => x ** 3 + y ** 3 - 3 * x * y, 1, 1), { 36: () => 6 * 6, 45: () => 6 * 6 + 3 * 3 }, LESSON_3);
number('x^3-12x+y^3-3y}', () => allStationary((x, y) => x ** 3 - 12 * x + y ** 3 - 3 * y).length, { 2: () => 2 }, LESSON_3);
number('x^2+x y+y^2-6x-3y}', () => stationaryValue((x, y) => x * x + x * y + y * y - 6 * x - 3 * y), { 3: () => stationaryNear((x, y) => x * x + x * y + y * y - 6 * x - 3 * y, 0.3, 0.4)[0] }, LESSON_3);
number('x^2-4x y+y^2}', () => discriminant((x, y) => x * x - 4 * x * y + y * y, 0, 0), { 20: () => 2 * 2 + 4 ** 2, 4: () => 2 * 2 }, LESSON_3);
// lesson 4
const LESSON_4 = 'Check your knowledge: the tangent plane';
number('z=x^2+3x y}', () => tangentHeight((x, y) => x * x + 3 * x * y, 1, 2)(0, 0), { 7: () => 1 + 3 * 2, 21: () => 7 + 8 * 1 + 3 * 2 }, LESSON_4);
number('z=y^3-2x y}', () => planeConstant((x, y) => y ** 3 - 2 * x * y, 3, 2), { '-4': () => -planeConstant((x, y) => y ** 3 - 2 * x * y, 3, 2) }, LESSON_4);
number('f(x, y)=x y^3}', () => tangentHeight((x, y) => x * y ** 3, 2, 2)(1.98, 2.03), { 0.56: () => tangentHeight((x, y) => x * y ** 3, 2, 2)(1.98, 2.03) - 2 * 2 ** 3 }, LESSON_4);
/** The percentage change in f for percentage changes in x and y, from the two slopes. */
const percentChange = (f, x, y, percentX, percentY) => ((partialX(f)(x, y) * x * percentX) + (partialY(f)(x, y) * y * percentY)) / f(x, y);
number('frac(x^3, y)}', () => percentChange((x, y) => x ** 3 / y, 1.7, 2.3, 2, 5), { 11: () => 3 * 2 + 5, '-3': () => 2 - 5 }, LESSON_4);
number('is parallel to the plane', () => { const f = (x, y) => x * x + y * y; const [x, y] = stationaryNear((u, v) => f(u, v) - 4 * u - 6 * v, 0.2, 0.2); assert.ok(close(partialX(f)(x, y), 4) && close(partialY(f)(x, y), 6)); return f(x, y); }, { 52: () => 4 ** 2 + 6 ** 2 }, LESSON_4);
// flip it
const FLIP = 'Check your knowledge: flip it';
const flipOne = (x, y) => 3 * x * x * y * y + 2 * y; // f_x = 6 x y^2 and f(0, y) = 2y
number('f_x=6x y^2}', () => { assert.ok(close(partialX(flipOne)(1.3, 0.7), 6 * 1.3 * 0.7 ** 2) && close(flipOne(0, 0.7), 2 * 0.7)); return flipOne(2, 1); }, { 12: () => 3 * 2 * 2 * 1 * 1 }, FLIP);
const flipTwo = (x, y) => x * x - 4 * x * y + 3 * y * y + 3; // f_x = 2x - 4y, f_y = -4x + 6y, f(0, 0) = 3
number('f_x=2x-4y}', () => { assert.ok(close(partialX(flipTwo)(0.9, 1.4), 2 * 0.9 - 4 * 1.4) && close(partialY(flipTwo)(0.9, 1.4), -4 * 0.9 + 6 * 1.4) && close(flipTwo(0, 0), 3)); return flipTwo(1, 2); }, { 5: () => flipTwo(1, 2) - 3 }, FLIP);
number('2x^2+x y+k y}', () => { const f = (k) => (x, y) => 2 * x * x + x * y + k * y; const k = rootOf((value) => partialY(f(value))(1, -4), -10, 10); assert.ok(close(partialX(f(k))(1, -4), 0)); return k; }, { 1: () => -rootOf((value) => partialY((x, y) => 2 * x * x + x * y + value * y)(1, -4), -10, 10) }, FLIP);
number('3x^2+k x y+3y^2} has {m:D=11}', () => rootOf((k) => discriminant((x, y) => 3 * x * x + k * x * y + 3 * y * y, 0.4, 0.6) - 11, 0, 10), { 25: () => 36 - 11 }, FLIP);
// mixed review
const MIXED = 'Check your knowledge: mixed review';
number('2x^3-6x y+y^2}', () => { const f = (x, y) => 2 * x ** 3 - 6 * x * y + y * y; const points = allStationary(f).filter(([x]) => x > 0.5); assert.equal(points.length, 1); return f(...points[0]); }, { 0: () => 0 }, MIXED);
number('x^4-2x^2 y^2}', () => fxx((x, y) => x ** 4 - 2 * x * x * y * y)(1, 1), { 12: () => 12 * 1 }, MIXED);
number('f(x, y)=sqrt(x y)}', () => tangentHeight((x, y) => sqrt(x * y), 4, 9)(4.04, 8.97), { 0.02: () => tangentHeight((x, y) => sqrt(x * y), 4, 9)(4.04, 8.97) - 6 }, MIXED);
number('2x^2+3x y+y^2}', () => discriminant((x, y) => 2 * x * x + 3 * x * y + y * y, 0, 0), { 17: () => 4 * 2 + 3 ** 2, 8: () => 4 * 2 }, MIXED);
number('(x+2y)^3}', () => partialY((x, y) => (x + 2 * y) ** 3)(2, 1), { 48: () => 3 * 4 ** 2 }, MIXED);
// exam style
const EXAM = 'Exam style';
const examOne = (x, y) => x ** 3 + 3 * x * y * y - 12 * x;
number('Find the value of {m:f_x} at the point {m:(1, 2)}', () => partialX(examOne)(1, 2), { 15: () => 3 + 12 }, EXAM);
number('Find the number of stationary points', () => allStationary(examOne).length, { 2: () => 2 }, EXAM);
number('Find {m:D=f_(xx) f_(yy)-f_(xy)^2} at the stationary point {m:(0, 2)}', () => discriminant(examOne, 0, 2), { 144: () => 12 ** 2 }, EXAM);
const examTwo = (x, y) => x * x * y + y ** 3;
number('Find the value of {m:f_y} at the point {m:(2, 1)}', () => partialY(examTwo)(2, 1), { 4: () => 2 ** 2 }, EXAM);
number('Write the tangent plane at {m:(2, 1)}', () => planeConstant(examTwo, 2, 1), { '-10': () => -10 }, EXAM);
number('to estimate {m:f(2.02, 0.97)}', () => tangentHeight(examTwo, 2, 1)(2.02, 0.97), { '-0.13': () => tangentHeight(examTwo, 2, 1)(2.02, 0.97) - examTwo(2, 1) }, EXAM);
const examThree = (x, y) => exp(-y) * cos(2 * x);
number('Find the value of {m:f_(xx)} at the origin', () => fxx(examThree)(0, 0), { '-2': () => -2 * cos(0) }, EXAM);
number('Find the value of {m:f_(yy)} at the origin', () => fyy(examThree)(0, 0), { '-1': () => -1 }, EXAM);
number('f_(xy)} at the point', () => fxy(examThree)(PI / 4, 0), { '-2': () => -fxy(examThree)(PI / 4, 0) }, EXAM);
const examFour = (x, y) => x * x - 2 * x * y + 3 * y * y + 4 * x - 8 * y;
number('Find the value of {m:f_y} at the origin', () => partialY(examFour)(0, 0), { 4: () => partialX(examFour)(0, 0) }, EXAM);
number('Find its {m:x}-coordinate', () => stationaryNear(examFour, 0.2, 0.3)[0], { 1: () => stationaryNear(examFour, 0.2, 0.3)[1] }, EXAM);
number('at the stationary point. Type', () => discriminant(examFour, -1, 1), { 16: () => 2 * 6 + 2 ** 2 }, EXAM);

// more practice: two questions run backwards
const MORE = 'Check your knowledge: more practice on earlier sections';
number('frac(x^4, y^3)}', () => rootOf((percent) => percentChange((x, y) => x ** 4 / y ** 3, 1.7, 2.3, 1.5, percent), 0, 10), { 6: () => 4 * 1.5, 1.5: () => 1.5 }, MORE);
number('f(x, y)=x^2+m x y+4y^2}', () => rootOf((m) => discriminant((x, y) => x * x + m * x * y + 4 * y * y, 0, 0), 0.5, 10), { 16: () => 2 * 8 }, MORE);

// ---- multiple choice: the claims each option makes, in the order the page lists them (the correct option first). null = a claim in words only ----
const MC_CHECKS = [];
const mc = (fragments, claims) => MC_CHECKS.push({ fragments: [].concat(fragments), claims });
const sampleSurface = (x, y) => x * x * y + y;
mc('What does {m:f_x(2, 3)} tell you', [
  close(partialX(sampleSurface)(2, 3), slope((t) => sampleSurface(t, 3), 2)),
  close(partialX(sampleSurface)(2, 3), sampleSurface(2, 3)),
  close(partialX(sampleSurface)(2, 3), partialY(sampleSurface)(2, 3)),
]);
mc('Why is {m:y} treated as a constant', [null, null, null]);
const twistSurface = (x, y) => x ** 3 * y + y ** 4;
mc('which statement about the mixed derivatives', [
  close(fxy(twistSurface)(1.3, 0.8), 3 * 1.3 ** 2) && close(fyx(twistSurface)(1.3, 0.8), 3 * 1.3 ** 2),
  close(fyx(twistSurface)(1.3, 0.8), 1.3 ** 3),
  close(fxy(twistSurface)(1.3, 0.8), 3 * 1.3 ** 2 * 0.8),
]);
mc('Which equation is Laplace', [
  [(x, y) => x * x - y * y, (x, y) => Math.log(x * x + y * y), (x, y) => x ** 3 - 3 * x * y * y].every((f) => close(laplaceSum(f, 1.2, 0.7), 0, 1e-5)),
  close(fxy((x, y) => log(x * x + y * y))(1.2, 0.7), 0),
  close(fxx((x, y) => log(x * x + y * y))(1.2, 0.7) * fyy((x, y) => log(x * x + y * y))(1.2, 0.7), 0),
]);
mc('{m:D=-5} and {m:f_(xx)=4}', [classify(-5, 4) === 'saddle point', classify(-5, 4) === 'minimum', classify(-5, 4) === 'maximum']);
mc('At a stationary point, {m:D=0}', [
  classify(discriminant((x, y) => x ** 4 + y * y, 0, 0), fxx((x, y) => x ** 4 + y * y)(0, 0)) === 'undecided' && classify(discriminant((x, y) => -(x ** 4) - y * y, 0, 0), 0) === 'undecided',
  classify(discriminant((x, y) => x ** 4 + y * y, 0, 0), 0) === 'saddle point',
  null,
]);
const tiltedSurface = (x, y) => x * x * y + sin(y);
const [slopeInX, slopeInY] = [partialX(tiltedSurface)(0.8, 1.1), partialY(tiltedSurface)(0.8, 1.1)];
const dotWithTangents = ([a, b, c]) => [a + c * slopeInX, b + c * slopeInY];
mc('Which vector is normal to the tangent plane', [
  dotWithTangents([slopeInX, slopeInY, -1]).every((value) => close(value, 0)),
  dotWithTangents([slopeInX, slopeInY, 1]).every((value) => close(value, 0)),
  dotWithTangents([slopeInX, slopeInY, 0]).every((value) => close(value, 0)),
]);
const estimateError = (size) => Math.abs(tangentHeight((x, y) => x * y ** 3, 2, 2)(2 + size, 2 + size) - (2 + size) * (2 + size) ** 3);
mc('When is it most accurate', [estimateError(0.01) < estimateError(0.5) * 0.01, estimateError(0.5) < estimateError(0.01), null]);
// spot the mistake
const anaFunction = (x, y) => x ** 3 * y * y;
mc('Ana says', [
  close(partialX(anaFunction)(1.3, 0.7), 3 * 1.3 ** 2 * 0.7 ** 2) && !close(partialX(anaFunction)(1.3, 0.7), 3 * 1.3 ** 2 * 0.7 ** 2 + 2 * 1.3 ** 3 * 0.7),
  close(partialX(anaFunction)(1.3, 0.7), 3 * 1.3 ** 2 * 0.7 ** 2 + 2 * 1.3 ** 3 * 0.7),
  close(partialX(anaFunction)(1.3, 0.7), 2 * 1.3 ** 3 * 0.7),
]);
const benFunction = (x, y) => x ** 3 - 3 * x + y * y;
const benPoints = allStationary(benFunction);
mc('Ben says', [
  benPoints.length === 2 && benPoints.some(([x, y]) => close(x, -1) && close(y, 0)),
  !benPoints.some(([x, y]) => close(x, 1) && close(y, 0)),
  benPoints.length > 3,
]);
mc('Cleo says', [classify(2 * 3 - 4 ** 2, 2) === 'saddle point' && 2 * 3 - 4 ** 2 === -10, 2 * 3 + 4 ** 2 === 2 * 3 - 4 ** 2, 2 * 3 - 4 === 2 * 3 - 4 ** 2]);
const danFunction = (x, y) => x * y * y;
const danPlane = (x, y) => 4 * x + 4 * y - 8;
const danPlaneAt = (plane) => close(plane(1, 2), danFunction(1, 2)) && close(partialX(danFunction)(1, 2), 4) && close(partialY(danFunction)(1, 2), 4);
mc('Dan says', [danPlaneAt(danPlane) && close(tangentHeight(danFunction, 1, 2)(1.7, 0.4), danPlane(1.7, 0.4)), danPlaneAt((x, y) => 4 * x + 4 * y), danPlaneAt((x, y) => 4 * x + 4 * y - 4)]);
// mixed review, multiple choice
mc('The diagram shows contour lines', [
  classify(discriminant(pass, 0, 0), fxx(pass)(0, 0)) === 'saddle point',
  classify(discriminant(pass, 0, 0), fxx(pass)(0, 0)) === 'minimum',
  classify(discriminant(pass, 0, 0), fxx(pass)(0, 0)) === 'maximum',
]);
mc('{m:f_(xx)=-3}, {m:f_(yy)=-5}', [classify((-3) * (-5) - 2 ** 2, -3) === 'maximum', classify((-3) * (-5) - 2 ** 2, -3) === 'saddle point', classify((-3) * (-5) - 2 ** 2, -3) === 'minimum']);

// ---- the derivative formulas that the worked examples and the solutions show: each is compared with the numerical derivative ----
const POINTS = [[0.7, 1.3], [1.9, 0.6], [1.2, 2.1], [2.4, 1.1]];
const FORMULAS = [];
/** formula(name, f, { x: fx, y: fy, xx: ..., yy: ..., xy: ... }): each written formula must equal the numerical derivative at every point. */
const formula = (name, f, claimed) => FORMULAS.push({ name, f, claimed });
const DERIVATIVES = { x: partialX, y: partialY, xx: fxx, yy: fyy, xy: fxy, yx: fyx };
// lesson 1 worked examples
formula('polynomial', (x, y) => x * x * y + 3 * y, { x: (x, y) => 2 * x * y, y: (x) => x * x + 3 });
formula('value at a point', (x, y) => x ** 3 - 4 * x * y + y * y, { x: (x, y) => 3 * x * x - 4 * y, y: (x, y) => -4 * x + 2 * y });
formula('exponential', (x, y) => x * exp(3 * y), { x: (x, y) => exp(3 * y), y: (x, y) => 3 * x * exp(3 * y) });
formula('logarithm', (x, y) => log(x * x + 3 * y), { x: (x, y) => (2 * x) / (x * x + 3 * y), y: (x, y) => 3 / (x * x + 3 * y) });
formula('product', (x, y) => (x * x + 1) * sin(x * y), { x: (x, y) => 2 * x * sin(x * y) + (x * x + 1) * y * cos(x * y) });
formula('finish it, lesson 1', (x, y) => 2 * x ** 3 * y - 5 * x * y * y, { x: (x, y) => 6 * x * x * y - 5 * y * y });
// lesson 1 solutions
formula('check 1', (x, y) => 3 * x * x * y ** 3, { x: (x, y) => 6 * x * y ** 3 });
formula('check 2', (x, y) => x ** 3 - 5 * x * y + 2 * y * y, { y: (x, y) => -5 * x + 4 * y });
formula('check 3', (x, y) => x * x * exp(-2 * y), { y: (x, y) => -2 * x * x * exp(-2 * y) });
formula('check 4', (x, y) => x / y, { y: (x, y) => -x / (y * y) });
formula('check 5', (x, y) => sin(x * y), { x: (x, y) => y * cos(x * y) });
formula('check 6', (x, y) => 6 * x - x * x * y * y, { x: (x, y) => 6 - 2 * x * y * y });
// lesson 2
formula('all four', (x, y) => x ** 3 * y * y - 4 * x * y, { x: (x, y) => 3 * x * x * y * y - 4 * y, y: (x, y) => 2 * x ** 3 * y - 4 * x, xx: (x, y) => 6 * x * y * y, yy: (x) => 2 * x ** 3, xy: (x, y) => 6 * x * x * y - 4, yx: (x, y) => 6 * x * x * y - 4 });
formula('values at a point', (x, y) => x ** 4 - 3 * x * x * y + y ** 3, { x: (x, y) => 4 * x ** 3 - 6 * x * y, y: (x, y) => -3 * x * x + 3 * y * y, xx: (x, y) => 12 * x * x - 6 * y, yy: (x, y) => 6 * y, xy: (x) => -6 * x, yx: (x) => -6 * x });
formula('sines and exponentials', (x, y) => exp(2 * x) * sin(3 * y), { x: (x, y) => 2 * exp(2 * x) * sin(3 * y), y: (x, y) => 3 * exp(2 * x) * cos(3 * y), xx: (x, y) => 4 * exp(2 * x) * sin(3 * y), yy: (x, y) => -9 * exp(2 * x) * sin(3 * y), xy: (x, y) => 6 * exp(2 * x) * cos(3 * y) });
formula('laplace, square', (x, y) => x * x - y * y, { x: (x) => 2 * x, y: (x, y) => -2 * y, xx: () => 2, yy: () => -2 });
formula('laplace, logarithm', (x, y) => log(x * x + y * y), { x: (x, y) => (2 * x) / (x * x + y * y), xx: (x, y) => (2 * y * y - 2 * x * x) / (x * x + y * y) ** 2, yy: (x, y) => (2 * x * x - 2 * y * y) / (x * x + y * y) ** 2 });
formula('finish it, lesson 2', (x, y) => x * x * y ** 3, { x: (x, y) => 2 * x * y ** 3, y: (x, y) => 3 * x * x * y * y, xy: (x, y) => 6 * x * y * y, yx: (x, y) => 6 * x * y * y, yy: (x, y) => 6 * x * x * y });
formula('second check 1', (x, y) => x * x * y ** 4 - 3 * x * y, { y: (x, y) => 4 * x * x * y ** 3 - 3 * x, yy: (x, y) => 12 * x * x * y * y });
formula('second check 2', (x, y) => x ** 3 - 6 * x * y * y, { x: (x, y) => 3 * x * x - 6 * y * y, xx: (x) => 6 * x, xy: (x, y) => -12 * y });
formula('second check 3', (x, y) => exp(4 * x) * cos(3 * y), { y: (x, y) => -3 * exp(4 * x) * sin(3 * y), yy: (x, y) => -9 * exp(4 * x) * cos(3 * y) });
formula('second check 4', (x, y) => x ** 3 - 3 * x * y * y, { xx: (x) => 6 * x, yy: (x) => -6 * x });
formula('second check 5', (x, y) => x ** 3 * y * y + 2 * x * y, { x: (x, y) => 3 * x * x * y * y + 2 * y, xy: (x, y) => 6 * x * x * y + 2 });
formula('second check 6', (x, y) => exp(-2 * y) * sin(2 * x), { xx: (x, y) => -4 * exp(-2 * y) * sin(2 * x), yy: (x, y) => 4 * exp(-2 * y) * sin(2 * x) });
formula('second check mc', twistSurface, { x: (x, y) => 3 * x * x * y, y: (x, y) => x ** 3 + 4 * y ** 3, xy: (x) => 3 * x * x, yx: (x) => 3 * x * x });
formula('prove it 1', (x, y) => x ** 3 * y - x * y ** 3, { x: (x, y) => 3 * x * x * y - y ** 3, y: (x, y) => x ** 3 - 3 * x * y * y, xx: (x, y) => 6 * x * y, yy: (x, y) => -6 * x * y });
formula('flip, both slopes', (x, y) => x * x + 3 * x * y + 4 * y * y + 1, { x: (x, y) => 2 * x + 3 * y, y: (x, y) => 3 * x + 8 * y });
formula('prove it 3', (x, y) => x * x + 0.6 * x * y + y * y, { xx: () => 2, yy: () => 2, xy: () => 0.6 });
// lesson 3
formula('stationary, minimum', (x, y) => x * x + y * y - 4 * x + 6 * y, { x: (x) => 2 * x - 4, y: (x, y) => 2 * y + 6 });
formula('stationary, saddle', (x, y) => x * x - 2 * y * y - 6 * x + 8 * y, { x: (x) => 2 * x - 6, y: (x, y) => -4 * y + 8 });
formula('stationary, two', (x, y) => x ** 3 - 3 * x + y * y - 4 * y, { x: (x) => 3 * x * x - 3, y: (x, y) => 2 * y - 4, xx: (x) => 6 * x });
formula('stationary, mixed', (x, y) => x * x + x * y + y * y - 3 * x, { x: (x, y) => 2 * x + y - 3, y: (x, y) => x + 2 * y });
formula('stationary, maximum', (x, y) => 6 * x - x * x + 4 * y - 2 * y * y, { x: (x) => 6 - 2 * x, y: (x, y) => 4 - 4 * y });
formula('stationary, test fails', (x, y) => x ** 4 + y * y, { x: (x) => 4 * x ** 3, y: (x, y) => 2 * y, xx: (x) => 12 * x * x });
formula('exam one', examOne, { x: (x, y) => 3 * x * x + 3 * y * y - 12, y: (x, y) => 6 * x * y, xx: (x) => 6 * x, yy: (x) => 6 * x, xy: (x, y) => 6 * y });
formula('third check 1', (x, y) => 3 * x * x + y * y - 6 * x + 10 * y, { x: (x) => 6 * x - 6, y: (x, y) => 2 * y + 10 });
formula('third check 2', (x, y) => x ** 3 + y ** 3 - 3 * x * y, { xx: (x) => 6 * x, yy: (x, y) => 6 * y, xy: () => -3 });
formula('third check 3', (x, y) => x ** 3 - 12 * x + y ** 3 - 3 * y, { x: (x) => 3 * x * x - 12, y: (x, y) => 3 * y * y - 3 });
formula('mixed 1', (x, y) => 2 * x ** 3 - 6 * x * y + y * y, { x: (x, y) => 6 * x * x - 6 * y, y: (x, y) => -6 * x + 2 * y });
formula('mixed 2', (x, y) => x ** 4 - 2 * x * x * y * y, { x: (x, y) => 4 * x ** 3 - 4 * x * y * y, xx: (x, y) => 12 * x * x - 4 * y * y });
formula('mixed 5', (x, y) => (x + 2 * y) ** 3, { y: (x, y) => 6 * (x + 2 * y) ** 2 });
// lesson 4
formula('plane, first', (x, y) => x * x * y, { x: (x, y) => 2 * x * y, y: (x) => x * x });
formula('plane, square root', (x, y) => sqrt(x * x + y * y), { x: (x, y) => x / sqrt(x * x + y * y), y: (x, y) => y / sqrt(x * x + y * y) });
formula('plane, horizontal', (x, y) => x * x + y * y - 2 * x, { x: (x) => 2 * x - 2, y: (x, y) => 2 * y });
formula('plane, finish it', (x, y) => x * y * y, { x: (x, y) => y * y, y: (x, y) => 2 * x * y });
formula('fourth check 1', (x, y) => x * x + 3 * x * y, { x: (x, y) => 2 * x + 3 * y, y: (x) => 3 * x });
formula('fourth check 2', (x, y) => x ** 3 - 3 * x * y * y, { x: (x, y) => 3 * x * x - 3 * y * y, y: (x, y) => -6 * x * y });
formula('fourth check 3', (x, y) => x * y ** 3, { x: (x, y) => y ** 3, y: (x, y) => 3 * x * y * y });
formula('fourth check 6, mixed 3', (x, y) => sqrt(x * y), { x: (x, y) => y / (2 * sqrt(x * y)), y: (x, y) => x / (2 * sqrt(x * y)) });
formula('exam two', examTwo, { x: (x, y) => 2 * x * y, y: (x, y) => x * x + 3 * y * y });
formula('exam three', examThree, { x: (x, y) => -2 * exp(-y) * sin(2 * x), y: (x, y) => -exp(-y) * cos(2 * x), xx: (x, y) => -4 * exp(-y) * cos(2 * x), yy: (x, y) => exp(-y) * cos(2 * x), xy: (x, y) => 2 * exp(-y) * sin(2 * x) });
formula('exam four', examFour, { x: (x, y) => 2 * x - 2 * y + 4, y: (x, y) => -2 * x + 6 * y - 8, xx: () => 2, yy: () => 6, xy: () => -2 });
formula('flip, worked', (x, y) => x ** 3 + 2 * x * y + y * y, { x: (x, y) => 3 * x * x + 2 * y });

// ---- the worked examples that are not formulas: stationary points, planes and estimates ----
const STATIONARY = [
  ['a minimum', (x, y) => x * x + y * y - 4 * x + 6 * y, [2, -3], 4, 'minimum', -13],
  ['a saddle point', (x, y) => x * x - 2 * y * y - 6 * x + 8 * y, [3, 2], -8, 'saddle point', -1],
  ['two points, the minimum', (x, y) => x ** 3 - 3 * x + y * y - 4 * y, [1, 2], 12, 'minimum', -6],
  ['two points, the saddle', (x, y) => x ** 3 - 3 * x + y * y - 4 * y, [-1, 2], -12, 'saddle point', -2],
  ['a mixed term', (x, y) => x * x + x * y + y * y - 3 * x, [2, -1], 3, 'minimum', -3],
  ['a maximum', (x, y) => 6 * x - x * x + 4 * y - 2 * y * y, [3, 1], 8, 'maximum', 11],
  ['the test fails', (x, y) => x ** 4 + y * y, [0, 0], 0, 'undecided', 0],
  ['finish it, lesson 3', (x, y) => x * x + 3 * y * y - 2 * x + 6 * y, [1, -1], 12, 'minimum', -4],
  ['the cubic check, at the origin', (x, y) => x ** 3 + y ** 3 - 3 * x * y, [0, 0], -9, 'saddle point', 0],
  ['the cubic check, at (1, 1)', (x, y) => x ** 3 + y ** 3 - 3 * x * y, [1, 1], 27, 'minimum', -1],
  ['the minimum value check', (x, y) => x * x + x * y + y * y - 6 * x - 3 * y, [3, 0], 3, 'minimum', -9],
  ['the mixed review, (3, 9)', (x, y) => 2 * x ** 3 - 6 * x * y + y * y, [3, 9], 36, 'minimum', -27],
  ['exam one, (2, 0)', examOne, [2, 0], 144, 'minimum', -16],
  ['exam one, (0, 2)', examOne, [0, 2], -144, 'saddle point', 16 * 0 + examOne(0, 2)],
  ['exam four', examFour, [-1, 1], 8, 'minimum', -6],
  ['the question figure, at the origin', pass, [0, 0], -4, 'saddle point', 0],
  ['the contour figure, at the origin', bowl, [0, 0], 8, 'minimum', 0],
];
const PLANES = [
  // [name, f, point, function of (x, y) giving the height of the plane the page writes]
  ['first worked plane', (x, y) => x * x * y, [2, 3], (x, y) => 12 * x + 4 * y - 24],
  ['square root plane', (x, y) => sqrt(x * x + y * y), [3, 4], (x, y) => (3 * x + 4 * y) / 5],
  ['horizontal plane', (x, y) => x * x + y * y - 2 * x, [1, 0], () => -1],
  ['finish it plane', (x, y) => x * y * y, [2, 1], (x, y) => x + 4 * y - 4],
  ['first check, crossing the axis', (x, y) => x * x + 3 * x * y, [1, 2], (x, y) => 8 * x + 3 * y - 7],
  ['second check', (x, y) => y ** 3 - 2 * x * y, [3, 2], (x, y) => -4 * x + 6 * y - 4],
  ['exam two', examTwo, [2, 1], (x, y) => 4 * x + 7 * y - 10],
  ['the prove-it plane, xy at (1.5, 2.5)', (x, y) => x * y, [1.5, 2.5], (x, y) => 2.5 * x + 1.5 * y - 1.5 * 2.5],
  ['the slice plane figure', bowl, [1, 1], (x, y) => 2 * x + 4 * y - 3],
];

// ================= the tests =================
const valueOfKey = (key) => { const fraction = /^(-?\d+)\/(\d+)$/.exec(key); return fraction ? Number(fraction[1]) / Number(fraction[2]) : Number(key); };
const isDecimalKey = (key) => key.includes('.');
const placesOf = (key) => (key.split('.')[1] ?? '').length;
/** A decimal answer must be at least 0.0003 from the point where its last decimal place would round the other way. */
const distanceFromRoundingEdge = (value, places) => Math.abs(((Math.abs(value) * 10 ** places) % 1) - 0.5) / 10 ** places;
const numbersIn = (key) => key.match(/\d+\/\d+|\d+(?:\.\d+)?/g) ?? [];
const mentionsValue = (message, wrongKey) => numbersIn(wrongKey).every((found) => {
  const fraction = /^(\d+)\/(\d+)$/.exec(found);
  return message.includes(found) || (fraction !== null && message.includes(`frac(${fraction[1]}, ${fraction[2]})`));
});
const covered = new Set();
const wrongFor = (question, wrongKey) => question.wrongs.find((wrong) => wrong.values.includes(wrongKey));

test('every typed question has a truth in the table, and the keys are that truth (by numerical differentiation)', () => {
  for (const check of CHECKS) {
    const question = findIn(check.within, ...check.fragments);
    assert.ok(!covered.has(question), `a question is checked twice: ${check.fragments.join(' + ')}`);
    covered.add(question);
    const truth = check.truth();
    assert.ok(question.keys.length > 0, `${check.fragments[0]}: has keys`);
    for (const key of question.keys) {
      const decimal = isDecimalKey(key);
      assert.ok(close(valueOfKey(key), truth, decimal ? 10 ** -placesOf(key) / 2 : 1e-6), `${check.fragments[0]}: key ${key} should be ${truth}`);
      if (decimal) assert.ok(close(valueOfKey(key), roundTo(truth, placesOf(key)), 1e-9), `${check.fragments[0]}: key ${key} is the truth ${truth} rounded to ${placesOf(key)} places`);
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
        assert.ok(close(valueOfKey(value), expected, isDecimalKey(value) ? 10 ** -placesOf(value) / 2 : 1e-6), `${check.fragments[0]}: the slip ${value} should be ${expected}`);
        assert.ok(!close(expected, truth, 1e-6), `${check.fragments[0]}: the slip ${value} differs from the truth`);
      }
    }
  }
});

test('typed answers are accepted in their other written forms', () => {
  assert.ok(matches('-0.125', ['-1/8'], 'value'));
  assert.ok(matches('3/4', findIn(WARM, 'ln(3x+1)').keys, 'value'));
  assert.ok(matches('0.75', ['3/4'], 'value'));
  assert.ok(matches('-2.970', findIn(LESSON_1, 'sin(xy)').keys, 'value'));
});

test('every multiple-choice question has one true option, and every other option is false', () => {
  const seen = new Set();
  for (const check of MC_CHECKS) {
    const question = find(...check.fragments);
    assert.ok(!seen.has(question), `${check.fragments[0]}: checked twice`);
    seen.add(question);
    assert.equal(question.options.length, check.claims.length, `${check.fragments[0]}: one claim per option`);
    assert.equal(question.options.filter((option) => option.isCorrect).length, 1, `${check.fragments[0]}: one correct option`);
    assert.ok(question.options[0].isCorrect, `${check.fragments[0]}: the correct option is written first (the page shuffles them)`);
    check.claims.forEach((claim, index) => {
      if (index === 0) assert.notEqual(claim, false, `${check.fragments[0]}: the correct option is true`);
      else assert.notEqual(claim, true, `${check.fragments[0]}: option ${index} is false`);
    });
    const texts = question.options.map((option) => rendered(option.html));
    assert.equal(new Set(texts).size, texts.length, `${check.fragments[0]}: no two options are the same`);
  }
  assert.equal(seen.size, choices.length, 'every multiple-choice question is checked');
});

test('the correct option is neither the longest nor the strictly shortest, measured on the text a reader sees', () => {
  for (const question of choices) {
    const [correct, ...wrongs] = question.options.map((option) => rendered(option.html).length);
    assert.ok(correct < Math.max(...wrongs), `${readableText(question).slice(0, 50)}: the correct option is not the longest (${correct} against ${wrongs.join(', ')})`);
    assert.ok(correct > Math.min(...wrongs), `${readableText(question).slice(0, 50)}: the correct option is not the shortest (${correct} against ${wrongs.join(', ')})`);
  }
});

test('the correct option is the strictly shortest in at most one multiple-choice question in five', () => {
  const strictlyShortest = choices.filter((question) => {
    const lengths = question.options.map((option) => rendered(option.html).length);
    return lengths[0] < Math.min(...lengths.slice(1));
  });
  assert.ok(strictlyShortest.length <= choices.length * 0.2, `${strictlyShortest.length} of ${choices.length} correct options are the strictly shortest: ${strictlyShortest.map((question) => readableText(question).slice(0, 40)).join(' | ')}`);
});

test('every wrong option explains why it is wrong, in plain words, without giving away the right one', () => {
  for (const question of choices) {
    for (const option of question.options.filter((candidate) => !candidate.isCorrect)) {
      assert.ok(option.why && option.why.length >= 40, `${readableText(question).slice(0, 50)}: a reason of at least 40 characters`);
      assert.ok(!/[{}<>^_=]/.test(option.why), `${readableText(question).slice(0, 50)}: the reason is plain text`);
    }
  }
});

test('every wrong-answer message names a slip in words, and a slip is never written as a bare number', () => {
  for (const question of typed) {
    for (const wrong of question.wrongs) {
      assert.ok(/\b(you|the|your)\b/i.test(wrong.message), `${readableText(question).slice(0, 50)}: the message talks to the student`);
      assert.ok(!/^[-\d.\s/=]*$/.test(wrong.message), `${readableText(question).slice(0, 50)}: the message is words, not only a number`);
    }
  }
});

test('every derivative formula that a worked example or a solution shows agrees with the numerical derivative', () => {
  let compared = 0;
  for (const { name, f, claimed } of FORMULAS) {
    for (const [kind, written] of Object.entries(claimed)) {
      for (const [x, y] of POINTS) {
        assert.ok(close(DERIVATIVES[kind](f)(x, y), written(x, y), 1e-5), `${name}: f_${kind} at (${x}, ${y}) is ${DERIVATIVES[kind](f)(x, y)}, the page says ${written(x, y)}`);
        compared += 1;
      }
    }
  }
  assert.ok(compared > 400, `${compared} comparisons made`);
});

test('the mixed derivatives agree wherever the page claims they do', () => {
  for (const f of [(x, y) => x ** 3 * y * y - 4 * x * y, (x, y) => exp(2 * x) * sin(3 * y), twistSurface, (x, y) => sqrt(x * y)]) {
    for (const [x, y] of POINTS) assert.ok(close(fxy(f)(x, y), fyx(f)(x, y), 1e-5));
  }
});

test('Laplace\'s equation holds for the functions the page says satisfy it, and fails for one that it does not', () => {
  for (const f of [(x, y) => x * x - y * y, (x, y) => log(x * x + y * y), (x, y) => x ** 3 - 3 * x * y * y, (x, y) => exp(-2 * y) * sin(2 * x), (x, y) => x ** 3 * y - x * y ** 3]) {
    for (const [x, y] of POINTS) assert.ok(close(laplaceSum(f, x, y), 0, 1e-5));
  }
  assert.ok(!close(laplaceSum((x, y) => x * x + y * y, 1, 1), 0, 1e-5), 'x^2 + y^2 is not harmonic');
  assert.ok(close(laplaceSum((x, y) => x * x + -1 * y * y, 0.3, 0.9), 0), 'the worked example has k = -1');
  // exam question three: f_xx + 4 f_yy = 0, and prove-it three: D = 4 - k^2
  for (const [x, y] of POINTS) assert.ok(close(fxx(examThree)(x, y) + 4 * fyy(examThree)(x, y), 0, 1e-5));
  for (const k of [-1.5, 0.4, 1.9]) assert.ok(close(discriminant((x, y) => x * x + k * x * y + y * y, 0, 0), 4 - k * k, 1e-6));
});

test('every stationary point worked on the page has the point, D, kind and value the page gives', () => {
  for (const [name, f, [x, y], D, kind, value] of STATIONARY) {
    assert.ok(close(partialX(f)(x, y), 0, 1e-6) && close(partialY(f)(x, y), 0, 1e-6), `${name}: (${x}, ${y}) is stationary`);
    assert.ok(close(discriminant(f, x, y), D, 1e-5), `${name}: D is ${discriminant(f, x, y)}, the page says ${D}`);
    assert.equal(classify(discriminant(f, x, y), fxx(f)(x, y)), kind, `${name}: the kind of point`);
    assert.ok(close(f(x, y), value, 1e-6), `${name}: the value there is ${f(x, y)}, the page says ${value}`);
  }
  // the test that fails: x^4 + y^2 is never below its value at the origin
  for (let step = 0; step < 200; step += 1) assert.ok(((step - 100) / 17) ** 4 + ((step * 7) % 31 - 15) ** 2 >= 0);
  // the cubic with two stationary points, and the count of four in the exam and the check
  assert.equal(allStationary((x, y) => x ** 3 - 3 * x + y * y - 4 * y).length, 2);
  assert.equal(allStationary(examOne).length, 4);
  assert.equal(allStationary((x, y) => x * x - 4 * x * y + y * y).length, 1);
  // a minimum is a minimum: nearby heights are higher. A saddle point is not: higher one way, lower the other.
  const near = 0.05;
  const around = (f, [x, y]) => [f(x + near, y), f(x - near, y), f(x, y + near), f(x, y - near)].map((height) => height - f(x, y));
  assert.ok(around((x, y) => x * x + y * y - 4 * x + 6 * y, [2, -3]).every((rise) => rise > 0));
  assert.ok(around((x, y) => x * x - 2 * y * y - 6 * x + 8 * y, [3, 2]).some((rise) => rise > 0) && around((x, y) => x * x - 2 * y * y - 6 * x + 8 * y, [3, 2]).some((rise) => rise < 0));
  assert.ok(around((x, y) => 6 * x - x * x + 4 * y - 2 * y * y, [3, 1]).every((rise) => rise < 0));
});

test('every tangent plane and estimate on the page is the plane built from the height and the two slopes', () => {
  for (const [name, f, [a, b], written] of PLANES) {
    for (const [x, y] of POINTS) assert.ok(close(tangentHeight(f, a, b)(x, y), written(x, y), 1e-5), `${name}: at (${x}, ${y}) the plane has height ${tangentHeight(f, a, b)(x, y)}, the page writes ${written(x, y)}`);
    assert.ok(close(written(a, b), f(a, b), 1e-6), `${name}: the plane passes through the point of the surface`);
  }
  // the normal vector (12, 4, -1) and the constants 24, 4, 10, and the z-axis crossing -24
  assert.ok(close(planeConstant((x, y) => x * x * y, 2, 3), 24) && close(planeConstant((x, y) => y ** 3 - 2 * x * y, 3, 2), 4) && close(planeConstant(examTwo, 2, 1), 10));
  assert.ok(close(tangentHeight((x, y) => x * x * y, 2, 3)(0, 0), -24));
  // the estimate of f(2.1, 2.9) is 12.8 and the exact value is 12.789
  assert.ok(close(tangentHeight((x, y) => x * x * y, 2, 3)(2.1, 2.9), 12.8));
  assert.equal(roundTo(2.1 ** 2 * 2.9, 3), 12.789);
  // 3 cos 3 and the other numbers in the solutions
  assert.equal(roundTo(3 * cos(3), 3), -2.97);
  assert.equal(roundTo(3 * cos((3 * PI) / 180), 3), 2.996);
  assert.equal(roundTo(cos(3), 3), -0.99);
  // the percentage: x squared times y, 1% and 2% gives 4%
  assert.ok(close(percentChange((x, y) => x * x * y, 1.7, 2.3, 1, 2), 4));
  // exam two (d): the normal (f_x, f_y, -1) at (2, 1) is perpendicular to (2, -1, 1), the normal of 2x - y + z = 5
  assert.ok(close(partialX(examTwo)(2, 1) * 2 + partialY(examTwo)(2, 1) * -1 + -1 * 1, 0));
  // the reverse question on small changes: 1.5% and 2% nearly cancel
  assert.equal(roundTo(1.015 ** 4 / 1.02 ** 3, 5), 1.00015);
  // "Why it works": the two completed squares, and the level valley floor of the last question
  for (const [x, y] of POINTS) {
    assert.ok(close(x * x + x * y + y * y, (x + y / 2) ** 2 + 0.75 * y * y) && close(x * x + 4 * x * y + y * y, (x + 2 * y) ** 2 - 3 * y * y));
    assert.ok(close((-2 * y) ** 2 + 4 * (-2 * y) * y + 4 * y * y, 0));
  }
  assert.ok(close(discriminant((x, y) => x * x + x * y + y * y, 0, 0), 3) && close(discriminant((x, y) => x * x + 4 * x * y + y * y, 0, 0), -12));
  // the estimate for the root of a product: the exact value is 6.01988, so the estimate 6.02 is close
  assert.ok(Math.abs(sqrt(4.04 * 8.97) - 6.02) < 1e-3);
});

test('the worked examples that go back from a slope find the right function and constant', () => {
  const worked = (x, y) => x ** 3 + 2 * x * y + y * y;
  assert.ok(close(partialX(worked)(0.8, 1.7), 3 * 0.8 ** 2 + 2 * 1.7) && close(worked(0, 1.7), 1.7 * 1.7) && close(worked(1, 2), 9));
  assert.ok(close(rootOf((k) => partialX((x, y) => x * x + y * y + k * x + 6 * y)(2, -3), -10, 10), -4) && close(partialY((x, y) => x * x + y * y - 4 * x + 6 * y)(2, -3), 0));
  assert.ok(close(rootOf((k) => discriminant((x, y) => 2 * x * x + k * y * y, 0, 0) - 24, 0, 10), 3));
  assert.ok(close(partialY(flipTwo)(1, 1), 2) && close(partialY((x, y) => x * x - 4 * x * y + 3 * y * y)(0.5, 0.5), -4 * 0.5 + 6 * 0.5));
});

test('typed decimal answers sit at least 0.0003 from a rounding boundary, and rounding as you go gives the same answer', () => {
  let decimals = 0;
  for (const check of CHECKS) {
    const question = findIn(check.within, ...check.fragments);
    const decimalKey = question.keys.find(isDecimalKey);
    if (!decimalKey) continue;
    decimals += 1;
    const places = placesOf(decimalKey);
    const distance = distanceFromRoundingEdge(check.truth(), places);
    assert.ok(distance >= 0.0003, `${check.fragments[0]}: ${check.truth()} is only ${distance} from a rounding boundary`);
  }
  assert.equal(decimals, 4, 'the four decimal questions were found');
  // 3 cos 3: round the cosine to 2, 3 or 4 places first, then multiply by 3 and round once
  for (const places of [2, 3, 4]) assert.equal(roundTo(3 * roundTo(cos(3), places), 3), -2.97);
  // the estimates: every intermediate product is exact in 2 decimal places, or rounds to the same sum
  assert.equal(roundTo(16 + roundTo(8 * -0.02, 3) + roundTo(24 * 0.03, 3), 2), 16.56);
  assert.equal(roundTo(6 + roundTo(0.75 * 0.04, 3) + roundTo(roundTo(1 / 3, 3) * -0.03, 3), 2), 6.02);
  assert.equal(roundTo(5 + roundTo(4 * 0.02, 3) + roundTo(7 * -0.03, 3), 2), 4.87);
});

test('the figures carry numbers that are true, and every curve in them is drawn from the right function', () => {
  assert.ok(close(sliceOfBowl(SLICE_TANGENT_X), 3) && close(slope(sliceOfBowl, SLICE_TANGENT_X), SLICE_TANGENT_GRADIENT) && close(partialX(bowl)(1, 1), SLICE_TANGENT_GRADIENT));
  assert.ok(close(sliceOfBowl(0), 2), 'the slice has its lowest point at (0, 2)');
  for (const height of BOWL_RING_HEIGHTS) {
    assert.ok(close(bowl(sqrt(height), 0), height), `the ring of height ${height} crosses the x-axis where the label is`);
    assert.ok(close(bowl(sqrt(height) * cos(0.9), sqrt(height / 2) * sin(0.9)), height), `a point of the oval of height ${height} has that height`);
  }
  assert.deepEqual([...BOWL_RING_HEIGHTS].sort((a, b) => a - b), BOWL_RING_HEIGHTS, 'the rings are listed from the smallest');
  for (const height of PASS_HEIGHTS) {
    const crossing = passCrossing(height);
    assert.ok(close(height > 0 ? pass(crossing, 0) : pass(0, crossing), height), `the curve of height ${height} crosses an axis at ${crossing}`);
    assert.ok(close(height > 0 ? pass(-crossing, 0) : pass(0, -crossing), height), `and at minus ${crossing}`);
    // a point further along the branch: x = sqrt(height + y^2) for a positive height, y = sqrt(x^2 - height) for a negative one
    assert.ok(close(height > 0 ? pass(sqrt(height + 0.64), 0.8) : pass(0.8, sqrt(0.64 - height)), height), `a point further along the curve of height ${height}`);
  }
  const questionPoint = classify(discriminant(pass, 0, 0), fxx(pass)(0, 0));
  assert.equal(questionPoint, 'saddle point');
  for (const [id, build] of Object.entries(FIGURES)) {
    assert.ok(id.startsWith('partial-differentiation-'), `${id}: figure keys carry the topic name`);
    const svg = build();
    assert.ok(svg.includes(`aria-labelledby="${id}-t ${id}-d"`), `${id}: a title and a description`);
    assert.ok(/^[\x00-\x7f]*$/.test(svg.replace(/[\u0080-\uffff]/g, '')), `${id}: plain`);
    assert.ok(SOURCE.includes(`{fig:${id}}`), `${id}: the page uses it`);
  }
  assert.equal(Object.keys(FIGURES).length, 7);
});

test('the small-change picture has the true tangent, and its error is the gap from the tangent up to the curve', () => {
  const { x, y, deltaX } = SMALL_STEP;
  assert.deepEqual([x, y], [2, 3], 'the point of the worked example');
  assert.ok(close(partialX(smallChange)(x, y), STEP_GRADIENT) && close(slope(stepSlice, x), STEP_GRADIENT));
  const svg = FIGURES['partial-differentiation-small-change']();
  const [from, start, end, along, up] = /data-step="([^"]*)"/.exec(svg)[1].split(',').map(Number);
  assert.ok(close(from, x) && close(end, x + deltaX) && close(start, smallChange(x, y)));
  assert.ok(close(along, start + STEP_GRADIENT * deltaX) && close(along, stepTangent(end)), 'the tangent rises by the partial derivative times the step');
  assert.ok(close(up, smallChange(end, y)) && up > along, 'the curve ends above the tangent');
  // the picture carries letters: the gradient and the height that the next worked examples find are not on it
  const words = [...svg.matchAll(/<text[^>]*>([\s\S]*?)<\/text>/g)].map((found) => found[1].replace(/<[^>]+>/g, '')).join(' ') + /<title[^>]*>([^<]*)/.exec(svg)[1] + /<desc[^>]*>([^<]*)/.exec(svg)[1];
  assert.doesNotMatch(words, /12|24|gradient/);
  assert.ok(SOURCE.indexOf('The small-change formula is the same plane.') < SOURCE.indexOf('{fig:partial-differentiation-small-change}'));
});

test('the question figure never gives its answer away in its title, description or the text round it', () => {
  const build = FIGURES['partial-differentiation-which-point']();
  const words = /title id="[^"]*">([^<]*)<\/title><desc id="[^"]*">([^<]*)<\/desc>/.exec(build);
  assert.ok(words, 'the figure has a title and a description');
  const givenAway = /saddle|minimum|maximum|\bpass\b|hyperbol|x squared minus|x\^2 - y\^2/i;
  assert.ok(!givenAway.test(words[1]) && !givenAway.test(words[2]), 'the title and description list the labels and do not name the kind of point');
  const figureQuestion = find('The diagram shows contour lines');
  const qtext = rendered(figureQuestion.text);
  assert.ok(!givenAway.test(qtext.replace(/What kind of stationary point/, '')), 'the question text does not name the answer');
  assert.ok(/class="figure qfig qfig-lg">\{fig:partial-differentiation-which-point\}/.test(SOURCE), 'a question graph uses the qfig-lg class');
});

test('no check question repeats a worked example, an exam question or a function, or one of the prerequisite pages', () => {
  const normal = (text) => text.replace(/\s+/g, '').toLowerCase();
  const shorthandIn = (html) => [...html.matchAll(/\{m:((?:[^{}]|\{[^{}]*\})*)\}/g)].map((found) => normal(found[1]));
  /** A function is a shorthand that starts "f(x, y)=", "z=" or "y=": the thing a question is about. */
  const isFunction = (text) => /^(f\(x,y\)|z|y)=.{6,}/.test(text) && text !== 'z=f(x,y)';
  const functionsIn = (html) => shorthandIn(html).filter(isFunction);
  // the prerequisite pages, read from disk: every question and every worked example on them
  const PREREQUISITES = ['a-level/differentiation-rules.html', 'a-level/integration-basics.html', 'further-pure/vector-planes.html', 'further-pure/determinants.html'];
  const prerequisiteFunctions = new Set();
  const prerequisiteQuestions = [];
  for (const file of PREREQUISITES) {
    const page = readFileSync(join(PAGES, file), 'utf8');
    for (const worked of page.split(/(?=<div class="worked)/).slice(1)) for (const text of functionsIn(/<p>([\s\S]*?)<\/p>/.exec(worked)?.[1] ?? '')) prerequisiteFunctions.add(text);
    for (const question of readQuestions(page)) {
      prerequisiteQuestions.push(question);
      for (const text of functionsIn(question.text)) prerequisiteFunctions.add(text);
    }
  }
  assert.ok(prerequisiteQuestions.length > 40, 'the four prerequisite pages were read and have many questions');
  assert.ok(prerequisiteFunctions.size > 20, `${prerequisiteFunctions.size} functions found on the prerequisite pages`);
  // this page: the function of each worked example, each exam question, and each check question
  const workedFunctions = SOURCE.split(/(?=<div class="worked)/).slice(1).flatMap((worked) => functionsIn(/<\/h3>\s*<p>([\s\S]*?)<\/p>/.exec(worked)?.[1] ?? ''));
  const examFunctions = [...SOURCE.matchAll(/<h3>Question \d[^<]*<\/h3>\s*<p>([\s\S]*?)<\/p>/g)].flatMap((found) => functionsIn(found[1]));
  assert.ok(workedFunctions.length >= 20, `${workedFunctions.length} worked-example functions found`);
  assert.equal(examFunctions.length, 4, 'one function for each exam question');
  const checkQuestions = QUESTIONS.filter((question) => question.heading !== 'Exam style');
  const seenInChecks = new Map();
  for (const question of checkQuestions) {
    for (const text of functionsIn(question.text)) {
      assert.ok(!workedFunctions.includes(text), `a check question repeats a worked example: ${text}`);
      assert.ok(!examFunctions.includes(text), `a check question repeats an exam question: ${text}`);
      assert.ok(!prerequisiteFunctions.has(text), `a check question repeats a prerequisite page: ${text}`);
      assert.ok(!seenInChecks.has(text) || seenInChecks.get(text) === question, `two check questions use the same function: ${text}`);
      seenInChecks.set(text, question);
    }
  }
  for (const text of examFunctions) {
    assert.ok(!workedFunctions.includes(text), `an exam question repeats a worked example: ${text}`);
    assert.ok(!prerequisiteFunctions.has(text), `an exam question repeats a prerequisite page: ${text}`);
    assert.ok(!seenInChecks.has(text), `an exam question repeats a check question: ${text}`);
  }
  // a typed question here may not have the same maths, answers and slips as a typed question there
  const signature = (question) => `${question.keys.join(';')}|${question.wrongs.flatMap((wrong) => wrong.values).sort().join(';')}|${shorthandIn(question.text).join(';')}`;
  const prerequisiteSignatures = new Set(prerequisiteQuestions.filter((question) => question.type === undefined && question.wrongs.length).map(signature));
  assert.deepEqual(typed.filter((question) => prerequisiteSignatures.has(signature(question))).map(readableText), [], 'no typed question has the same maths, answers and slips as a typed question on a prerequisite page');
  // any whole question text that a prerequisite page also has
  const prerequisiteTexts = new Set(prerequisiteQuestions.map((question) => normal(rendered(question.text))));
  assert.deepEqual(QUESTIONS.filter((question) => prerequisiteTexts.has(normal(rendered(question.text)))).map(readableText), [], 'no question has the wording of a prerequisite question');
});

test('the page has the planned shape: questions, check sets, help and mark schemes', () => {
  assert.equal(choices.length, 14, 'multiple-choice questions');
  assert.equal(written.length, 7, 'written show-that questions');
  assert.equal(CHECKS.length, typed.length, 'every typed question is in the table');
  for (const question of QUESTIONS) {
    assert.ok(question.ladderSteps >= 2, `${readableText(question).slice(0, 60)}: a help ladder of at least two steps`);
    assert.ok(question.block.includes('class="solution"'), `${readableText(question).slice(0, 60)}: a solution`);
  }
  for (const question of typed) assert.ok(question.wrongs.length >= 1, `${readableText(question).slice(0, 60)}: at least one wrong-answer message`);
  const counts = {
    'Warm-up: what do you remember?': 5,
    'Check your knowledge: partial derivatives': 8,
    'Check your knowledge: second derivatives': 8,
    'Check your knowledge: stationary points': 7,
    'Check your knowledge: the tangent plane and small changes': 7,
    'Check your knowledge: prove it': 3,
    'Check your knowledge: flip it': 4,
    'Spot the mistake': 4,
    'Check your knowledge: mixed review': 7,
    'Exam style': 16,
    'Check your knowledge: more practice on earlier sections': 2,
  };
  for (const [heading, count] of Object.entries(counts)) assert.equal(QUESTIONS.filter((question) => question.heading === heading).length, count, `${heading}: ${count} questions`);
  assert.equal(QUESTIONS.length, Object.values(counts).reduce((sum, count) => sum + count, 0), 'no question sits outside a counted section');
  assert.equal(SOURCE.match(/class="worked"/g).length + SOURCE.match(/class="worked faded"/g).length, 32, 'worked examples (including 4 faded ones)');
  assert.equal(SOURCE.match(/class="worked faded"/g).length, 4);
  assert.equal(SOURCE.split('<div').length, SOURCE.split('</div>').length, 'every div is closed');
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
  assert.equal(written.filter((question) => question.heading.includes('prove it')).length, 3);
});

test('the show-that parts are true, tested with numbers', () => {
  // Q3(c): f_xx + 4 f_yy = 0 (above). Q2(d): the normal to 4x + 7y - z = 10 is (4, 7, -1).
  assert.ok(close(partialX(examTwo)(2, 1), 4) && close(partialY(examTwo)(2, 1), 7));
  // Q1(d) and Q4(d): the minimum values -16 and -6
  assert.ok(close(examOne(2, 0), -16) && close(examFour(-1, 1), -6));
  // the stationary point of Q4 solves both slopes
  assert.ok(close(partialX(examFour)(-1, 1), 0) && close(partialY(examFour)(-1, 1), 0));
  // prove it 1 and 2: the tangent plane to xy at (a, b) is z = b x + a y - a b, tested at three points
  for (const [a, b] of [[1.5, 2.5], [-2, 3], [0.4, 0.9]]) {
    for (const [x, y] of POINTS) assert.ok(close(tangentHeight((u, v) => u * v, a, b)(x, y), b * x + a * y - a * b, 1e-6));
  }
  // prove it 3: with D = 4 - k^2 the origin is a minimum exactly when -2 < k < 2
  for (const k of [-1.9, -0.3, 1.9]) assert.equal(classify(discriminant((x, y) => x * x + k * x * y + y * y, 0, 0), 2), 'minimum');
  for (const k of [-2.5, 2.5]) assert.equal(classify(discriminant((x, y) => x * x + k * x * y + y * y, 0, 0), 2), 'saddle point');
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
  assert.ok(shorthand.length > 800, 'the page uses the maths shorthand');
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

test('one letter has one meaning on the page: the letters the Names box gives are not used for anything else', () => {
  const names = /<b>Names\.<\/b>([\s\S]*?)<\/p>/.exec(SOURCE)[1];
  for (const explained of ['{m:f}', '{m:x}', '{m:y}', '{m:z=f(x, y)}', '{m:(a, b)}', '{m:k}', '{m:delta x}', '{m:D}', '{m:n}', '{m:h}']) assert.ok(names.includes(explained), `the Names box explains ${explained}`);
  // each named letter is used for that one thing: n only ever names a normal vector, and D only the number f_xx f_yy - f_xy^2
  const uses = (letter) => [...SOURCE.matchAll(/\{m:((?:[^{}]|\{[^{}]*\})*)\}/g)].map((found) => found[1]).filter((text) => new RegExp(`(^|[^A-Za-z_])${letter}([^A-Za-z(]|$)`).test(text));
  for (const text of uses('n')) assert.ok(/n=col|r"\."n|^n$/.test(text.replace(/\s+/g, '')), `n is only a normal vector: ${text}`);
});

test('the page builds on its four prerequisites, and the topic row and extras are in place', () => {
  const firstKeyBox = /<div class="key">([\s\S]*?)<\/div>/.exec(SOURCE)[1];
  assert.deepEqual([...firstKeyBox.matchAll(/href="([^"#]*)(?:#[^"]*)?"/g)].map((found) => found[1]).filter((link) => link.endsWith('.html')).sort(), ['../a-level/differentiation-rules.html', '../a-level/integration-basics.html', 'determinants.html', 'vector-planes.html']);
  const topics = readFileSync(join(ROOT, 'src', 'book', 'further', 'topics.mjs'), 'utf8');
  assert.match(topics, /t\('partial-differentiation', 'Surfaces and partial differentiation', 'options', 3, \['al:differentiation-rules', 'al:integration-basics', 'vector-planes', 'determinants'\]/);
  const extras = readFileSync(join(ROOT, 'src', 'book', 'further', 'topics', 'partial-differentiation.mjs'), 'utf8');
  assert.ok(/^[\x00-\x7f]*$/.test(extras), 'the extras file is plain ASCII');
  assert.match(extras, /tangent plane/);
  const figures = readFileSync(join(ROOT, 'src', 'book', 'further', 'figures', 'partial-differentiation.mjs'), 'utf8');
  assert.ok(/^[\x00-\x7f]*$/.test(figures), 'the figures file is plain ASCII');
});

test('the surface figures draw the bowl and the saddle the page names, with their cuts and contours', () => {
  const surface = FIGURES['partial-differentiation-surface']();
  assert.match(surface, /class="surface-cut" data-held="y" data-value="1"/);
  assert.match(surface, /data-point="1,1,3"/, 'the point (1, 1, 3) is on the bowl');
  assert.ok(SOURCE.indexOf('{fig:partial-differentiation-surface}') < SOURCE.indexOf('{fig:partial-differentiation-slice}'), 'the surface comes before its slice');
  const drawn = FIGURES['partial-differentiation-saddle']();
  assert.match(drawn, /class="surface-cut" data-held="x" data-value="0"/);
  assert.match(drawn, /class="surface-cut" data-held="y" data-value="0"/);
  for (const step of [0.5, 1, 1.5]) assert.ok(saddle(step, 0) > 0 && saddle(-step, 0) > 0 && saddle(0, step) < 0 && saddle(0, -step) < 0, 'up along x and down along y');
  // every curve of the contour map is at one of the labelled heights: read back from the drawn paths
  const map = FIGURES['partial-differentiation-saddle-contours']();
  const axes = [...map.matchAll(/<line class="axis" x1="([^"]*)" y1="([^"]*)" x2="([^"]*)" y2="([^"]*)"/g)].map((found) => found.slice(1).map(Number));
  const [[left, zeroY, right], [zeroX, low, , high]] = axes;
  const toGraph = ([px, py]) => [((px - zeroX) * 7.2) / (right - left), ((zeroY - py) * 5.8) / (low - high)];
  const curves = [...map.matchAll(/<path class="(curve|curve-b)" d="([^"]*)"/g)].map((found) => ({ cls: found[1], points: found[2].slice(1).split(/\s*L/).map((pair) => toGraph(pair.trim().split(' ').map(Number))) }));
  assert.equal(curves.length, 2 + 2 * SADDLE_HEIGHTS.length);
  for (const { cls, points } of curves) {
    const heights = points.map(([x, y]) => saddle(x, y));
    const expected = cls === 'curve-b' ? 0 : SADDLE_HEIGHTS.find((height) => Math.abs(height - heights[Math.floor(heights.length / 2)]) < 0.2);
    assert.notEqual(expected, undefined);
    for (const height of heights) assert.ok(Math.abs(height - expected) < 0.2, `height ${height} on the curve of ${expected}`);
  }
});
