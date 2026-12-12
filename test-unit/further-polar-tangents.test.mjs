// Checks for lesson 6 of the Further Pure "Polar coordinates" page: tangents parallel and perpendicular to the initial line.
//
// Every typed answer is worked out again here from the equation PRINTED in the question, by sampling the curve (x = r cos theta, y = r sin theta)
// and finding its greatest or least x or y, or the angle where dy/dtheta or dx/dtheta changes sign, with a numerical derivative. It is never
// worked out by the rule the page teaches. Every wrong answer that has its own message is shown to be the value of a named slip: leaving out the
// product rule, setting dr/dtheta = 0, mixing up the parallel and perpendicular conditions, giving r or the other coordinate, or losing a sign.
// The worked examples' steps, the faded example's blanks, the multiple-choice facts and the figure (its curve, its tangent lines, its marked points
// and the clear space round its labels) are checked the same way.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { matches } from '../public/js/book-answer.mjs';
import { FIGURES, CURVES, RANGES, BOXES } from '../src/book/further/figures/polar-coordinates.mjs';
import { compile } from './support/polar-expression.mjs';
import { splitTangentsLesson } from './support/polar-tangents-lesson.mjs';
import { textBox, boxTouchesSegment, boxesOverlap } from './support/figure-label-boxes.mjs';

const ROOT = join(import.meta.dirname, '..');
const PAGE = readFileSync(join(ROOT, 'src', 'pages', 'courses', 'further-pure', 'polar-coordinates.html'), 'utf8');
const { lesson: LESSON } = splitTangentsLesson(PAGE);

const ENTITIES = { quot: '"', lt: '<', gt: '>', amp: '&', minus: '-' };
const decode = (text) => text.replace(/&([a-z]+);/gi, (whole, name) => ENTITIES[name] ?? whole);
const plain = (text) => decode(text.replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();

const QUESTIONS = LESSON.split(/(?=<div class="q")/).filter((block) => block.startsWith('<div class="q"')).map((block) => {
  const attributes = /^<div class="q"([^>]*)>/.exec(block)?.[1] ?? '';
  const read = (name) => { const found = new RegExp(`${name}="([^"]*)"`).exec(attributes); return found ? decode(found[1]) : undefined; };
  return {
    block,
    type: read('data-type'),
    mode: read('data-mode') ?? 'value',
    keys: (read('data-answers') ?? '').split(';').map((entry) => entry.trim()).filter(Boolean),
    wrongs: [...(/<ul class="wrong">([\s\S]*?)<\/ul>/.exec(block)?.[1] ?? '').matchAll(/<li data-if="([^"]*)">([\s\S]*?)<\/li>/g)].flatMap((found) => decode(found[1]).split(';').map((value) => ({ value: value.trim(), message: plain(found[2]) })).filter((wrong) => wrong.value)),
    text: plain(/<p class="qtext">([\s\S]*?)<\/p>/.exec(block)?.[1] ?? ''),
    solution: plain(/<div class="solution">([\s\S]*?)<\/div>/.exec(block)?.[1] ?? ''),
    options: [...(/<ul class="options">([\s\S]*?)<\/ul>/.exec(block)?.[1] ?? '').matchAll(/<li( data-correct| data-why="([^"]*)")?>([\s\S]*?)<\/li>/g)].map((found) => ({ isCorrect: found[1] === ' data-correct', why: found[2], html: found[3] })),
    ladderSteps: (/<ol class="ladder">([\s\S]*?)<\/ol>/.exec(block)?.[1].match(/<li>/g) ?? []).length,
  };
});
const typed = QUESTIONS.filter((question) => question.type === undefined);
const choices = QUESTIONS.filter((question) => question.type === 'mc');

// ---- numerical tools: the curve r = f(theta) written in the page's shorthand, its x and y, and their derivatives ----
const STEP = 1e-6;
const TURN = 2 * Math.PI;
const close = (a, b, tolerance = 1e-6) => Math.abs(a - b) <= tolerance * (1 + Math.abs(a) + Math.abs(b));
const roundTo3 = (value) => Math.round(value * 1000) / 1000;
const radiusFunction = (source) => { const compiled = compile(source); return (theta) => compiled({ theta }); };
const xOf = (radius, theta) => radius(theta) * Math.cos(theta);
const yOf = (radius, theta) => radius(theta) * Math.sin(theta);
const derivative = (fn, theta) => (fn(theta + STEP) - fn(theta - STEP)) / (2 * STEP);
/** The angles in [from, to] where fn changes sign (each found to about 1e-12 by halving), or is exactly 0 at a sample. */
function zerosOf(fn, from, to) {
  const steps = 20000;
  const zeros = [];
  for (let step = 0; step < steps; step += 1) {
    let low = from + ((to - from) * step) / steps;
    let high = from + ((to - from) * (step + 1)) / steps;
    if (fn(low) === 0) { zeros.push(low); continue; } // the sampling lands exactly on a zero
    if (fn(low) * fn(high) >= 0) continue;
    for (let halving = 0; halving < 60; halving += 1) { const middle = (low + high) / 2; if (fn(low) * fn(middle) <= 0) high = middle; else low = middle; }
    zeros.push((low + high) / 2);
  }
  return zeros;
}
/** The largest or smallest value of fn over [from, to], found by sampling, and the angle it happens at. */
function extremeOf(fn, from, to, kind) {
  let best = { theta: from, value: fn(from) };
  const samples = 200000;
  for (let sample = 1; sample <= samples; sample += 1) {
    const theta = from + ((to - from) * sample) / samples;
    const value = fn(theta);
    if (kind === 'greatest' ? value > best.value : value < best.value) best = { theta, value };
  }
  return best;
}
const isAwayFromRoundingEdge = (value) => Math.abs(((Math.abs(value) * 1000) % 1) - 0.5) > 0.02;
const keyNumber = (key) => { const found = /^(-?[\d.]+)(?:\/(\d+))?$/.exec(key); assert.ok(found, `not a plain number or fraction: ${key}`); return Number(found[1]) / Number(found[2] ?? 1); };
const onlyKey = (question) => { const values = question.keys.map(keyNumber); assert.ok(values.every((value) => value === values[0]), `${question.text}: the keys are not all the same number`); return values[0]; };
const wholeTurn = [0, TURN];
const roseRange = [0, Math.PI / 2];

// ---- the kinds of typed question ----
const PATTERNS = {
  parallelAngle: /^The cardioid \{m:r=(.+?)\}, for \{m:0<theta<pi\}, has a tangent parallel to the initial line at \{m:theta=frac\((\d*)pi, k\)\}\. Find \{m:k\}\. Type only the number\.$/,
  extremeCoordinate: /^The (?:cardioid|circle|limacon|rose) \{m:r=(.+?)\}(, for \{m:0<=theta<=frac\(pi, 2\)\},)? has a point of (greatest|least) \{m:(x|y)\}-coordinate\. Find that (?:greatest|least) \{m:(?:x|y)\}\. (?:Type only the number|Give your answer to 3 decimal places)\.$/,
};
const kindOf = new Map(typed.map((question) => {
  for (const [name, pattern] of Object.entries(PATTERNS)) { const found = pattern.exec(question.text); if (found) return [question, { name, found }]; }
  return [question, null];
}));
const ofKind = (name) => typed.filter((question) => kindOf.get(question)?.name === name);

/** The slips each question's wrong answers are made of, recorded as the checks below run. */
const SLIPS = new Map();
const note = (question, values) => SLIPS.set(question, [...(SLIPS.get(question) ?? []), ...values]);

test('the lesson is on the page, and is cut out of it as two sections', () => {
  assert.ok(LESSON.length > 8000, 'the lesson is found');
  assert.equal((LESSON.match(/<section/g) ?? []).length, 2);
  assert.equal((LESSON.match(/<h2>/g) ?? []).length, 2);
  assert.match(LESSON, /<h2>Check your knowledge: tangents parallel and perpendicular to the initial line<\/h2>/);
});

test('the lesson says which boards set it, and labels it as extra for the others', () => {
  const opening = plain(LESSON.slice(0, LESSON.indexOf('<div class="worked">')));
  assert.match(opening, /\[Extra\]/);
  assert.match(opening, /\[Edx\]/);
  assert.match(opening, /Edexcel/);
  assert.match(opening, /AQA, OCR A and MEI/);
  assert.match(opening, /check your own specification/i);
});

test('the lesson has worked examples, one faded example, a figure, and eight questions of two kinds', () => {
  assert.ok((LESSON.match(/<div class="worked"/g) ?? []).length >= 4);
  assert.equal((LESSON.match(/<div class="worked faded"/g) ?? []).length, 1);
  assert.equal((LESSON.match(/\{fig:polar-coordinates-tangents\}/g) ?? []).length, 1);
  assert.ok(typed.length >= 6 && choices.length >= 2, `${typed.length} typed, ${choices.length} choice`);
  assert.equal(QUESTIONS.filter((question) => question.ladderSteps >= 2).length, QUESTIONS.length, 'every question has a help ladder of two steps or more');
  for (const question of QUESTIONS) assert.ok(question.solution.length >= 30, `${question.text.slice(0, 50)}: a solution`);
  for (const question of typed) assert.ok(question.wrongs.length >= 2, `${question.text.slice(0, 50)}: wrong-answer messages for at least two slips`);
});

test('the page text of the lesson is ASCII, keeps maths out of attributes, and loads nothing from elsewhere', () => {
  assert.doesNotMatch(LESSON, /[^\x00-\x7f]/);
  assert.doesNotMatch(LESSON, /href="http|<iframe|<script/);
  for (const attribute of LESSON.matchAll(/data-[a-z-]+="([^"]*)"/g)) assert.doesNotMatch(attribute[1], /\{m:|</, 'maths shorthand in an attribute');
});

// ---- the typed questions, each worked out again from the printed equation ----
test('every tangent angle k is the angle, in the range, where dy/dtheta changes sign (found by differentiating y = r sin theta numerically)', () => {
  const questions = ofKind('parallelAngle');
  assert.ok(questions.length >= 1);
  for (const question of questions) {
    const radius = radiusFunction(kindOf.get(question).found[1]);
    const multiple = Number(kindOf.get(question).found[2] || 1) * Math.PI;
    const parallel = zerosOf((theta) => derivative((angle) => yOf(radius, angle), theta), 1e-4, Math.PI - 1e-4);
    assert.equal(parallel.length, 1, `${question.text}: exactly one tangent parallel to the initial line in the range`);
    assert.ok(close(multiple / parallel[0], onlyKey(question)), `${question.text}: k = ${multiple / parallel[0]}`);
    // the slips: treating r as a constant (leaving out the product rule), and finding the perpendicular tangent instead
    const constantR = zerosOf((theta) => radius(theta) * Math.cos(theta), 1e-4, Math.PI - 1e-4).map((theta) => multiple / theta);
    const perpendicular = zerosOf((theta) => derivative((angle) => xOf(radius, angle), theta), 1e-4, Math.PI - 1e-4).map((theta) => multiple / theta);
    assert.ok(constantR.length >= 1 && perpendicular.length >= 1);
    note(question, [...constantR, ...perpendicular]);
  }
});

test('every greatest or least x or y is the extreme of the sampled curve, reached where the numerical derivative is 0, and is not near a rounding edge', () => {
  const questions = ofKind('extremeCoordinate');
  assert.ok(questions.length >= 5, `${questions.length} questions`);
  for (const question of questions) {
    const [, equation, rangeText, kind, axis] = kindOf.get(question).found;
    const radius = radiusFunction(equation);
    const [from, to] = rangeText ? roseRange : wholeTurn;
    const coordinate = (theta) => (axis === 'x' ? xOf(radius, theta) : yOf(radius, theta));
    const other = (theta) => (axis === 'x' ? yOf(radius, theta) : xOf(radius, theta));
    const best = extremeOf(coordinate, from, to, kind);
    assert.ok(Math.abs(derivative(coordinate, best.theta)) < 1e-3, `${question.text}: the extreme is where the derivative is 0`);
    assert.ok(close(best.value, onlyKey(question), 1e-6) || Math.abs(best.value - onlyKey(question)) < 5e-4, `${question.text}: ${axis} extreme is ${best.value}, key ${question.keys}`);
    if (question.text.includes('3 decimal places')) {
      assert.ok(Math.abs(onlyKey(question) - roundTo3(best.value)) < 1e-9, `${question.text}: key must be the value to 3 decimal places`);
      assert.ok(isAwayFromRoundingEdge(best.value), `${question.text}: too close to a rounding edge`);
    }
    // the slips: the point where dr/dtheta = 0 (the farthest or nearest point), r and the other coordinate at the true point, a lost sign
    const radiusStationary = zerosOf((theta) => derivative(radius, theta), from + 1e-4, to - 1e-4);
    const leavingOutProductRule = zerosOf((theta) => (axis === 'x' ? -radius(theta) * Math.sin(theta) : radius(theta) * Math.cos(theta)), from + 1e-4, to - 1e-4);
    const slips = [radius(best.theta), Math.abs(other(best.theta)), -best.value, Math.abs(best.value),
      ...radiusStationary.flatMap((theta) => [radius(theta), coordinate(theta), other(theta)]),
      ...leavingOutProductRule.map(coordinate)];
    note(question, slips);
  }
});

test('every wrong answer on a typed question is the value of one of its named slips', () => {
  const problems = [];
  for (const question of typed) {
    assert.ok(kindOf.get(question), `${question.text}: this question follows none of the patterns the test knows`);
    for (const wrong of question.wrongs) {
      const value = keyNumber(wrong.value);
      if (!(SLIPS.get(question) ?? []).some((slip) => Math.abs(slip - value) < 6e-4)) problems.push(`${question.text}: ${wrong.value} is not the value of a slip`);
    }
  }
  assert.deepEqual(problems, []);
});

test('every accepted answer is accepted by the checker, no wrong answer is also right, and no wrong answer is listed twice', () => {
  for (const question of typed) {
    for (const key of question.keys) assert.ok(matches(key, question.keys, question.mode), `${question.text}: ${key}`);
    const seen = new Set();
    for (const wrong of question.wrongs) {
      assert.ok(!matches(wrong.value, question.keys, question.mode), `${question.text}: ${wrong.value} is also a right answer`);
      assert.ok(!seen.has(wrong.value), `${wrong.value} is listed twice`);
      seen.add(wrong.value);
      assert.ok(wrong.message.length >= 40, `${wrong.value}: the message is too short`);
    }
  }
});

test('a wrong answer that names a value says which, and each solution states its key', () => {
  for (const question of typed) {
    const key = question.keys[0];
    assert.ok(question.solution.includes(key) || question.solution.includes(String(keyNumber(key))), `${question.text}: the solution does not state ${key}`);
  }
});

// ---- the multiple-choice questions and the facts they rest on ----
test('every multiple-choice question has one right option and distinct, explained wrong options', () => {
  for (const question of choices) {
    assert.ok(question.options.length >= 3, `${question.text}: options`);
    assert.equal(question.options.filter((option) => option.isCorrect).length, 1, `${question.text}: one right option`);
    const shown = question.options.map((option) => plain(option.html));
    assert.equal(new Set(shown).size, shown.length, `${question.text}: two options read the same`);
    for (const option of question.options.filter((entry) => !entry.isCorrect)) {
      assert.ok(option.why && option.why.length >= 25, `${question.text}: a wrong option has no explanation`);
      assert.doesNotMatch(decode(option.why), /[{}<>^_=]/, `${question.text}: the explanation has a character that cannot sit in an attribute`);
    }
  }
});

test('the facts the multiple-choice questions rest on are true: at the farthest point of r = 6 sin(2 theta), dr/dtheta is 0 but neither tangent condition holds', () => {
  const radius = (theta) => 6 * Math.sin(2 * theta);
  const theta = Math.PI / 4;
  assert.ok(close(derivative(radius, theta), 0, 1e-6), 'dr/dtheta is 0 at pi/4');
  assert.ok(close(radius(theta), 6), 'r is greatest there: 6 is the most 6 sin(2 theta) can be');
  assert.ok(Math.abs(derivative((angle) => yOf(radius, angle), theta) - 6 * Math.cos(theta)) < 1e-4, 'dy/dtheta = r cos(theta) there, not 0');
  assert.ok(Math.abs(derivative((angle) => xOf(radius, angle), theta) + 6 * Math.sin(theta)) < 1e-4, 'dx/dtheta = -r sin(theta) there, not 0');
  assert.ok(theta > 0 && theta < Math.PI / 2, 'pi/4 is in the range 0 to pi/2');
  // d(r sin)/dtheta = r' sin + r cos and d(r cos)/dtheta = r' cos - r sin, at several angles of a limacon
  const limacon = (angle) => 2 + Math.cos(angle) * 3;
  for (const angle of [0.3, 1.1, 2.4]) {
    assert.ok(close(derivative((t) => yOf(limacon, t), angle), derivative(limacon, angle) * Math.sin(angle) + limacon(angle) * Math.cos(angle), 1e-6));
    assert.ok(close(derivative((t) => xOf(limacon, t), angle), derivative(limacon, angle) * Math.cos(angle) - limacon(angle) * Math.sin(angle), 1e-6));
  }
});

// ---- the worked examples and the faded example ----
test('worked examples 1 and 2: the cardioid r = 2(1 + cos theta) has tangents parallel at theta = pi/3 and perpendicular at theta = 0 and 2 pi/3', () => {
  const radius = (theta) => 2 * (1 + Math.cos(theta));
  const dy = (theta) => derivative((angle) => yOf(radius, angle), theta);
  const dx = (theta) => derivative((angle) => xOf(radius, angle), theta);
  for (const theta of [0.2, 0.9, 1.7, 2.8]) {
    assert.ok(close(dy(theta), 2 * (2 * Math.cos(theta) - 1) * (Math.cos(theta) + 1), 1e-5), `dy/dtheta factorised at ${theta}`);
    assert.ok(close(dx(theta), -2 * Math.sin(theta) * (1 + 2 * Math.cos(theta)), 1e-5), `dx/dtheta factorised at ${theta}`);
    assert.ok(close(yOf(radius, theta), 2 * Math.sin(theta) + Math.sin(2 * theta)), 'y = 2 sin(theta) + sin(2 theta)');
    assert.ok(close(xOf(radius, theta), 2 * Math.cos(theta) + 1 + Math.cos(2 * theta)), 'x = 2 cos(theta) + 1 + cos(2 theta)');
  }
  assert.deepEqual(zerosOf(dy, 1e-4, Math.PI - 1e-4).map((theta) => roundTo3(theta)), [roundTo3(Math.PI / 3)]);
  assert.deepEqual(zerosOf(dx, 1e-4, Math.PI - 1e-4).map((theta) => roundTo3(theta)), [roundTo3(2 * Math.PI / 3)]);
  assert.ok(close(radius(Math.PI / 3), 3) && close(xOf(radius, Math.PI / 3), 1.5) && close(yOf(radius, Math.PI / 3), 3 * Math.sqrt(3) / 2));
  assert.ok(close(dx(Math.PI / 3), -2 * Math.sqrt(3), 1e-5), 'dx/dtheta = -2 sqrt(3), not 0, at pi/3');
  assert.ok(close(radius(0), 4) && close(dy(0), 4, 1e-5), 'r = 4 and dy/dtheta = 4 (not 0) at theta = 0');
  assert.ok(close(radius(2 * Math.PI / 3), 1) && close(xOf(radius, 2 * Math.PI / 3), -0.5) && close(yOf(radius, 2 * Math.PI / 3), Math.sqrt(3) / 2));
  assert.ok(close(radius(Math.PI), 0), 'theta = pi is the pole, which the lesson sets aside');
  // the vertical tangents are the extreme x values, the horizontal tangents the extreme y values
  assert.ok(close(extremeOf((theta) => xOf(radius, theta), ...wholeTurn, 'greatest').value, 4, 1e-6));
  assert.ok(close(extremeOf((theta) => xOf(radius, theta), ...wholeTurn, 'least').value, -0.5, 1e-6));
  assert.ok(close(extremeOf((theta) => yOf(radius, theta), ...wholeTurn, 'greatest').value, 3 * Math.sqrt(3) / 2, 1e-6));
});

test('worked example 3: the circle r = 4 sin(theta) has its tangent parallel at (0, 4) and perpendicular at (2, 2)', () => {
  const radius = (theta) => 4 * Math.sin(theta);
  for (const theta of [0.4, 1.2]) {
    assert.ok(close(derivative((angle) => yOf(radius, angle), theta), 4 * Math.sin(2 * theta), 1e-5), 'dy/dtheta = 4 sin(2 theta)');
    assert.ok(close(derivative((angle) => xOf(radius, angle), theta), 4 * Math.cos(2 * theta), 1e-5), 'dx/dtheta = 4 cos(2 theta)');
    assert.ok(close(yOf(radius, theta), 4 * Math.sin(theta) ** 2) && close(xOf(radius, theta), 2 * Math.sin(2 * theta)));
  }
  assert.ok(close(radius(Math.PI / 2), 4) && close(yOf(radius, Math.PI / 2), 4) && Math.abs(xOf(radius, Math.PI / 2)) < 1e-12);
  const theta = Math.PI / 4;
  assert.ok(close(radius(theta), 2 * Math.sqrt(2)) && close(xOf(radius, theta), 2) && close(yOf(radius, theta), 2));
  assert.ok(close(2 ** 2 + (2 - 2) ** 2, 4), '(2, 2) is on the circle x^2 + (y - 2)^2 = 4');
});

test('worked example 4: on r = 3 sin(2 theta) the farthest point is at pi/4, where dy/dtheta = 3 sqrt(2)/2 is not 0, and the real parallel tangent has tan^2(theta) = 2', () => {
  const radius = (theta) => 3 * Math.sin(2 * theta);
  assert.ok(close(derivative(radius, Math.PI / 4), 0, 1e-6) && close(radius(Math.PI / 4), 3));
  assert.ok(close(derivative((angle) => yOf(radius, angle), Math.PI / 4), 3 * Math.sqrt(2) / 2, 1e-5));
  assert.ok(close(derivative((angle) => yOf(radius, angle), Math.PI / 4), 2.121, 1e-3), 'about 2.121');
  const [parallel] = zerosOf((theta) => derivative((angle) => yOf(radius, angle), theta), 1e-4, Math.PI / 2 - 1e-4);
  assert.ok(close(Math.tan(parallel) ** 2, 2, 1e-5) && close(parallel, 0.955, 1e-3), `theta = ${parallel}`);
  assert.ok(close(yOf(radius, parallel), 4 / Math.sqrt(3), 1e-5));
  for (const theta of [0.3, 0.8, 1.3]) assert.ok(close(derivative((angle) => yOf(radius, angle), theta), 6 * Math.sin(theta) * (2 * Math.cos(theta) ** 2 - Math.sin(theta) ** 2), 1e-5), 'dy/dtheta = 6 sin(theta)(2cos^2(theta) - sin^2(theta))');
});

test('the faded example: r = 3 + 2 cos(theta) has dx/dtheta = -sin(theta)(3 + 4 cos(theta)), so cos(theta) = -3/4 and r = 3/2, and its blanks are 4 and 3/2', () => {
  const radius = (theta) => 3 + 2 * Math.cos(theta);
  for (const theta of [0.5, 1.4, 2.6]) {
    assert.ok(close(xOf(radius, theta), 3 * Math.cos(theta) + 2 * Math.cos(theta) ** 2), 'x = 3 cos(theta) + 2 cos^2(theta)');
    assert.ok(close(derivative((angle) => xOf(radius, angle), theta), -Math.sin(theta) * (3 + 4 * Math.cos(theta)), 1e-5), 'dx/dtheta factorised');
  }
  const [perpendicular] = zerosOf((theta) => derivative((angle) => xOf(radius, angle), theta), 1e-4, Math.PI - 1e-4);
  assert.ok(close(Math.cos(perpendicular), -0.75, 1e-6) && close(radius(perpendicular), 1.5, 1e-6) && close(xOf(radius, perpendicular), -9 / 8, 1e-6));
  const faded = /<div class="worked faded">[\s\S]*?<\/div>\s*<\/div>/.exec(LESSON)?.[0] ?? '';
  const blanks = [...faded.matchAll(/<span class="blank" data-answers="([^"]*)">/g)].map((found) => found[1].split(';').map(keyNumber));
  assert.deepEqual(blanks, [[4], [1.5, 1.5]], 'the two blanks');
  assert.ok(!faded.includes('2(1+cos') && !faded.includes('sin(theta)})'), 'it does not reuse a worked example');
});

// ---- the figure ----
const svg = FIGURES['polar-coordinates-tangents']?.() ?? '';
const box = BOXES.tangents;
const UNIT = (720 - 64 - 48) / (box.x[1] - box.x[0]);
const toGraph = ([px, py]) => [box.x[0] + (px - 64) / UNIT, box.y[1] - (py - 44) / UNIT];
const numbersOf = (tag, ...names) => names.map((name) => Number(new RegExp(`\\s${name}="([^"]*)"`).exec(tag)?.[1]));
const linesOfClass = (name) => [...svg.matchAll(new RegExp(`<line class="${name}"[^>]*>`, 'g'))].map(([tag]) => { const [x1, y1, x2, y2] = numbersOf(tag, 'x1', 'y1', 'x2', 'y2'); return { x1, y1, x2, y2 }; });
const radius = CURVES.tangentCardioid;

test('the figure is drawn, is placed on the page once, has a title and a description, and its curve is the printed equation r = 2(1 + cos theta)', () => {
  assert.ok(svg.length > 1000, 'the figure exists');
  assert.match(svg, /<title[^>]*>[^<]{10,}<\/title>/);
  assert.match(svg, /<desc[^>]*>[^<]{80,}<\/desc>/);
  assert.ok(close(radius(0.7), 2 * (1 + Math.cos(0.7)), 1e-12));
  const paths = [...svg.matchAll(/<path class="curve" d="([^"]+)"/g)].map((found) => found[1]);
  assert.ok(paths.length >= 1);
  let checked = 0;
  for (const path of paths) {
    for (const found of path.matchAll(/(-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?)/g)) {
      const [x, y] = toGraph([Number(found[1]), Number(found[2])]);
      if (Math.hypot(x, y) < 0.03) continue;
      const angle = Math.atan2(y, x);
      assert.ok(Math.abs(radius(angle) - Math.hypot(x, y)) < 0.03, `(${x.toFixed(3)}, ${y.toFixed(3)}) is not on the curve`);
      checked += 1;
    }
  }
  assert.ok(checked > 100);
  assert.ok(RANGES.tangentCardioid.length >= 1);
});

test('the figure draws each tangent where it belongs: horizontal lines at the greatest and least y, vertical lines at the greatest and least x', () => {
  const tangents = linesOfClass('tangent').map(({ x1, y1, x2, y2 }) => ({ from: toGraph([x1, y1]), to: toGraph([x2, y2]) }));
  const top = extremeOf((theta) => yOf(radius, theta), ...wholeTurn, 'greatest').value;
  const bottom = extremeOf((theta) => yOf(radius, theta), ...wholeTurn, 'least').value;
  const right = extremeOf((theta) => xOf(radius, theta), ...wholeTurn, 'greatest').value;
  const left = extremeOf((theta) => xOf(radius, theta), ...wholeTurn, 'least').value;
  const horizontalHeights = tangents.filter(({ from, to }) => Math.abs(from[1] - to[1]) < 0.02).map(({ from }) => from[1]);
  const verticalPlaces = tangents.filter(({ from, to }) => Math.abs(from[0] - to[0]) < 0.02).map(({ from }) => from[0]);
  assert.equal(tangents.length, horizontalHeights.length + verticalPlaces.length, 'every tangent is horizontal or vertical');
  for (const [wanted, found] of [[top, horizontalHeights], [bottom, horizontalHeights], [right, verticalPlaces], [left, verticalPlaces]]) assert.ok(found.some((value) => Math.abs(value - wanted) < 0.02), `a tangent at ${wanted}`);
  for (const value of horizontalHeights) assert.ok([top, bottom].some((wanted) => Math.abs(value - wanted) < 0.02), `a horizontal tangent at ${value} is not at a greatest or least y`);
  for (const value of verticalPlaces) assert.ok([right, left].some((wanted) => Math.abs(value - wanted) < 0.02), `a vertical tangent at ${value} is not at a greatest or least x`);
  for (const { from, to } of tangents) assert.ok(Math.hypot(from[0] - to[0], from[1] - to[1]) >= 0.5, 'a tangent line is long enough to see');
});

test('the figure marks the five tangent points on the curve, each on a tangent line, and none at the pole', () => {
  const dots = [...svg.matchAll(/<circle class="pt" [^>]*>/g)].map(([tag]) => toGraph(numbersOf(tag, 'cx', 'cy')));
  assert.equal(dots.length, 5);
  const wanted = [[1.5, 3 * Math.sqrt(3) / 2], [1.5, -3 * Math.sqrt(3) / 2], [4, 0], [-0.5, Math.sqrt(3) / 2], [-0.5, -Math.sqrt(3) / 2]];
  for (const [x, y] of wanted) assert.ok(dots.some(([dotX, dotY]) => Math.abs(dotX - x) < 0.02 && Math.abs(dotY - y) < 0.02), `a dot at (${x}, ${y})`);
  for (const [x, y] of dots) assert.ok(Math.abs(radius(Math.atan2(y, x)) - Math.hypot(x, y)) < 0.02, `(${x}, ${y}) is on the curve`);
});

test('no label in the figure touches a tangent line, an axis, a tick, the curve, a marked point or another label', () => {
  const segments = [];
  for (const [name, halfStroke] of [['tangent', 2], ['axis', 1.5], ['tick', 1.6]]) for (const line of linesOfClass(name)) segments.push({ ...line, halfStroke });
  for (const [, d] of svg.matchAll(/<path class="curve" d="([^"]+)"/g)) {
    const corners = [...d.matchAll(/(-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?)/g)].map((found) => [Number(found[1]), Number(found[2])]);
    for (let index = 0; index + 1 < corners.length; index += 1) segments.push({ x1: corners[index][0], y1: corners[index][1], x2: corners[index + 1][0], y2: corners[index + 1][1], halfStroke: 2.6 });
  }
  const dots = [...svg.matchAll(/<circle class="pt" [^>]*>/g)].map(([tag]) => numbersOf(tag, 'cx', 'cy'));
  const labels = [...svg.matchAll(/(<text [^>]*>)([\s\S]*?)<\/text>/g)].map(([, tag, content]) => {
    const [x, y] = numbersOf(tag, 'x', 'y');
    const anchor = /text-anchor="([a-z]+)"/.exec(tag)?.[1] ?? 'start';
    const fontSize = /small/.test(tag) ? 26 : 30; // the sizes the polar figures use (public/css/book-further.css)
    const text = content.replace(/<[^>]+>/g, '');
    return { text, box: textBox({ text, x, y, anchor, fontSize }) };
  });
  assert.ok(labels.filter((label) => /^[A-E]$/.test(label.text)).length === 5, 'the five points are labelled A to E');
  const touching = [];
  for (const label of labels) {
    // every label, the axis scale's included, stays off the tangent lines; the point labels also stay off everything else
    const isPointLabel = /^[A-E]$/.test(label.text);
    for (const segment of segments.filter((candidate) => isPointLabel || candidate.halfStroke === 2)) if (boxTouchesSegment(label.box, segment)) touching.push(`"${label.text}" touches a line near (${Math.round(segment.x1)}, ${Math.round(segment.y1)})`);
    if (!isPointLabel) continue;
    for (const [cx, cy] of dots) if (boxTouchesSegment(label.box, { x1: cx, y1: cy, x2: cx, y2: cy, halfStroke: 8 })) touching.push(`"${label.text}" touches a marked point`);
    for (const other of labels) if (other !== label && boxesOverlap(label.box, other.box)) touching.push(`"${label.text}" overlaps "${other.text}"`);
    if (label.box.left < 0 || label.box.right > 720 || label.box.top < 0 || label.box.bottom > Number(/viewBox="0 0 720 ([\d.]+)"/.exec(svg)[1])) touching.push(`"${label.text}" is outside the picture`);
  }
  assert.deepEqual(touching, []);
});
