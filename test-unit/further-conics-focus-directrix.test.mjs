// Checks for the Further Pure page "Focus, directrix and eccentricity" (src/pages/courses/further-pure/conics-focus-directrix.html).
//
// Every typed answer is worked out again here, and never read from the page's own working:
//   - each curve is written in this file as a function F(x, y) that is zero on the curve, exactly as a question prints it. Points of the
//     curve are found by solving F for y (a quadratic, read off from three values). The eccentricity, the focus and the directrix of an
//     ellipse or a hyperbola are FITTED to those points, from the rule (x - f)^2 + y^2 = e^2 (x - d)^2, so no formula from the page is used;
//   - a gradient is measured: by central differences of F (implicit) or of the parametric point; a tangent or a normal is the straight
//     line through the point with that gradient (the normal's gradient is the one at right angles), and an intercept is found by bisection;
//   - the partner of a focal-chord end is found by bisection, from "the three points are in one straight line";
//   - where two tangents meet, a midpoint and a length are found by bisection and by the distance formula;
//   - a locus from a distance rule is found by solving "distance to the focus = e times distance to the line" at many points;
//   - each named slip (a lost sign, a fraction turned over, a 2 or a 4 left out ...) is written out here as its own number, and must be
//     what the wrong answer in the page says it is. No wrong answer is also a right answer, and every message gives the value it produces.
// Every multiple-choice question has exactly one true option, no two options are the same, the correct option is never the longest,
// every claim in "Spot the mistake" is true or false as stated, and every worked example and show-that part is tested with numbers.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { matches } from '../public/js/book-answer.mjs';
import {
  FIGURES, lessonParabolaPoint, LESSON_PARABOLA, lessonEllipsePoint, LESSON_ELLIPSE, lessonHyperbolaRightPoint, lessonHyperbolaLeftPoint,
  LESSON_HYPERBOLA, tangentParabolaPoint, TANGENT_PARABOLA, rectangularHeight, RECTANGULAR, questionCurvePoint, QUESTION_CURVE,
  SET_UP, ONE_FOCUS, ONE_FOCUS_CURVES, oneFocusPoint,
  sumEllipsePoint, SUM_ELLIPSE, FOCAL_CHORD, focalParabolaPoint, whereTangentsMeet,
} from '../src/book/further/figures/conics-focus-directrix.mjs';
import { withoutPushIt } from './support/further-push-it.mjs';

const ROOT = join(import.meta.dirname, '..');
const SOURCE = withoutPushIt(readFileSync(join(ROOT, 'src', 'pages', 'courses', 'further-pure', 'conics-focus-directrix.html'), 'utf8')); // the optional "Push it!" questions are checked in further-push-it.test.mjs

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

const readableText = (question) => plain(question.text.replace(/<span class="typed">[^<]*<\/span>/g, 'TYPED')).replace(/^(?:\([a-d]\) )?(?:\[\d+ marks?\] )?/, '');
const findIn = (headingStart, ...fragments) => {
  const hits = QUESTIONS.filter((question) => question.heading.startsWith(headingStart) && fragments.every((fragment) => readableText(question).includes(fragment)));
  assert.equal(hits.length, 1, `exactly one question in "${headingStart}" contains ${fragments.join(' + ')} (found ${hits.length})`);
  return hits[0];
};
const find = (...fragments) => findIn('', ...fragments);

// ---- numerical tools: nothing here uses a formula from the page ----
const close = (a, b, tolerance = 1e-7) => Math.abs(a - b) <= tolerance * (1 + Math.abs(a) + Math.abs(b));
const { sin, cos, sqrt, hypot, abs, PI } = Math;
function bisect(fn, lo, hi) {
  let low = lo;
  let high = hi;
  const lowSign = Math.sign(fn(low));
  if (fn(low) === 0) return low;
  assert.notEqual(Math.sign(fn(high)), lowSign, `the function changes sign between ${lo} and ${hi}`);
  for (let step = 0; step < 200; step += 1) {
    const middle = (low + high) / 2;
    if (Math.sign(fn(middle)) === lowSign) low = middle; else high = middle;
  }
  return (low + high) / 2;
}
const quadraticOf = (g) => ({ A: (g(1) + g(-1)) / 2 - g(0), B: (g(1) - g(-1)) / 2, C: g(0) });
function realRoots({ A, B, C }) {
  if (abs(A) < 1e-9) return abs(B) < 1e-9 ? [] : [-C / B];
  const discriminant = B * B - 4 * A * C;
  if (abs(discriminant) < 1e-9 * (1 + B * B)) return [-B / (2 * A)];
  if (discriminant < 0) return [];
  return [(-B - sqrt(discriminant)) / (2 * A), (-B + sqrt(discriminant)) / (2 * A)].sort((first, second) => first - second);
}
const yRootsAt = (F, x) => realRoots(quadraticOf((u) => F(x, u)));
const xRootsAt = (F, y) => realRoots(quadraticOf((u) => F(u, y)));
function solveLinear(matrix, target) {
  const size = target.length;
  const rows = matrix.map((row, index) => [...row, target[index]]);
  for (let column = 0; column < size; column += 1) {
    let pivot = column;
    for (let row = column + 1; row < size; row += 1) if (abs(rows[row][column]) > abs(rows[pivot][column])) pivot = row;
    [rows[column], rows[pivot]] = [rows[pivot], rows[column]];
    for (let row = 0; row < size; row += 1) {
      if (row === column) continue;
      const factor = rows[row][column] / rows[column][column];
      for (let k = column; k <= size; k += 1) rows[row][k] -= factor * rows[column][k];
    }
  }
  return rows.map((row, index) => row[size] / row[index]);
}
/** Least squares: the numbers c_i that make the sum of c_i * term_i(x, y) closest to target(x, y), and the largest miss. */
function leastSquares(points, terms, target) {
  const columns = terms.map((term) => points.map(([x, y]) => term(x, y)));
  const normal = terms.map((_, i) => terms.map((__, j) => columns[i].reduce((total, value, k) => total + value * columns[j][k], 0)));
  const right = terms.map((_, i) => columns[i].reduce((total, value, k) => total + value * target(...points[k]), 0));
  const numbers = solveLinear(normal, right);
  const miss = Math.max(...points.map(([x, y]) => abs(terms.reduce((sum, term, i) => sum + numbers[i] * term(x, y), 0) - target(x, y)) / (1 + abs(target(x, y)))));
  return { numbers, miss };
}

// ---- the curves: each is F(x, y), zero on the curve ----
const parabolaF = (k) => (x, y) => y * y - k * x;
const ellipseF = (p, q) => (x, y) => (x * x) / p + (y * y) / q - 1;
const hyperbolaF = (p, q) => (x, y) => (x * x) / p - (y * y) / q - 1;
const rectangularF = (k) => (x, y) => x * y - k;
const parabolaAt = (a) => (t) => [a * t * t, 2 * a * t];
const rectangularAt = (c) => (t) => [c * t, c / t];
const onCurve = (F, [x, y], tolerance = 1e-9) => abs(F(x, y)) < tolerance * (1 + abs(x) + abs(y) + x * x + y * y);

/** Points of the curve F = 0 (F is a quadratic in y): every height found at x = -60, -58.3, ... 60. */
function pointsOn(F) {
  const found = [];
  for (let x = -60; x <= 60; x += 1.7) for (const y of yRootsAt(F, x)) found.push([x, y]);
  assert.ok(found.length >= 8, 'enough points on the curve');
  return found;
}
/**
 * The eccentricity, a focus and its directrix of a centred ellipse or hyperbola, FITTED to points of the curve.
 * The rule (x - f)^2 + y^2 = u (x - d)^2, with u = e^2, is rewritten y^2 = alpha x^2 + beta x + gamma and fitted by least squares.
 * Then u = 1 + alpha, and f and d come from the other two numbers (a quadratic in d). The long axis is whichever of x and y gives a
 * sensible fit (u > 0 and a real directrix).
 */
function focusDataOf(F) {
  for (const axis of ['x', 'y']) {
    const points = pointsOn(F).map(([x, y]) => (axis === 'x' ? [x, y] : [y, x]));
    const { numbers: [alpha, beta, gamma], miss } = leastSquares(points, [(x) => x * x, (x) => x, () => 1], (x, y) => y * y);
    if (miss > 1e-7) continue;
    const u = 1 + alpha;
    if (u <= 1e-9 || abs(u - 1) < 1e-9) continue;
    const B = -beta;
    const C = -gamma;
    const directrix = realRoots({ A: u * u - u, B: -u * B, C: (B * B) / 4 - C }).find((root) => root > 1e-9);
    if (directrix === undefined) continue;
    return { axis, e: sqrt(u), focus: u * directrix - B / 2, directrix };
  }
  return null;
}
/** The focus and directrix of y^2 = k x: k is the same at every point of the curve, and the focus is k / 4 from the vertex. */
function parabolaFocusOf(F) {
  const ratios = pointsOn(F).filter(([x]) => abs(x) > 1e-9).map(([x, y]) => (y * y) / x);
  assert.ok(ratios.every((ratio) => close(ratio, ratios[0], 1e-9)), 'y^2 / x is constant');
  return { focus: ratios[0] / 4, directrix: -ratios[0] / 4, k: ratios[0] };
}

// ---- gradients, lines and intercepts ----
const STEP = 1e-6;
const gradientImplicit = (F, x, y) => -((F(x + 1e-5, y) - F(x - 1e-5, y)) / 2e-5) / ((F(x, y + 1e-5) - F(x, y - 1e-5)) / 2e-5);
const partialsOf = (F, x, y) => [(F(x + 1e-5, y) - F(x - 1e-5, y)) / 2e-5, (F(x, y + 1e-5) - F(x, y - 1e-5)) / 2e-5];
const gradientParametric = (pointAt, t) => { const [x1, y1] = pointAt(t - STEP); const [x2, y2] = pointAt(t + STEP); return (y2 - y1) / (x2 - x1); };
const derivativeOf = (f, t) => (f(t + STEP) - f(t - STEP)) / (2 * STEP);
const lineThrough = ([x0, y0], gradient) => (x) => y0 + gradient * (x - x0);
const xInterceptOf = (line) => bisect(line, -1e6, 1e6);
const yInterceptOf = (line) => line(0);
const normalGradientOf = (tangentGradient) => bisect((s) => 1 + tangentGradient * s, -1e6, 1e6);
const tangentOfParabola = (a, t) => lineThrough(parabolaAt(a)(t), gradientParametric(parabolaAt(a), t));
const normalOfParabola = (a, t) => lineThrough(parabolaAt(a)(t), normalGradientOf(gradientParametric(parabolaAt(a), t)));
const meetingOf = (first, second) => { const x = bisect((u) => first(u) - second(u), -1e6, 1e6); return [x, first(x)]; };
/** The parameter at the other end of the chord through the focus (a, 0): the three points are in one straight line. */
function focalPartner(a, first) {
  const [x1, y1] = parabolaAt(a)(first);
  const cross = (second) => { const [x2, y2] = parabolaAt(a)(second); return (x1 - a) * y2 - y1 * (x2 - a); };
  return first > 0 ? bisect(cross, -1e3, -1e-9) : bisect(cross, 1e-9, 1e3);
}
/** A point of the locus PS = e PM (S = focus, the directrix is x = directrixX) at the given x, above the axis, or null. */
function locusHeight([focusX, focusY], directrixX, e, x) {
  const miss = (y) => hypot(x - focusX, y - focusY) - e * abs(x - directrixX);
  return miss(focusY) < 0 ? bisect(miss, focusY, focusY + 1e4) : null;
}
const locusPoints = (focus, directrixX, e, xs) => xs.flatMap((x) => { const y = locusHeight(focus, directrixX, e, x); return y === null ? [] : [[x, y], [x, 2 * focus[1] - y]]; });
/** The kind of conic with eccentricity e, from how far a ray from the focus runs: r = e d / (1 - e cos t) (it is bounded only if e < 1). */
function kindOfEccentricity(e) {
  let smallest = Infinity;
  for (let step = 0; step < 3600; step += 1) smallest = Math.min(smallest, 1 - e * cos((2 * PI * step) / 3600));
  if (abs(smallest) < 1e-9) return 'parabola';
  return smallest > 0 ? 'ellipse' : 'hyperbola';
}
const SAMPLES = [0.3, 0.7, 1.1, 1.4];
const midpointOf = ([x1, y1], [x2, y2]) => [(x1 + x2) / 2, (y1 + y2) / 2];

// ---- reading the keys ----
const valueOfKey = (key) => {
  const found = /^(-?)(\d+(?:\.\d+)?)(?:\/(\d+(?:\.\d+)?))?$/.exec(key.trim());
  assert.ok(found, `a plain number or fraction: ${key}`);
  const value = Number(found[2]) / (found[3] === undefined ? 1 : Number(found[3]));
  return found[1] === '-' ? -value : value;
};
const isDecimalKey = (key) => key.includes('.');
const farFromRoundingEdge = (value) => abs(((abs(value) * 1000) % 1) - 0.5) > 0.05;
const numbersIn = (key) => key.match(/\d+\/\d+|\d+(?:\.\d+)?/g) ?? [];
const mentionsValue = (message, wrongKey) => numbersIn(wrongKey).every((found) => {
  const fraction = /^(\d+)\/(\d+)$/.exec(found);
  return message.includes(found) || (fraction !== null && message.includes(`frac(${fraction[1]}, ${fraction[2]})`));
});
const covered = new Set();
const wrongFor = (question, wrongKey) => question.wrongs.find((wrong) => wrong.values.includes(wrongKey));

// ---- the table: every typed question, its true answer, and every named slip ----
const CHECKS = [];
const number = (fragments, truth, slips = {}, within = '') => {
  const name = [].concat(fragments)[0];
  const named = (run) => () => { try { return run(); } catch (error) { error.message = `${name}: ${error.message}`; throw error; } };
  CHECKS.push({ within, fragments: [].concat(fragments), truth: named(truth), slips: Object.fromEntries(Object.entries(slips).map(([key, slip]) => [key, named(slip)])) });
};
const HEADINGS = {
  warm: 'Warm-up',
  rule: 'Check your knowledge: the focus',
  conics: 'Check your knowledge: the ellipse',
  parabola: 'Check your knowledge: tangents and normals to a parabola',
  others: 'Check your knowledge: tangents and normals to the other',
  chords: 'Check your knowledge: chords',
  prove: 'Check your knowledge: prove it',
  flip: 'Check your knowledge: flip it',
  mixed: 'Check your knowledge: mixed review',
  reading: 'Check your knowledge: reading a figure',
  exam: 'Exam style',
};

// warm-up and recap
number(['x=4t', 'y=2t^2+t'], () => gradientParametric((t) => [4 * t, 2 * t * t + t], 2), { 9: () => derivativeOf((t) => 2 * t * t + t, 2), '4/9': () => derivativeOf((t) => 4 * t, 2) / derivativeOf((t) => 2 * t * t + t, 2) }, HEADINGS.warm);
const circleLike = (x, y) => x * x + 2 * y * y - 27;
number('x^2+2y^2=27', () => gradientImplicit(circleLike, 3, 3), { '1/2': () => -gradientImplicit(circleLike, 3, 3), '-1': () => { const [fx, fy] = partialsOf(circleLike, 3, 3); return -fx / (fy / 2); } }, HEADINGS.warm);
number('gradient {m:-frac(1, 2)} and passes through', () => xInterceptOf(lineThrough([3, 3], -1 / 2)), { '-3': () => 6 - xInterceptOf(lineThrough([3, 3], -1 / 2)), 6: () => xInterceptOf(lineThrough([3, 3], -1 / 2)) - 3 }, HEADINGS.warm);
number('distance between', () => hypot(2 - -3, 16 - 4), { 17: () => 5 + 12, 169: () => hypot(5, 12) ** 2 }, HEADINGS.warm);
number('a=3}. Find the {m:x}-coordinate', () => parabolaAt(3)(-2)[0], { '-12': () => -parabolaAt(3)(-2)[0], '-6': () => 3 * -2 }, HEADINGS.warm);
number('Find the gradient of a line perpendicular', () => normalGradientOf(2 / 5), { '5/2': () => -normalGradientOf(2 / 5), '-2/5': () => -2 / 5 }, HEADINGS.warm);
// lesson 1: the rule and the parabola
number('12 units from the focus', () => 12 / 16, { '4/3': () => 16 / 12 }, HEADINGS.rule);
number('y^2=52x', () => parabolaFocusOf(parabolaF(52)).focus, { 26: () => parabolaFocusOf(parabolaF(52)).k / 2, 52: () => parabolaFocusOf(parabolaF(52)).k }, HEADINGS.rule);
number('y^2=60x} has directrix', () => parabolaFocusOf(parabolaF(60)).directrix, { 15: () => parabolaFocusOf(parabolaF(60)).focus, '-30': () => -parabolaFocusOf(parabolaF(60)).k / 2 }, HEADINGS.rule);
number('y^2=-56x', () => parabolaFocusOf(parabolaF(-56)).focus, { 14: () => -parabolaFocusOf(parabolaF(-56)).focus, '-28': () => parabolaFocusOf(parabolaF(-56)).k / 2 }, HEADINGS.rule);
number('S(8, 0)}', () => bisect((x) => hypot(x - 8, 24) - (x + 8), 0, 1e4), { 72: () => 24 * 24 / 8, 36: () => 24 * 24 / 16 }, HEADINGS.rule);
number('latus rectum of the parabola {m:y^2=48x}', () => { const x = parabolaFocusOf(parabolaF(48)).focus; const [low, high] = yRootsAt(parabolaF(48), x); return high - low; }, { 24: () => yRootsAt(parabolaF(48), 12)[1], 12: () => parabolaFocusOf(parabolaF(48)).focus }, HEADINGS.rule);
number('focus {m:(6, 2)}', () => bisect((x) => abs(x - 6) - abs(x + 2), -2, 6) , { 8: () => 6 - -2, 4: () => 6 - bisect((x) => abs(x - 6) - abs(x + 2), -2, 6) }, HEADINGS.rule);
// lesson 2: the ellipse and the hyperbola
number('frac(x^2, 49)', () => focusDataOf(ellipseF(49, 45)).e, { '4/49': () => focusDataOf(ellipseF(49, 45)).e ** 2, '45/49': () => 45 / 49 }, HEADINGS.conics);
number('frac(x^2, 289)', () => focusDataOf(ellipseF(289, 225)).focus, { '8/17': () => focusDataOf(ellipseF(289, 225)).e, 17: () => xRootsAt(ellipseF(289, 225), 0)[1] }, HEADINGS.conics);
number('frac(x^2, 196)', () => focusDataOf(ellipseF(196, 147)).directrix, { 7: () => focusDataOf(ellipseF(196, 147)).focus, 392: () => 196 / focusDataOf(ellipseF(196, 147)).e }, HEADINGS.conics);
number('frac(x^2, 55)', () => { const data = focusDataOf(ellipseF(55, 64)); assert.equal(data.axis, 'y'); return data.focus; }, { '3/8': () => focusDataOf(ellipseF(55, 64)).e, 8: () => yRootsAt(ellipseF(55, 64), 0)[1] }, HEADINGS.conics);
number('frac(x^2, 144)', () => focusDataOf(hyperbolaF(144, 25)).e, { '12/13': () => 1 / focusDataOf(hyperbolaF(144, 25)).e, '169/144': () => focusDataOf(hyperbolaF(144, 25)).e ** 2 }, HEADINGS.conics);
/** An ellipse with foci (+-c, 0) and eccentricity e: the sum of the distances to the foci is 2 a, with a = c / e; b is the height at the centre. */
const ellipseFromFoci = (c, e) => {
  const a = c / e;
  const b = bisect((y) => 2 * hypot(c, y) - 2 * a, 0, 1e3);
  const data = focusDataOf(ellipseF(a * a, b * b));
  assert.ok(close(data.focus, c, 1e-6) && close(data.e, e, 1e-6), 'the fitted focus and e agree');
  return { a, b };
};
number('foci {m:(plusminus 4, 0)} and {m:e=frac(2, 3)}', () => ellipseFromFoci(4, 2 / 3).b ** 2, { 12: () => ellipseFromFoci(4, 2 / 3).a ** 2 * (1 - 2 / 3), 32: () => ellipseFromFoci(4, 2 / 3).a ** 2 - 4 }, HEADINGS.conics);
/** A hyperbola with foci (+-f, 0) and directrices x = +-d: the vertices (+-a, 0) obey PS = e PM at both ends, and the focus-height gives b^2. */
const hyperbolaFromFociAndDirectrices = (f, d) => {
  const a = bisect((v) => (f - v) * (v + d) - (f + v) * (v - d), 0.001, f - 0.001);
  const e = (f - a) / (a - d);
  const height = e * (f - d);
  const bSquared = (height * height) / ((f * f) / (a * a) - 1);
  const data = focusDataOf(hyperbolaF(a * a, bSquared));
  assert.ok(close(data.focus, f, 1e-6) && close(data.directrix, d, 1e-6), 'the fitted focus and directrix agree');
  return { a, e, bSquared };
};
number('directrices {m:x=plusminus frac(9, 2)}', () => hyperbolaFromFociAndDirectrices(8, 4.5).bSquared, { 12: () => hyperbolaFromFociAndDirectrices(8, 4.5).a ** 2 * (hyperbolaFromFociAndDirectrices(8, 4.5).e - 1), '-28': () => hyperbolaFromFociAndDirectrices(8, 4.5).a ** 2 - 64 }, HEADINGS.conics);
/** The distance to the other focus, for a point 8 from one focus of x^2/169 + y^2/b^2 = 1 (two different ellipses give the same answer). */
const otherFocusDistance = (c) => {
  const b = sqrt(169 - c * c);
  const point = (t) => [13 * cos(t), b * sin(t)];
  const t = bisect((angle) => hypot(point(angle)[0] - c, point(angle)[1]) - 8, 0, PI);
  return hypot(point(t)[0] + c, point(t)[1]);
};
number('{m:a=13}', () => { const first = otherFocusDistance(7); assert.ok(close(first, otherFocusDistance(9), 1e-6), 'the same for another ellipse with a = 13'); return first; }, { 5: () => 13 - 8, 21: () => 13 + 8 }, HEADINGS.conics);
// lesson 3: tangents and normals to a parabola
number('y^2=32x} has the point', () => gradientParametric(parabolaAt(8), 4), { 4: () => 4, '-4': () => normalGradientOf(gradientParametric(parabolaAt(8), 4)) }, HEADINGS.parabola);
number('The point of {m:y^2=32x}', () => parabolaAt(8)(-3)[1], { 48: () => abs(parabolaAt(8)(-3)[1]), '-24': () => 8 * -3 }, HEADINGS.parabola);
number('normal to {m:y^2=40x}', () => normalGradientOf(gradientParametric(parabolaAt(10), 5)), { '-1/5': () => -gradientParametric(parabolaAt(10), 5), 5: () => -normalGradientOf(gradientParametric(parabolaAt(10), 5)) }, HEADINGS.parabola);
number('tangent to {m:y^2=40x}', () => xInterceptOf(tangentOfParabola(10, 3)), { 90: () => -xInterceptOf(tangentOfParabola(10, 3)), '-30': () => -10 * 3 }, HEADINGS.parabola);
number('normal to {m:y^2=48x}', () => xInterceptOf(normalOfParabola(12, 2)), { 48: () => parabolaAt(12)(2)[0], '-24': () => 2 * 12 - parabolaAt(12)(2)[0] }, HEADINGS.parabola);
number('(135, 90)', () => gradientImplicit(parabolaF(60), 135, 90), { 3: () => 1 / gradientImplicit(parabolaF(60), 135, 90), '2/3': () => 60 / 90 }, HEADINGS.parabola);
number('tangent to {m:y^2=32x}', () => yInterceptOf(tangentOfParabola(8, 4)), { 128: () => parabolaAt(8)(4)[0], 64: () => parabolaAt(8)(4)[1] }, HEADINGS.parabola);
// lesson 4: the other conics
const ellipse80 = ellipseF(80, 20);
number('is on the ellipse {m:frac(x^2, 80)', () => gradientImplicit(ellipse80, 4, 4), { '1/4': () => -gradientImplicit(ellipse80, 4, 4), '-4': () => 1 / gradientImplicit(ellipse80, 4, 4) }, HEADINGS.others);
const ellipse225 = ellipseF(225, 100);
number('(9, 8)', () => yInterceptOf(lineThrough([9, 8], gradientImplicit(ellipse225, 9, 8))), { 25: () => xInterceptOf(lineThrough([9, 8], gradientImplicit(ellipse225, 9, 8))) }, HEADINGS.others);
number('x y=16', () => gradientParametric(rectangularAt(4), 3), { '1/9': () => -gradientParametric(rectangularAt(4), 3), '-1/3': () => -1 / 3 }, HEADINGS.others);
number('x y=25', () => yInterceptOf(lineThrough(rectangularAt(5)(2), gradientParametric(rectangularAt(5), 2))), { 20: () => xInterceptOf(lineThrough(rectangularAt(5)(2), gradientParametric(rectangularAt(5), 2))), 10: () => 2 * 5 }, HEADINGS.others);
number('x y=36', () => normalGradientOf(gradientParametric(rectangularAt(6), 3)), { '-9': () => -normalGradientOf(gradientParametric(rectangularAt(6), 3)), '1/9': () => -gradientParametric(rectangularAt(6), 3) }, HEADINGS.others);
number('(10, 4)', () => gradientImplicit(hyperbolaF(36, 9), 10, 4), { '-5/8': () => -gradientImplicit(hyperbolaF(36, 9), 10, 4), '8/5': () => 1 / gradientImplicit(hyperbolaF(36, 9), 10, 4) }, HEADINGS.others);
/** The area of the triangle that the tangent to xy = c^2 at parameter t makes with the axes. */
const triangleArea = (c, t) => { const line = lineThrough(rectangularAt(c)(t), gradientParametric(rectangularAt(c), t)); return abs(xInterceptOf(line) * yInterceptOf(line)) / 2; };
number('x y=49', () => { const area = triangleArea(7, 2); assert.ok(close(area, triangleArea(7, 5), 1e-6) && close(area, triangleArea(7, 0.3), 1e-6), 'the same for every t'); return area; }, { 49: () => 49, 196: () => triangleArea(7, 2) * 2 }, HEADINGS.others);
number('The tangent to {m:frac(x^2, 80)', () => xInterceptOf(lineThrough([4, 4], gradientImplicit(ellipse80, 4, 4))), { 5: () => yInterceptOf(lineThrough([4, 4], gradientImplicit(ellipse80, 4, 4))) }, HEADINGS.others);
// lesson 5: chords, meeting tangents, loci
const chordGradient = (a, first, second) => { const [x1, y1] = parabolaAt(a)(first); const [x2, y2] = parabolaAt(a)(second); return (y2 - y1) / (x2 - x1); };
number('t=1} and {m:t=4}', () => chordGradient(10, 1, 4), { '5/2': () => 1 / chordGradient(10, 1, 4), '2/3': () => 2 / (4 - 1) }, HEADINGS.chords);
number('focal chord of a parabola has one end', () => focalPartner(3, 5), { '1/5': () => -focalPartner(3, 5), '-5': () => -5 }, HEADINGS.chords);
const tangentsMeet = (a, first, second) => meetingOf(tangentOfParabola(a, first), tangentOfParabola(a, second));
number('y^2=60x} at the points with {m:t=2}', () => tangentsMeet(15, 2, 3)[0], { 75: () => tangentsMeet(15, 2, 3)[1] }, HEADINGS.chords);
number('{m:t=-2} and {m:t=5}', () => tangentsMeet(15, -2, 5)[1], { '-150': () => tangentsMeet(15, -2, 5)[0] }, HEADINGS.chords);
number('y^2=56x', () => { const a = parabolaFocusOf(parabolaF(56)).focus; const first = tangentsMeet(a, 3, focalPartner(a, 3))[0]; assert.ok(close(first, tangentsMeet(a, 0.7, focalPartner(a, 0.7))[0], 1e-6), 'the same for every focal chord'); return first; }, { 14: () => 14, '-28': () => 2 * -14 }, HEADINGS.chords);
number('y^2=44x', () => {
  const a = parabolaFocusOf(parabolaF(44)).focus;
  const ratios = [2, 3, 0.7, -1.6].map((first) => { const [x, y] = midpointOf(parabolaAt(a)(first), parabolaAt(a)(focalPartner(a, first))); return (y * y) / (x - a); });
  assert.ok(ratios.every((ratio) => close(ratio, ratios[0], 1e-7)), 'y^2 / (x - a) is the same for every focal chord');
  return ratios[0];
}, { 44: () => 44, 11: () => 11 }, HEADINGS.chords);
/** The locus of PS = e PM for S(focusX, 0) and the line x = directrixX: its height at the centre, b, found where x is the midpoint of the two vertices. */
const heightAtCentre = (focusX, e, directrixX) => {
  const rightVertex = bisect((x) => abs(x - focusX) - e * abs(x - directrixX), focusX, directrixX - 1e-9);
  const leftVertex = bisect((x) => abs(x - focusX) - e * abs(x - directrixX), -1e3, 0);
  const centre = (rightVertex + leftVertex) / 2;
  assert.ok(close(centre, 0, 1e-6) && close(rightVertex, -leftVertex, 1e-6), 'the centre of the locus is the origin');
  return { a: rightVertex, b: locusHeight([focusX, 0], directrixX, e, centre) };
};
number('(9, 0)', () => heightAtCentre(9, 3 / 5, 25).b, { 144: () => heightAtCentre(9, 3 / 5, 25).b ** 2, 15: () => heightAtCentre(9, 3 / 5, 25).a }, HEADINGS.chords);
number('y^2=72x}, a focal chord', () => { const other = focalPartner(18, 3); assert.ok(close(other, -1 / 3, 1e-9)); return hypot(...[0, 1].map((i) => parabolaAt(18)(3)[i] - parabolaAt(18)(other)[i])); }, { 180: () => hypot(parabolaAt(18)(3)[0] - 18, parabolaAt(18)(3)[1]), 72: () => parabolaFocusOf(parabolaF(72)).k }, HEADINGS.chords);
// flip it
number('gradient {m:frac(1, 5)}', () => { const t = bisect((u) => gradientParametric(parabolaAt(10), u) - 1 / 5, 0.5, 100); return parabolaAt(10)(t)[1]; }, { 50: () => 10 * 5, 5: () => bisect((u) => gradientParametric(parabolaAt(10), u) - 1 / 5, 0.5, 100) }, HEADINGS.flip);
number('y=2x+7', () => bisect((a) => { const { A, B, C } = quadraticOf((x) => (2 * x + 7) ** 2 - 4 * a * x); return B * B - 4 * A * C; }, 1, 100), { 7: () => 7, 28: () => 7 / (1 / 4) }, HEADINGS.flip);
number('x+9y=24', () => bisect((c) => xInterceptOf(lineThrough(rectangularAt(c)(3), gradientParametric(rectangularAt(c), 3))) - 24, 0.5, 100), { 8: () => 24 / 3, 12: () => 24 / 2 }, HEADINGS.flip);
/** An ellipse with focus x = f and directrix x = d: its vertex a obeys PS = e PM at both ends, so e = (a - f) / (d - a). */
const ellipseFromFocusAndDirectrix = (f, d) => {
  const a = bisect((v) => (v - f) * (d + v) - (v + f) * (d - v), f, d);
  return { a, e: (a - f) / (d - a) };
};
number('frac(25, 4)', () => ellipseFromFocusAndDirectrix(4, 25 / 4).e, { '5/4': () => 1 / ellipseFromFocusAndDirectrix(4, 25 / 4).e, 4: () => 4 }, HEADINGS.flip);
number('has gradient {m:-7}', () => bisect((t) => normalGradientOf(gradientParametric(parabolaAt(2), t)) + 7, 0.1, 100), { '-7': () => -7, '1/7': () => 1 / 7 }, HEADINGS.flip);
// mixed review
number('9 from the focus', () => 12 / (9 / 15), { '36/5': () => 12 * (9 / 15) }, HEADINGS.mixed);
number('focus {m:(0, -3)}', () => { const x = bisect((u) => hypot(u, 3) - 9, 0, 100); return (x * x) / -6; }, { 12: () => 12, '-3': () => -3 }, HEADINGS.mixed);
number('y^2=36x', () => xInterceptOf(normalOfParabola(9, -1)), { 9: () => 2 * 9 - 9, 18: () => 2 * 9 }, HEADINGS.mixed);
number('frac(x^2, 36)', () => focusDataOf(ellipseF(36, 20)).focus, { '2/3': () => focusDataOf(ellipseF(36, 20)).e, 16: () => focusDataOf(ellipseF(36, 20)).focus ** 2 }, HEADINGS.mixed);
number('x y=100', () => xInterceptOf(lineThrough(rectangularAt(10)(5), gradientParametric(rectangularAt(10), 5))), { 4: () => yInterceptOf(lineThrough(rectangularAt(10)(5), gradientParametric(rectangularAt(10), 5))), 20: () => 2 * 10 }, HEADINGS.mixed);
number('(8, 0)', () => heightAtCentre(8, 2 / 3, 18).b ** 2, { 48: () => heightAtCentre(8, 2 / 3, 18).a ** 2 * (1 - 2 / 3), 64: () => 64 }, HEADINGS.mixed);
const angleOfCosine = Math.acos(3 / 5);
number('20 cos theta', () => gradientParametric((t) => [20 * cos(t), 15 * sin(t)], angleOfCosine), { '9/16': () => -gradientParametric((t) => [20 * cos(t), 15 * sin(t)], angleOfCosine), '-3/4': () => -15 / 20 }, HEADINGS.mixed);
number('PS=15', () => hypot(QUESTION_CURVE.point[0] - QUESTION_CURVE.focus[0], QUESTION_CURVE.point[1]) / hypot(QUESTION_CURVE.directrixX - QUESTION_CURVE.point[0], 0), { '5/3': () => 25 / 15, '2/5': () => (25 - 15) / 25 }, HEADINGS.reading);
// exam style
const examParabola = tangentOfParabola(9, 2);
number('Find the gradient of the tangent at {m:P}', () => gradientParametric(parabolaAt(9), 2), { 2: () => 2, '-1/2': () => -gradientParametric(parabolaAt(9), 2) }, HEADINGS.exam);
number('{m:T(k, 0)}', () => xInterceptOf(examParabola), { 36: () => -xInterceptOf(examParabola), '-72': () => xInterceptOf(examParabola) - parabolaAt(9)(2)[0] }, HEADINGS.exam);
number('{m:N(k, 0)}', () => xInterceptOf(normalOfParabola(9, 2)), { 18: () => xInterceptOf(normalOfParabola(9, 2)) - parabolaAt(9)(2)[0] }, HEADINGS.exam);
const examEllipse = ellipseF(400, 256);
number('Find the eccentricity', () => focusDataOf(examEllipse).e, { '9/25': () => focusDataOf(examEllipse).e ** 2, '4/5': () => 16 / 20 }, HEADINGS.exam);
number('coordinate of {m:S}', () => focusDataOf(examEllipse).focus, { '3/5': () => focusDataOf(examEllipse).e, '100/3': () => focusDataOf(examEllipse).directrix }, HEADINGS.exam);
number('tangent to the ellipse at', () => { assert.ok(onCurve(examEllipse, [12, 64 / 5]), 'P is on the ellipse'); return gradientImplicit(examEllipse, 12, 64 / 5); }, { '3/5': () => -gradientImplicit(examEllipse, 12, 64 / 5), '-5/3': () => 1 / gradientImplicit(examEllipse, 12, 64 / 5) }, HEADINGS.exam);
number('tangent to the curve at', () => gradientParametric(rectangularAt(8), 2), { '1/4': () => -gradientParametric(rectangularAt(8), 2), '-1/2': () => -1 / 2 }, HEADINGS.exam);
const examHyperbolaLine = lineThrough(rectangularAt(8)(2), gradientParametric(rectangularAt(8), 2));
number('{m:y}-axis at {m:(0, k)}', () => yInterceptOf(examHyperbolaLine), { 32: () => xInterceptOf(examHyperbolaLine), 16: () => 2 * 8 }, HEADINGS.exam);
number('normal at {m:P} meets the {m:x}-axis at {m:(k, 0)}', () => xInterceptOf(lineThrough(rectangularAt(8)(2), normalGradientOf(gradientParametric(rectangularAt(8), 2)))), { 60: () => 4 * xInterceptOf(lineThrough(rectangularAt(8)(2), normalGradientOf(gradientParametric(rectangularAt(8), 2)))), '-15': () => -xInterceptOf(lineThrough(rectangularAt(8)(2), normalGradientOf(gradientParametric(rectangularAt(8), 2)))) }, HEADINGS.exam);
number('parameter of {m:Q}', () => focalPartner(16, 2), { '1/2': () => -focalPartner(16, 2), '-2': () => -2 }, HEADINGS.exam);
number('length {m:P Q}', () => hypot(parabolaAt(16)(2)[0] - parabolaAt(16)(focalPartner(16, 2))[0], parabolaAt(16)(2)[1] - parabolaAt(16)(focalPartner(16, 2))[1]), { 80: () => hypot(parabolaAt(16)(2)[0] - 16, parabolaAt(16)(2)[1]), 64: () => parabolaFocusOf(parabolaF(64)).k }, HEADINGS.exam);
number('{m:x}-coordinate of {m:R}', () => tangentsMeet(16, 2, focalPartner(16, 2))[0], { 16: () => -tangentsMeet(16, 2, focalPartner(16, 2))[0], '-32': () => 2 * tangentsMeet(16, 2, focalPartner(16, 2))[0] }, HEADINGS.exam);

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

test('typed answers are accepted in their other written forms, and no typed question is asked twice', () => {
  assert.ok(matches('0.75', ['3/4', '0.75'], 'value'));
  assert.ok(matches('9/4', findIn(HEADINGS.warm, 'x=4t').keys, 'value'));
  assert.ok(matches('18/8', findIn(HEADINGS.warm, 'x=4t').keys, 'value'));
  assert.ok(!matches('4/9', findIn(HEADINGS.warm, 'x=4t').keys, 'value'));
  assert.ok(matches('-6/10', findIn(HEADINGS.exam, 'tangent to the ellipse at').keys, 'value'));
  assert.ok(matches('12.5', findIn(HEADINGS.others, '(9, 8)').keys, 'value'));
  const texts = typed.map((question) => readableText(question));
  assert.equal(new Set(texts).size, texts.length, 'no two typed questions have the same text');
});

// ---- multiple choice: the claims each option makes, in the order the page lists them (the correct option first) ----
const MC_CHECKS = [];
const mc = (fragments, claims) => MC_CHECKS.push({ fragments: [].concat(fragments), claims });
/** Whether the line R(x, y) = 0 touches the curve at the point and has the given gradient there (a line, not a constant). */
const isLineWith = (R, [x, y], gradient) => { if (abs(R(x, y)) > 1e-8 * (1 + abs(x) + abs(y))) return false; const [rx, ry] = partialsOf(R, x, y); return abs(ry) > 1e-9 && close(-rx / ry, gradient, 1e-6); };
mc('What kind of conic is it?', [kindOfEccentricity(3 / 5) === 'ellipse', kindOfEccentricity(3 / 5) === 'parabola', kindOfEccentricity(3 / 5) === 'hyperbola']);
const equalDistancePoints = [-6, -2, 1, 3, 7].map((x) => [x, bisect((y) => hypot(x, y - 4) - (y + 4), -4, 1e4)]);
mc('has which equation?', [(x, y) => x * x - 16 * y, (x, y) => x * x - 8 * y, (x, y) => y * y - 16 * x].map((F) => equalDistancePoints.every((point) => onCurve(F, point))));
const halfEllipsePoints = locusPoints([3, 0], 12, 1 / 2, [-6, -3, 0, 2, 4, 5, 6]);
mc('focus at {m:(3, 0)}', [ellipseF(36, 27), ellipseF(36, 18), ellipseF(144, 108)].map((F) => halfEllipsePoints.every((point) => onCurve(F, point, 1e-7))));
const relationHolds = (relation) => [[36, 64], [9, 16], [25, 144]].every(([p, q]) => relation(p, q, focusDataOf(hyperbolaF(p, q)).e));
mc('Which relation links', [relationHolds((p, q, e) => close(q, p * (e * e - 1))), relationHolds((p, q, e) => close(q, p * (1 - e * e))), relationHolds((p, q, e) => close(q, p * (e - 1) ** 2))]);
const forEachParabolaPoint = (check) => [[0.5, 1.3], [2, -0.8], [7, 2.4]].every(([a, t]) => check(a, t, parabolaAt(a)(t)));
mc('Which is the equation of the tangent to {m:y^2=4a x}', [
  forEachParabolaPoint((a, t, point) => isLineWith((x, y) => t * y - x - a * t * t, point, 1 / t)),
  forEachParabolaPoint((a, t, point) => isLineWith((x, y) => y - t * x - a * t * t, point, 1 / t)),
  forEachParabolaPoint((a, t, point) => isLineWith((x, y) => t * y - x + a * t * t, point, 1 / t)),
]);
mc('the normal to {m:y^2=4a x} at the point with {m:t=1}', [
  forEachParabolaPoint((a, t, point) => isLineWith((x, y) => x + y - 3 * a, parabolaAt(a)(1), -1) && close(parabolaAt(a)(1)[0] + parabolaAt(a)(1)[1], 3 * a)),
  forEachParabolaPoint((a, t, point) => isLineWith((x, y) => y - x - a, parabolaAt(a)(1), -1)),
  forEachParabolaPoint((a, t, point) => isLineWith((x, y) => x + y - 2 * a, parabolaAt(a)(1), -1)),
]);
const ellipseTangentHolds = (R) => [[5, 3, 0.7], [4, 2.5, 2.2], [3, 6, 4]].every(([a, b, angle]) => { const [x1, y1] = [a * cos(angle), b * sin(angle)]; const F = ellipseF(a * a, b * b); return isLineWith((x, y) => R(x, y, x1, y1, a, b), [x1, y1], gradientImplicit(F, x1, y1)); });
mc('Which is the tangent to the ellipse', [
  ellipseTangentHolds((x, y, x1, y1, a, b) => (x * x1) / (a * a) + (y * y1) / (b * b) - 1),
  ellipseTangentHolds((x, y, x1, y1, a, b) => (x * x1) / (a * a) - (y * y1) / (b * b) - 1),
  ellipseTangentHolds((x, y, x1, y1, a, b) => (x1 * x1) / (a * a) + (y1 * y1) / (b * b) - 1),
]);
const rectangularNormalHolds = (R) => [[1, 2], [3, 0.5], [2.5, -1.5]].every(([c, t]) => { const point = rectangularAt(c)(t); return isLineWith((x, y) => R(x, y, c, t), point, normalGradientOf(gradientParametric(rectangularAt(c), t))); });
mc('Which is the normal to {m:x y=c^2}', [
  rectangularNormalHolds((x, y, c, t) => t ** 3 * x - t * y - c * (t ** 4 - 1)),
  rectangularNormalHolds((x, y, c, t) => x + t * t * y - 2 * c * t),
  rectangularNormalHolds((x, y, c, t) => t ** 3 * x - t * y - c * (t ** 4 + 1)),
]);
const focalCases = [[3, 2], [3, 0.7], [1.5, 5], [4, -1.6]];
const focalTangents = ([a, first]) => { const second = focalPartner(a, first); return { a, meet: tangentsMeet(a, first, second), firstGradient: gradientParametric(parabolaAt(a), first), secondGradient: gradientParametric(parabolaAt(a), second) }; };
mc('The tangents at the two ends of a focal chord of a parabola:', [
  focalCases.map(focalTangents).every((c) => close(c.firstGradient * c.secondGradient, -1, 1e-6) && close(c.meet[0], -c.a, 1e-6)),
  focalCases.map(focalTangents).every((c) => close(c.firstGradient, c.secondGradient, 1e-6)),
  focalCases.map(focalTangents).every((c) => abs(c.meet[1]) < 1e-6),
]);
const meetingFormula = (formula) => [[1, 2, 3], [0.5, -1, 4], [3, 0.4, -2.5]].every(([a, first, second]) => { const meet = tangentsMeet(a, first, second); const [x, y] = formula(a, first, second); return close(meet[0], x, 1e-6) && close(meet[1], y, 1e-6); });
mc('meet at which point', [meetingFormula((a, s, t) => [a * s * t, a * (s + t)]), meetingFormula((a, s, t) => [a * (s + t), a * s * t]), meetingFormula((a, s, t) => [a * s * t, 2 * a * (s + t)])]);
const focusToTangentLength = (formula) => [[1, 0.5], [2, 1.7], [3.5, 3]].every(([a, t]) => close(abs(a - xInterceptOf(tangentOfParabola(a, t))), formula(a, t), 1e-6));
mc('What is the length {m:S T}', [focusToTangentLength((a, t) => a * (1 + t * t)), focusToTangentLength((a, t) => a * (1 - t * t)), focusToTangentLength((a, t) => 2 * a * (1 + t * t))]);
// spot the mistake
const hasFocusAndDirectrix = (k, focusX, directrixX) => pointsOn(parabolaF(k)).every(([x, y]) => close(hypot(x - focusX, y), abs(x - directrixX), 1e-7));
mc('Ana says', [hasFocusAndDirectrix(100, 25, -25), hasFocusAndDirectrix(100, 50, -50), hasFocusAndDirectrix(100, -25, 25)]);
mc('Ben says', [close(focusDataOf(ellipseF(81, 45)).e, 2 / 3, 1e-9), close(focusDataOf(ellipseF(81, 45)).e ** 2, 81 / 45 - 1), focusDataOf(ellipseF(81, 45)) === null]);
mc('Cleo says', [close(gradientParametric(parabolaAt(8), 4), 1 / 4, 1e-6) && close(parabolaAt(8)(4)[0], 128), close(parabolaAt(8)(4)[0], 64), close(gradientParametric(parabolaAt(8), 4), -4, 1e-6)]);
mc('Dan says', [close(gradientImplicit(rectangularF(16), 8, 2), -1 / 4, 1e-6) && onCurve(rectangularF(16), [8, 2]) && isLineWith((x, y) => x + 4 * y - 16, [8, 2], -1 / 4), !onCurve(rectangularF(16), [8, 2]), close(gradientImplicit(rectangularF(16), 8, 2), 1 / 4, 1e-6)]);
mc('Eve says', [close(focusDataOf(hyperbolaF(25, 144)).focus, 13, 1e-6) && close(focusDataOf(hyperbolaF(25, 144)).directrix, 25 / 13, 1e-6), close(focusDataOf(hyperbolaF(25, 144)).focus, 25 / 13, 1e-6), focusDataOf(hyperbolaF(25, 144)).axis === 'y']);
const ellipseGradientHolds = (formula) => [[5, 3, 0.7], [4, 2.5, 2.2], [20, 15, 1.1]].every(([a, b, angle]) => close(gradientParametric((t) => [a * cos(t), b * sin(t)], angle), formula(a, b, angle), 1e-6));
mc('What is {m:frac(dy, dx)} at the point', [ellipseGradientHolds((a, b, t) => -(b * cos(t)) / (a * sin(t))), ellipseGradientHolds((a, b, t) => -(b * b * cos(t)) / (a * a * sin(t))), ellipseGradientHolds((a, b, t) => (b * cos(t)) / (a * sin(t)))]);

test('every worked example is true, tested with numbers', () => {
  // the rule for each kind of conic: points found from PS = e PM lie on the equation the page gives
  for (const a of [2, 3.5]) assert.ok(locusPoints([a, 0], -a, 1, [0.3, 1, 4, 9]).every((point) => onCurve(parabolaF(4 * a), point, 1e-7)), 'PS = PM gives y^2 = 4 a x');
  for (const [a, e] of [[5, 0.6], [4, 0.25]]) assert.ok(locusPoints([a * e, 0], a / e, e, [-a * 0.9, -a * 0.3, 0, a * 0.5, a * 0.95]).every((point) => onCurve(ellipseF(a * a, a * a * (1 - e * e)), point, 1e-7)), 'the ellipse');
  for (const [a, e] of [[3, 1.4], [2, 2.5]]) assert.ok(locusPoints([a * e, 0], a / e, e, [a * 1.1, a * 1.7, a * 3, -a * 1.5, -a * 4]).every((point) => onCurve(hyperbolaF(a * a, a * a * (e * e - 1)), point, 1e-7)), 'the hyperbola');
  // lesson 2, the rule in numbers: focus (2, 0), directrix x = 8, e = 1/2 gives x^2/16 + y^2/12 = 1
  assert.ok(locusPoints([2, 0], 8, 1 / 2, [-3.5, -1, 0, 2, 3.9]).every((point) => onCurve(ellipseF(16, 12), point, 1e-7)));
  // lesson 2, the sum of the distances: P(5, 144/13) on x^2/169 + y^2/144 = 1, and the two directrices x = +-169/5
  assert.ok(close((5 / 13) * (169 / 5 - 5 + (169 / 5 + 5)), 26) && close(hypot(0, 144 / 13) + hypot(10, 144 / 13), 26));
  // lesson 1
  assert.ok(close(hypot(28 - 7, 28), 28 + 7) && !close(hypot(7 - 7, 10), 7 - -7), 'P(28, 28) is on the conic and Q(7, 10) is not');
  assert.ok(close(hypot(6, 8) / 15, 2 / 3) && kindOfEccentricity(hypot(6, 8) / 15) === 'ellipse');
  assert.deepEqual([parabolaFocusOf(parabolaF(28)).focus, parabolaFocusOf(parabolaF(28)).directrix, parabolaFocusOf(parabolaF(-36)).focus, parabolaFocusOf(parabolaF(-36)).directrix], [7, -7, -9, 9]);
  assert.deepEqual(yRootsAt(parabolaF(28), 7).map((y) => Math.round(y)), [-14, 14]);
  const awayParabola = locusPoints([4, 1], -2, 1, [1.5, 3, 6, 10]);
  assert.ok(awayParabola.every(([x, y]) => close((y - 1) ** 2, 12 * (x - 1), 1e-7)) && close(hypot(1 - 4, 0), 1 - -2), 'the parabola with focus (4, 1)');
  for (const y of [-0.5, 0, 2, 6]) { const x = bisect((u) => hypot(u - 1, y - 2) - (y + 4), 1, 1e4); assert.ok(close((x - 1) ** 2, 12 * (y + 1), 1e-7), 'the parabola that opens upwards'); }
  for (const x of [-6, 2, 9]) { const y = bisect((u) => hypot(x, u - 10) - (u + 10), 0, 1e4); assert.ok(close(x * x, 40 * y, 1e-7), 'x^2 = 40 y has its focus at (0, 10)'); }
  assert.ok(locusPoints([11, 0], -11, 1, [0.5, 3, 12]).every((point) => onCurve(parabolaF(44), point, 1e-7)));
  // lesson 2
  const first = focusDataOf(ellipseF(25, 21));
  assert.ok(close(first.e, 2 / 5) && close(first.focus, 2) && close(first.directrix, 25 / 2));
  const second = focusDataOf(ellipseF(169, 144));
  assert.ok(close(second.e, 5 / 13) && close(second.focus, 5) && close(second.directrix, 169 / 5));
  assert.ok(onCurve(ellipseF(169, 144), [5, 144 / 13]) && close(hypot(0, 144 / 13) , 144 / 13) && close(second.e * (second.directrix - 5), 144 / 13));
  const sumOfDistances = hypot(5 - 5, 144 / 13) + hypot(5 + 5, 144 / 13);
  assert.ok(close(hypot(10, 144 / 13), 194 / 13) && close(sumOfDistances, 26));
  const tall = focusDataOf(ellipseF(15, 16));
  assert.ok(tall.axis === 'y' && close(tall.e, 1 / 4) && close(tall.focus, 1) && close(tall.directrix, 16));
  const lessonHyperbola = focusDataOf(hyperbolaF(36, 64));
  assert.ok(close(lessonHyperbola.e, 5 / 3) && close(lessonHyperbola.focus, 10) && close(lessonHyperbola.directrix, 18 / 5));
  assert.ok(ellipseFromFoci(6, 3 / 5).b ** 2 > 63.99 && close(ellipseFromFoci(6, 3 / 5).b ** 2, 64, 1e-6) && close(focusDataOf(ellipseF(100, 64)).directrix, 50 / 3));
  assert.ok(close(hyperbolaFromFociAndDirectrices(9, 4).bSquared, 45, 1e-6) && close(hyperbolaFromFociAndDirectrices(9, 4).a ** 2, 36, 1e-6) && close(hyperbolaFromFociAndDirectrices(9, 4).e, 3 / 2, 1e-6));
  assert.ok(close(focusDataOf(ellipseF(100, 75)).e, 1 / 2) && close(focusDataOf(ellipseF(100, 75)).focus, 5) && close(focusDataOf(ellipseF(100, 75)).directrix, 20));
  // lesson 3: y^2 = 6x, a = 3/2
  for (const [a, t] of [[0.5, 0.4], [3, -2.1], [7, 5]]) assert.ok(close(gradientParametric(parabolaAt(a), t), 1 / t, 1e-6) && isLineWith((x, y) => t * y - x - a * t * t, parabolaAt(a)(t), 1 / t));
  const point = parabolaAt(1.5)(2);
  assert.deepEqual(point, [6, 6]);
  assert.ok(isLineWith((x, y) => 2 * y - x - 6, point, 1 / 2) && isLineWith((x, y) => y + 2 * x - 18, point, -2));
  assert.ok(onCurve(parabolaF(6), [24, 12]) && close(gradientImplicit(parabolaF(6), 24, 12), 1 / 4) && isLineWith((x, y) => 4 * y - x - 24, [24, 12], 1 / 4) && isLineWith((x, y) => y + 4 * x - 108, [24, 12], -4));
  const parallel = bisect((t) => gradientParametric(parabolaAt(1.5), t) - 3, 0.01, 10);
  assert.ok(close(parallel, 1 / 3, 1e-6) && close(parabolaAt(1.5)(parallel)[0], 1 / 6, 1e-6) && close(parabolaAt(1.5)(parallel)[1], 1, 1e-6) && isLineWith((x, y) => y - 3 * x - 1 / 2, parabolaAt(1.5)(parallel), 3));
  assert.deepEqual(parabolaAt(1.5)(-4), [24, -12]);
  assert.ok(isLineWith((x, y) => x + 4 * y + 24, [24, -12], -1 / 4) && isLineWith((x, y) => 4 * x - y - 108, [24, -12], 4));
  const tangent = tangentOfParabola(1.5, 2);
  const normal = normalOfParabola(1.5, 2);
  assert.ok(close(xInterceptOf(tangent), -6) && close(yInterceptOf(tangent), 3) && close(xInterceptOf(normal), 9) && close(0.5 * (9 - -6) * 6, 45));
  assert.ok(close(parabolaAt(3.5)(2)[0], 14) && isLineWith((x, y) => 2 * y - x - 14, [14, 14], 1 / 2) && isLineWith((x, y) => y + 2 * x - 42, [14, 14], -2));
  // lesson 4
  assert.ok(onCurve(ellipseF(20, 5), [4, 1]) && close(gradientImplicit(ellipseF(20, 5), 4, 1), -1) && isLineWith((x, y) => x + y - 5, [4, 1], -1) && isLineWith((x, y) => y - x + 3, [4, 1], 1));
  for (const [F, a, b, sign] of [[ellipseF(25, 9), 5, 3, 1], [hyperbolaF(25, 9), 5, 3, -1], [hyperbolaF(4, 49), 2, 7, -1]]) {
    const angle = 0.9;
    const x1 = sign === 1 ? a * cos(angle) : a / cos(angle);
    const y1 = sign === 1 ? b * sin(angle) : b * Math.tan(angle);
    assert.ok(onCurve(F, [x1, y1]) && isLineWith((x, y) => (x * x1) / (a * a) + sign * ((y * y1) / (b * b)) - 1, [x1, y1], gradientImplicit(F, x1, y1)), 'the tangent formula');
  }
  const parametricPoint = [10 * 3 / 5, 5 * 4 / 5];
  assert.ok(close(gradientParametric((t) => [10 * cos(t), 5 * sin(t)], angleOfCosine), -3 / 8, 1e-6) && isLineWith((x, y) => 3 * x + 8 * y - 50, parametricPoint, -3 / 8) && isLineWith((x, y) => 8 * x - 3 * y - 36, parametricPoint, 8 / 3));
  assert.ok(onCurve(hyperbolaF(16, 64), [5, 6]) && close(gradientImplicit(hyperbolaF(16, 64), 5, 6), 10 / 3) && isLineWith((x, y) => 10 * x - 3 * y - 32, [5, 6], 10 / 3) && isLineWith((x, y) => 3 * x + 10 * y - 75, [5, 6], -3 / 10));
  assert.deepEqual(rectangularAt(3)(2), [6, 1.5]);
  assert.ok(close(gradientParametric(rectangularAt(3), 2), -1 / 4, 1e-6) && isLineWith((x, y) => x + 4 * y - 12, [6, 1.5], -1 / 4) && isLineWith((x, y) => 8 * x - 2 * y - 45, [6, 1.5], 4));
  assert.ok(close(gradientImplicit(rectangularF(9), -3, -3), -1) && isLineWith((x, y) => x + y + 6, [-3, -3], -1));
  for (const [c, t] of [[1, 2], [5, 0.4], [3, -1.5]]) assert.ok(isLineWith((x, y) => x + t * t * y - 2 * c * t, rectangularAt(c)(t), -1 / (t * t)));
  assert.ok(onCurve(ellipseF(45, 20), [3, 4]) && close(gradientImplicit(ellipseF(45, 20), 3, 4), -1 / 3) && isLineWith((x, y) => x + 3 * y - 15, [3, 4], -1 / 3));
  // lesson 5
  for (const [a, t] of [[1, 2], [7, -3], [0.4, 0.5]]) assert.ok(close(focalPartner(a, t), -1 / t, 1e-7), 'a focal chord has t1 t2 = -1');
  const chordEnd = parabolaAt(7)(focalPartner(7, 2));
  assert.ok(close(chordEnd[0], 7 / 4) && close(chordEnd[1], -7) && close(hypot(28 - chordEnd[0], 28 - chordEnd[1]), 175 / 4) && close(28 + 7, 35) && close(chordEnd[0] + 7, 35 / 4));
  assert.ok(close(tangentsMeet(2.5, 1, 3)[0], 15 / 2, 1e-6) && close(tangentsMeet(2.5, 1, 3)[1], 10, 1e-6));
  const focalMeet = tangentsMeet(7, 2, focalPartner(7, 2));
  assert.ok(close(focalMeet[0], -7, 1e-6) && close(focalMeet[1], 21 / 2, 1e-6) && close(gradientParametric(parabolaAt(7), 2) * gradientParametric(parabolaAt(7), -1 / 2), -1, 1e-6));
  const middle = midpointOf(parabolaAt(7)(2), parabolaAt(7)(-1 / 2));
  assert.ok(close(middle[0], 119 / 8) && close(middle[1], 21 / 2) && close(middle[1] ** 2, 14 * (middle[0] - 7)));
  for (const [firstT, secondT] of [[0.3, 0.7], [-1, 2], [2.5, -1.5]]) { assert.ok(close(chordGradient(7, firstT, secondT), 2, 1e-6)); assert.ok(close(midpointOf(parabolaAt(7)(firstT), parabolaAt(7)(secondT))[1], 7)); }
  const hyperbolaLocus = locusPoints([6, 0], 3, 2, [-6, -3, -1.5, 5, 8, 15]);
  assert.ok(hyperbolaLocus.length >= 8 && hyperbolaLocus.every(([x, y]) => close((x - 2) ** 2 / 4 - (y * y) / 12, 1, 1e-7)));
  const ellipseLocus = locusPoints([4, 0], 16, 1 / 2, [-7, -3, 0, 3, 6, 7.5]);
  assert.ok(ellipseLocus.length >= 8 && ellipseLocus.every((found) => onCurve(ellipseF(64, 48), found, 1e-7)) && close(focusDataOf(ellipseF(64, 48)).focus, 4) && close(focusDataOf(ellipseF(64, 48)).directrix, 16));
  assert.ok(close(tangentsMeet(9, 1, 3)[0], 27, 1e-6) && close(tangentsMeet(9, 1, 3)[1], 36, 1e-6));
  // flip it
  assert.ok(close(gradientParametric(parabolaAt(1.5), 2), 1 / 2) && close(yInterceptOf(tangentOfParabola(1.5, 2)), 3));
  assert.deepEqual(realRoots(quadraticOf((x) => (4 * x + 3) ** 2 - 48 * x)).map((root) => Math.round(root * 1000) / 1000), [0.75]);
  assert.ok(close(xInterceptOf(tangentOfParabola(7, 3)), -63) && close(parabolaAt(7)(3)[1], 42));
  assert.ok(close(xInterceptOf(lineThrough(rectangularAt(6)(2), gradientParametric(rectangularAt(6), 2))), 24) && close(rectangularAt(6)(2)[0], 12) && close(rectangularAt(6)(2)[1], 3));
  assert.ok(onCurve(ellipseF(20, 5), [4, 1]) && onCurve(ellipseF(20, 5), [-4, -1]) && close(gradientImplicit(ellipseF(20, 5), -4, -1), -1));
  assert.ok(close(hypot(parabolaAt(4)(1.7)[0] - 4, parabolaAt(4)(1.7)[1]), abs(4 - xInterceptOf(tangentOfParabola(4, 1.7)))), 'S T = S P: the triangle S T P is isosceles');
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
      if (index === 0) assert.equal(claim, true, `${check.fragments[0]}: the correct option is true`);
      else assert.notEqual(claim, true, `${check.fragments[0]}: option ${index} is false`);
    });
    const texts = question.options.map((option) => plain(option.html));
    assert.equal(new Set(texts).size, texts.length, `${check.fragments[0]}: no two options are the same`);
    const longestWrong = Math.max(...texts.slice(1).map((text) => text.length));
    assert.ok(texts[0].length <= longestWrong, `${check.fragments[0]}: the correct option (${texts[0].length} characters) is not the longest (${longestWrong})`);
  }
  assert.equal(seen.size, choices.length, 'every multiple-choice question is checked');
  // the right answer must not give itself away by being the shortest: at most 20% of the questions may have it strictly shortest
  const strictlyShortest = choices.filter((question) => { const lengths = question.options.map((option) => plain(option.html).length); return lengths[0] < Math.min(...lengths.slice(1)); });
  assert.ok(strictlyShortest.length <= 0.2 * choices.length, `the correct option is the strict shortest in ${strictlyShortest.length} of ${choices.length} questions`);
});

test('the letter c appears in the maths only where xy = c^2 is the subject', () => {
  // each section, or each exam question, is a context: its introduction (the text before its first question or example) may name the curve
  const subjectIsRectangular = (text) => /x y=|rectangular hyperbola/.test(text);
  for (const chunk of SOURCE.split(/(?=<section|<h3)/)) {
    const [introduction] = chunk.split(/<div class="(?:q|worked|key)[" ]/);
    for (const block of chunk.split(/(?=<div class="(?:q|worked|key)[" ])/)) {
      const uses = [...block.matchAll(/\{m:((?:[^{}]|\{[^{}]*\})*)\}/g)].map((found) => found[1]).filter((text) => /(^|[^a-z])c([^a-z]|$)/.test(text));
      if (uses.length === 0) continue;
      assert.ok(subjectIsRectangular(block) || subjectIsRectangular(introduction), `"c" is used outside an x y = c^2 context: ${uses[0]}`);
    }
  }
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
  // prove it 1: the locus of PS = e PM for e > 1 is x^2/a^2 - y^2/(a^2 (e^2 - 1)) = 1
  for (const [a, e] of [[1, 1.2], [2, 3], [3.5, 1.6]]) assert.ok(locusPoints([a * e, 0], a / e, e, [a * 1.2, a * 2, -a * 1.5, -a * 3]).every((found) => onCurve(hyperbolaF(a * a, a * a * (e * e - 1)), found, 1e-7)), `hyperbola ${a}, ${e}`);
  // lesson 3: the normal y + t x = 2 a t + a t^3
  for (const [a, t] of [[1, 2], [2.5, -0.7], [0.4, 3]]) assert.ok(isLineWith((x, y) => y + t * x - 2 * a * t - a * t ** 3, parabolaAt(a)(t), normalGradientOf(gradientParametric(parabolaAt(a), t))));
  // prove it 2: the line through S at right angles to the tangent meets it at (0, a t)
  for (const [a, t] of [[1, 2], [2.5, -0.7], [0.4, 3]]) {
    const tangent = tangentOfParabola(a, t);
    const foot = [0, a * t];
    assert.ok(isLineWith((x, y) => t * y - x - a * t * t, foot, gradientParametric(parabolaAt(a), t)), 'the foot is on the tangent');
    assert.ok(close((foot[1] - 0) / (foot[0] - a), normalGradientOf(gradientParametric(parabolaAt(a), t)), 1e-6), 'and S to the foot is at right angles to it');
    assert.ok(close(xInterceptOf(tangent), -a * t * t, 1e-6));
  }
  // prove it 3: P is the midpoint of the part of its tangent between the axes
  for (const c of [1, 2.5, 8]) for (const t of [0.5, 1, 3]) {
    const [pointX, pointY] = [c * t, c / t];
    const slope = -pointY / pointX; // the gradient of x y = c^2 is -y/x
    const [onXAxis, onYAxis] = [[pointX - pointY / slope, 0], [0, pointY - slope * pointX]];
    assert.ok(midpointOf(onXAxis, onYAxis).every((value, index) => close(value, [pointX, pointY][index], 1e-9)));
  }
  // lesson 4: the triangle under x y = c^2 has area 2 c^2
  for (const c of [1, 2.5, 8]) for (const t of [0.5, 1, 3]) assert.ok(close(triangleArea(c, t), 2 * c * c, 1e-6));
  // prove it 4: K, where P O meets the directrix, is level with the other end Q of the focal chord
  for (const [a, t] of [[1, 2], [3, -0.4], [0.5, 6]]) {
    const [pointX, pointY] = parabolaAt(a)(t);
    assert.ok(close((pointY / pointX) * -a, parabolaAt(a)(focalPartner(a, t))[1], 1e-6));
  }
  // lesson 5: the tangents at the ends of a focal chord are perpendicular
  for (const [a, t] of [[1, 2], [3, -0.4], [0.5, 6]]) assert.ok(close(gradientParametric(parabolaAt(a), t) * gradientParametric(parabolaAt(a), focalPartner(a, t)), -1, 1e-6));
  // exam 1(d): S is the midpoint of T N
  const focus = parabolaFocusOf(parabolaF(36)).focus;
  assert.ok(close(midpointOf([xInterceptOf(tangentOfParabola(9, 2)), 0], [xInterceptOf(normalOfParabola(9, 2)), 0])[0], focus, 1e-6));
  // exam 2(d): the tangent at P meets the x-axis on the directrix
  assert.ok(close(xInterceptOf(lineThrough([12, 64 / 5], gradientImplicit(ellipseF(400, 256), 12, 64 / 5))), focusDataOf(ellipseF(400, 256)).directrix, 1e-6));
  // exam 3(d): the triangle has area 128
  assert.ok(close(triangleArea(8, 2), 128, 1e-6) && close(xInterceptOf(examHyperbolaLine), 32) && close(yInterceptOf(examHyperbolaLine), 8));
  // exam 4(d): the midpoint of P Q is on y^2 = 32 (x - 16)
  const [middleX, middleY] = midpointOf(parabolaAt(16)(2), parabolaAt(16)(focalPartner(16, 2)));
  assert.ok(close(middleX, 34, 1e-6) && close(middleY, 24, 1e-6) && close(middleY * middleY, 32 * (middleX - 16), 1e-6));
});

test('the figures are drawn from curves that satisfy their equations, with the dots where the page says', () => {
  assert.deepEqual(Object.keys(FIGURES).sort(), ['conics-focus-directrix-both', 'conics-focus-directrix-ellipse', 'conics-focus-directrix-focal-chord', 'conics-focus-directrix-hyperbola', 'conics-focus-directrix-parabola', 'conics-focus-directrix-rectangular', 'conics-focus-directrix-set-up', 'conics-focus-directrix-tangent-normal', 'conics-focus-directrix-three-curves', 'conics-focus-directrix-which-conic']);
  for (const t of [-1.1, -0.3, 0, 0.8, 1.15]) {
    const [x, y] = lessonParabolaPoint(t);
    assert.ok(onCurve(parabolaF(28), [x, y]) && close(hypot(x - LESSON_PARABOLA.focus[0], y), x - LESSON_PARABOLA.directrixX, 1e-9), 'the focus-directrix rule holds along the parabola');
    assert.ok(onCurve(parabolaF(6), tangentParabolaPoint(t)));
  }
  for (const t of [0, 0.4, 1.9, 4.2]) {
    const [x, y] = lessonEllipsePoint(t);
    assert.ok(onCurve(ellipseF(100, 64), [x, y]) && close(hypot(x - LESSON_ELLIPSE.focus[0], y), (3 / 5) * (LESSON_ELLIPSE.directrixX - x), 1e-9) && close(hypot(x - LESSON_ELLIPSE.otherFocus[0], y) + hypot(x - LESSON_ELLIPSE.focus[0], y), 20, 1e-9));
    assert.ok(onCurve(ellipseF(225, 144), questionCurvePoint(t)));
  }
  for (const u of [-1.1, -0.3, 0, 0.9, 1.1]) {
    const [rightX, rightY] = lessonHyperbolaRightPoint(u);
    assert.ok(onCurve(hyperbolaF(36, 64), [rightX, rightY]) && onCurve(hyperbolaF(36, 64), lessonHyperbolaLeftPoint(u)));
    assert.ok(close(hypot(rightX - LESSON_HYPERBOLA.focus[0], rightY), (5 / 3) * (rightX - LESSON_HYPERBOLA.directrixX), 1e-9), 'PS = e PM on the right-hand branch');
  }
  for (const x of [1.05, 2.5, 6, 15]) assert.ok(onCurve(rectangularF(9), [x, rectangularHeight(x)]));
  assert.ok(close(hypot(LESSON_PARABOLA.point[0] - LESSON_PARABOLA.focus[0], LESSON_PARABOLA.point[1]), 14) && close(LESSON_PARABOLA.point[0] - LESSON_PARABOLA.directrixX, 14) && onCurve(parabolaF(28), LESSON_PARABOLA.point));
  assert.ok(onCurve(ellipseF(100, 64), LESSON_ELLIPSE.point) && onCurve(hyperbolaF(36, 64), LESSON_HYPERBOLA.point));
  assert.deepEqual(LESSON_ELLIPSE.foot, [LESSON_ELLIPSE.directrixX, LESSON_ELLIPSE.point[1]]);
  assert.deepEqual(LESSON_HYPERBOLA.foot, [LESSON_HYPERBOLA.directrixX, LESSON_HYPERBOLA.point[1]]);
  const tangentLine = tangentOfParabola(1.5, 2);
  const normalLine = normalOfParabola(1.5, 2);
  assert.deepEqual(TANGENT_PARABOLA.point, parabolaAt(1.5)(2));
  assert.ok(close(TANGENT_PARABOLA.tangentGradient, 0.5) && close(tangentLine(0), TANGENT_PARABOLA.tangentIntercept) && close(TANGENT_PARABOLA.normalGradient, -2, 1e-9) && close(normalLine(0), TANGENT_PARABOLA.normalIntercept, 1e-5));
  assert.ok(close(xInterceptOf(tangentLine), TANGENT_PARABOLA.tangentMeetsAxis[0]) && close(xInterceptOf(normalLine), TANGENT_PARABOLA.normalMeetsAxis[0]) && close(parabolaFocusOf(parabolaF(6)).focus, TANGENT_PARABOLA.focus[0]));
  const rectangularLine = lineThrough(RECTANGULAR.point, gradientParametric(rectangularAt(3), 2));
  assert.ok(close(RECTANGULAR.tangentGradient, -1 / 4, 1e-9) && close(xInterceptOf(rectangularLine), RECTANGULAR.xIntercept[0]) && close(yInterceptOf(rectangularLine), RECTANGULAR.yIntercept[1]));
  assert.ok(close(hypot(QUESTION_CURVE.point[0] - QUESTION_CURVE.focus[0], QUESTION_CURVE.point[1]), 15) && close(QUESTION_CURVE.foot[0] - QUESTION_CURVE.point[0], 25) && close(focusDataOf(ellipseF(225, 144)).focus, QUESTION_CURVE.focus[0]) && close(focusDataOf(ellipseF(225, 144)).directrix, QUESTION_CURVE.directrixX));
  for (const id of Object.keys(FIGURES)) {
    assert.equal((SOURCE.match(new RegExp(`\\{fig:${id}\\}`, 'g')) ?? []).length, 1, `the page places ${id} once`);
    const svg = FIGURES[id]();
    assert.match(svg, new RegExp(`<title id="${id}-t">[^<]{20,}</title>`));
    assert.match(svg, new RegExp(`<desc id="${id}-d">[^<]{80,}</desc>`));
  }
  const questionSvg = FIGURES['conics-focus-directrix-which-conic']();
  assert.ok(!/hyperbola|ellipse|parabola|asymptote|equation|eccentricity/i.test(/<title[\s\S]*?<\/desc>/.exec(questionSvg)[0]), 'the question figure does not name the curve');
  assert.ok(!/<text[^>]*>[^<]*(?:hyperbola|ellipse|parabola)/i.test(questionSvg), 'no label in the question figure names the curve');
  assert.match(SOURCE, /<figure class="figure qfig qfig-lg">\{fig:conics-focus-directrix-which-conic\}/);
});

test('both directrices at once: PM + PM\' is the distance between them, and e times it is the sum of the distances to the foci', () => {
  const { a, e, focus, otherFocus, directrixX, point } = SUM_ELLIPSE;
  assert.ok(onCurve(ellipseF(169, 144), point) && close(directrixX, a / e) && close(focus[0], a * e) && close(otherFocus[0], -a * e));
  assert.ok(SOURCE.includes('at {m:P(5, frac(144, 13))}'), 'P is the point of the worked example');
  for (const t of [0, 0.4, 1.9, 4.2]) {
    const [x, y] = sumEllipsePoint(t);
    assert.ok(onCurve(ellipseF(169, 144), [x, y]));
    const [toRight, toLeft] = [directrixX - x, x + directrixX];
    assert.ok(close(hypot(x - focus[0], y), e * toRight, 1e-9) && close(hypot(x - otherFocus[0], y), e * toLeft, 1e-9) && close(toRight + toLeft, (2 * a) / e));
  }
  const svg = FIGURES['conics-focus-directrix-both']();
  assert.ok(close(Number(/data-width="([^"]*)"/.exec(svg)[1]), (2 * a) / e, 1e-5));
  assert.equal((svg.match(/data-right-angle=/g) ?? []).length, 2);
  assert.ok(SOURCE.indexOf('is the distance between the two directrices') < SOURCE.indexOf('{fig:conics-focus-directrix-both}'));
});

test('the focal chord passes through S, and the tangents at its ends meet at a right angle on the directrix', () => {
  const { a, t1, t2 } = FOCAL_CHORD;
  const [P, Q, R] = [focalParabolaPoint(t1), focalParabolaPoint(t2), whereTangentsMeet(t1, t2)];
  assert.deepEqual([P, Q, R], [[28, 28], [1.75, -7], [-7, 10.5]], 'the points of the worked example');
  assert.ok(onCurve(parabolaF(4 * a), P) && onCurve(parabolaF(4 * a), Q));
  assert.ok(close((P[1] - 0) * (Q[0] - a), (Q[1] - 0) * (P[0] - a)), 'P, S and Q are in line');
  for (const [contact, t] of [[P, t1], [Q, t2]]) assert.ok(close(t * contact[1], contact[0] + a * t * t) && close(t * R[1], R[0] + a * t * t), 'each tangent goes through its point and through R');
  assert.ok(close((P[0] - R[0]) * (Q[0] - R[0]) + (P[1] - R[1]) * (Q[1] - R[1]), 0), 'RP and RQ are perpendicular');
  const svg = FIGURES['conics-focus-directrix-focal-chord']();
  assert.match(svg, /data-right-angle="-7,10.5"/);
  assert.equal((svg.match(/<line class="tangent"/g) ?? []).length, 2);
  assert.ok(SOURCE.indexOf('so the tangents are perpendicular') < SOURCE.indexOf('{fig:conics-focus-directrix-focal-chord}'));
});

test('the two opening figures: the set-up, and three curves that keep the rule PS = e PM for one focus and one directrix', () => {
  assert.deepEqual(SET_UP.foot, [SET_UP.directrixX, SET_UP.point[1]], 'M is straight across from P');
  assert.deepEqual(ONE_FOCUS_CURVES.map(({ e }) => e), [0.5, 1, 2]);
  const [focusX] = ONE_FOCUS.focus;
  for (const { e, from } of ONE_FOCUS_CURVES) {
    for (let step = 0; step <= 60; step += 1) {
      const [x, y] = oneFocusPoint(e, from + ((2 * Math.PI - 2 * from) * step) / 60);
      assert.ok(close(hypot(x - focusX, y), e * (x - ONE_FOCUS.directrixX), 1e-9), `e = ${e}`);
      assert.ok(Math.abs(y) < 7 && x < 9, `the curve with e = ${e} stays in the picture`);
    }
  }
  // the x-axis crossings the description gives
  for (const [e, x] of [[0.5, 2 / 3], [1, 0], [2, -2 / 3]]) assert.ok(close(oneFocusPoint(e, Math.PI)[0], x, 1e-9));
  assert.ok(close(oneFocusPoint(0.5, 0)[0], 6, 1e-9));
  assert.ok(SOURCE.indexOf('{fig:conics-focus-directrix-set-up}') < SOURCE.indexOf('{fig:conics-focus-directrix-three-curves}'));
});

test('the page has the planned shape: questions, check sets, help and mark schemes', () => {
  assert.equal(CHECKS.length, typed.length, 'every typed question is in the table');
  assert.equal(typed.length, 69, 'typed questions');
  assert.equal(choices.length, 17, 'multiple-choice questions');
  assert.equal(written.length, 8, 'written show-that questions');
  for (const question of QUESTIONS) {
    assert.ok(question.ladderSteps >= 2, `${readableText(question).slice(0, 60)}: a help ladder of at least two steps`);
    assert.ok(question.block.includes('class="solution"'), `${readableText(question).slice(0, 60)}: a solution`);
  }
  for (const question of typed) assert.ok(question.wrongs.length >= 1, `${readableText(question).slice(0, 60)}: at least one wrong-answer message`);
  for (const heading of [HEADINGS.rule, HEADINGS.conics, HEADINGS.parabola, HEADINGS.others, HEADINGS.chords]) assert.ok(QUESTIONS.filter((question) => question.heading.startsWith(heading)).length >= 9, `${heading}: at least 9 questions`);
  assert.equal(QUESTIONS.filter((question) => question.heading === HEADINGS.prove).length, 4);
  assert.equal(QUESTIONS.filter((question) => question.heading.startsWith(HEADINGS.flip)).length, 6);
  assert.equal(QUESTIONS.filter((question) => question.heading === 'Spot the mistake').length, 5);
  assert.equal(QUESTIONS.filter((question) => question.heading === HEADINGS.exam).length, 16);
  assert.equal(SOURCE.match(/class="worked faded"/g).length, 5, 'one "Now you finish it" in each lesson');
  assert.equal(SOURCE.match(/<details class="recap">/g).length, 1);
  assert.equal((SOURCE.match(/<div/g) ?? []).length, (SOURCE.match(/<\/div>/g) ?? []).length, 'balanced div tags');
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
  assert.ok(shorthand.length > 600, 'the page uses the maths shorthand');
  for (const text of shorthand) {
    assert.ok(text.length <= 110, `at most 110 characters: ${text}`);
    assert.ok(!/\bint\b/.test(text), `no integral on this page: ${text}`);
    assert.ok(!/!=/.test(text), `no "!=" on this page: ${text}`);
    assert.ok(!text.includes('>') || /^[^>]*$/.test(text.replace(/[a-z0-9_]+>[0-9a-z_]+/g, '')), `a ">" only between two plain symbols: ${text}`);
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
  assert.deepEqual([...firstKeyBox.matchAll(/href="([^"]*)"/g)].map((found) => found[1]), ['conics.html', '../a-level/differentiation-implicit-param.html']);
  const topics = readFileSync(join(ROOT, 'src', 'book', 'further', 'topics.mjs'), 'utf8');
  assert.match(topics, /'conics-focus-directrix'/);
  const extras = readFileSync(join(ROOT, 'src', 'book', 'further', 'topics', 'conics-focus-directrix.mjs'), 'utf8');
  assert.ok(/^[\x00-\x7f]*$/.test(extras), 'the extras file is plain ASCII');
  const figures = readFileSync(join(ROOT, 'src', 'book', 'further', 'figures', 'conics-focus-directrix.mjs'), 'utf8');
  assert.ok(/^[\x00-\x7f]*$/.test(figures), 'the figures file is plain ASCII');
});
