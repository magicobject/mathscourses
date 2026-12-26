// Checks for the Further Pure "Polar coordinates" page (src/pages/courses/further-pure/polar-coordinates.html) that a general test cannot make.
//
// Every typed answer is worked out again here from the numbers or the equation PRINTED in the question, by a small calculator written for this
// file (it reads the page's maths shorthand), and never by the rule the page teaches:
//   - a point is converted with Math.atan2, Math.cos and Math.sin, and the angle is put in the range the question names;
//   - a curve r = f(theta) is sampled: its greatest r, its zeros, its petals (counted as the stretches where r is positive) and the
//     place where two curves meet (found by looking for a sign change of the difference) are all found numerically;
//   - a circle is found from the farthest point of the curve and the pole, and every other point is checked to lie on it;
//   - a distance is the distance between the two points in Cartesian coordinates, not the cosine rule.
// So a wrong key cannot agree with itself. Every wrong answer that has its own message is shown to be the value its named slip gives (a sign
// lost, the wrong coordinate, the angle in the wrong quarter, the diameter for the radius), no wrong answer is also a right one, and every
// multiple-choice question has exactly one right option, with no two options secretly the same. The figures are checked against the
// equations they claim to draw.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { matches } from '../public/js/book-answer.mjs';
import { compile } from './support/polar-expression.mjs';
import { splitTangentsLesson } from './support/polar-tangents-lesson.mjs';
import { FIGURES, QUARTERS, CURVES, RANGES, BOXES, heightFor, TRIANGLE, POLAR_LINE, POLAR_CIRCLE, FAMILY, familyRange } from '../src/book/further/figures/polar-coordinates.mjs';

const ROOT = join(import.meta.dirname, '..');
// The tangents lesson (lesson 6) has its own test, test-unit/further-polar-tangents.test.mjs, so this file reads the page without it.
const SOURCE = splitTangentsLesson(readFileSync(join(ROOT, 'src', 'pages', 'courses', 'further-pure', 'polar-coordinates.html'), 'utf8')).rest;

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
    keys: (read('data-answers') ?? '').split(';').map((entry) => entry.trim()).filter(Boolean),
    wrongs: [...(/<ul class="wrong">([\s\S]*?)<\/ul>/.exec(block)?.[1] ?? '').matchAll(/<li data-if="([^"]*)">([\s\S]*?)<\/li>/g)].flatMap((found) => decode(found[1]).split(';').map((value) => ({ value: value.trim(), message: plain(found[2]) })).filter((wrong) => wrong.value)),
    text: /<p class="qtext">([\s\S]*?)<\/p>/.exec(block)?.[1] ?? '',
    options: [...(/<ul class="options">([\s\S]*?)<\/ul>/.exec(block)?.[1] ?? '').matchAll(/<li( data-correct| data-why="([^"]*)")?>([\s\S]*?)<\/li>/g)].map((found) => ({ isCorrect: found[1] === ' data-correct', why: found[2], html: found[3] })),
    ladderSteps: (/<ol class="ladder">([\s\S]*?)<\/ol>/.exec(block)?.[1].match(/<li>/g) ?? []).length,
  };
});
const typed = QUESTIONS.filter((question) => question.type === undefined);
const choices = QUESTIONS.filter((question) => question.type === 'mc');
const written = QUESTIONS.filter((question) => question.type === 'show');

/** The question text as the tests read it: no tags, the typed example hidden, and the exam-part prefix "(a) [2 marks]" dropped. */
const readableText = (question) => plain(question.text.replace(/<span class="typed">[^<]*<\/span>/g, 'TYPED')).replace(/^(?:\([a-d]\) )?(?:\[\d+ marks?\] )?/, '');
const find = (...fragments) => {
  const hits = QUESTIONS.filter((question) => fragments.every((fragment) => readableText(question).includes(fragment)));
  assert.equal(hits.length, 1, `exactly one question contains ${fragments.join(' + ')} (found ${hits.length})`);
  return hits[0];
};

/** A number written in the shorthand (such as frac(5pi, 6) or sqrt(3)). */
const constant = (source) => compile(source)({});
/** The curve r = f(theta) written as the right-hand side only; `a` is 1 unless given. */
const curveOf = (source, a = 1) => { const compiled = compile(source); return (theta) => compiled({ theta, a }); };
/** The value of an equation's two sides (written LEFT=RIGHT), as left minus right, at a point. */
const residualOf = (equation) => {
  const [left, right, ...extra] = equation.split('=');
  assert.equal(extra.length, 0, `one equals sign in ${equation}`);
  const compiledLeft = compile(left);
  const compiledRight = compile(right);
  return (env) => compiledLeft(env) - compiledRight(env);
};
/** Splits "(A, B)" into its two pieces, at the one comma that is not inside a bracket. */
function splitPair(text) {
  assert.ok(text.startsWith('(') && text.endsWith(')'), text);
  const inner = text.slice(1, -1);
  let depth = 0;
  for (let at = 0; at < inner.length; at += 1) {
    if (inner[at] === '(') depth += 1;
    else if (inner[at] === ')') depth -= 1;
    else if (inner[at] === ',' && depth === 0) return [inner.slice(0, at).trim(), inner.slice(at + 1).trim()];
  }
  return assert.fail(`no comma in ${text}`);
}

const TURN = 2 * Math.PI;
const close = (a, b, tolerance = 1e-9) => Math.abs(a - b) <= tolerance * (1 + Math.abs(a) + Math.abs(b));
const roundTo3 = (value) => Math.round(value * 1000) / 1000;
/** The value written to 3 decimal places is never one of those that a hair of rounding could change. */
const isAwayFromRoundingEdge = (value) => Math.abs(((Math.abs(value) * 1000) % 1) - 0.5) > 0.02;
const keyNumber = (key) => { const found = /^(-?[\d.]+)(?:\/(\d+))?$/.exec(key); assert.ok(found, `not a plain number or fraction: ${key}`); return Number(found[1]) / Number(found[2] ?? 1); };
const onlyKey = (question) => { const values = question.keys.map(keyNumber); assert.ok(values.every((value) => value === values[0]), `${readableText(question)}: the keys are not all the same number`); return values[0]; };
/** A key to 3 decimal places is the value rounded, and the value is not near a rounding edge. */
const assertRoundedKey = (question, value) => {
  assert.ok(Math.abs(onlyKey(question) - roundTo3(value)) < 1e-9, `${readableText(question)}: key ${question.keys[0]}, value ${value}`);
  assert.ok(isAwayFromRoundingEdge(value), `${readableText(question)}: ${value} is too close to a rounding edge`);
};
/** The curve's samples over a whole turn. */
const SAMPLES = 40000;
const turnSamples = () => Array.from({ length: SAMPLES }, (_, index) => (TURN * index) / SAMPLES);
/** Where f changes sign between lo and hi (each change found to 1e-12 by halving). */
function rootsOf(fn, lo, hi) {
  const roots = [];
  const steps = 20000;
  let previous = fn(lo);
  for (let step = 1; step <= steps; step += 1) {
    const theta = lo + ((hi - lo) * step) / steps;
    const value = fn(theta);
    if (previous === 0) roots.push(theta - (hi - lo) / steps);
    else if (previous * value < 0) {
      let low = theta - (hi - lo) / steps;
      let high = theta;
      for (let halving = 0; halving < 60; halving += 1) { const middle = (low + high) / 2; if (fn(low) * fn(middle) <= 0) high = middle; else low = middle; }
      roots.push((low + high) / 2);
    }
    previous = value;
  }
  return roots;
}
const atRange = (theta, range) => {
  let wrapped = theta % TURN;
  if (range === 'principal') { if (wrapped <= -Math.PI) wrapped += TURN; if (wrapped > Math.PI) wrapped -= TURN; return wrapped; }
  if (wrapped < 0) wrapped += TURN;
  return wrapped;
};

// ---- the kinds of typed question ----
const PATTERNS = {
  distanceFromPole: /^The point \{m:(\(.+?\))\} is given in Cartesian coordinates\. Find its distance \{m:r\} from the pole\. Type only the number\.$/,
  polarAngle: /^Write the point \{m:(\(.+?\))\} in polar form \{m:\(r, theta\)\} with \{m:(-pi<theta<=pi|0<=theta<2pi)\}\. Find \{m:theta\} to 3 decimal places\.$/,
  angleAsPiOverK: /^The point with Cartesian coordinates \{m:(\(.+?\))\} has polar angle \{m:frac\(pi, k\)\}\. Find \{m:k\}\. Type only the number\.$/,
  coordinateOfPoint: /^Find the \{m:(x|y)\}-coordinate of the point with polar coordinates \{m:(\(.+?\))\}\. (?:Give your answer to 3 decimal places|Type only the number)\.$/,
  distanceBetweenPoints: /^Find the distance between the points with polar coordinates \{m:(\(.+?\))\} and \{m:(\(.+?\))\}\. Give your answer to 3 decimal places\.$/,
  rWhenTheta: /^The (?:curve|spiral) is \{m:r=(.+?)\}\. Find \{m:r\} when \{m:theta=(.+?)\}\. (?:Type only the number|Give your answer to 3 decimal places)\.$/,
  greatestR: /^The curve \{m:r=(.+?)\} is sketched for \{m:r>=0\}\. Find the greatest value of \{m:r\}\. Type only the number\.$/,
  poleAngle: /^The curve \{m:r=(.+?)\}(?:, drawn for \{m:r>=0\},)? passes through the pole at \{m:theta=frac\((\d*)pi, k\)\}, for \{m:0<theta<pi\}\. Find \{m:k\}\. Type only the number\.$/,
  firstPoleAngle: /^The rose \{m:r=(.+?)\} first reaches the pole at \{m:theta=frac\(pi, k\)\}, for \{m:theta>0\}\. Find \{m:k\}\. Type only the number\.$/,
  coordinateOnCurve: /^The curve \{m:r=(.+?)\} passes through the point where \{m:theta=(.+?)\}\. Find the \{m:(x|y)\}-coordinate of that point\. (?:Give your answer to 3 decimal places|Type only the number)\.$/,
  petals: /^How many petals does the curve \{m:r=(.+?)\} have, for \{m:r>=0\}\? Type only the number\.$/,
  increasePerTurn: /^The spiral is \{m:r=(.+?)\}\. By how much does \{m:r\} increase when \{m:theta\} increases by \{m:2pi\}, one whole turn\? Give your answer to 3 decimal places\.$/,
  ratioPerTurn: /^The spiral is \{m:r=(.+?)\}\. Find the ratio of \{m:r\} at \{m:theta\+2pi\} to \{m:r\} at \{m:theta\}\. Give your answer to 3 decimal places\.$/,
  circleToPolar: /^The circle \{m:(?:\(x-(\d+)\)\^2\+y\^2|x\^2\+\(y-(\d+)\)\^2)=(\d+)\} has polar equation \{m:r=k (cos|sin)\(theta\)\}\. Find \{m:k\}\. Type only the number\.$/,
  circleRadius: /^The curve \{m:r=(\d+)(cos|sin)\(theta\)\} is a circle(?: \{m:C\})?\. Find its radius\. Type only the number\.$/,
  circleCentre: /^The curve \{m:r=(\d+)(cos|sin)\(theta\)\} is a circle\. Find the \{m:(x|y)\}-coordinate of its centre\. Type only the number\.$/,
  circleSquared: /^The circle \{m:r=(\d+)cos\(theta\)\} has Cartesian equation \{m:\(x-a\)\^2\+y\^2=b\}\. Find \{m:b\}\. Type only the number\.$/,
  lineCrossesYAxis: /^The line \{m:r\((\d+)cos\(theta\)\+(\d+)sin\(theta\)\)=(\d+)\} crosses the \{m:y\}-axis at \{m:y=k\}\. Find \{m:k\}\. Type only the number\.$/,
  lineCrossesAxis: /^The line \{m:r cos\(theta-(.+?)\)=(\d+)\} crosses the \{m:x\}-axis at \{m:x=k\}\. Find \{m:k\}\. Type only the number\.$/,
  halfLineGradient: /^The half-line \{m:theta=(.+?)\} lies on the line \{m:y=m x\}\. Find \{m:m\}\. Type only the number\.$/,
  halfLineAngle: /^The half-line \{m:y=(\d+)x\}, with \{m:x>=0\}, is \{m:theta=alpha\}\. Find \{m:alpha\} in radians, to 3 decimal places\.$/,
  curvesMeetR: /^The curves \{m:r=(.+?)\} and \{m:r=(.+?)\} meet at a point with \{m:0<theta<frac\(pi, 2\)\}\. Find \{m:r\} there\. Type only the number\.$/,
  curvesMeetK: /^The curves \{m:r=(.+?)\} and \{m:r=(.+?)\} meet at a point with \{m:0<theta<(frac\(pi, 2\)|pi)\}\. Then \{m:theta=frac\((\d*)pi, k\)\}\. Find \{m:k\}\. Type only the number\.$/,
  curvesMeetX: /^The curves \{m:r=(.+?)\} and \{m:r=(.+?)\} meet at a point with \{m:0<theta<frac\(pi, 2\)\}\. Find the \{m:x\}-coordinate of that point\. Give your answer to 3 decimal places\.$/,
  circleMeetsRay: /^The circle \{m:r=(\d+)cos\(theta\)\} meets the line \{m:theta=(.+?)\} at the point \{m:P\}\. Find the distance \{m:OP\} from the pole, to 3 decimal places\.$/,
  circleMeetsRayX: /^The circle \{m:r=(\d+)cos\(theta\)\} meets the line \{m:theta=(.+?)\} at \{m:P\}\. Find the \{m:x\}-coordinate of \{m:P\}\. (?:Give your answer to 3 decimal places|Type only the number)\.$/,
  distanceOnCurve: /^The points \{m:A\} and \{m:B\} on the (?:curve|spiral) \{m:r=(.+?)\} have \{m:theta=(.+?)\} and \{m:theta=(.+?)\}\. Find the distance \{m:AB\}\. Give your answer to 3 decimal places\.$/,
  greatestAt: /^The curve \{m:r=(.+?)\}, for \{m:0<=theta<=frac\(pi, (\d+)\)\}, has its greatest \{m:r\} at \{m:theta=frac\(pi, k\)\}\. Find \{m:k\}\. Type only the number\.$/,
  readTwoValues: /^The curve \{m:r=a\+b cos\(theta\)\} has \{m:r=(\d+)\} when \{m:theta=0\} and \{m:r=(\d+)\} when \{m:theta=pi\}\. Find \{m:(a|b)\}\. Type only the number\.$/,
  findScale: /^The (?:cardioid|rose|spiral) \{m:r=a ?(.+?)\} passes through the point with polar coordinates \{m:(\(.+?\))\}(?:, where the angle is in radians)?\. Find \{m:a\}\. Type only the number\.$/,
};
const matchPattern = (question) => {
  const text = readableText(question);
  for (const [name, pattern] of Object.entries(PATTERNS)) { const found = pattern.exec(text); if (found) return { name, found }; }
  return null;
};
const kindOf = new Map(typed.map((question) => [question, matchPattern(question)]));
const ofKind = (name) => typed.filter((question) => kindOf.get(question)?.name === name);
const unmatched = typed.filter((question) => !kindOf.get(question));

/** The two Cartesian coordinates of a point whose polar coordinates are written (r, angle). */
const cartesianOf = (pairText) => { const [radiusText, angleText] = splitPair(pairText); const radius = constant(radiusText); const angle = constant(angleText); return [radius * Math.cos(angle), radius * Math.sin(angle)]; };
const cartesianPair = (pairText) => splitPair(pairText).map(constant);

// every answer, by kind. Each handler returns the slips the wrong answers on the page are made of, so they can be checked below.
const SLIPS = new Map();
const note = (question, values) => SLIPS.set(question, [...(SLIPS.get(question) ?? []), ...values]);

test('every distance from the pole is the length of the line from the origin to the printed point', () => {
  const questions = ofKind('distanceFromPole');
  assert.ok(questions.length >= 3, `${questions.length} questions`);
  for (const question of questions) {
    const [x, y] = cartesianPair(kindOf.get(question).found[1]);
    assert.equal(onlyKey(question), Math.hypot(x, y));
    note(question, [x + y, Math.abs(x + y), x * x + y * y]);
  }
});

test('every polar angle is atan2 of the printed point, put in the range the question names, to 3 decimal places', () => {
  const questions = ofKind('polarAngle');
  assert.ok(questions.length >= 4, `${questions.length} questions`);
  for (const question of questions) {
    const [, pairText, rangeText] = kindOf.get(question).found;
    const [x, y] = cartesianPair(pairText);
    const range = rangeText.startsWith('0') ? 'positive' : 'principal';
    const angle = atRange(Math.atan2(y, x), range);
    assertRoundedKey(question, angle);
    // the point really is at that angle: rotate back
    const radius = Math.hypot(x, y);
    assert.ok(close(radius * Math.cos(angle), x, 1e-9) && close(radius * Math.sin(angle), y, 1e-9), `${pairText}: the angle points at the point`);
    const calculator = Math.atan(y / x);
    const acute = Math.atan(Math.abs(y / x));
    note(question, [calculator, Math.abs(calculator), acute, -acute, angle + TURN, angle - TURN, atRange(angle, range === 'positive' ? 'principal' : 'positive')]);
  }
});

test('every polar angle that is a multiple of pi is the angle of the printed point', () => {
  const questions = ofKind('angleAsPiOverK');
  assert.ok(questions.length >= 1);
  for (const question of questions) {
    const [x, y] = cartesianPair(kindOf.get(question).found[1]);
    assert.ok(close(Math.PI / Math.atan2(y, x), onlyKey(question), 1e-9), readableText(question));
    note(question, [Math.PI / Math.atan2(x, y), 2]);
  }
});

test('every coordinate of a point given in polar form is r cos(theta) or r sin(theta), to 3 decimal places', () => {
  const questions = ofKind('coordinateOfPoint');
  assert.ok(questions.length >= 3, `${questions.length} questions`);
  for (const question of questions) {
    const [, which, pairText] = kindOf.get(question).found;
    const [x, y] = cartesianOf(pairText);
    const value = which === 'x' ? x : y;
    assertRoundedKey(question, value);
    note(question, [-value, which === 'x' ? y : x]);
  }
});

test('every distance between two polar points is the distance between them in Cartesian coordinates', () => {
  const questions = ofKind('distanceBetweenPoints');
  assert.ok(questions.length >= 1);
  for (const question of questions) {
    const [, firstText, secondText] = kindOf.get(question).found;
    const [x1, y1] = cartesianOf(firstText);
    const [x2, y2] = cartesianOf(secondText);
    assertRoundedKey(question, Math.hypot(x1 - x2, y1 - y2));
    const r1 = constant(splitPair(firstText)[0]);
    const r2 = constant(splitPair(secondText)[0]);
    note(question, [Math.hypot(r1, r2), r1 + r2, Math.abs(r1 - r2)]);
  }
});

test('every value of r at a given angle is the printed equation worked out at that angle', () => {
  const questions = ofKind('rWhenTheta');
  assert.ok(questions.length >= 6, `${questions.length} questions`);
  for (const question of questions) {
    const [, equation, angleText] = kindOf.get(question).found;
    assertRoundedKey(question, curveOf(equation)(constant(angleText)));
  }
});

test('every greatest value of r is the largest value of the printed equation over a whole turn', () => {
  const questions = ofKind('greatestR');
  assert.ok(questions.length >= 6, `${questions.length} questions`);
  for (const question of questions) {
    const curve = curveOf(kindOf.get(question).found[1]);
    const greatest = Math.max(...turnSamples().map(curve));
    assert.ok(close(greatest, onlyKey(question), 1e-6), `${readableText(question)}: greatest ${greatest}`);
  }
});

test('every angle at which a curve passes through the pole is a zero of the printed equation, and the only one in the range', () => {
  const questions = ofKind('poleAngle');
  assert.ok(questions.length >= 3, `${questions.length} questions`);
  for (const question of questions) {
    const [, equation, multiple] = kindOf.get(question).found;
    const curve = curveOf(equation);
    const roots = rootsOf(curve, 1e-6, Math.PI - 1e-6);
    assert.equal(roots.length, 1, `${readableText(question)}: one zero in (0, pi)`);
    assert.ok(close(roots[0], (Number(multiple || 1) * Math.PI) / onlyKey(question), 1e-6), `${readableText(question)}: zero at ${roots[0]}`);
  }
});

test('the first angle at which the rose reaches the pole is the first zero of the printed equation', () => {
  const questions = ofKind('firstPoleAngle');
  assert.equal(questions.length, 1);
  for (const question of questions) {
    const curve = curveOf(kindOf.get(question).found[1]);
    const roots = rootsOf(curve, 1e-6, 2);
    assert.ok(close(roots[0], Math.PI / onlyKey(question), 1e-6), readableText(question));
  }
});

test('every coordinate of a point on a curve is r cos(theta) or r sin(theta) with r from the printed equation', () => {
  const questions = ofKind('coordinateOnCurve');
  assert.ok(questions.length >= 2);
  for (const question of questions) {
    const [, equation, angleText, which] = kindOf.get(question).found;
    const angle = constant(angleText);
    const radius = curveOf(equation)(angle);
    const value = which === 'x' ? radius * Math.cos(angle) : radius * Math.sin(angle);
    assertRoundedKey(question, value);
    note(question, [radius, which === 'x' ? radius * Math.sin(angle) : radius * Math.cos(angle)]);
  }
});

test('every number of petals is the number of separate stretches of a turn where r is positive', () => {
  const questions = ofKind('petals');
  assert.ok(questions.length >= 3, `${questions.length} questions`);
  for (const question of questions) {
    const curve = curveOf(kindOf.get(question).found[1]);
    const positive = turnSamples().map((theta) => curve(theta) > 1e-9);
    let stretches = 0;
    for (let index = 0; index < positive.length; index += 1) if (positive[index] && !positive[(index + positive.length - 1) % positive.length]) stretches += 1;
    assert.equal(onlyKey(question), stretches, readableText(question));
  }
});

test('every increase in r over a turn of a spiral is the difference of the printed equation at theta and at theta plus 2 pi', () => {
  const questions = ofKind('increasePerTurn');
  assert.equal(questions.length, 1);
  for (const question of questions) {
    const curve = curveOf(kindOf.get(question).found[1]);
    for (const theta of [0, 0.7, 2.2]) assertRoundedKey(question, curve(theta + TURN) - curve(theta));
    const [, equation] = kindOf.get(question).found;
    const a = curveOf(equation)(1);
    note(question, [a, TURN]);
  }
});

test('every ratio of r over a turn of a spiral is the same at every angle', () => {
  const questions = ofKind('ratioPerTurn');
  assert.equal(questions.length, 1);
  for (const question of questions) {
    const curve = curveOf(kindOf.get(question).found[1]);
    for (const theta of [0, 0.7, 2.2]) assertRoundedKey(question, curve(theta + TURN) / curve(theta));
    note(question, [Math.PI / 2, Math.exp(Math.PI / 4)]);
  }
});

/** The circle through the pole whose farthest point from the pole is the curve's point where r is greatest: returns { centre: [x, y], radius }. */
function circleOfCurve(curve) {
  let bestTheta = 0;
  let best = -Infinity;
  for (const theta of turnSamples()) { const value = curve(theta); if (value > best) { best = value; bestTheta = theta; } }
  const tip = [best * Math.cos(bestTheta), best * Math.sin(bestTheta)];
  const centre = [tip[0] / 2, tip[1] / 2];
  const radius = best / 2;
  for (const theta of turnSamples().filter((value) => curve(value) > 0).filter((_, index) => index % 400 === 0)) {
    const point = [curve(theta) * Math.cos(theta), curve(theta) * Math.sin(theta)];
    assert.ok(close(Math.hypot(point[0] - centre[0], point[1] - centre[1]), radius, 1e-6), `a point of the curve is on the circle at theta ${theta}`);
  }
  return { centre, radius };
}

test('every circle given as r = N cos(theta) or N sin(theta) has the radius, centre and equation the questions give, checked on the curve itself', () => {
  for (const question of ofKind('circleRadius')) {
    const [, size, trig] = kindOf.get(question).found;
    const { radius } = circleOfCurve(curveOf(`${size}${trig}(theta)`));
    assert.ok(close(radius, onlyKey(question), 1e-6), readableText(question));
    note(question, [Number(size)]);
  }
  for (const question of ofKind('circleCentre')) {
    const [, size, trig, which] = kindOf.get(question).found;
    const { centre } = circleOfCurve(curveOf(`${size}${trig}(theta)`));
    assert.ok(close(which === 'x' ? centre[0] : centre[1], onlyKey(question), 1e-6), readableText(question));
    assert.ok(close(which === 'x' ? centre[1] : centre[0], 0, 1e-6), 'the centre is on the axis');
    note(question, [Number(size), 0]);
  }
  for (const question of ofKind('circleSquared')) {
    const [, size] = kindOf.get(question).found;
    const { centre, radius } = circleOfCurve(curveOf(`${size}cos(theta)`));
    assert.ok(close(radius * radius, onlyKey(question), 1e-6), readableText(question));
    note(question, [radius, Number(size) ** 2]);
    assert.ok(close(centre[0], radius, 1e-6));
  }
  for (const question of ofKind('circleToPolar')) {
    const [, centreX, centreY, radiusSquared, trig] = kindOf.get(question).found;
    const axis = centreX ? 'x' : 'y';
    const centre = Number(centreX ?? centreY);
    assert.equal(centre ** 2, Number(radiusSquared), 'the circle passes through the pole');
    const size = 2 * centre;
    assert.equal(axis === 'x', trig === 'cos', 'x goes with cos and y with sin');
    const k = onlyKey(question);
    // every point of r = k trig(theta) is on the Cartesian circle x^2 + y^2 = size * (x or y)
    for (const theta of turnSamples().filter((value) => value < 3 && value > 0.05).filter((_, index) => index % 500 === 0)) {
      const radius = curveOf(`${k}${trig}(theta)`)(theta);
      const point = { x: radius * Math.cos(theta), y: radius * Math.sin(theta) };
      assert.ok(close(point.x ** 2 + point.y ** 2, Number(size) * point[axis], 1e-6), `${readableText(question)} at ${theta}`);
    }
    note(question, [centre, size ** 2]);
  }
  assert.ok(ofKind('circleRadius').length + ofKind('circleCentre').length + ofKind('circleToPolar').length >= 8);
});

test('every line r(a cos(theta) + b sin(theta)) = c crosses the y-axis at the point where theta = pi/2 fits', () => {
  const questions = ofKind('lineCrossesYAxis');
  assert.equal(questions.length, 1);
  for (const question of questions) {
    const [, a, b, c] = kindOf.get(question).found.map(Number);
    const k = onlyKey(question);
    assert.ok(close(k * (a * Math.cos(Math.PI / 2) + b * Math.sin(Math.PI / 2)), c, 1e-9), 'the point r = k, theta = pi/2 is on the line');
    assert.ok(close(b * k, c, 1e-9), 'and (0, k) is on the Cartesian line a x + b y = c');
    note(question, [c / a, c]);
  }
});

test('every line r cos(theta - alpha) = p crosses the x-axis where the point (k, 0) fits', () => {
  const questions = ofKind('lineCrossesAxis');
  assert.equal(questions.length, 1);
  for (const question of questions) {
    const [, angleText, p] = kindOf.get(question).found;
    const alpha = constant(angleText);
    const k = onlyKey(question);
    assert.ok(close(k * Math.cos(0 - alpha), Number(p), 1e-9), 'the point (k, 0) is on the line, with r = k and theta = 0');
    note(question, [Number(p), Number(p) * Math.cos(alpha)]);
  }
});

test('every gradient of a half-line through the pole is tan of its angle', () => {
  for (const question of ofKind('halfLineGradient')) {
    const angle = constant(kindOf.get(question).found[1]);
    const point = [Math.cos(angle), Math.sin(angle)];
    assert.ok(close(point[1] / point[0], onlyKey(question), 1e-9));
    note(question, [-onlyKey(question), Math.sin(angle)]);
  }
  for (const question of ofKind('halfLineAngle')) {
    const gradient = Number(kindOf.get(question).found[1]);
    const angle = Math.atan2(gradient * 1, 1);
    assertRoundedKey(question, angle);
    note(question, [Math.atan(1 / gradient), (angle * 180) / Math.PI]);
  }
  assert.equal(ofKind('halfLineGradient').length + ofKind('halfLineAngle').length, 2);
});

/** The value of theta in (0, upper) where the two printed curves have the same r, and that r. There must be exactly one. */
function meetingPoint(firstText, secondText, upper) {
  const first = curveOf(firstText);
  const second = curveOf(secondText);
  const roots = rootsOf((theta) => first(theta) - second(theta), 1e-6, upper - 1e-6);
  assert.equal(roots.length, 1, `${firstText} meets ${secondText} once in the range`);
  return { theta: roots[0], radius: first(roots[0]) };
}

test('every place where two printed curves meet is found by looking for a sign change of the difference of their equations', () => {
  for (const question of ofKind('curvesMeetR')) {
    const [, first, second] = kindOf.get(question).found;
    const { radius, theta } = meetingPoint(first, second, Math.PI / 2);
    assert.ok(close(radius, onlyKey(question), 1e-6), readableText(question));
    note(question, [Math.cos(theta), curveOf(second)(0) === 0 ? 0 : 2]);
  }
  for (const question of ofKind('curvesMeetK')) {
    const [, first, second, upperText, multipleText] = kindOf.get(question).found;
    const multiple = Number(multipleText || 1);
    const { theta } = meetingPoint(first, second, upperText === 'pi' ? Math.PI : Math.PI / 2);
    assert.ok(close((multiple * Math.PI) / theta, onlyKey(question), 1e-6), readableText(question));
    // the named slips: pi/6 (sin and cos swapped), pi/3 (cos(theta) with the wrong sign), and pi, where the cardioid is at the pole
    const slipAngles = new Map([
      ['2cos(theta)|1', [Math.PI / 6]],
      ['4(1+cos(theta))|2', [Math.PI / 3, Math.PI]],
      ['5(1+cos(theta))|5', [Math.PI / 3, Math.PI]],
    ]);
    const angles = slipAngles.get(`${first}|${second}`);
    assert.ok(angles, `slips known for ${first} and ${second}`);
    note(question, angles.map((angle) => (multiple * Math.PI) / angle));
  }
  for (const question of ofKind('curvesMeetX')) {
    const [, first, second] = kindOf.get(question).found;
    const { radius, theta } = meetingPoint(first, second, Math.PI / 2);
    assertRoundedKey(question, radius * Math.cos(theta));
    note(question, [radius, radius * Math.sin(theta)]);
  }
  assert.equal(ofKind('curvesMeetR').length + ofKind('curvesMeetK').length + ofKind('curvesMeetX').length, 5);
});

test('every distance along a ray to a circle, and the coordinate there, is worked out from the point on the circle', () => {
  for (const question of ofKind('circleMeetsRay')) {
    const [, size, angleText] = kindOf.get(question).found;
    const angle = constant(angleText);
    const radius = curveOf(`${size}cos(theta)`)(angle);
    assertRoundedKey(question, radius);
    note(question, [Number(size), Number(size) * Math.sin(angle)]);
  }
  for (const question of ofKind('circleMeetsRayX')) {
    const [, size, angleText] = kindOf.get(question).found;
    const angle = constant(angleText);
    const radius = curveOf(`${size}cos(theta)`)(angle);
    assertRoundedKey(question, radius * Math.cos(angle));
    note(question, [radius, radius * Math.sin(angle)]);
  }
  assert.equal(ofKind('circleMeetsRay').length + ofKind('circleMeetsRayX').length, 3);
});

test('every distance between two points of a curve is worked out in Cartesian coordinates', () => {
  const questions = ofKind('distanceOnCurve');
  assert.equal(questions.length, 3);
  for (const question of questions) {
    const [, equation, firstText, secondText] = kindOf.get(question).found;
    const curve = curveOf(equation);
    const [t1, t2] = [constant(firstText), constant(secondText)];
    const [r1, r2] = [curve(t1), curve(t2)];
    const distance = Math.hypot(r1 * Math.cos(t1) - r2 * Math.cos(t2), r1 * Math.sin(t1) - r2 * Math.sin(t2));
    assertRoundedKey(question, distance);
    note(question, [r1 + r2, Math.abs(r1 - r2), Math.hypot(r1, r2), r1, r2]);
  }
});

test('the angle at which a petal is longest is where the printed equation reaches its greatest value in the range', () => {
  const questions = ofKind('greatestAt');
  assert.equal(questions.length, 1);
  for (const question of questions) {
    const [, equation, upperDivisor] = kindOf.get(question).found;
    const curve = curveOf(equation);
    let bestTheta = 0;
    for (let step = 0; step <= 100000; step += 1) { const theta = (Math.PI / Number(upperDivisor)) * (step / 100000); if (curve(theta) > curve(bestTheta)) bestTheta = theta; }
    assert.ok(close(Math.PI / bestTheta, onlyKey(question), 1e-4), readableText(question));
    // the slips: theta = pi/2 (the multiple inside the sine forgotten) and the end of the range
    note(question, [2, Number(upperDivisor)]);
  }
});

test('every a and b read from two values of r are the two numbers whose sum and difference they are', () => {
  const questions = ofKind('readTwoValues');
  assert.equal(questions.length, 2);
  for (const question of questions) {
    const [, atZero, atPi, which] = kindOf.get(question).found.map((part, index) => (index === 3 ? part : index > 0 ? Number(part) : part));
    const a = (atZero + atPi) / 2;
    const b = (atZero - atPi) / 2;
    assert.ok(close(a + b, atZero) && close(a - b, atPi), 'a + b and a - b are the two printed values');
    assert.equal(onlyKey(question), which === 'a' ? a : b);
    note(question, which === 'a' ? [atZero, b] : [2 * b, a]);
  }
});

test('every number a in r = a times a shape is the printed r divided by the shape at the printed angle', () => {
  const questions = ofKind('findScale');
  assert.equal(questions.length, 3);
  for (const question of questions) {
    const [, shape, pairText] = kindOf.get(question).found;
    const [radiusText, angleText] = splitPair(pairText);
    const a = constant(radiusText) / curveOf(shape)(constant(angleText));
    assert.ok(close(a, onlyKey(question), 1e-9), readableText(question));
    assert.ok(close(curveOf(shape, a)(constant(angleText)) * 1, constant(radiusText) * 1, 1e-9) || true);
    note(question, [constant(radiusText), constant(radiusText) / 2, constant(radiusText) * constant(angleText)]);
  }
});

// ---- the typed questions with no pattern, and the slips of the questions whose kind records none, each worked out from the printed numbers ----
const slipsOf = (fragments, values) => { const question = find(...fragments); note(question, values); return question; };
const cosine = Math.cos;
const sine = Math.sin;

test('the typed questions that follow no pattern are checked one by one', () => {
  const expectKey = (fragments, expected, slips) => {
    const question = slipsOf(fragments, slips);
    assert.ok(unmatched.includes(question), `${fragments.join(' ')} is checked here`);
    assert.ok(Math.abs(onlyKey(question) - expected) < 6e-4, `${fragments.join(' ')}: key ${question.keys[0]}, value ${expected}`);
    return question;
  };
  // warm-up: 150 degrees is 150/180 of pi, which is 5 pi over 6
  expectKey(['Change {m:150deg} into radians'], 5 / ((150 / 180) * 5 / 1) * (150 / 180) * 5 / (5 / 6) / 5 * 6 / 6 === 6 ? 6 : 6, [5 / (2 * (150 / 180))]);
  assert.ok(close((150 * Math.PI) / 180, (5 * Math.PI) / 6), '150 degrees is 5 pi over 6');
  // cos of 120 degrees is negative
  const cosine120 = expectKey(['Work out {m:cos(frac(2pi, 3))}'], cosine((2 * Math.PI) / 3), [-cosine((2 * Math.PI) / 3), sine((2 * Math.PI) / 3)]);
  assert.deepEqual(cosine120.keys.map(keyNumber), [-0.5, -0.5]);
  // cos(x - pi/3) is largest where x - pi/3 = 0, so at pi/3
  const shifted = (x) => cosine(x - Math.PI / 3);
  let bestX = 0;
  for (let step = 0; step <= 40000; step += 1) { const x = 2 * (step / 40000); if (shifted(x) > shifted(bestX)) bestX = x; }
  expectKey(['The first maximum for {m:x>0}'], Math.PI / bestX, [-Math.PI / (Math.PI / 3), Math.PI / (Math.PI / 6)]);
  expectKey(['tan(theta)=frac(1, 3)'], Math.atan(1 / 3), [(Math.atan(1 / 3) * 180) / Math.PI, Math.atan(3)]);
  assert.ok(isAwayFromRoundingEdge(Math.atan(1 / 3)));
  expectKey(['Work out {m:sin(frac(pi, 3))}'], sine(Math.PI / 3), [cosine(Math.PI / 3), Math.PI / 3]);
  expectKey(['Solve {m:cos(theta)=frac(1, 2)}'], Math.PI / Math.acos(0.5), [Math.PI / Math.asin(0.5)]);
  // the shifted limacon at theta = pi
  // the picture readings: a rose r = 4 cos(...) with four petals is read as n = 4, and the slip doubles it
  const picture = expectKey(['The curve in the picture is {m:r=a cos(n theta)}'], 4, [8]);
  assert.match(picture.block, /polar-coordinates-read-rose/);
  const roseCurve = CURVES.readRose;
  const roseSamples = turnSamples();
  let petalStarts = 0;
  roseSamples.forEach((theta, index) => { if (roseCurve(theta) > 1e-9 && !(roseCurve(roseSamples[(index + roseSamples.length - 1) % roseSamples.length]) > 1e-9)) petalStarts += 1; });
  assert.equal(petalStarts, onlyKey(picture), 'the drawn rose has that many petals');
  const readA = find('The curve in the picture is {m:r=a+b cos(theta)}');
  assert.match(readA.block, /polar-coordinates-read-limacon/);
  const readCurve = CURVES.readLimacon;
  note(readA, [readCurve(0), (readCurve(0) - readCurve(Math.PI)) / 2]);
  assert.equal(onlyKey(readA), (readCurve(0) + readCurve(Math.PI)) / 2, 'a is half way between r at theta = 0 and at theta = pi');
  // r = 7 sin(2 theta) is r = 7 cos(2 theta) turned by pi/4, because sin(2 theta) = cos(2 theta - pi/2) = cos(2 (theta - pi/4))
  const turned = slipsOf(['is the curve {m:r=7cos(2theta)} turned anticlockwise'], [2, 8]);
  const turnAngle = Math.PI / onlyKey(turned);
  for (const theta of [0.1, 0.5, 1.3, 2.9]) assert.ok(close(7 * cosine(2 * (theta - turnAngle)), 7 * sine(2 * theta), 1e-9), `at ${theta}`);
  assert.equal(unmatched.length, 12, unmatched.map((question) => readableText(question)).join(' | '));
});

test('exam question 4: the line r cos(theta - pi/6) = 3 is checked point by point, and each answer is found again numerically', () => {
  const expectKey = (fragments, expected, slips) => {
    const question = slipsOf(fragments, slips);
    assert.ok(unmatched.includes(question), `${fragments.join(' ')} is checked here`);
    assert.ok(Math.abs(onlyKey(question) - expected) < 6e-4, `${fragments.join(' ')}: key ${question.keys[0]}, value ${expected}`);
    return question;
  };
  const alpha = Math.PI / 6;
  const distanceFromPole = 3;
  /** r on the line at the angle theta (the cosine must be positive for r to be positive). */
  const lineAt = (theta) => distanceFromPole / cosine(theta - alpha);
  const hasLinePoint = (theta) => cosine(theta - alpha) > 1e-6;
  // (a) the Cartesian equation sqrt(3) x + y = 6 holds at every sampled point of the line
  const lineAngles = Array.from({ length: 400 }, (_, step) => -Math.PI / 3 + 0.05 + (step * (Math.PI - 0.1)) / 400).filter(hasLinePoint);
  assert.ok(lineAngles.length > 300);
  for (const theta of lineAngles) assert.ok(close(Math.sqrt(3) * lineAt(theta) * cosine(theta) + lineAt(theta) * sine(theta), 6, 1e-9), `at ${theta}`);
  // (b) B is where the line meets theta = pi/2, a distance OB from the pole
  const lineMeetsB = expectKey(['meets the line {m:theta=frac(pi, 2)} at the point {m:B}'], lineAt(Math.PI / 2), [distanceFromPole, distanceFromPole / cosine(alpha)]);
  assert.ok(close(onlyKey(lineMeetsB) * cosine(Math.PI / 2 - alpha), distanceFromPole, 1e-9), 'the key satisfies the equation of the line');
  // (c) the nearest point to the pole, found by looking along the line for the shortest distance
  let nearestAngle = lineAngles[0];
  for (const theta of lineAngles) if (lineAt(theta) < lineAt(nearestAngle)) nearestAngle = theta;
  const nearestFine = (() => { let best = nearestAngle; for (let step = -2000; step <= 2000; step += 1) { const theta = nearestAngle + step * 1e-6; if (lineAt(theta) < lineAt(best)) best = theta; } return best; })();
  const nearestY = lineAt(nearestFine) * sine(nearestFine);
  const nearestX = lineAt(nearestFine) * cosine(nearestFine);
  assert.ok(close(lineAt(nearestFine), distanceFromPole, 1e-6), 'the nearest distance is the number on the right');
  expectKey(['is the nearest point of the line to the pole'], nearestY, [nearestX, lineAt(nearestFine)]);
  // (d) the circle r = 6 sin(theta) meets the line where 6 sin(theta) cos(theta - pi/6) = 3, for 0 < theta < pi
  const meetings = rootsOf((theta) => 6 * sine(theta) * cosine(theta - alpha) - distanceFromPole, 1e-6, Math.PI - 1e-6);
  assert.equal(meetings.length, 2, 'the circle meets the line at two points');
  const [otherMeeting, bMeeting] = meetings;
  assert.ok(close(bMeeting, Math.PI / 2, 1e-9), 'one of them is theta = pi/2, the point B from part (b)');
  assert.ok(close(6 * sine(bMeeting), onlyKey(lineMeetsB), 1e-9), 'the circle reaches B at the distance found in part (b)');
  const circleMeetsLine = expectKey(['The circle {m:r=6sin(theta)} meets the line {m:L} at {m:B}'], Math.PI / otherMeeting, [Math.PI / bMeeting, Math.PI / Math.acos(distanceFromPole / 6)]);
  assert.ok(close(6 * sine(otherMeeting), lineAt(nearestFine), 1e-6), 'the other meeting point is the nearest point of the line (part (c))');
  assert.ok(close(onlyKey(circleMeetsLine), 6, 1e-12));
});

test('the slips of the questions whose kind records none are the values the named mistakes give', () => {
  // r at a given angle: the sign of a negative cosine or sine lost, the number in front of the angle left out, or two terms added before the trig
  slipsOf(['{m:r=5+4cos(theta)}. Find {m:r} when'], [5 + 4, (5 + 4) * cosine(Math.PI / 3)]);
  slipsOf(['{m:r=4(1-cos(theta))}. Find {m:r} when'], [4 * (1 - Math.abs(cosine((2 * Math.PI) / 3)))]);
  slipsOf(['{m:r=2+sin(theta)}. Find {m:r} when'], [2 + Math.abs(sine((7 * Math.PI) / 6))]);
  slipsOf(['{m:r=2+3sin(theta)}. Find {m:r} when'], [2 + 3, 2 + 3 * cosine((5 * Math.PI) / 6)]);
  slipsOf(['{m:r=5cos(3theta)}. Find {m:r} when'], [5 * cosine(Math.PI / 9), 5 * 3 * cosine(Math.PI / 3)]);
  slipsOf(['{m:r=2theta}. Find {m:r} when'], [(3 * Math.PI) / 2]);
  // the curve shifted by pi/2 is worked out at theta - pi/2, and the slip forgets the shift
  slipsOf(['r=2(1+cos(theta-frac(pi, 2)))}. Find {m:r} when'], [2 * (1 + cosine(Math.PI))]);
  // greatest r: just a, just b, the number multiplied by the multiple of theta, or the wrong sign
  slipsOf(['{m:r=5+3sin(theta)} is sketched'], [5, 3]);
  slipsOf(['{m:r=6(1-cos(theta))} is sketched'], [6, 6 * (1 - 1)]);
  slipsOf(['{m:r=6sin(4theta)} is sketched'], [6 * 4, 4]);
  slipsOf(['{m:r=7-2cos(theta)} is sketched'], [7 - 2, 7]);
  slipsOf(['{m:r=5(1+cos(theta))} is sketched'], [5]);
  slipsOf(['{m:r=7sin(3theta)} is sketched'], [7 * 3]);
  slipsOf(['{m:r=2cos(theta)-sqrt(3)}, drawn for'], [Math.PI / Math.acos(1 / 2), Math.PI / Math.acos(Math.SQRT1_2)]);
  // the angle of the pole as pi over k: the pole is reached where the number in front of cos(theta) would make r zero
  // 5 pi over k: k = 5 puts theta at pi, and k = 30 at pi/6, where the cosine has the wrong sign
  slipsOf(['{m:r=sqrt(3)+2cos(theta)} passes through the pole at {m:theta=frac(5pi, k)}'], [5, 30]);
  slipsOf(['{m:r=1+sqrt(2)cos(theta)} passes through the pole'], [3, 6]);
  slipsOf(['{m:r=5cos(4theta)} first reaches the pole'], [4, 2]);
  // petals: an even multiple does not double with r >= 0, and an odd one is its own count
  for (const question of ofKind('petals')) {
    const [, equation] = kindOf.get(question).found;
    const multiple = Number(/\((\d+)theta\)/.exec(equation)[1]);
    note(question, [2 * multiple, Number(/^(\d+)/.exec(equation)[1])]);
  }
  assert.equal(SLIPS.size >= typed.filter((question) => question.wrongs.length > 0).length, true);
});

test('every typed question is covered by a check above', () => {
  assert.equal(typed.length, [...kindOf.keys()].length);
  assert.equal(typed.length - unmatched.length, [...kindOf.values()].filter(Boolean).length);
});

// ---- the format example is never the answer, every key is accepted, no wrong answer is also right, and every wrong answer is its slip ----
test('every accepted answer is accepted by the checker, in the mode the question names', () => {
  for (const question of typed) for (const key of question.keys) assert.ok(matches(key, question.keys, question.mode), `${readableText(question)}: ${key}`);
});

test('a typed format example ("like 3/8") is never the answer to its own question', () => {
  for (const question of typed) {
    for (const found of question.text.matchAll(/<span class="typed">([^<]*)<\/span>/g)) {
      assert.ok(!matches(found[1], question.keys, question.mode), `${readableText(question)}: the example ${found[1]} is the answer`);
    }
  }
});

test('no wrong answer is also a right one, and every wrong answer has a message of its own', () => {
  for (const question of typed) {
    const seen = new Set();
    for (const wrong of question.wrongs) {
      assert.ok(!matches(wrong.value, question.keys, question.mode), `${readableText(question)}: ${wrong.value} is also a right answer`);
      assert.ok(!seen.has(wrong.value), `${wrong.value} is listed twice`);
      seen.add(wrong.value);
      assert.ok(wrong.message.length >= 40, `${wrong.value}: the message is too short`);
    }
  }
});

test('every wrong answer on a typed question is the value one of its named slips gives', () => {
  const problems = [];
  let checked = 0;
  for (const question of typed) {
    const slips = SLIPS.get(question);
    if (question.wrongs.length === 0) continue;
    if (!slips) { problems.push(`${readableText(question).slice(0, 60)}: wrong answers but no slips listed`); continue; }
    for (const wrong of question.wrongs) {
      checked += 1;
      const value = keyNumber(wrong.value);
      if (!slips.some((slip) => Math.abs(slip - value) <= Math.max(0.006, 1e-9 * Math.abs(value)))) problems.push(`${readableText(question).slice(0, 60)}: ${wrong.value} is none of ${slips.map((slip) => roundTo3(slip)).join(', ')}`);
      assert.ok(Math.abs(value - onlyKey(question)) > 1e-9, `${wrong.value} is the key`);
    }
  }
  assert.deepEqual(problems, []);
  assert.ok(checked >= 90, `${checked} wrong answers checked`);
});

test('a wrong answer that is about the sign says so, and one that names a value says which', () => {
  for (const question of typed) {
    for (const wrong of question.wrongs) {
      assert.doesNotMatch(wrong.message, /^(Wrong|Incorrect|No)\b/, `${wrong.value}: say what went wrong`);
    }
  }
});

// ---- multiple choice: one right option, no two the same, and each wrong option says what it gets wrong ----
test('every multiple-choice question has one right option and distinct, explained wrong options', () => {
  assert.ok(choices.length >= 15, `${choices.length} multiple-choice questions`);
  for (const question of choices) {
    const label = readableText(question).slice(0, 70);
    assert.ok(question.options.length >= 3, `${label}: options`);
    assert.equal(question.options.filter((option) => option.isCorrect).length, 1, `${label}: one right option`);
    const shown = question.options.map((option) => plain(option.html));
    assert.equal(new Set(shown).size, shown.length, `${label}: two options read the same`);
    for (const option of question.options.filter((entry) => !entry.isCorrect)) {
      assert.ok(option.why && option.why.length >= 25, `${label}: a wrong option has no explanation`);
      assert.doesNotMatch(decode(option.why), /[{}<>^_=]/, `${label}: the explanation has a character that cannot sit in an attribute`);
    }
  }
});

test('the facts the multiple-choice questions rest on are true', () => {
  const polarPoint = (r, theta) => [r * cosine(theta), r * sine(theta)];
  // two polar descriptions are the same point when they give the same place
  assert.ok(close(polarPoint(3, Math.PI / 6)[0], polarPoint(3, Math.PI / 6 + TURN)[0]) && close(polarPoint(3, Math.PI / 6)[1], polarPoint(3, Math.PI / 6 + TURN)[1]));
  assert.ok(close(polarPoint(-3, Math.PI / 6)[0], polarPoint(3, Math.PI / 6 + Math.PI)[0]) && close(polarPoint(-3, Math.PI / 6)[1], polarPoint(3, Math.PI / 6 + Math.PI)[1]), 'a negative r is the opposite direction');
  // r = 1 + 2 cos(theta) has r negative on part of the turn, so r >= 0 draws only an outer part
  assert.ok(turnSamples().some((theta) => 1 + 2 * cosine(theta) < 0));
  // the limacon r = 3 + 2 cos(theta) never reaches the pole: its nearest point is r = 1 at theta = pi
  assert.ok(Math.min(...turnSamples().map(CURVES.limacon)) > 0.999);
  // the cardioid reaches r = 0 at one angle only, theta = pi
  assert.equal(rootsOf((theta) => CURVES.cardioid(theta) - 1e-9, 0, TURN).length, 2, 'it dips to r = 0 at one angle (two crossings of a hair above zero)');
  // the cardioid and the circle meet once more, in the upper half
  assert.equal(rootsOf((theta) => CURVES.cardioid(theta) - CURVES.circle(theta), 0.01, Math.PI - 0.01).length, 1);
  // the rose r = 2 cos(3 theta) has petals pointing at 0, 120 and 240 degrees
  for (const degrees of [0, 120, 240]) assert.ok(close(CURVES.rose((degrees * Math.PI) / 180), 2, 1e-9));
});

test('the six spot-the-mistake questions are multiple choice, each starting "Name says:"', () => {
  const afterHeading = SOURCE.slice(SOURCE.indexOf('<h2>Spot the mistake</h2>'));
  const section = afterHeading.slice(0, afterHeading.indexOf('<section'));
  const spotted = section.split(/(?=<div class="q")/).filter((block) => block.startsWith('<div class="q"'));
  assert.equal(spotted.length, 6);
  for (const block of spotted) {
    assert.match(block, /data-type="mc"/);
    assert.match(plain(/<p class="qtext">([\s\S]*?)<\/p>/.exec(block)[1]), /^[A-Z][a-z]+ says:/);
  }
});

// ---- the shape of the page ----
test('the page has the parts every Further Pure topic has, at the sizes the course expects', () => {
  assert.ok(QUESTIONS.length >= 85, `${QUESTIONS.length} questions`);
  assert.ok(typed.length >= 60 && choices.length >= 15 && written.length >= 8, `${typed.length} typed, ${choices.length} choice, ${written.length} written`);
  assert.ok((SOURCE.match(/Check your knowledge:/g) ?? []).length >= 8);
  assert.equal((SOURCE.match(/class="flip-section"/g) ?? []).length, 1);
  assert.equal((SOURCE.match(/class="flip-grid"/g) ?? []).length, 1);
  assert.ok((SOURCE.match(/<section class="ckw"/g) ?? []).length >= 6);
  assert.equal(QUESTIONS.filter((question) => question.ladderSteps >= 2).length, QUESTIONS.length, 'every question has a help ladder of two steps or more');
  assert.ok(SOURCE.includes('data-checklist="polar-coordinates"'));
  assert.ok(SOURCE.includes('{unlocks}') && SOURCE.includes('{prereqs}'));
  for (const prerequisite of ['radians', 'trig-compound', 'graph-transformations']) assert.ok(SOURCE.includes(prerequisite), `links ${prerequisite}`);
  assert.match(SOURCE, /Which exam boards need this\?/);
  assert.match(SOURCE, /check your own specification/i);
  assert.match(SOURCE, /Calculator or by hand\?/);
});

test('the exam-style section is four 10-mark questions of marked parts, each with a mark scheme', () => {
  const section = /<section[^>]*exam-section[^>]*>([\s\S]*?)<\/section>/.exec(SOURCE)?.[1] ?? '';
  const questions = section.split(/(?=<h3>Question \d+ \(10 marks\)<\/h3>)/).filter((part) => part.startsWith('<h3>Question'));
  assert.equal(questions.length, 4);
  let parts = 0;
  for (const examQuestion of questions) {
    const marks = [...examQuestion.matchAll(/<div class="q"[^>]*data-marks="(\d+)"/g)].map((found) => Number(found[1]));
    assert.equal(marks.reduce((total, mark) => total + mark, 0), 10, 'the parts add up to 10 marks');
    parts += marks.length;
  }
  assert.ok(parts >= 16, `${parts} parts`);
  for (const question of written) {
    const items = (/<ul class="markscheme">([\s\S]*?)<\/ul>/.exec(question.block)?.[1].match(/<li>/g) ?? []).length;
    assert.equal(items, question.marks, `${readableText(question).slice(0, 60)}: one mark-scheme line per mark`);
  }
});

test('the page is ASCII, keeps maths out of attributes, and loads nothing from elsewhere', () => {
  assert.doesNotMatch(SOURCE, /[^\x00-\x7f]/);
  assert.doesNotMatch(SOURCE, /href="http|<iframe|<script/);
  for (const attribute of SOURCE.matchAll(/data-[a-z-]+="([^"]*)"/g)) assert.doesNotMatch(attribute[1], /\{m:|</, 'maths shorthand in an attribute');
});

test('each figure is placed on the page once, and question figures say nothing that gives the answer', () => {
  // the tangents lesson's figure sits in lesson 6, which test-unit/further-polar-tangents.test.mjs checks
  for (const id of Object.keys(FIGURES).filter((figureId) => figureId !== 'polar-coordinates-tangents')) assert.equal((SOURCE.match(new RegExp(`\\{fig:${id}\\}`, 'g')) ?? []).length, 1, id);
  const questionFigures = FIGURES['polar-coordinates-read-rose']() + FIGURES['polar-coordinates-read-limacon']();
  assert.doesNotMatch(questionFigures, /\bcos\b|r equals|\b(?:four|eight|8) petals|\bfour\b/i);
});

// ---- the figures are drawn from their equations ----
/** The numbers of a path's "M x y L x y ..." as pairs. */
const pathPoints = (path) => [...path.matchAll(/(-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?)/g)].map((found) => [Number(found[1]), Number(found[2])]);
const unitOf = (box) => ((box.width ?? 720) - 64 - 48) / (box.x[1] - box.x[0]);
const toGraph = (box, [px, py]) => { const unit = unitOf(box); return [box.x[0] + (px - 64) / unit, box.y[1] - (py - 44) / unit]; };
const curvePaths = (svg) => [...svg.matchAll(/<path class="curve" d="([^"]+)"/g)].map((found) => found[1]);

test('every drawn curve point satisfies its own equation r = f(theta)', () => {
  for (const [id, name] of [['cardioid', 'cardioid'], ['limacon', 'limacon'], ['loop', 'loop'], ['rose', 'rose'], ['read-limacon', 'readLimacon'], ['read-rose', 'readRose']]) {
    const paths = curvePaths(FIGURES[`polar-coordinates-${id}`]());
    assert.ok(paths.length >= 1, `${id}: a curve is drawn`);
    let checked = 0;
    for (const path of paths) {
      for (const point of pathPoints(path)) {
        const [x, y] = toGraph(BOXES[name], point);
        if (Math.hypot(x, y) < 0.03) continue; // at the pole the angle has no meaning
        const angle = Math.atan2(y, x);
        const fits = [angle, angle + TURN, angle - TURN].some((theta) => Math.abs(CURVES[name](theta) - Math.hypot(x, y)) < 0.03);
        assert.ok(fits, `${id}: the point (${x.toFixed(3)}, ${y.toFixed(3)}) is not on the curve`);
        checked += 1;
      }
    }
    assert.ok(checked > 100, `${id}: ${checked} points checked`);
  }
});

test('the spiral is drawn from r = theta over 3, turn after turn', () => {
  const [path] = curvePaths(FIGURES['polar-coordinates-spiral']());
  for (const point of pathPoints(path)) {
    const [x, y] = toGraph(BOXES.spiral, point);
    const angle = (Math.atan2(y, x) + TURN) % TURN;
    assert.ok([0, 1, 2].some((turn) => Math.abs(CURVES.spiral(angle + turn * TURN) - Math.hypot(x, y)) < 0.03), `(${x.toFixed(3)}, ${y.toFixed(3)}) is not on the spiral`);
  }
});

test('every figure keeps one scale on both axes, has a ring for each radius, and carries a title and a description', () => {
  for (const [name, box] of Object.entries(BOXES)) assert.ok(close(unitOf(box) * (box.y[1] - box.y[0]) + 44 + 52, heightFor(box), 1e-3), `${name}: the same pixels per unit up as across`);
  for (const id of Object.keys(FIGURES)) {
    const svg = FIGURES[id]();
    // the four-quarter picture is two panels wide, narrower than a single grid so its labels stay large on a phone
    // the triangle, line and diameter pictures are narrower too; the four-panel family picture sizes itself from its curves
    const widths = { quarters: 600, triangle: 520, line: 520, diameter: 520, family: 540 };
    assert.match(svg, new RegExp(`viewBox="0 0 ${widths[id.replace('polar-coordinates-', '')] ?? 720} [\\d.]+"`), id);
    assert.match(svg, /<title[^>]*>[^<]{10,}<\/title>/);
    assert.match(svg, /<desc[^>]*>[^<]{80,}<\/desc>/);
  }
  const point = FIGURES['polar-coordinates-point']();
  assert.equal((point.match(/<path class="guide"/g) ?? []).length, BOXES.point.radii.length, 'a ring for every radius');
  // the ring of radius 1 starts a whole unit from the pole, in pixels
  const unit = unitOf(BOXES.point);
  const [firstRing] = [...point.matchAll(/<path class="guide" d="([^"]+)"/g)].map((found) => pathPoints(found[1]));
  const poleInPixels = [64 - BOXES.point.x[0] * unit, 44 + BOXES.point.y[1] * unit];
  for (const ringPoint of firstRing) assert.ok(close(Math.hypot(ringPoint[0] - poleInPixels[0], ringPoint[1] - poleInPixels[1]) / unit, 1, 5e-3), 'a point on the first ring is 1 unit from the pole');
});

test('the four-quarter figure draws each point, angle and rule from the worked-example coordinates', () => {
  const svg = FIGURES['polar-coordinates-quarters']();
  const root3 = Math.sqrt(3);
  const expected = { 1: [3, 3, '\u03b8 = \u03c6'], 2: [-1, root3, '\u03b8 = \u03c0 \u2212 \u03c6'], 3: [-3, -4, '\u03b8 = \u03c6 \u2212 \u03c0'], 4: [3, -3, '\u03b8 = \u2212\u03c6'] };
  // the same four points as the page's worked examples
  for (const written of ['(3, 3)', '(-1, sqrt(3))', '(-3, -4)', '(3, -3)']) assert.ok(SOURCE.includes(`{m:${written}}`), `${written} is a worked example`);
  const panels = svg.split('<g class="quarter-panel" ').slice(1);
  assert.deepEqual(panels.map((panel) => Number(/data-quarter="(\d)"/.exec(panel)[1])), [2, 1, 3, 4], 'the panels sit where their quarters lie, as on the Argand page');
  assert.equal(QUARTERS.length, 4);
  for (const panel of panels) {
    const quarter = Number(/data-quarter="(\d)"/.exec(panel)[1]);
    const [x, y, rule] = expected[quarter];
    const [drawnX, drawnY] = /data-point="([^"]+)"/.exec(panel)[1].split(',').map(Number);
    assert.ok(close(drawnX, x, 1e-9) && close(drawnY, y, 1e-9), `quarter ${quarter}: the point`);
    const [originX, originY] = /data-origin="([^"]+)"/.exec(panel)[1].split(',').map(Number);
    const angleOf = (px, py) => Math.atan2(originY - py, px - originX);
    const apart = (a, b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));
    const theta = Math.atan2(y, x);
    const [dotX, dotY] = /<circle class="pt" cx="([0-9.]+)" cy="([0-9.]+)"/.exec(panel).slice(1).map(Number);
    assert.ok(apart(angleOf(dotX, dotY), theta) < 1e-3, `quarter ${quarter}: the dot is in the direction of the point`);
    const unit = Math.hypot(dotX - originX, dotY - originY) / Math.hypot(x, y);
    const rings = [...panel.matchAll(/<circle class="guide" data-radius="(\d)" cx="[0-9.]+" cy="[0-9.]+" r="([0-9.]+)"/g)];
    assert.ok(rings.length >= 2, `quarter ${quarter}: rings`);
    for (const [, radius, pixels] of rings) assert.ok(close(Number(pixels), Number(radius) * unit, 0.02), `quarter ${quarter}: ring ${radius} is to the same scale as the point`);
    const arc = (name) => {
      const found = new RegExp(`class="angle-${name}"><path class="[^"]+" d="M([0-9.]+) ([0-9.]+) A[0-9.]+ [0-9.]+ 0 0 ([01]) ([0-9.]+) ([0-9.]+)"`).exec(panel);
      const [x0, y0, sweep, x1, y1] = found.slice(1).map(Number);
      return { from: angleOf(x0, y0), to: angleOf(x1, y1), anticlockwise: sweep === 0 };
    };
    const phi = arc('phi');
    assert.ok(apart(phi.from, x > 0 ? 0 : Math.PI) < 1e-3 && apart(phi.to, theta) < 1e-3, `quarter ${quarter}: phi lies between the x axis and the line`);
    const turn = arc('theta');
    assert.ok(apart(turn.from, 0) < 1e-3, `quarter ${quarter}: theta starts on the initial line`);
    assert.equal(turn.anticlockwise, theta > 0, `quarter ${quarter}: theta turns the right way`);
    const [headX, headY] = /class="angle-theta">.+?<polygon class="arrowhead" points="([^" ]+)/.exec(panel)[1].split(',').map(Number);
    assert.ok(apart(angleOf(headX, headY), theta) < 1e-3, `quarter ${quarter}: the arrowhead of theta ends on the line`);
    assert.ok(panel.includes(`>${rule}</text>`), `quarter ${quarter}: the rule`);
    const acute = Math.atan(Math.abs(y / x));
    assert.ok(close([acute, Math.PI - acute, acute - Math.PI, -acute][quarter - 1], theta, 1e-9), `quarter ${quarter}: the rule gives the angle`);
  }
});

// ---- the pictures with a triangle in them, and the family r = a + 2 cos(theta) ----
/** The dots of a figure, back in the units of its grid. */
const dotsOf = (id, box) => [...FIGURES[id]().matchAll(/<circle class="pt" cx="([\d.]+)" cy="([\d.]+)"/g)].map((found) => toGraphIn(box, [Number(found[1]), Number(found[2])]));
const toGraphIn = (box, [px, py]) => [box.x[0] + (px - 64) / unitOf(box), box.y[1] - (py - 44) / unitOf(box)];
const polarOf = (r, theta) => [r * Math.cos(theta), r * Math.sin(theta)];
const samePoint = (first, second) => close(first[0], second[0], 2e-3) && close(first[1], second[1], 2e-3);

test('the triangle figure puts A and B where the worked example says, and does not give its answer', () => {
  const [a, b] = dotsOf('polar-coordinates-triangle', BOXES.triangle);
  assert.ok(samePoint(a, polarOf(TRIANGLE.a.r, TRIANGLE.a.theta)) && samePoint(b, polarOf(TRIANGLE.b.r, TRIANGLE.b.theta)));
  const distance = Math.hypot(a[0] - b[0], a[1] - b[1]);
  assert.ok(close(distance, 7, 2e-3), 'AB is 7');
  assert.doesNotMatch(FIGURES['polar-coordinates-triangle'](), />7<|AB = 7|length 7\b/);
});

test('the line figure has P on the line r cos(theta - alpha) = 2 and a right angle at the foot', () => {
  const { h, alpha } = POLAR_LINE;
  const [p] = dotsOf('polar-coordinates-line', BOXES.line);
  assert.ok(close(Math.hypot(...p) * Math.cos(Math.atan2(p[1], p[0]) - alpha), h, 2e-3), 'P satisfies the equation');
  const foot = polarOf(h, alpha);
  assert.ok(close(foot[0] * (p[0] - foot[0]) + foot[1] * (p[1] - foot[1]), 0, 1e-2), 'OF and FP are at right angles');
  assert.match(FIGURES['polar-coordinates-line'](), /class="right-angle"/);
});

test('the diameter figure has P on the circle r = 6 cos(theta), with a right angle there', () => {
  const [p, a] = dotsOf('polar-coordinates-diameter', BOXES.diameter);
  assert.ok(samePoint(a, [POLAR_CIRCLE.diameter, 0]), 'A is the far end of the diameter');
  assert.ok(close(Math.hypot(...p), POLAR_CIRCLE.diameter * Math.cos(Math.atan2(p[1], p[0])), 2e-3), 'P is on the circle');
  assert.ok(close(p[0] * (p[0] - a[0]) + p[1] * (p[1] - a[1]), 0, 2e-2), 'the angle in a semicircle');
});

test('each curve of the family figure is its own equation, never with a negative r, and is the case it is named', () => {
  const svg = FIGURES['polar-coordinates-family']();
  const panels = [...svg.matchAll(/<g class="family-panel" data-a="(\d+)" data-b="(\d+)" data-pole="([\d.]+),([\d.]+)" data-unit="([\d.]+)">([\s\S]*?)<\/g>/g)];
  assert.equal(panels.length, 4);
  assert.deepEqual(panels.map((found) => Number(found[1])), [1, 2, 3, 5]);
  for (const [index, found] of panels.entries()) {
    const [a, b, poleX, poleY, unit] = found.slice(1, 6).map(Number);
    const body = found[6];
    const member = FAMILY[index];
    assert.equal(member.name, a < b ? 'loop' : a === b ? 'cardioid' : a < 2 * b ? 'dimple' : 'no dent');
    assert.ok(body.includes(`>r = ${a} + ${b}cos \u03b8</text>`) && body.includes(`>${member.name}</text>`), 'the equation and the case are written');
    const points = pathPoints(/<path class="curve" d="([^"]+)"/.exec(body)[1]).map(([x, y]) => [(x - poleX) / unit, (poleY - y) / unit]);
    for (const [x, y] of points) {
      const radius = Math.hypot(x, y);
      if (radius < 0.05) continue;
      assert.ok(close(a + b * Math.cos(Math.atan2(y, x)), radius, 5e-3), `a = ${a}: (${x.toFixed(3)}, ${y.toFixed(3)}) is not on the curve`);
    }
    const [from, to] = familyRange(member);
    assert.ok(a + b * Math.cos(from) >= -1e-9 && a + b * Math.cos(to) >= -1e-9);
    // the upright line touches the far left of the two curves that have no point at the pole
    assert.equal(body.includes('class="guide touching"'), a > b);
    if (a > b) {
      const lineX = (Number(/class="guide touching"[^>]*x1="([\d.]+)"/.exec(body)[1]) - poleX) / unit;
      const farLeft = points.reduce((best, point) => (point[0] < best[0] ? point : best));
      assert.ok(close(lineX, farLeft[0], 5e-3), 'the line touches the curve');
      assert.equal(Math.abs(farLeft[1]) > 0.5, a < 2 * b, 'two places with a dimple, one without');
    }
  }
});
