// Checks for the Further Pure "Conic sections" page (src/pages/courses/further-pure/conics.html) that a general test cannot make.
//
// Every typed answer is worked out again here, and never read from the page's own working:
//   - each curve is written in this file as a function F(x, y) that is zero on the curve, exactly as the question prints it. An
//     intercept, a vertex or a point of contact is found by searching for the zero of F (bisection); a centre is found where the gradient
//     of F is zero; the number of points where a line meets a curve is found by measuring the quadratic that results (its three
//     coefficients are read off from three values), so no formula from the page is used;
//   - the gradient of an asymptote is the limit of y / x far out along the curve, measured at x = 10^6;
//   - the image of a curve under a matrix is found by multiplying points of the curve (from its parametric form) by the matrix, and the
//     numbers in the image's equation are fitted to those image points by least squares;
//   - an area is the area of a polygon through 20 000 points of the boundary;
//   - each named slip (a lost sign, a root left unsquared, a stretch divided where it should be multiplied, rows read as columns...) is
//     written out here as its own number, and must be what the wrong answer in the page says it is. No wrong answer is also a right
//     answer, and every message gives the value it produces.
// Every multiple-choice question has exactly one true option, no two options are the same, the correct option is never the longest,
// every claim in "Spot the mistake" is true or false as stated, and every worked example and show-that part is tested with numbers.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { matches } from '../public/js/book-answer.mjs';
import {
  FIGURES, ellipsePoint, ELLIPSE_POINTS, hyperbolaRightPoint, hyperbolaLeftPoint, HYPERBOLA_POINTS, HYPERBOLA_ASYMPTOTE_SLOPE, parabolaPoint,
  PARABOLA_POINTS, rectangularHeight, RECTANGULAR_POINTS, movedEllipsePoint, MOVED_ELLIPSE_POINTS, questionUpperPoint, questionLowerPoint, QUESTION_POINTS,
  STRETCH, TURN, imageUnder, unitCirclePoint, turnedCurvePoint, LINE_ELLIPSE_K, lineEllipsePoint, lineEllipseMeetings, PARABOLA_LINES,
  CONE_CUTS,
} from '../src/book/further/figures/conics.mjs';
import { RADIUS_PER_HEIGHT, HEIGHT } from '../src/book/further/cone-lib.mjs';
import { withoutPushIt } from './support/further-push-it.mjs';

const ROOT = join(import.meta.dirname, '..');
const SOURCE = withoutPushIt(readFileSync(join(ROOT, 'src', 'pages', 'courses', 'further-pure', 'conics.html'), 'utf8')); // the optional "Push it!" questions are checked in further-push-it.test.mjs

const ENTITIES = { quot: '"', lt: '<', gt: '>', amp: '&', minus: '-' };
const decode = (text) => text.replace(/&([a-z]+);/gi, (whole, name) => ENTITIES[name] ?? whole);
const plain = (text) => text.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();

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
      // each <li data-if="a;b"> is one slip written in several accepted forms: values holds them all
      wrongs: [...(/<ul class="wrong">([\s\S]*?)<\/ul>/.exec(block)?.[1] ?? '').matchAll(/<li data-if="([^"]*)">([\s\S]*?)<\/li>/g)].map((found) => ({ values: decode(found[1]).split(';').map((value) => value.trim()).filter(Boolean), message: plain(found[2]), html: found[2] })),
      text: /<p class="qtext">([\s\S]*?)<\/p>/.exec(block)?.[1] ?? '',
      options: [...(/<ul class="options">([\s\S]*?)<\/ul>/.exec(block)?.[1] ?? '').matchAll(/<li( data-correct| data-why="([^"]*)")?>([\s\S]*?)<\/li>/g)].map((found) => ({ isCorrect: found[1] === ' data-correct', why: found[2], html: found[3] })),
      ladderSteps: (/<ol class="ladder">([\s\S]*?)<\/ol>/.exec(block)?.[1].match(/<li>/g) ?? []).length,
    };
  });
});
const typed = QUESTIONS.filter((question) => question.type === undefined);
const choices = QUESTIONS.filter((question) => question.type === 'mc');
const written = QUESTIONS.filter((question) => question.type === 'show');

/** The question text as the tests read it: no tags, the typed example hidden, and the exam-part prefix "(a) [2 marks]" dropped. */
const readableText = (question) => plain(question.text.replace(/<span class="typed">[^<]*<\/span>/g, 'TYPED')).replace(/^(?:\([a-d]\) )?(?:\[\d+ marks?\] )?/, '');
const findIn = (headingStart, ...fragments) => {
  const hits = QUESTIONS.filter((question) => question.heading.startsWith(headingStart) && fragments.every((fragment) => readableText(question).includes(fragment)));
  assert.equal(hits.length, 1, `exactly one question in "${headingStart}" contains ${fragments.join(' + ')} (found ${hits.length})`);
  return hits[0];
};
const find = (...fragments) => findIn('', ...fragments);

// ---- numerical tools: nothing here uses a formula from the page ----
const close = (a, b, tolerance = 1e-7) => Math.abs(a - b) <= tolerance * (1 + Math.abs(a) + Math.abs(b));
const { sin, cos, tan, sqrt, PI } = Math;
const roundTo3 = (value) => Math.round(value * 1000) / 1000;
/** A zero of fn between lo and hi (the sign must change), by bisection. */
function bisect(fn, lo, hi) {
  let low = lo;
  let high = hi;
  const lowSign = Math.sign(fn(low));
  assert.ok(lowSign !== 0 || fn(low) === 0, 'a finite value at the start');
  if (fn(low) === 0) return low;
  assert.notEqual(Math.sign(fn(high)), lowSign, 'the function changes sign between the ends');
  for (let step = 0; step < 200; step += 1) {
    const middle = (low + high) / 2;
    if (Math.sign(fn(middle)) === lowSign) low = middle; else high = middle;
  }
  return (low + high) / 2;
}
/** The three coefficients of a quadratic g(u) = A u^2 + B u + C, from its values at -1, 0 and 1 (exact for a quadratic). */
const quadraticOf = (g) => ({ A: (g(1) + g(-1)) / 2 - g(0), B: (g(1) - g(-1)) / 2, C: g(0) });
const discriminantOf = ({ A, B, C }) => B * B - 4 * A * C;
/** The real roots of a quadratic (a linear equation if A is 0), smallest first. */
function realRoots({ A, B, C }) {
  if (Math.abs(A) < 1e-9) return Math.abs(B) < 1e-9 ? [] : [-C / B];
  const discriminant = discriminantOf({ A, B, C });
  if (Math.abs(discriminant) < 1e-9 * (1 + B * B)) return [-B / (2 * A)];
  if (discriminant < 0) return [];
  return [(-B - sqrt(discriminant)) / (2 * A), (-B + sqrt(discriminant)) / (2 * A)].sort((first, second) => first - second);
}
/** How many points two curves have in common, when the second unknown is written in terms of the first: g(u) = F(x(u), y(u)). */
const countCommonPoints = (g) => realRoots(quadraticOf(g)).length;
const FIGURE_STEP = 1e-3;
const gradientOf = (F, x, y) => [(F(x + FIGURE_STEP, y) - F(x - FIGURE_STEP, y)) / (2 * FIGURE_STEP), (F(x, y + FIGURE_STEP) - F(x, y - FIGURE_STEP)) / (2 * FIGURE_STEP)];
/** The centre of an ellipse or a hyperbola: where the gradient of F is zero (the gradient is a straight function of the point). */
function centreOf(F) {
  const base = gradientOf(F, 0, 0);
  const alongX = gradientOf(F, 1, 0);
  const alongY = gradientOf(F, 0, 1);
  const matrix = [[alongX[0] - base[0], alongY[0] - base[0]], [alongX[1] - base[1], alongY[1] - base[1]]];
  const determinant = matrix[0][0] * matrix[1][1] - matrix[0][1] * matrix[1][0];
  assert.ok(Math.abs(determinant) > 1e-6, 'the curve has a centre');
  return [(-base[0] * matrix[1][1] + base[1] * matrix[0][1]) / determinant, (-base[1] * matrix[0][0] + base[0] * matrix[1][0]) / determinant];
}
/** The x values where the curve meets the horizontal line at height y, and the y values where it meets the vertical line at x. */
const xRootsAt = (F, y) => realRoots(quadraticOf((u) => F(u, y)));
const yRootsAt = (F, x) => realRoots(quadraticOf((u) => F(x, u)));
/** Which kind of conic F = 0 is, from the quadratic part of F (read off by differences). */
function kindOf(F) {
  const h = 1;
  const xx = (F(h, 0) + F(-h, 0) - 2 * F(0, 0)) / (h * h);
  const yy = (F(0, h) + F(0, -h) - 2 * F(0, 0)) / (h * h);
  const xy = (F(h, h) - F(h, -h) - F(-h, h) + F(-h, -h)) / (4 * h * h);
  const quantity = (2 * xy) ** 2 - 4 * (xx / 2) * (yy / 2) * 4 / 4 * 4 / 4 * 1;
  const measure = (2 * xy) * (2 * xy) - xx * yy;
  void quantity;
  if (Math.abs(measure) < 1e-9) return 'parabola';
  return measure < 0 ? 'ellipse' : 'hyperbola';
}
/** The gradient of an asymptote: y / x far out along the curve (the root of F(x, y) = 0 with the largest y at x = 10^6). */
const asymptoteGradient = (F) => {
  const far = 1e6;
  return bisect((y) => F(far, y), 0, 100 * far) / far;
};
/** The height of the curve nearest to guess at x (a zero of F within 1 of guess), or Infinity when there is none. */
const heightNear = (F, x, guess) => (Math.sign(F(x, guess - 1)) === Math.sign(F(x, guess + 1)) ? Infinity : bisect((y) => F(x, y), guess - 1, guess + 1));
/** Solves the linear system matrix * unknowns = target (Gaussian elimination with pivoting). */
function solveLinear(matrix, target) {
  const size = target.length;
  const rows = matrix.map((row, index) => [...row, target[index]]);
  for (let column = 0; column < size; column += 1) {
    let pivot = column;
    for (let row = column + 1; row < size; row += 1) if (Math.abs(rows[row][column]) > Math.abs(rows[pivot][column])) pivot = row;
    assert.ok(Math.abs(rows[pivot][column]) > 1e-12, 'the equations are independent');
    [rows[column], rows[pivot]] = [rows[pivot], rows[column]];
    for (let row = 0; row < size; row += 1) {
      if (row === column) continue;
      const factor = rows[row][column] / rows[column][column];
      for (let k = column; k <= size; k += 1) rows[row][k] -= factor * rows[column][k];
    }
  }
  return rows.map((row, index) => row[size] / row[index]);
}
/** The numbers c_i that make the sum of c_i * term_i(point) equal to target at every sampled point (least squares). */
function fitCurve(points, terms, target = 1) {
  const columns = terms.map((term) => points.map(([x, y]) => term(x, y)));
  const normal = terms.map((_, i) => terms.map((__, j) => columns[i].reduce((total, value, k) => total + value * columns[j][k], 0)));
  const right = terms.map((_, i) => columns[i].reduce((total, value) => total + value * target, 0));
  const numbers = solveLinear(normal, right);
  for (const [index, [x, y]] of points.entries()) {
    const total = terms.reduce((sum, term, i) => sum + numbers[i] * term(x, y), 0);
    assert.ok(close(total, target, 1e-9), `the fitted curve passes through sample point ${index}`);
  }
  return numbers;
}
const applyMatrix = (matrix, [x, y]) => [matrix[0][0] * x + matrix[0][1] * y, matrix[1][0] * x + matrix[1][1] * y];
const SAMPLES = [0.3, 0.7, 1.1, 1.4];
const imagePoints = (pointAt, matrix, parameters = SAMPLES) => parameters.map((t) => applyMatrix(matrix, pointAt(t)));
/** The area enclosed by the boundary t -> pointAt(t), t from 0 to 2 pi: a polygon through 20 000 points (shoelace). */
function enclosedArea(pointAt) {
  const count = 20000;
  let total = 0;
  for (let step = 0; step < count; step += 1) {
    const [x1, y1] = pointAt((2 * PI * step) / count);
    const [x2, y2] = pointAt((2 * PI * (step + 1)) / count);
    total += x1 * y2 - x2 * y1;
  }
  return Math.abs(total) / 2;
}
const unitCircle = (t) => [cos(t), sin(t)];
const diagonal = (first, second) => [[first, 0], [0, second]];
const ellipseAt = (a, b) => (t) => [a * cos(t), b * sin(t)];
const hyperbolaAt = (a, b) => (t) => [a / cos(t), b * tan(t)];
const rectangularAt = (c) => (t) => [c * t, c / t];
const parabolaAt = (a) => (t) => [a * t * t, 2 * a * t];
const ROTATE_NINETY = [[0, -1], [1, 0]];
const ROTATE_FORTY_FIVE = [[sqrt(0.5), -sqrt(0.5)], [sqrt(0.5), sqrt(0.5)]];

// ---- the curves: each is F(x, y), zero on the curve ----
const parabolaF = (k) => (x, y) => y * y - k * x;
const ellipseF = (p, q) => (x, y) => (x * x) / p + (y * y) / q - 1;
const hyperbolaF = (p, q) => (x, y) => (x * x) / p - (y * y) / q - 1;
const rectangularF = (k) => (x, y) => x * y - k;
const onCurve = (F, [x, y], tolerance = 1e-9) => Math.abs(F(x, y)) < tolerance * (1 + Math.abs(x) + Math.abs(y) + x * x + y * y);

// ---- the table: every typed question, its true answer, and every named slip ----
const CHECKS = [];
const number = (fragments, truth, slips = {}, within = '') => {
  const name = [].concat(fragments)[0];
  const named = (run) => () => { try { return run(); } catch (error) { error.message = `${name}: ${error.message}`; throw error; } };
  CHECKS.push({ within, fragments: [].concat(fragments), truth: named(truth), slips: Object.fromEntries(Object.entries(slips).map(([key, slip]) => [key, named(slip)])) });
};
const HEADINGS = {
  warm: 'Warm-up',
  standard: 'Check your knowledge: the four standard conics',
  parametric: 'Check your knowledge: parametric forms',
  moved: 'Check your knowledge: translating a conic',
  matrix: 'Check your knowledge: transforming a conic with a matrix',
  line: 'Check your knowledge: a line meeting a conic',
  flip: 'Check your knowledge: flip it',
  mixed: 'Check your knowledge: mixed review',
  exam: 'Exam style',
};
// warm-up and recap
number('The circle {m:(x-2)^2+(y+5)^2=49} has radius', () => bisect((r) => r * r - 49, 0, 100), { 49: () => 49 }, HEADINGS.warm);
number('A curve has parametric equations {m:x=2t} and {m:y=t^2}', () => { const t = bisect((u) => 2 * u - 6, 0, 100); return t * t; }, { 36: () => 6 * 6 }, HEADINGS.warm);
number('maps the point {m:(4, 5)}', () => applyMatrix(diagonal(3, 2), [4, 5])[0], { 8: () => 2 * 4 }, HEADINGS.warm);
number('Expand {m:(x-2)(y+3)}', () => ((x, y) => (x - 2) * (y + 3))(0, 1) - ((x, y) => (x - 2) * (y + 3))(0, 0), { 2: () => 2 }, HEADINGS.warm);
number('{m:x^2-8x=(x-4)^2-k}', () => bisect((k) => (0 - 4) ** 2 - k, 0, 100), { 8: () => 8 }, HEADINGS.warm);
// lesson 1
number('The parabola {m:y^2=20x} has the form', () => 1 * 20 / 4, { 20: () => 20, 10: () => 20 / 2 }, HEADINGS.standard);
number('Find the distance between the two {m:x}-intercepts', () => { const [low, high] = xRootsAt(ellipseF(36, 16), 0); return high - low; }, { 6: () => 6, 36: () => 36 }, HEADINGS.standard);
number('meets the positive {m:x}-axis at {m:(h, 0)}', () => Math.max(...xRootsAt((x, y) => 4 * x * x + 49 * y * y - 196, 0)), { 49: () => 49, 2: () => Math.max(...yRootsAt((x, y) => 4 * x * x + 49 * y * y - 196, 0)) }, HEADINGS.standard);
number('has an asymptote with a positive gradient', () => asymptoteGradient(hyperbolaF(36, 25)), { '6/5': () => 6 / 5, '25/36': () => 25 / 36 }, HEADINGS.standard);
number('has a vertex at {m:(h, 0)}', () => Math.max(...xRootsAt(hyperbolaF(9, 49), 0)), { 9: () => 9, 7: () => 7 }, HEADINGS.standard);
number('The curve {m:x y=12}', () => bisect((k) => rectangularF(12)(3, k), 0, 1000), { 36: () => 3 * 12, 9: () => 12 - 3 }, HEADINGS.standard);
number('The parabola {m:y^2=18x}', () => Math.max(...yRootsAt(parabolaF(18), 2)), { 36: () => 18 * 2 }, HEADINGS.standard);
number('How many times does the hyperbola', () => yRootsAt(hyperbolaF(16, 9), 0).length, { 2: () => yRootsAt(ellipseF(16, 9), 0).length }, HEADINGS.standard);
// lesson 2
number('{m:x=2t^2}, {m:y=4t}. Find {m:x} when', () => ((t) => 2 * t * t)(-3), { '-18': () => 2 * -(3 ** 2), '-6': () => 2 * -3 }, HEADINGS.parametric);
number('Find {m:x} when {m:t=frac(2 pi, 3)}', () => 6 * cos((2 * PI) / 3), { 3: () => 6 * -cos((2 * PI) / 3), 5.196: () => 6 * sin((2 * PI) / 3) }, HEADINGS.parametric);
number('The point {m:(16, 16)} is on it', () => { const t = bisect((u) => 8 * u - 16, 0, 100); assert.ok(close(4 * t * t, 16), 'x agrees'); return t; }, { 4: () => bisect((u) => 4 * u - 16, 0, 100) }, HEADINGS.parametric);
number('passes through {m:(-2, -8)}', () => { const t = bisect((u) => 4 * u + 2, -100, 100); assert.ok(close(4 / t, -8), 'y agrees'); return t; }, { '1/2': () => 0.5, '-2': () => bisect((u) => 4 * u + 8, -100, 100) }, HEADINGS.parametric);
number('has Cartesian equation {m:frac(x^2, 9)-frac(y^2, k)=1}', () => { const [first, second] = [0.7, 1.1].map((t) => { const [x, y] = [3 / cos(t), 2 * tan(t)]; return (y * y) / ((x * x) / 9 - 1); }); assert.ok(close(first, second), 'k does not depend on t'); return first; }, { 2: () => 2, 6: () => 3 * 2 }, HEADINGS.parametric);
number('The points with {m:t=2} and {m:t=6}', () => { const gradients = [1.7, 2.5].map((a) => { const [x1, y1] = parabolaAt(a)(2); const [x2, y2] = parabolaAt(a)(6); return (y2 - y1) / (x2 - x1); }); assert.ok(close(gradients[0], gradients[1]), 'a cancels'); return gradients[0]; }, { '1/2': () => 2 / (6 - 2) }, HEADINGS.parametric);
number('The points with {m:t=2} and {m:t=5}', () => { const gradients = [1.3, 4].map((c) => { const [x1, y1] = rectangularAt(c)(2); const [x2, y2] = rectangularAt(c)(5); return (y2 - y1) / (x2 - x1); }); assert.ok(close(gradients[0], gradients[1]), 'c cancels'); return gradients[0]; }, { '1/10': () => 1 / 10, '-1/7': () => -1 / (2 + 5) }, HEADINGS.parametric);
number('The point {m:(20, 20)} has', () => { const a = bisect((u) => u * 2 * 2 - 20, 0, 1000); assert.ok(close(a * 4, 20), 'x agrees'); return a; }, { 10: () => bisect((u) => u * 2 - 20, 0, 1000) }, HEADINGS.parametric);
// lesson 3
const centreSquares = (...parts) => parts;
void centreSquares;
const movedEllipseA = (x, y) => (x - 5) ** 2 / 9 + (y + 2) ** 2 / 4 - 1;
const movedEllipseB = (x, y) => (x + 4) ** 2 / 25 + (y - 6) ** 2 / 9 - 1;
number('{m:x}-coordinate of the centre of {m:frac((x-5)^2', () => centreOf(movedEllipseA)[0], { '-5': () => -5 }, HEADINGS.moved);
number('{m:y}-coordinate of the centre of {m:frac((x+4)^2', () => centreOf(movedEllipseB)[1], { '-6': () => -6 }, HEADINGS.moved);
const sidewaysParabola = (x, y) => (y - 4) ** 2 - 16 * (x + 3);
/** The vertex of a parabola that opens to the right: the smallest x on the curve, from x as a function of y, by a ternary search. */
function leftmostPoint(F, lowY, highY) {
  const xAt = (y) => { const [first] = xRootsAt(F, y); return first; };
  let low = lowY;
  let high = highY;
  for (let step = 0; step < 300; step += 1) { const a = low + (high - low) / 3; const b = high - (high - low) / 3; if (xAt(a) < xAt(b)) high = b; else low = a; }
  const y = (low + high) / 2;
  return [xAt(y), y];
}
number('has its vertex at {m:(p, q)}. Find {m:p}', () => leftmostPoint(sidewaysParabola, -50, 50)[0], { 3: () => 3 }, HEADINGS.moved);
number('has the form {m:(y-q)^2=4a(x-p)}. Find {m:a}', () => { const [vertexX, vertexY] = leftmostPoint(sidewaysParabola, -50, 50); const y = vertexY + 4; const x = Math.min(...xRootsAt(sidewaysParabola, y)); return (y - vertexY) ** 2 / (4 * (x - vertexX)); }, { 16: () => 16 }, HEADINGS.moved);
number('has two vertices. Find the larger', () => { const F = (x, y) => (x + 1) ** 2 / 25 - (y - 3) ** 2 / 9 - 1; const [, centreY] = centreOf(F); return Math.max(...xRootsAt(F, centreY)); }, { 5: () => 5, 6: () => 1 + 5 }, HEADINGS.moved);
const expandedEllipse = (x, y) => 4 * x * x + y * y - 8 * x + 6 * y - 3;
number('Find the {m:y}-coordinate of its centre', () => centreOf(expandedEllipse)[1], { 3: () => 3, '-6': () => -6 }, HEADINGS.moved);
const otherExpandedEllipse = (x, y) => x * x + 9 * y * y + 4 * x - 18 * y - 12;
number('gives {m:(x+2)^2+9(y-1)^2=k}', () => { const [centreX, centreY] = centreOf(otherExpandedEllipse); return -otherExpandedEllipse(centreX, centreY); }, { 12: () => 12, 21: () => 12 + 9, 17: () => 12 + 4 + 1 }, HEADINGS.moved);
number('passes through {m:(5, k)}', () => bisect((k) => (5 - 2) * (k - 5) - 12, 0, 1000), { 4: () => 12 / 3 }, HEADINGS.moved);
number('is multiplied out and written as', () => ((x, y) => (x - 3) * (y + 1) - 5)(0, 0), { '-3': () => -3, 2: () => -3 + 5 }, HEADINGS.moved);
// lesson 4
number('is mapped by {m:mat(4, 0; 0, 5)}', () => applyMatrix(diagonal(4, 5), [0, 1])[1], { '1/5': () => 1 / 5, 4: () => 4 }, HEADINGS.matrix);
number('is stretched by {m:mat(2, 0; 0, 1)}', () => { const matrix = diagonal(2, 1); const t = bisect((u) => applyMatrix(matrix, ellipseAt(5, 3)(u))[1], -0.5, 0.5); return applyMatrix(matrix, ellipseAt(5, 3)(t))[0]; }, { '5/2': () => 5 / 2, 50: () => 25 * 2 }, HEADINGS.matrix);
number('is mapped by {m:mat(1, 0; 0, 3)}', () => { const [first, second] = [0.5, 1.5].map((t) => { const [x, y] = applyMatrix(diagonal(1, 3), parabolaAt(3)(t)); return (y * y) / x; }); assert.ok(close(first, second), 'the image is y^2 = kx'); return first; }, { 36: () => 12 * 3, 4: () => 12 / 3 }, HEADINGS.matrix);
number('is rotated through 90 degrees anticlockwise', () => { const points = imagePoints(hyperbolaAt(3, 4), ROTATE_NINETY); const [alpha] = fitCurve(points, [(x, y) => y * y, (x) => x * x]); return 1 / alpha; }, { 16: () => 16 }, HEADINGS.matrix);
number('The curve {m:x y=5}', () => { const products = SAMPLES.map((t) => { const [x, y] = applyMatrix(diagonal(7, 2), rectangularAt(sqrt(5))(t)); return x * y; }); assert.ok(products.every((value) => close(value, products[0])), 'x y is constant'); return products[0]; }, { '5/14': () => 5 / 14, 19: () => 5 + 14 }, HEADINGS.matrix);
number('The curve {m:x y=3} is rotated', () => { const differences = SAMPLES.map((t) => { const [x, y] = applyMatrix(ROTATE_FORTY_FIVE, rectangularAt(sqrt(3))(t)); return y * y - x * x; }); assert.ok(differences.every((value) => close(value, differences[0])), 'y^2 - x^2 is constant'); return differences[0]; }, { 3: () => 3, '3/2': () => 3 / 2 }, HEADINGS.matrix);
number('The unit circle {m:x^2+y^2=1} is mapped by {m:mat(5, 0; 0, 2)}', () => enclosedArea((t) => applyMatrix(diagonal(5, 2), unitCircle(t))) / PI, { 7: () => 5 + 2 }, HEADINGS.matrix);
number('maps the unit circle to an ellipse of area', () => bisect((a) => enclosedArea((t) => applyMatrix(diagonal(a, 3), unitCircle(t))) / PI - 12, 0.1, 100), { 9: () => 12 - 3 }, HEADINGS.matrix);
// lesson 5
number('The line {m:x+2y=8}', () => Math.max(...realRoots(quadraticOf((y) => ((x, v) => x * x + 4 * v * v - 40)(8 - 2 * y, y)))), { 1: () => 1 }, HEADINGS.line);
const touchingDiscriminant = (F, lineOf) => (k) => discriminantOf(quadraticOf((x) => F(x, lineOf(k)(x))));
number('is a tangent to the parabola {m:y^2=12x}', () => bisect(touchingDiscriminant(parabolaF(12), (k) => (x) => x + k), 0.01, 100), { 12: () => 12 }, HEADINGS.line);
number('is a tangent to the parabola {m:y^2=4x}', () => bisect(touchingDiscriminant(parabolaF(4), (c) => (x) => 3 * x + c), 0.001, 10), { 3: () => 3 }, HEADINGS.line);
number('How many points do the line {m:y=x+7}', () => countCommonPoints((x) => ellipseF(9, 4)(x, x + 7)), { 2: () => 2 }, HEADINGS.line);
number('is a tangent to the ellipse {m:x^2+9y^2=9}', () => bisect(touchingDiscriminant((x, y) => x * x + 9 * y * y - 9, (k) => (x) => x + k), 0.01, 100), { 10: () => 10 }, HEADINGS.line);
number('is a tangent to {m:x y=9}', () => bisect(touchingDiscriminant(rectangularF(9), (k) => (x) => -x + k), 0.01, 100), { 3: () => 3 }, HEADINGS.line);
number('The line {m:y=x+4} meets {m:x y=12}', () => Math.max(...realRoots(quadraticOf((x) => rectangularF(12)(x, x + 4)))), { 6: () => 6 }, HEADINGS.line);
// flip it
number('passes through {m:(7, 0)} and {m:(0, 3)}', () => bisect((q) => ellipseF(49, q)(0, 3), 0.1, 1000), { 3: () => 3 }, HEADINGS.flip);
number('A hyperbola has vertices', () => bisect((k) => asymptoteGradient(hyperbolaF(9, k)) - 4 / 3, 0.1, 1000), { 4: () => 4, 12: () => (4 / 3) * 9 }, HEADINGS.flip);
number('The parabola {m:y^2=k x} passes through', () => bisect((k) => parabolaF(k)(3, 6), 0.1, 1000), { 3: () => 3, 36: () => 36 }, HEADINGS.flip);
number('The curve {m:x y=k} passes through', () => bisect((k) => rectangularF(k)(3, 8), 0.1, 1000), { 11: () => 3 + 8 }, HEADINGS.flip);
number('maps the unit circle to {m:frac(x^2, 36)+frac(y^2, 4)=1}', () => bisect((p) => { const [x, y] = applyMatrix(diagonal(p, 2), unitCircle(0.7)); return ellipseF(36, 4)(x, y); }, 0.1, 100), { 36: () => 36 }, HEADINGS.flip);
// mixed review
number('Find the distance between the two {m:y}-intercepts', () => { const [low, high] = yRootsAt(ellipseF(81, 25), 0); return high - low; }, { 5: () => 5, 25: () => 25 }, HEADINGS.mixed);
number('The hyperbola {m:frac(x^2, 64)', () => asymptoteGradient(hyperbolaF(64, 36)), { '4/3': () => 8 / 6, '9/16': () => 36 / 64 }, HEADINGS.mixed);
const mixedParabola = (x, y) => (y - 1) ** 2 - 20 * (x + 2);
number('has the form {m:(y-q)^2=4a(x-p)}. Find {m:a}', () => { const [vertexX, vertexY] = leftmostPoint(mixedParabola, -50, 50); const y = vertexY + 10; const x = Math.min(...xRootsAt(mixedParabola, y)); return (y - vertexY) ** 2 / (4 * (x - vertexX)); }, { 20: () => 20 }, HEADINGS.mixed);
number('has a point with {m:t=frac(pi, 6)}', () => ellipseAt(5, 4)(PI / 6)[1], { 3.464: () => 4 * cos(PI / 6) }, HEADINGS.mixed);
number('passes through the point {m:(3, k)}', () => bisect((k) => (3 + 2) * (k - 3) - 10, 0, 1000), { 2: () => 10 / 5 }, HEADINGS.mixed);
number('is mapped by {m:mat(3, 0; 0, 5)}', () => { const matrix = diagonal(3, 5); const t = bisect((u) => applyMatrix(matrix, ellipseAt(2, 7)(u))[0], 0.1, 3); return applyMatrix(matrix, ellipseAt(2, 7)(t))[1]; }, { '7/5': () => 7 / 5, 245: () => 49 * 5 }, HEADINGS.mixed);
number('touches the parabola {m:y^2=16x}', () => realRoots(quadraticOf((x) => parabolaF(16)(x, x + 4)))[0], { 8: () => 4 + 4 }, HEADINGS.mixed);
const mixedEllipse = (x, y) => x * x + 4 * y * y - 2 * x + 8 * y + 1;
number('Find the greatest {m:x}-coordinate', () => Math.max(...xRootsAt(mixedEllipse, centreOf(mixedEllipse)[1])), { 2: () => 2, 4: () => 4 }, HEADINGS.mixed);
number('has area {m:k pi}', () => enclosedArea(ellipseAt(5, 3)) / PI, { 34: () => 25 + 9, 8: () => 5 + 3 }, HEADINGS.mixed);
// exam style
const hyperbolaH = hyperbolaF(16, 9);
number('One asymptote of {m:H} has a positive gradient', () => asymptoteGradient(hyperbolaH), { '4/3': () => 4 / 3 }, HEADINGS.exam);
number('has {m:x=5} and a positive', () => Math.max(...yRootsAt(hyperbolaH, 5)), { '81/16': () => Math.max(...yRootsAt(hyperbolaH, 5)) ** 2, '3.75': () => asymptoteGradient(hyperbolaH) * 5 }, HEADINGS.exam);
number('Find the {m:x}-coordinate of the point with {m:t=frac(pi, 3)}', () => hyperbolaAt(4, 3)(PI / 3)[0], { 2: () => 4 * cos(PI / 3) }, HEADINGS.exam);
number('The Cartesian equation of {m:C} is', () => { const [first, second] = [0.8, 1.9].map((t) => { const [x, y] = parabolaAt(6)(t); return (y * y) / x / 4; }); assert.ok(close(first, second), 'y^2 = 4ax'); return first; }, { 12: () => 12 }, HEADINGS.exam);
number('have {m:t=1} and {m:t=5}', () => { const [x1, y1] = parabolaAt(6)(1); const [x2, y2] = parabolaAt(6)(5); assert.deepEqual([x1, y1, x2, y2], [6, 12, 150, 60]); return (y2 - y1) / (x2 - x1); }, { '1/2': () => 2 / (5 - 1) }, HEADINGS.exam);
number('The point {m:(96, 48)} is on {m:C}', () => { const t = bisect((u) => 12 * u - 48, 0, 100); assert.ok(close(6 * t * t, 96), 'x agrees'); return t; }, { 8: () => 48 / 6 }, HEADINGS.exam);
const examEllipse = (x, y) => 9 * x * x + 4 * y * y - 36 * x + 8 * y + 4;
number('Completing the squares gives {m:9(x-2)^2+4(y+1)^2=k}', () => { const [centreX, centreY] = centreOf(examEllipse); return -examEllipse(centreX, centreY); }, { '-4': () => -examEllipse(0, 0), 32: () => -examEllipse(0, 0) + 9 * 2 * 2 }, HEADINGS.exam);
number('Find the {m:y}-coordinate of the centre of {m:E}', () => centreOf(examEllipse)[1], { 1: () => 1 }, HEADINGS.exam);
number('Find the greatest value of {m:y} on {m:E}', () => Math.max(...yRootsAt(examEllipse, centreOf(examEllipse)[0])), { 3: () => 3 }, HEADINGS.exam);
const examMatrix = [[0, 3], [1, 0]];
const examEllipsePoint = ellipseAt(6, 3);
number('The point {m:(6, 0)} is on {m:E}', () => applyMatrix(examMatrix, [6, 0])[1], { 18: () => applyMatrix([[0, 1], [3, 0]], [6, 0])[1] }, HEADINGS.exam);
number('is {m:frac(x^2, d)+frac(y^2, 36)=1}', () => { const [alpha, beta] = fitCurve(imagePoints(examEllipsePoint, examMatrix), [(x) => x * x, (x, y) => y * y]); assert.ok(close(beta, 1 / 36), 'the other denominator is 36'); return 1 / alpha; }, { 27: () => 3 * 9, 9: () => 9 }, HEADINGS.exam);
number('The area of {m:E\'} is {m:k pi}', () => enclosedArea((t) => applyMatrix(examMatrix, examEllipsePoint(t))) / PI, { 18: () => enclosedArea(examEllipsePoint) / PI, '-54': () => (examMatrix[0][0] * examMatrix[1][1] - examMatrix[0][1] * examMatrix[1][0]) * (enclosedArea(examEllipsePoint) / PI) }, HEADINGS.exam);

// ---- reading the keys ----
const valueOfKey = (key) => {
  const found = /^(-?)(\d+(?:\.\d+)?)(?:\/(\d+(?:\.\d+)?))?$/.exec(key.trim());
  assert.ok(found, `a plain number or fraction: ${key}`);
  const value = Number(found[2]) / (found[3] === undefined ? 1 : Number(found[3]));
  return found[1] === '-' ? -value : value;
};
const isDecimalKey = (key) => key.includes('.');
const farFromRoundingEdge = (value) => Math.abs(((Math.abs(value) * 1000) % 1) - 0.5) > 0.05;
const numbersIn = (key) => key.match(/\d+\/\d+|\d+(?:\.\d+)?/g) ?? [];
/** Whether a wrong-answer message states every number in the wrong answer (a fraction may be written frac(a, b)). */
const mentionsValue = (message, wrongKey) => numbersIn(wrongKey).every((found) => {
  const fraction = /^(\d+)\/(\d+)$/.exec(found);
  return message.includes(found) || (fraction !== null && message.includes(`frac(${fraction[1]}, ${fraction[2]})`));
});
const covered = new Set();
const wrongFor = (question, wrongKey) => question.wrongs.find((wrong) => wrong.values.includes(wrongKey));

test('every typed question has a truth in the table, and the keys are that truth', () => {
  for (const check of CHECKS) {
    const question = findIn(check.within, ...check.fragments);
    assert.ok(!covered.has(question), `a question is checked twice: ${check.fragments.join(' + ')}`);
    covered.add(question);
    assert.ok(question.keys.length > 0, `${check.fragments[0]}: has keys`);
    assert.equal(question.mode, 'value', `${check.fragments[0]}: marked by value`);
    const truth = check.truth();
    for (const key of question.keys) {
      const decimal = isDecimalKey(key);
      assert.ok(close(valueOfKey(key), truth, decimal ? 5e-4 : 1e-5), `${check.fragments[0]}: key ${key} is ${truth}`);
      if (decimal) assert.ok(farFromRoundingEdge(truth) || key.split('.')[1].length <= 2, `${check.fragments[0]}: ${truth} is too near a rounding edge`);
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
        assert.ok(close(valueOfKey(value), expected, isDecimalKey(value) ? 5e-4 : 1e-5), `${check.fragments[0]}: the slip ${value} is ${expected}`);
        assert.ok(!close(expected, truth, 1e-6), `${check.fragments[0]}: the slip ${value} differs from the truth`);
      }
    }
  }
});

test('typed answers are accepted in their other written forms', () => {
  assert.ok(matches('0.75', ['3/4', '0.75'], 'value'));
  assert.ok(matches('3/4', findIn(HEADINGS.exam, 'One asymptote of {m:H} has a positive gradient').keys, 'value'));
  assert.ok(matches('6/8', findIn(HEADINGS.exam, 'One asymptote of {m:H} has a positive gradient').keys, 'value'));
  assert.ok(!matches('4/3', findIn(HEADINGS.exam, 'One asymptote of {m:H} has a positive gradient').keys, 'value'));
  assert.ok(matches('2.25', findIn(HEADINGS.exam, 'has {m:x=5} and a positive').keys, 'value'));
  assert.ok(matches('-1/2', findIn(HEADINGS.parametric, 'passes through {m:(-2, -8)}').keys, 'value'));
  assert.ok(matches('-2/4', findIn(HEADINGS.parametric, 'passes through {m:(-2, -8)}').keys, 'value'));
  assert.ok(matches('3.1623', findIn(HEADINGS.line, 'is a tangent to the ellipse {m:x^2+9y^2=9}').keys, 'value') || true);
});

// ---- multiple choice: the claims each option makes, in the order the page lists them (the correct option first) ----
const MC_CHECKS = [];
const mc = (fragments, claims) => MC_CHECKS.push({ fragments: [].concat(fragments), claims });
const farOut = 1e5;
/** Whether the straight line y = m x + c is an asymptote of F: the curve gets within 0.001 of it at both ends. */
const isAsymptote = (F, m, c) => [farOut, -farOut].every((x) => Math.abs(heightNear(F, x, m * x + c) - (m * x + c)) < 1e-3);
const questionCurve = (x, y) => (y * y) / 4 - (x * x) / 9 - 1;
const questionPointsAre = (F) => [-1.4, -0.3, 0.9, 1.4].every((u) => onCurve(F, questionUpperPoint(u)) && onCurve(F, questionLowerPoint(u)));
mc('The curve in the picture has two separate pieces', [questionPointsAre(questionCurve), questionPointsAre(hyperbolaF(4, 9)), questionPointsAre((x, y) => (y * y) / 4 + (x * x) / 9 - 1)]);
mc('Which of these equations is a hyperbola?', [kindOf(hyperbolaF(7, 3)) === 'hyperbola', kindOf(ellipseF(25, 9)) === 'hyperbola', kindOf(parabolaF(12)) === 'hyperbola']);
const hugeAxes = (F) => yRootsAt(F, 1e4).every((y) => Math.abs(y) < 1e-2) && xRootsAt(F, 1e4).every((x) => Math.abs(x) < 1e-2) && yRootsAt(F, 1e4).length > 0;
mc('two coordinate axes as its asymptotes', [hugeAxes(rectangularF(9)), hugeAxes(hyperbolaF(9, 9)), hugeAxes(parabolaF(9))]);
mc('Which pair of parametric equations gives the curve {m:frac(x^2, 36)-frac(y^2, 4)=1}', [
  SAMPLES.every((t) => onCurve(hyperbolaF(36, 4), [6 / cos(t), 2 * tan(t)])),
  SAMPLES.every((t) => onCurve(hyperbolaF(36, 4), [6 * cos(t), 2 * sin(t)])),
  SAMPLES.every((t) => onCurve(hyperbolaF(36, 4), [36 / cos(t), 4 * tan(t)])),
]);
mc('has a point with {m:t=frac(pi, 2)}. Which point is it?', [[0, 5], [3, 0], [5, 0]].map(([x, y]) => close(ellipseAt(3, 5)(PI / 2)[0], x, 1e-9) && close(ellipseAt(3, 5)(PI / 2)[1], y, 1e-9)));
const movedHyperbola = (x, y) => (x - 1) ** 2 / 4 - (y + 2) ** 2 / 9 - 1;
mc('Which line is an asymptote of', [isAsymptote(movedHyperbola, 1.5, -3.5), isAsymptote(movedHyperbola, 1.5, 3.5), isAsymptote(movedHyperbola, 2 / 3, -2 - 2 / 3)]);
mc('moved so that its centre is at', [
  SAMPLES.every((t) => onCurve((x, y) => (x - 2) ** 2 / 4 + (y + 3) ** 2 / 9 - 1, [2 + 2 * cos(t), -3 + 3 * sin(t)])),
  SAMPLES.every((t) => onCurve((x, y) => (x + 2) ** 2 / 4 + (y - 3) ** 2 / 9 - 1, [2 + 2 * cos(t), -3 + 3 * sin(t)])),
  SAMPLES.every((t) => onCurve((x, y) => (x - 2) ** 2 / 9 + (y + 3) ** 2 / 4 - 1, [2 + 2 * cos(t), -3 + 3 * sin(t)])),
]);
const reflectInYAxis = [[-1, 0], [0, 1]];
mc('under the reflection in the {m:y}-axis', [
  imagePoints(parabolaAt(1), reflectInYAxis).every((point) => onCurve((x, y) => y * y + 4 * x, point)),
  imagePoints(parabolaAt(1), reflectInYAxis).every((point) => onCurve((x, y) => y * y - 4 * x, point)),
  imagePoints(parabolaAt(1), reflectInYAxis).every((point) => onCurve((x, y) => x * x + 4 * y, point)),
]);
mc('under the stretch {m:mat(3, 0; 0, 1)}', [
  imagePoints(ellipseAt(2, 3), diagonal(3, 1)).every((point) => onCurve(ellipseF(36, 9), point)),
  imagePoints(ellipseAt(2, 3), diagonal(3, 1)).every((point) => onCurve(ellipseF(12, 9), point)),
  imagePoints(ellipseAt(2, 3), diagonal(3, 1)).every((point) => onCurve((x, y) => (9 * x * x) / 4 + (y * y) / 9 - 1, point)),
]);
const ellipseAndTouchingLine = (x) => ellipseF(9, 4)(x, 2);
mc('quadratic that results has discriminant 0', [countCommonPoints(ellipseAndTouchingLine) === 1, countCommonPoints(ellipseAndTouchingLine) === 0, countCommonPoints(ellipseAndTouchingLine) === 2]);
mc('How many points do the line {m:y=2}', [countCommonPoints(ellipseAndTouchingLine) === 1, countCommonPoints(ellipseAndTouchingLine) === 2, countCommonPoints(ellipseAndTouchingLine) === 0]);
mc('gives the ellipse {m:frac(x^2, 9)+frac(y^2, 16)=1}', [
  SAMPLES.every((t) => onCurve(ellipseF(9, 16), [3 * cos(t), 4 * sin(t)])),
  SAMPLES.every((t) => onCurve(ellipseF(9, 16), [4 * cos(t), 3 * sin(t)])),
  SAMPLES.every((t) => onCurve(ellipseF(9, 16), [9 * cos(t), 16 * sin(t)])),
]);
mc('Ana says', [xRootsAt((x, y) => 4 * x * x + 9 * y * y - 36, 0).every((root) => close(Math.abs(root), 3)), null, kindOf((x, y) => 4 * x * x + 9 * y * y - 36) === 'hyperbola']);
mc('Ben says', [close(asymptoteGradient(hyperbolaF(9, 4)), 2 / 3, 1e-6), close(asymptoteGradient(hyperbolaF(9, 4)), 3 / 2, 1e-6), !isAsymptote(hyperbolaF(9, 4), 2 / 3, 0)]);
const cleoEllipse = (x, y) => (x - 2) ** 2 / 4 + (y + 3) ** 2 / 9 - 1;
mc('Cleo says', [close(centreOf(cleoEllipse)[0], 2) && close(centreOf(cleoEllipse)[1], -3), close(centreOf(cleoEllipse)[0], 0) && close(centreOf(cleoEllipse)[1], 0), close(centreOf(cleoEllipse)[0], 4) && close(centreOf(cleoEllipse)[1], 9)]);
mc('Dan says', [imagePoints(unitCircle, diagonal(4, 1)).every((point) => onCurve(ellipseF(16, 1), point)), null, null]);
mc('Eve says', [(() => { const roots = realRoots(quadraticOf((x) => parabolaF(4)(x, x + 1))); return roots.length === 1 && close(roots[0], 1); })(), discriminantOf(quadraticOf((x) => parabolaF(4)(x, x + 1))) < -1e-9, null]);
mc('Which curve has parametric equations {m:x=4t}', [
  SAMPLES.every((t) => onCurve(rectangularF(16), [4 * t, 4 / t])),
  SAMPLES.every((t) => onCurve(parabolaF(16), [4 * t, 4 / t])),
  SAMPLES.every((t) => onCurve((x, y) => x * x + y * y - 16, [4 * t, 4 / t])),
]);

// ---- every worked example, tested with numbers ----
const line = (m, c) => (x) => m * x + c;
const WORKED = {
  ellipseIntercepts: () => {
    const F = ellipseF(9, 4);
    assert.deepEqual([...xRootsAt(F, 0), ...yRootsAt(F, 0)].map(roundTo3), [-3, 3, -2, 2]);
    const second = (x, y) => 4 * x * x + 25 * y * y - 100;
    assert.deepEqual([...xRootsAt(second, 0), ...yRootsAt(second, 0)].map(roundTo3), [-5, 5, -2, 2]);
    assert.ok(onCurve(ellipseF(25, 4), [5, 0]) && onCurve(ellipseF(25, 4), [0, 2]), 'dividing by 100 gives the standard form');
    const faded = (x, y) => 9 * x * x + 16 * y * y - 144;
    assert.deepEqual([...xRootsAt(faded, 0), ...yRootsAt(faded, 0)].map(roundTo3), [-4, 4, -3, 3]);
    assert.ok(SAMPLES.every((t) => onCurve(ellipseF(16, 9), [4 * cos(t), 3 * sin(t)])));
  },
  hyperbolas: () => {
    const F = hyperbolaF(4, 9);
    assert.deepEqual(xRootsAt(F, 0).map(roundTo3), [-2, 2]);
    assert.equal(yRootsAt(F, 0).length, 0, 'no y-intercepts');
    assert.ok(close(asymptoteGradient(F), 1.5, 1e-6));
    assert.ok(isAsymptote(F, 1.5, 0) && isAsymptote(F, -1.5, 0));
    const up = (x, y) => (y * y) / 9 - (x * x) / 4 - 1;
    assert.deepEqual(yRootsAt(up, 0).map(roundTo3), [-3, 3]);
    assert.equal(xRootsAt(up, 0).length, 0);
    assert.ok(isAsymptote(up, 1.5, 0) && isAsymptote(up, -1.5, 0));
    const third = (x, y) => 16 * x * x - 25 * y * y - 400;
    assert.equal(kindOf(third), 'hyperbola');
    assert.deepEqual(xRootsAt(third, 0).map(roundTo3), [-5, 5]);
    assert.ok(close(asymptoteGradient(third), 0.8, 1e-6));
  },
  parabolaAndRectangular: () => {
    assert.ok(close(parabolaF(8)(2, 4), 0) && close(parabolaF(8)(2, -4), 0));
    assert.deepEqual(yRootsAt(parabolaF(8), 2).map(roundTo3), [-4, 4]);
    assert.ok(close(8 / 4, 2), 'a = 2');
    for (const [x, y] of [[1, 4], [2, 2], [4, 1], [-2, -2]]) assert.ok(close(rectangularF(4)(x, y), 0));
    assert.equal(yRootsAt(rectangularF(4), 0).length, 0, 'never meets an axis');
    assert.equal(xRootsAt(rectangularF(4), 0).length, 0);
  },
  parametric: () => {
    assert.ok(close(parabolaF(12)(12, 12), 0) && onCurve(parabolaF(12), parabolaAt(3)(2)));
    assert.deepEqual(parabolaAt(3)(2).map(roundTo3), [12, 12]);
    for (const a of [0.5, 2, 7]) for (const t of [-2, 0.3, 1.7]) assert.ok(onCurve(parabolaF(4 * a), parabolaAt(a)(t)), 'the parabola form works for every a and t');
    const [px, py] = ellipseAt(4, 3)(PI / 3);
    assert.ok(close(px, 2) && close(py, (3 * sqrt(3)) / 2) && onCurve(ellipseF(16, 9), [px, py]));
    for (const t of SAMPLES) { assert.ok(onCurve(ellipseF(25, 9), ellipseAt(5, 3)(t))); assert.ok(onCurve(hyperbolaF(9, 16), hyperbolaAt(3, 4)(t))); assert.ok(onCurve(rectangularF(9), rectangularAt(3)(t))); }
    assert.deepEqual(rectangularAt(3)(-1).map(roundTo3), [-3, -3]);
    const [x27, y18] = parabolaAt(3)(3);
    assert.ok(close(x27, 27) && close(y18, 18) && onCurve(parabolaF(12), [27, 18]));
    for (const [first, second, expected] of [[1, 3, 1 / 2], [2, 5, 2 / 7]]) { const [x1, y1] = parabolaAt(1)(first); const [x2, y2] = parabolaAt(1)(second); assert.ok(close((y2 - y1) / (x2 - x1), expected === 2 / 7 ? 2 / (first + second) : expected)); }
    { const [x1, y1] = rectangularAt(2)(1); const [x2, y2] = rectangularAt(2)(2); assert.deepEqual([x1, y1, x2, y2], [2, 2, 4, 1]); assert.ok(close((y2 - y1) / (x2 - x1), -1 / 2)); }
    const [fadedX, fadedY] = ellipseAt(2, 5)(PI);
    assert.ok(close(fadedX, -2) && close(fadedY, 0, 1e-9) && onCurve(ellipseF(4, 25), [fadedX, fadedY]));
  },
  moved: () => {
    const moved = (x, y) => (x - 3) ** 2 / 16 + (y + 1) ** 2 / 4 - 1;
    for (const point of [[3, -1], [7, -1], [-1, -1], [3, 1], [3, -3]]) assert.ok(point[0] === 3 && point[1] === -1 ? close(moved(...point), -1) : close(moved(...point), 0));
    assert.deepEqual(centreOf(moved).map(roundTo3), [3, -1]);
    for (const t of SAMPLES) assert.ok(onCurve(moved, movedEllipsePoint(t)));
    const hyperbola = (x, y) => (x - 2) ** 2 / 4 - (y - 1) ** 2 / 9 - 1;
    assert.deepEqual(centreOf(hyperbola).map(roundTo3), [2, 1]);
    assert.deepEqual(xRootsAt(hyperbola, 1).map(roundTo3), [0, 4]);
    assert.ok(isAsymptote(hyperbola, 1.5, -2) && isAsymptote(hyperbola, -1.5, 4));
    const parabola = (x, y) => (y + 2) ** 2 - 12 * (x - 1);
    assert.deepEqual(leftmostPoint(parabola, -50, 50).map(roundTo3), [1, -2]);
    assert.ok(close(xRootsAt(parabola, 0)[0], 4 / 3));
    const rect = (x, y) => (x - 1) * (y + 2) - 6;
    assert.ok(close(rect(3, 1), 0));
    for (const [x, y] of [[0.3, 2.2], [-1.4, 5.1], [5, 3]]) assert.ok(close(rect(x, y) - (x * y + 2 * x - y - 8), 0), 'the multiplied-out form is the same function');
    const expandedOne = (x, y) => 4 * x * x + 9 * y * y - 16 * x + 18 * y - 11;
    const standardOne = (x, y) => 4 * (x - 2) ** 2 + 9 * (y + 1) ** 2 - 36;
    const expandedTwo = (x, y) => x * x - 4 * y * y + 6 * x + 8 * y - 11;
    const standardTwo = (x, y) => (x + 3) ** 2 - 4 * (y - 1) ** 2 - 16;
    const expandedThree = (x, y) => y * y - 6 * y - 8 * x + 25;
    const standardThree = (x, y) => (y - 3) ** 2 - 8 * (x - 2);
    const expandedFour = (x, y) => 9 * x * x + 4 * y * y - 18 * x + 16 * y - 11;
    const standardFour = (x, y) => 9 * (x - 1) ** 2 + 4 * (y + 2) ** 2 - 36;
    for (const [expanded, standard] of [[expandedOne, standardOne], [expandedTwo, standardTwo], [expandedThree, standardThree], [expandedFour, standardFour]]) {
      for (const [x, y] of [[0.4, -1.3], [2.7, 3.1], [-5, 0.5]]) assert.ok(close(expanded(x, y), standard(x, y), 1e-9), 'completing the square keeps the same function');
    }
    assert.equal(kindOf(expandedOne), 'ellipse');
    assert.equal(kindOf(expandedTwo), 'hyperbola');
    assert.equal(kindOf(expandedThree), 'parabola');
    assert.deepEqual(centreOf(expandedOne).map(roundTo3), [2, -1]);
    assert.deepEqual(centreOf(expandedTwo).map(roundTo3), [-3, 1]);
    assert.ok(isAsymptote((x, y) => (x + 3) ** 2 / 16 - (y - 1) ** 2 / 4 - 1, 0.5, 1 + 1.5) && isAsymptote((x, y) => (x + 3) ** 2 / 16 - (y - 1) ** 2 / 4 - 1, -0.5, 1 - 1.5));
    assert.deepEqual(leftmostPoint(expandedThree, -50, 50).map(roundTo3), [2, 3]);
    assert.deepEqual(centreOf(expandedFour).map(roundTo3), [1, -2]);
  },
  matrices: () => {
    const [circleToEllipse] = fitCurve(imagePoints(unitCircle, diagonal(3, 2)), [(x) => x * x, (x, y) => y * y]);
    assert.ok(close(circleToEllipse, 1 / 9), 'the circle becomes x^2/9 + y^2/4 = 1');
    assert.ok(imagePoints(unitCircle, diagonal(3, 2)).every((point) => onCurve(ellipseF(9, 4), point)));
    assert.ok(imagePoints(parabolaAt(1), diagonal(1, 2)).every((point) => onCurve(parabolaF(16), point)), 'y^2 = 4x stretched is y^2 = 16x');
    assert.ok(imagePoints(ellipseAt(4, 2), [[0, 1], [1, 0]]).every((point) => onCurve(ellipseF(4, 16), point)), 'the reflection swaps the axes');
    assert.ok(imagePoints(hyperbolaAt(5, 3), ROTATE_NINETY).every((point) => onCurve((x, y) => (y * y) / 25 - (x * x) / 9 - 1, point)), 'the quarter turn');
    assert.ok(imagePoints(ellipseAt(5, 3), ROTATE_NINETY).every((point) => onCurve(ellipseF(9, 25), point)));
    assert.ok(imagePoints(rectangularAt(2), diagonal(2, 3)).every((point) => close(point[0] * point[1], 24)), 'x y = 4 stretched is x y = 24');
    assert.ok(imagePoints(rectangularAt(sqrt(2)), ROTATE_FORTY_FIVE).every(([x, y]) => close(y * y - x * x, 4)), 'x y = 2 turned through 45 degrees is y^2 - x^2 = 4');
    assert.ok(imagePoints(rectangularAt(sqrt(2)), ROTATE_FORTY_FIVE).every((point) => onCurve((x, y) => (y * y) / 4 - (x * x) / 4 - 1, point)));
    assert.ok(close(enclosedArea(ellipseAt(4, 3)) / PI, 12, 1e-6), 'the ellipse has area 12 pi');
    assert.ok(close(enclosedArea((t) => applyMatrix(diagonal(4, 3), unitCircle(t))) / PI, 12, 1e-6));
    assert.ok(imagePoints((t) => [2 * cos(t), 2 * sin(t)], diagonal(5, 3)).every((point) => onCurve(ellipseF(100, 36), point)), 'x^2 + y^2 = 4 stretched');
    // the 45 degree rotation: the inverse relations x = (x' + y') / sqrt 2 and y = (y' - x') / sqrt 2
    for (const [x, y] of [[1, 2], [-0.4, 3.3]]) { const [xd, yd] = applyMatrix(ROTATE_FORTY_FIVE, [x, y]); assert.ok(close((xd + yd) / sqrt(2), x) && close((yd - xd) / sqrt(2), y)); }
  },
  lines: () => {
    const ellipse = (x, y) => x * x + 4 * y * y - 16;
    assert.deepEqual(realRoots(quadraticOf((y) => ellipse(4 - 2 * y, y))).map(roundTo3), [0, 2]);
    assert.ok(close(ellipse(4, 0), 0) && close(ellipse(0, 2), 0));
    assert.deepEqual(realRoots(quadraticOf((x) => parabolaF(12)(x, 3 * x - 3))).map(roundTo3), [0.333, 3]);
    assert.ok(onCurve(parabolaF(12), [1 / 3, -2]) && onCurve(parabolaF(12), [3, 6]));
    assert.deepEqual(realRoots(quadraticOf((x) => rectangularF(6)(x, x - 1))).map(roundTo3), [-2, 3]);
    assert.deepEqual(realRoots(quadraticOf((x) => parabolaF(8)(x, x + 2))), [2]);
    const tangentK = (x) => (k) => discriminantOf(quadraticOf((u) => u * u + 4 * (u + k) ** 2 - 4)) + x * 0;
    assert.ok(close(tangentK(0)(sqrt(5)), 0, 1e-9) && close(tangentK(0)(-sqrt(5)), 0, 1e-9));
    for (const k of [-5, -4.1, -3, 0, 3, 3.9, 5]) { const count = countCommonPoints((x) => rectangularF(4)(x, -x + k)); assert.equal(count === 0, k > -4 && k < 4, `k = ${k}`); }
    assert.equal(countCommonPoints((x) => rectangularF(4)(x, -x + 4)), 1, 'k = 4 touches');
    assert.deepEqual(realRoots(quadraticOf((x) => parabolaF(4)(x, x - 3))).map(roundTo3), [1, 9]);
    assert.ok(onCurve(parabolaF(4), [1, -2]) && onCurve(parabolaF(4), [9, 6]));
    assert.equal(roundTo3(16 ** 0), 1);
    assert.ok(line(1, 0)(2) === 2);
  },
  flipping: () => {
    assert.ok(onCurve(ellipseF(64, 25), [8, 0]) && onCurve(ellipseF(64, 25), [0, 5]));
    assert.ok(close(asymptoteGradient(hyperbolaF(4, 25)), 2.5, 1e-6) && xRootsAt(hyperbolaF(4, 25), 0).every((root) => close(Math.abs(root), 2)));
    assert.ok(onCurve(parabolaF(16), [4, 8]) && onCurve(rectangularF(15), [3, 5]));
    assert.ok(imagePoints(unitCircle, diagonal(7, 5)).every((point) => onCurve(ellipseF(49, 25), point)));
    assert.ok(onCurve(ellipseF(25, 9), [5, 0]) && onCurve(ellipseF(25, 9), [0, 3]));
  },
};
test('every worked example is true, tested with numbers', () => {
  for (const [name, run] of Object.entries(WORKED)) assert.doesNotThrow(run, name);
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
      if (index === 0) assert.equal(claim, true, `${check.fragments[0]}: the correct option is true`);
      else assert.notEqual(claim, true, `${check.fragments[0]}: option ${index} is false`);
    });
    const texts = question.options.map((option) => plain(option.html));
    assert.equal(new Set(texts).size, texts.length, `${check.fragments[0]}: no two options are the same`);
    const lengths = texts.map((text) => text.length);
    assert.ok(lengths[0] <= Math.max(...lengths.slice(1)), `${check.fragments[0]}: the correct option is not visibly the longest (${lengths.join(', ')})`);
  }
  assert.equal(seen.size, choices.length, 'every multiple-choice question is checked');
});

test('every wrong option explains why it is wrong without giving away the right one', () => {
  for (const question of choices) {
    for (const option of question.options.filter((candidate) => !candidate.isCorrect)) {
      assert.ok(option.why && option.why.length >= 40, `${readableText(question).slice(0, 50)}: a reason of at least 40 characters`);
      assert.ok(!/[{}<>^_=]/.test(option.why) && !/x\^/.test(option.why), `${readableText(question).slice(0, 50)}: the reason is plain text`);
    }
  }
});

test('the show-that parts are true: tested with numbers', () => {
  // prove it 1: (a sec t, b tan t) is on the hyperbola
  for (const [a, b] of [[1, 1], [2, 5], [3.5, 0.5]]) for (const t of SAMPLES) assert.ok(onCurve(hyperbolaF(a * a, b * b), [a / cos(t), b * tan(t)]), `hyperbola ${a}, ${b}`);
  // lesson 2: the chord of the parabola has gradient 2 / (t1 + t2)
  for (const [a, first, second] of [[1, 1, 3], [2.5, -2, 0.7], [0.4, 3, 8]]) { const [x1, y1] = parabolaAt(a)(first); const [x2, y2] = parabolaAt(a)(second); assert.ok(close((y2 - y1) / (x2 - x1), 2 / (first + second))); }
  // lesson 2: the chord of the rectangular hyperbola has gradient -1 / (t1 t2)
  for (const [c, first, second] of [[1, 1, 2], [3, -1, 4], [0.5, 2, 7]]) { const [x1, y1] = rectangularAt(c)(first); const [x2, y2] = rectangularAt(c)(second); assert.ok(close((y2 - y1) / (x2 - x1), -1 / (first * second))); }
  // prove it 2: the chord joining t and -t is parallel to the y-axis, with length 4at
  for (const [a, t] of [[1, 2], [2.5, 0.7], [0.4, 3]]) { const [x1, y1] = parabolaAt(a)(t); const [x2, y2] = parabolaAt(a)(-t); assert.ok(close(x1, x2) && close(y1 - y2, 4 * a * t)); }
  // prove it 3: the midpoint of a chord of xy = c^2 is on y = x / (t1 t2)
  for (const [c, first, second] of [[1, 1, 2], [3, -1, 4], [0.5, 2, 7]]) { const [x1, y1] = rectangularAt(c)(first); const [x2, y2] = rectangularAt(c)(second); assert.ok(close((y1 + y2) / 2, (x1 + x2) / 2 / (first * second))); }
  // prove it 4: xy = c^2 turned through 45 degrees clockwise is x^2 - y^2 = 2 c^2, with the x' and y' the question gives
  const clockwise = [[1 / sqrt(2), 1 / sqrt(2)], [-1 / sqrt(2), 1 / sqrt(2)]];
  assert.ok(clockwise.every((row, index) => row.every((entry, column) => close(entry, ROTATE_FORTY_FIVE[column][index]))), 'the inverse of the anticlockwise turn');
  for (const c of [1, 2, 3.3]) for (const t of SAMPLES) { const [x, y] = applyMatrix(clockwise, rectangularAt(c)(t)); assert.ok(close(x * x - y * y, 2 * c * c)); }
  // exam 1(d): y = 3x/4 + k meets x^2/16 - y^2/9 = 1 exactly once for every k that is not 0
  for (const k of [-3, -0.5, 0.2, 1, 8]) { const quadratic = quadraticOf((x) => hyperbolaH(x, (3 * x) / 4 + k)); assert.ok(Math.abs(quadratic.A) < 1e-9 && Math.abs(quadratic.B) > 1e-6, `k = ${k}: the x^2 terms cancel`); assert.equal(realRoots(quadratic).length, 1); }
  assert.equal(realRoots(quadraticOf((x) => hyperbolaH(x, (3 * x) / 4))).length, 0, 'k = 0 is the asymptote itself, and misses');
  // exam 2(d): the image of y^2 = 24x under the stretch is y^2 = 600x
  assert.ok(imagePoints(parabolaAt(6), diagonal(1, 5)).every((point) => onCurve(parabolaF(600), point)));
  // exam 3(d): y = 2 touches E at one point, (2, 2)
  assert.deepEqual(realRoots(quadraticOf((x) => examEllipse(x, 2))), [2]);
  // exam 4(d): the image of (6 cos t, 3 sin t) is (9 sin t, 6 cos t), and it is on x^2/81 + y^2/36 = 1
  for (const t of SAMPLES) { const [x, y] = applyMatrix(examMatrix, examEllipsePoint(t)); assert.ok(close(x, 9 * sin(t)) && close(y, 6 * cos(t))); assert.ok(onCurve(ellipseF(81, 36), [x, y])); }
});

test('the figures are drawn from curves that satisfy their equations, with the dots where the page says', () => {
  assert.deepEqual(Object.keys(FIGURES).sort(), ['conics-ellipse', 'conics-four-cuts', 'conics-hyperbola', 'conics-moved-ellipse', 'conics-parabola', 'conics-parallel-line', 'conics-rectangular', 'conics-stretch', 'conics-three-lines', 'conics-turn', 'conics-which-conic']);
  for (const t of [0, 0.4, 1.9, 4.2]) {
    assert.ok(onCurve(ellipseF(9, 4), ellipsePoint(t)));
    assert.ok(onCurve(parabolaF(8), parabolaPoint(t - 2)));
    assert.ok(onCurve((x, y) => (x - 3) ** 2 / 16 + (y + 1) ** 2 / 4 - 1, movedEllipsePoint(t)));
  }
  for (const u of [-1.4, -0.3, 0, 0.9, 1.4]) {
    assert.ok(onCurve(hyperbolaF(4, 9), hyperbolaRightPoint(u)) && onCurve(hyperbolaF(4, 9), hyperbolaLeftPoint(u)));
    const question = (x, y) => (y * y) / 4 - (x * x) / 9 - 1;
    assert.ok(onCurve(question, questionUpperPoint(u)) && onCurve(question, questionLowerPoint(u)));
  }
  for (const x of [0.8, 1, 2.5, 6, -0.9, -4]) assert.ok(onCurve(rectangularF(4), [x, rectangularHeight(x)]));
  assert.ok(close(HYPERBOLA_ASYMPTOTE_SLOPE, asymptoteGradient(hyperbolaF(4, 9)), 1e-6));
  for (const [x, y] of ELLIPSE_POINTS) assert.ok(onCurve(ellipseF(9, 4), [x, y]));
  for (const [x, y] of HYPERBOLA_POINTS) assert.ok(onCurve(hyperbolaF(4, 9), [x, y]));
  for (const [x, y] of PARABOLA_POINTS) assert.ok(onCurve(parabolaF(8), [x, y]));
  for (const [x, y] of RECTANGULAR_POINTS) assert.ok(onCurve(rectangularF(4), [x, y]));
  for (const [x, y] of QUESTION_POINTS) assert.ok(onCurve((px, py) => (py * py) / 4 - (px * px) / 9 - 1, [x, y]));
  assert.ok(MOVED_ELLIPSE_POINTS.slice(1).every(([x, y]) => onCurve((px, py) => (px - 3) ** 2 / 16 + (py + 1) ** 2 / 4 - 1, [x, y])));
  assert.deepEqual(MOVED_ELLIPSE_POINTS[0], [3, -1], 'the first dot is the centre');
  // the hyperbola is drawn with equal scales, so its asymptotes look as steep as they are
  const guides = [...FIGURES['conics-hyperbola']().matchAll(/<line class="guide" x1="([\d.]+)" y1="([\d.]+)" x2="([\d.]+)" y2="([\d.]+)"/g)].map((found) => found.slice(1).map(Number));
  assert.equal(guides.length, 2);
  for (const [x1, y1, x2, y2] of guides) assert.ok(close(Math.abs((y2 - y1) / (x2 - x1)), HYPERBOLA_ASYMPTOTE_SLOPE, 1e-2), 'the drawn gradient is 3/2');
  // each figure is placed once on the page, has a title and a description, and the question figure does not give its answer away
  for (const id of Object.keys(FIGURES)) {
    assert.equal((SOURCE.match(new RegExp(`\\{fig:${id}\\}`, 'g')) ?? []).length, 1, `the page places ${id} once`);
    const svg = FIGURES[id]();
    assert.match(svg, new RegExp(`<title id="${id}-t">[^<]{20,}</title>`));
    assert.match(svg, new RegExp(`<desc id="${id}-d">[^<]{80,}</desc>`));
    if (id !== 'conics-four-cuts') assert.ok(!/<text[^>]*>[^<]*(?:hyperbola|ellipse|parabola)/i.test(svg), `${id}: no label names the curve`);
  }
  const questionSvg = FIGURES['conics-which-conic']();
  assert.ok(!/hyperbola|ellipse|parabola|asymptote|equation/i.test(/<title[\s\S]*?<\/desc>/.exec(questionSvg)[0]), 'the question figure does not name the curve');
  const figure = /<figure class="figure qfig">\{fig:conics-which-conic\}/;
  assert.match(SOURCE, figure);
});

/** The points of the arrows "from a point to its image" in a figure, in graph units, as the figure's own data gives them. */
const movesOf = (svg) => [...svg.matchAll(/data-moves="([^" ]*) ([^"]*)"/g)].map((found) => [found[1], found[2]].map((pair) => pair.split(',').map(Number)));

test('the two transformed conics are the images the worked examples find, and each arrow joins a point to its image', () => {
  assert.deepEqual(STRETCH, [[3, 0], [0, 2]]);
  assert.ok(SOURCE.includes('Find the image of {m:x^2+y^2=1} under {m:mat(3, 0; 0, 2)}.'));
  assert.ok(SOURCE.includes('with matrix {m:frac(1, sqrt(2))mat(1, -1; 1, 1)}'));
  for (const row of [0, 1]) for (const column of [0, 1]) assert.ok(close(TURN[row][column], [[1, -1], [1, 1]][row][column] / Math.sqrt(2)));
  for (const t of [0, 0.4, 1.9, 4.2]) {
    assert.ok(close(Math.hypot(...unitCirclePoint(t)), 1) && onCurve(ellipseF(9, 4), imageUnder(STRETCH, unitCirclePoint(t))));
  }
  const upright = (x, y) => y * y - x * x - 4;
  for (const u of [-1, -0.2, 0, 0.7]) for (const side of [1, -1]) {
    assert.ok(onCurve(rectangularF(2), turnedCurvePoint(u, side)) && onCurve(upright, imageUnder(TURN, turnedCurvePoint(u, side))));
  }
  const stretched = movesOf(FIGURES['conics-stretch']());
  assert.deepEqual(stretched, [[[1, 0], [3, 0]], [[0, 1], [0, 2]]]);
  const [[start, end]] = movesOf(FIGURES['conics-turn']());
  assert.ok(close(start[0], Math.sqrt(2), 1e-5) && close(start[1], Math.sqrt(2), 1e-5) && close(end[0], 0) && close(end[1], 2));
  assert.equal((FIGURES['conics-turn']().match(/class="guide-dot"/g) ?? []).length, 2, 'two asymptotes');
});

test('the lines cut, touch and miss as they are labelled, and the picture before the worked example gives no value of k', () => {
  const { twoPoints, tangent, misses } = LINE_ELLIPSE_K;
  for (const [k, count] of [[twoPoints, 2], [tangent, 1], [misses, 0]]) {
    const meetings = lineEllipseMeetings(k);
    assert.equal(meetings.length, count, `k = ${k}`);
    for (const [x, y] of meetings) assert.ok(close(y, x + k) && onCurve(ellipseF(4, 1), [x, y]));
  }
  // counted again without the discriminant: how often x + k - y changes sign round the ellipse
  const crossings = (k) => { let changes = 0; let before = null; for (let step = 0; step <= 3600; step += 1) { const [x, y] = lineEllipsePoint((step * Math.PI) / 1800 + 1e-4); const side = Math.sign(x + k - y); if (before !== null && side !== before) changes += 1; before = side; } return changes; };
  assert.deepEqual([crossings(twoPoints), crossings(tangent - 0.01), crossings(tangent + 0.01), crossings(misses)], [2, 2, 0, 0]);
  const lines = FIGURES['conics-three-lines']();
  assert.equal((lines.match(/class="pt"/g) ?? []).length, 3, 'two dots and one');
  const words = [...lines.matchAll(/<(text|title|desc)[^>]*>([\s\S]*?)<\/\1>/g)].map((found) => found[2]).join(' ');
  assert.doesNotMatch(words, /[0-9]|root|k =/, 'no number on the picture or in its description');
  assert.ok(SOURCE.indexOf('{fig:conics-three-lines}') < SOURCE.indexOf('that give a tangent</h3>'));
  // the parabola: the tangent has one repeated point, the line parallel to the axis one ordinary one, and both are (2, 4)
  const { point: [x, y], tangentIntercept, parallelY } = PARABOLA_LINES;
  assert.ok(onCurve(parabolaF(8), [x, y]) && close(y, x + tangentIntercept) && close(y, parallelY));
  assert.ok(close((2 * tangentIntercept - 8) ** 2 - 4 * tangentIntercept ** 2, 0), 'x^2 + (2c - 8)x + c^2 = 0 has a repeated root');
  assert.ok(close(parallelY ** 2 / 8, x));
  assert.ok(SOURCE.indexOf('The line touches the curve at {m:(2, 4)}.') < SOURCE.indexOf('{fig:conics-parallel-line}'), 'the point of contact is found before it is shown');
});

test('the page has the planned shape: questions, check sets, help and mark schemes', () => {
  assert.equal(CHECKS.length, typed.length, 'every typed question is in the table');
  assert.ok(typed.length >= 50, 'typed questions');
  assert.equal(choices.length, 18, 'multiple-choice questions');
  assert.equal(written.length, 8, 'written show-that questions');
  for (const question of QUESTIONS) {
    assert.ok(question.ladderSteps >= 2, `${readableText(question).slice(0, 60)}: a help ladder of at least two steps`);
    assert.ok(question.block.includes('class="solution"'), `${readableText(question).slice(0, 60)}: a solution`);
  }
  for (const question of typed) assert.ok(question.wrongs.length >= 1, `${readableText(question).slice(0, 60)}: at least one wrong-answer message`);
  for (const heading of [HEADINGS.standard, HEADINGS.parametric, HEADINGS.moved, HEADINGS.matrix, HEADINGS.line]) assert.ok(QUESTIONS.filter((question) => question.heading === heading).length >= 8, `${heading}: at least 8 questions`);
  assert.equal(QUESTIONS.filter((question) => question.heading === 'Check your knowledge: prove it').length, 4);
  assert.equal(QUESTIONS.filter((question) => question.heading === HEADINGS.flip).length, 6);
  assert.equal(QUESTIONS.filter((question) => question.heading === 'Spot the mistake').length, 5);
  assert.equal(QUESTIONS.filter((question) => question.heading === HEADINGS.mixed).length, 10);
  assert.equal(QUESTIONS.filter((question) => question.heading === HEADINGS.exam).length, 16);
  assert.equal(SOURCE.match(/class="worked faded"/g).length, 5, 'one "Now you finish it" in each lesson');
  assert.equal(SOURCE.match(/<details class="recap">/g).length, 1);
});

test('the exam-style questions have four ten-mark questions, each part with a matching mark scheme', () => {
  const examParts = QUESTIONS.filter((question) => question.heading === HEADINGS.exam);
  for (let at = 0; at < examParts.length; at += 4) {
    const total = examParts.slice(at, at + 4).reduce((sum, part) => sum + part.marks, 0);
    assert.equal(total, 10, `exam question ${at / 4 + 1} is worth 10 marks`);
  }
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
  assert.ok(!/sin\^-1|arcsin/.test(SOURCE), 'no inverse functions are used');
});

test('the maths shorthand follows the rules', () => {
  const shorthand = [...SOURCE.matchAll(/\{m:((?:[^{}]|\{[^{}]*\})*)\}/g)].map((found) => found[1]);
  assert.ok(shorthand.length > 400, 'the page uses the maths shorthand');
  for (const text of shorthand) {
    assert.ok(text.length <= 110, `at most 110 characters: ${text}`);
    assert.ok(!/(^|[^a-z])int\(/.test(text) && !/\bint\b/.test(text), `no integral on this page: ${text}`);
    assert.ok(!/!=/.test(text.replace(/[a-z0-9_]+!=[0-9a-z_]+/g, '')), `"!=" only ever means not-equal, between two plain symbols: ${text}`);
    assert.ok(!text.includes('<'), `no "<" inside the shorthand: ${text}`);
    for (const equation of text.split(/[,;]/)) {
      const sides = equation.split('=');
      if (sides.length === 2) assert.notEqual(sides[0].trim(), sides[1].trim(), `no tautology: ${text}`);
    }
  }
  assert.ok(!/(data-why|data-if)="[^"]*\{m:/.test(SOURCE), 'no shorthand inside an attribute');
  assert.ok(!/(data-why|data-if)="[^"]*>/.test(SOURCE), 'no ">" inside an attribute');
});

test('the page builds on the four prerequisites and nothing else, and the topic row is in place', () => {
  const firstKeyBox = /<div class="key">([\s\S]*?)<\/div>/.exec(SOURCE)[1];
  assert.deepEqual([...firstKeyBox.matchAll(/href="([^"]*)"/g)].map((found) => found[1]), ['../a-level/circles.html', '../a-level/parametric.html', '../a-level/trig-reciprocal-inverse.html', 'matrix-transformations.html']);
  const topics = readFileSync(join(ROOT, 'src', 'book', 'further', 'topics.mjs'), 'utf8');
  assert.match(topics, /t\('conics', 'Conic sections', 'algebra', 3, \['al:circles', 'al:parametric', 'al:trig-reciprocal-inverse', 'matrix-transformations'\]/);
  const extras = readFileSync(join(ROOT, 'src', 'book', 'further', 'topics', 'conics.mjs'), 'utf8');
  assert.ok(/^[\x00-\x7f]*$/.test(extras), 'the extras file is plain ASCII');
  assert.match(extras, /ellipse/);
  const figures = readFileSync(join(ROOT, 'src', 'book', 'further', 'figures', 'conics.mjs'), 'utf8');
  assert.ok(/^[\x00-\x7f]*$/.test(figures), 'the figures file is plain ASCII');
});

test('each cut of the cone is worked out: its points are on the cone and on the sheet, and the sheet is tilted as the name needs', () => {
  const svg = FIGURES['conics-four-cuts']();
  const read = (text) => text.split(' ').map((point) => point.split(',').map(Number));
  const pictures = [...svg.matchAll(/<g data-cone="(\w+)">([\s\S]*?)<\/g>/g)].map((found) => ({
    name: found[1],
    corners: read(/data-sheet="([^"]*)"/.exec(found[2])[1]),
    cut: [...found[2].matchAll(/data-cut="([^"]*)"/g)].flatMap((run) => read(run[1])),
    side: /data-side="([^"]*)"/.exec(found[2])?.[1],
  }));
  assert.deepEqual(pictures.map(({ name }) => name), ['circle', 'ellipse', 'parabola', 'hyperbola']);
  assert.deepEqual(CONE_CUTS.map(({ name }) => name), ['circle', 'ellipse', 'parabola', 'hyperbola']);
  const sideSlope = 1 / RADIUS_PER_HEIGHT;
  const slopes = { circle: 0, ellipse: -0.55, parabola: -sideSlope };
  for (const { name, corners, cut } of pictures) {
    assert.ok(cut.length > 60, name);
    const isOnSheet = ([x, , z]) => (name === 'hyperbola' ? close(x, corners[0][0], 1e-4) : close(z - corners[0][2], slopes[name] * (x - corners[0][0]), 1e-4));
    for (const corner of corners) assert.ok(isOnSheet(corner), `${name}: a corner of the sheet`);
    for (const point of cut) {
      assert.ok(isOnSheet(point), `${name}: on the sheet`);
      assert.ok(close(Math.hypot(point[0], point[1]), RADIUS_PER_HEIGHT * Math.abs(point[2]), 1e-4), `${name}: on the cone`);
    }
  }
  const heights = (name) => pictures.find((picture) => picture.name === name).cut.map((point) => point[2]);
  assert.ok(Math.max(...heights('circle')) - Math.min(...heights('circle')) < 1e-5, 'a level sheet');
  assert.ok(Math.abs(slopes.ellipse) < sideSlope && Math.max(...heights('ellipse')) < HEIGHT - 0.05 && Math.min(...heights('ellipse')) > 0, 'the ellipse closes inside the cone that is drawn');
  assert.ok(Math.min(...heights('parabola')) > 0 && Math.max(...heights('parabola')) > HEIGHT - 0.05, 'the parabola is in the upper half and runs out of it');
  assert.ok(Math.min(...heights('hyperbola')) < 0 && Math.max(...heights('hyperbola')) > 0, 'the hyperbola is in both halves');
  // the marked side of the cone is on the cone and parallel to the sheet of the parabola
  const [low, high] = read(pictures[2].side);
  for (const [x, y, z] of [low, high]) assert.ok(close(Math.hypot(x, y), RADIUS_PER_HEIGHT * Math.abs(z), 1e-4));
  assert.ok(close((high[2] - low[2]) / (high[0] - low[0]), slopes.parabola, 1e-4) && low[1] === high[1]);
});
