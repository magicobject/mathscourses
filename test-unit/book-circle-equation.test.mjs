// The "Equation of a circle and its tangent" topic page (circle centred at the origin: x^2 + y^2 = r^2, and the tangent at a point).
// Every numeric answer key is recomputed here from the numbers in the question, by a different route from the page's own method:
// a missing coordinate comes from the distance formula, a tangent is the line through P perpendicular to the vector OP (checked as
// "its distance from O equals the radius" and "it meets the circle exactly once"), and an intercept is the intersection of two lines.
// A mistyped key, or a wrong-answer message whose value is really the right answer, fails.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { matches } from '../public/js/book-answer.mjs';
import { TOPICS } from '../src/book/topics.mjs';
import { SPEC_REFS } from '../src/book/spec-refs.mjs';
import { LESSONS } from '../src/book/lessons.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const html = readFileSync(join(root, 'src', 'pages', 'courses', 'gcse', 'circle-equation.html'), 'utf8');

// ---------- the page, split into questions ----------
const openings = [...html.matchAll(/<div class="q"([^>]*)>/g)];
const questions = openings.map((opening, index) => ({
  attributes: opening[1],
  markup: html.slice(opening.index, index + 1 < openings.length ? openings[index + 1].index : html.length),
})).map((question) => {
  // a question ends with its solution: anything after that (a worked example, a figure) belongs to the page, not to it
  const solutionEnd = question.markup.indexOf('</div>', question.markup.indexOf('<div class="solution">'));
  return { ...question, markup: solutionEnd === -1 ? question.markup : question.markup.slice(0, solutionEnd + 6) };
});
const plain = (text) => text.replace(/<[^>]+>/g, '').replace(/&deg;/g, ' deg').replace(/&minus;/g, '-').replace(/&sup2;/g, '^2').replace(/&radic;/g, 'sqrt').replace(/\{frac:([^}]*)\}/g, '$1').replace(/\s+/g, ' ');
const stemOf = (question) => /<p class="qtext">([\s\S]*?)<\/p>/.exec(question.markup)?.[1] ?? '';
const findQuestion = (needle) => {
  const matchesFound = questions.filter((question) => plain(stemOf(question)).includes(needle));
  assert.equal(matchesFound.length, 1, `exactly one question contains "${needle}" (found ${matchesFound.length})`);
  return matchesFound[0];
};
// the browser decodes the entities in an attribute before the answers are split on semicolons, so do the same
const decodeEntities = (text) => text.replace(/&sup2;/g, '\u00b2').replace(/&minus;/g, '-');
const acceptedAnswers = (question) => decodeEntities(/data-answers="([^"]*)"/.exec(question.attributes)?.[1] ?? '').split(';').filter(Boolean);
const wrongValues = (question) => [...question.markup.matchAll(/<li data-if="([^"]*)">/g)].flatMap((match) => match[1].split(';'));
const numberOf = (text) => { const fraction = /^(-?\d+(?:\.\d+)?)\/(\d+(?:\.\d+)?)$/.exec(text.replace(/&minus;/g, '-')); return fraction ? Number(fraction[1]) / Number(fraction[2]) : Number(text.replace(/&minus;/g, '-')); };

// ---------- the geometry, done with vectors ----------
const dot = (p, q) => p[0] * q[0] + p[1] * q[1];
const distance = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
const ORIGIN = [0, 0];
const radiusSquaredThrough = (point) => dot(point, point);
// the other coordinate of a point on the circle with the given radius squared, where one coordinate is known
const otherCoordinate = (radiusSquared, known, sign) => sign * Math.sqrt(radiusSquared - known * known);
// the tangent at P is the line of every X with (X - P) perpendicular to OP, i.e. P . X = P . P. As y = mx + c: m = -Px / Py, c = P . P / Py.
const tangentAt = (point) => ({ gradient: -point[0] / point[1], intercept: dot(point, point) / point[1], radiusSquared: dot(point, point) });
// y = mx + c touches x^2 + y^2 = r^2 exactly when substituting gives a quadratic with a zero discriminant
const touchesCircle = (gradient, intercept, radiusSquared) => {
  const a = 1 + gradient ** 2; const b = 2 * gradient * intercept; const c = intercept ** 2 - radiusSquared;
  return Math.abs(b * b - 4 * a * c) < 1e-9 * Math.max(1, b * b);
};
const xInterceptOfTangent = (point) => dot(point, point) / point[0];
const yInterceptOfTangent = (point) => dot(point, point) / point[1];
const triangleArea = (a, b, c) => Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1])) / 2;
const roundHalfUp = (value, places) => Math.floor(value * 10 ** places + 0.5) / 10 ** places;
// a point of the circle in the first quadrant where the tangent has the given gradient: walk round the circle until the tangent matches
const firstQuadrantPointWithTangentGradient = (radiusSquared, gradient) => {
  let low = 1e-9; let high = Math.PI / 2 - 1e-9; const radius = Math.sqrt(radiusSquared);
  for (let i = 0; i < 200; i += 1) {
    const middle = (low + high) / 2;
    const tangentGradient = -Math.cos(middle) / Math.sin(middle); // -x / y
    if (tangentGradient < gradient) low = middle; else high = middle; // the tangent gradient rises from -infinity towards 0 as the angle grows
  }
  const angle = (low + high) / 2;
  return [radius * Math.cos(angle), radius * Math.sin(angle)];
};

// ---------- each numeric key, recomputed ----------
const KEYS = [
  ['P is the point (6, 8). How far is P from O', () => distance([6, 8], ORIGIN), 0],
  ['passes through the points (1, 2) and (4, 8). Find its gradient', () => (8 - 2) / (4 - 1), 0],
  ['gradient 2/3. Find the gradient of a line perpendicular', () => { const direction = [3, 2]; return -direction[0] / direction[1]; }, 1],
  ['radius 9. Its equation is x^2 + y^2 = k', () => radiusSquaredThrough([9, 0]), 0],
  ['x^2 + y^2 = 100. Find the radius', () => Math.sqrt(100), 0],
  ['x^2 + y^2 = 50. Find its radius', () => Math.sqrt(50), 1],
  ['passes through the point (-8, 15). Its equation is x^2 + y^2 = k', () => radiusSquaredThrough([-8, 15]), 0],
  ['The point (7, k) is on the circle x^2 + y^2 = 130', () => otherCoordinate(130, 7, 1), 0],
  ['The point (k, -4) is on the circle x^2 + y^2 = 41', () => otherCoordinate(41, -4, 1), 0],
  ['The point (-7, k) is on the circle x^2 + y^2 = 625', () => otherCoordinate(625, -7, -1), 0],
  ['x^2 + y^2 = 36 crosses the negative y-axis', () => otherCoordinate(36, 0, -1), 0],
  ['The point (2, k) is on the circle x^2 + y^2 = 30', () => otherCoordinate(30, 2, 1), 1],
  ['The point (-24, 10) is on the circle. The circle crosses the positive x-axis', () => Math.sqrt(radiusSquaredThrough([-24, 10])), 0],
  ['The point P(20, 15) is on the circle x^2 + y^2 = 625. Find the gradient of the radius OP', () => 15 / 20, 2],
  ['The point P(7, 24) is on the circle x^2 + y^2 = 625. Find the gradient of the tangent', () => tangentAt([7, 24]).gradient, 'fraction'],
  ['The point P(-5, 11) is on the circle x^2 + y^2 = 146. Find the gradient of the tangent', () => tangentAt([-5, 11]).gradient, 'fraction'],
  ['The point P(-4, -11) is on the circle x^2 + y^2 = 137. Find the gradient of the tangent', () => tangentAt([-4, -11]).gradient, 'fraction'],
  // A is where x^2 + y^2 = 196 meets the negative x-axis; the vertical tangent there is x = (the x-coordinate of A)
  ['vertical line with equation x = k', () => otherCoordinate(196, 0, -1), 0],
  ['at the point P(3, 5) crosses the y-axis', () => yInterceptOfTangent([3, 5]), 1],
  ['at the point P(6, 2) has equation y = mx + c. Find the value of c', () => tangentAt([6, 2]).intercept, 0],
  ['at the point P(-2, 8) crosses the y-axis', () => yInterceptOfTangent([-2, 8]), 2],
  ['at the point P(-4, -10) crosses the y-axis', () => yInterceptOfTangent([-4, -10]), 2],
  ['meets the x-axis at the point T. Find the distance OT', () => xInterceptOfTangent([16, 12]), 0],
  ['meets the x-axis at the point T. Find the length PT', () => distance([16, 12], [xInterceptOfTangent([16, 12]), 0]), 0],
  ['meets the x-axis at the point T. Find the area of triangle OPT', () => triangleArea(ORIGIN, [16, 12], [xInterceptOfTangent([16, 12]), 0]), 0],
  ['at the point P(-6, 4) meets the y-axis at the point S', () => triangleArea(ORIGIN, [0, yInterceptOfTangent([-6, 4])], [xInterceptOfTangent([-6, 4]), 0]), 1],
  ['has gradient -1/2. It touches the circle at a point P in the first quadrant (x and y both positive). Find the x-coordinate', () => firstQuadrantPointWithTangentGradient(45, -0.5)[0], 0],
  ['x^2 + y^2 = 80 has gradient -1/2', () => firstQuadrantPointWithTangentGradient(80, -0.5)[1], 0],
  ['radius 61. The point (k, -11) is on the circle', () => otherCoordinate(61 ** 2, -11, -1), 0],
  ['The tangent at the point (9, k)', () => yInterceptOfTangent([9, otherCoordinate(117, 9, 1)]), 2],
  ['x^2 + y^2 = 144 meets the positive x-axis', () => Math.sqrt(144), 0],
  ['P(-9, 40) is a point on a circle with centre O', () => tangentAt([-9, 40]).gradient, 3],
  ['at the point P(-5, -12) crosses the y-axis', () => yInterceptOfTangent([-5, -12]), 1],
  ['Find the diameter of the circle x^2 + y^2 = 75', () => 2 * Math.sqrt(75), 1],
  ['passes through the point (-21, 28). Work out the radius', () => distance([-21, 28], ORIGIN), 0],
  ['at the point P(4, 12) meets the y-axis at S', () => triangleArea(ORIGIN, [0, yInterceptOfTangent([4, 12])], [xInterceptOfTangent([4, 12]), 0]), 1],
  // second quadrant: reflect in the y-axis, so a tangent of gradient 2/3 there mirrors a first-quadrant tangent of gradient -2/3 (y is unchanged)
  ['x^2 + y^2 = 208 at the point P has gradient 2/3', () => { const [x, y] = firstQuadrantPointWithTangentGradient(208, -2 / 3); return y + 0 * x; }, 0],
  ['y = -x + k touches the circle x^2 + y^2 = 18', () => { const [x, y] = firstQuadrantPointWithTangentGradient(18, -1); return x + y; }, 0],
];

for (const [needle, expected, places] of KEYS) {
  test(`key recomputed: ${needle}`, () => {
    const question = findQuestion(needle);
    const [first] = acceptedAnswers(question);
    assert.ok(first, 'the question has a data-answers key');
    const exact = expected();
    const keyValue = numberOf(first);
    if (places === 'fraction') assert.ok(Math.abs(keyValue - exact) < 1e-9, `${needle}: key ${first}, recomputed ${exact}`);
    else assert.equal(keyValue, roundHalfUp(exact, places), `${needle}: key ${first}, recomputed ${exact}`);
    assert.ok(acceptedAnswers(question).every((answer) => Math.abs(numberOf(answer) - keyValue) < (places === 'fraction' ? 1e-9 : 10 ** -places)), 'every accepted spelling is the same number');
    assert.ok(!wrongValues(question).some((value) => Math.abs(numberOf(value) - keyValue) < 1e-9), 'no wrong-answer message is really the right answer');
  });
}

// Each wrong-answer message names a slip; recompute the slip's number so the message is attached to the number it describes.
const SLIPS = [
  ['P is the point (6, 8). How far is P from O', '14', () => 6 + 8],
  ['radius 9. Its equation is x^2 + y^2 = k', '18', () => 2 * 9],
  ['x^2 + y^2 = 100. Find the radius', '50', () => 100 / 2],
  ['passes through the point (-8, 15). Its equation is x^2 + y^2 = k', '161', () => 15 ** 2 - 8 ** 2],
  ['The point (k, -4) is on the circle x^2 + y^2 = 41', '37', () => 41 - 4],
  ['The point (2, k) is on the circle x^2 + y^2 = 30', '28', () => 30 - 2],
  ['The point P(7, 24) is on the circle x^2 + y^2 = 625. Find the gradient of the tangent', '24/7', () => 24 / 7],
  ['The point P(-5, 11) is on the circle x^2 + y^2 = 146. Find the gradient of the tangent', '-11/5', () => 11 / -5],
  ['The point (7, k) is on the circle x^2 + y^2 = 130', '123', () => 130 - 7],
  ['The point (-24, 10) is on the circle. The circle crosses the positive x-axis', '-14', () => -24 + 10],
  ['at the point P(6, 2) has equation y = mx + c. Find the value of c', '-16', () => 2 - 18],
  ['at the point P(-2, 8) crosses the y-axis', '7.5', () => 8 + 0.25 * -2],
  ['at the point P(-2, 8) crosses the y-axis', '8.25', () => Math.sqrt(68)],
  ['at the point P(-4, -10) crosses the y-axis', '-8.4', () => -10 + 1.6],
  ['The tangent at the point (9, k)', '-7.5', () => 6 - 1.5 * 9],
  ['at the point P(-6, 4) meets the y-axis at the point S', '112.7', () => roundHalfUp(13 * 26 / 3, 1)],
  ['at the point P(4, 12) meets the y-axis at S', '533.3', () => roundHalfUp(40 / 3 * 40, 1)],
  ['passes through the point (-21, 28). Work out the radius', '49', () => 21 + 28],
  ['meets the x-axis at the point T. Find the distance OT', '33.3', () => roundHalfUp(400 / 12, 1)],
  ['meets the x-axis at the point T. Find the area of triangle OPT', '300', () => 20 * 15],
  ['Find the diameter of the circle x^2 + y^2 = 75', '8.7', () => roundHalfUp(Math.sqrt(75), 1)],
];
for (const [needle, wrongText, slip] of SLIPS) {
  test(`slip recomputed: ${needle} -> ${wrongText}`, () => {
    const question = findQuestion(needle);
    assert.ok(wrongValues(question).includes(wrongText), `a wrong-answer message for ${wrongText}`);
    assert.ok(Math.abs(numberOf(wrongText) - slip()) < 0.06, `${wrongText} is what the slip gives (${slip()})`);
  });
}

// ---------- answers that are equations ----------
const parseLine = (text) => { const parts = /^y=(-?[\d.]+)?x([+-][\d.]+)$/.exec(text.replace(/\s/g, '').replace(/&minus;/g, '-')); return parts ? { gradient: parts[1] === undefined ? 1 : Number(parts[1]), intercept: Number(parts[2]) } : null; };
test('the tangent equations are tangents: at the stated point, with a zero discriminant, and every spelling is the same line', () => {
  const tangents = [
    ['at the point P(-9, 3) has equation y = mx + c. Find the equation', [-9, 3], 90],
    ['at the point P(-1, 5). Give your answer in the form y = mx + c', [-1, 5], 26],
  ];
  for (const [needle, point, radiusSquared] of tangents) {
    const question = findQuestion(needle);
    const answers = acceptedAnswers(question);
    const line = parseLine(answers.find((answer) => parseLine(answer)) ?? '');
    assert.ok(line, `${needle}: one accepted answer is written as y = mx + c`);
    assert.ok(Math.abs(line.gradient * point[0] + line.intercept - point[1]) < 1e-9, 'the line passes through P');
    assert.ok(touchesCircle(line.gradient, line.intercept, radiusSquared), 'the line touches the circle exactly once');
    assert.ok(Math.abs(radiusSquaredThrough(point) - radiusSquared) < 1e-9, 'P is on the circle');
    const written = (gradient, intercept) => `y = ${gradient}x ${intercept < 0 ? '-' : '+'} ${Math.abs(intercept)}`;
    for (const spelling of [...answers, written(line.gradient, line.intercept), written(line.gradient, line.intercept).replace(/ /g, '')]) assert.ok(matches(spelling, answers, 'exact', plain(stemOf(question))), `"${spelling}" is accepted`);
    for (const typed of ['y=x', `y=${line.gradient + 1}x+${line.intercept}`, `y=${-line.gradient}x+${line.intercept}`]) assert.ok(!matches(typed, answers, 'exact', plain(stemOf(question))), `"${typed}" is not accepted`);
  }
});
test('the circle equations are accepted in the usual written forms, and no other circle is', () => {
  const question = findQuestion('radius sqrt7. Write down its equation');
  const answers = acceptedAnswers(question);
  assert.ok(answers.includes('x\u00b2+y\u00b2=7'), 'the superscript spelling is listed');
  for (const typed of ['x^2+y^2=7', 'x^2 + y^2 = 7', 'y^2+x^2=7']) assert.ok(matches(typed, answers, 'exact', plain(stemOf(question))), typed);
  for (const typed of ['x^2+y^2=49', 'x^2+y^2=sqrt7', 'x+y=7', 'x^2-y^2=7']) assert.ok(!matches(typed, answers, 'exact', plain(stemOf(question))), typed);
});

// ---------- tangent and radius facts used by the worked, faded and flip examples ----------
test('the worked, faded and flip examples recompute', () => {
  // worked 1 and faded 1
  assert.equal(radiusSquaredThrough([7, 0]), 49);
  assert.equal(radiusSquaredThrough([5, 12]), 169); assert.equal(Math.sqrt(169), 13);
  // worked 2: (5, k) on x^2 + y^2 = 89 with k > 0; faded 2: (-3, k) on x^2 + y^2 = 109 with k < 0
  assert.equal(otherCoordinate(89, 5, 1), 8); assert.equal(otherCoordinate(109, -3, -1), -10);
  // worked 3: P(4, 3) on x^2 + y^2 = 25; faded 3: P(12, 5) on x^2 + y^2 = 169
  assert.equal(tangentAt([4, 3]).gradient, -4 / 3); assert.equal(3 / 4 * tangentAt([4, 3]).gradient, -1);
  assert.equal(12 === 12 && tangentAt([12, 5]).gradient, -12 / 5);
  // worked 4: tangent at (3, 4) to x^2 + y^2 = 25 is y = -3/4 x + 25/4; faded 4: at (2, 4) to x^2 + y^2 = 20 is y = -x/2 + 5
  assert.deepEqual([tangentAt([3, 4]).gradient, tangentAt([3, 4]).intercept], [-0.75, 6.25]);
  assert.deepEqual([tangentAt([2, 4]).gradient, tangentAt([2, 4]).intercept], [-0.5, 5]);
  assert.ok(touchesCircle(-0.75, 6.25, 25) && touchesCircle(-0.5, 5, 20));
  // worked 5: tangent at P(8, 6) to x^2 + y^2 = 100 meets the x-axis at T(12.5, 0); PT = 7.5
  const worked5 = [xInterceptOfTangent([8, 6]), 0];
  assert.equal(worked5[0], 12.5); assert.ok(Math.abs(distance([8, 6], worked5) - 7.5) < 1e-9);
  assert.ok(Math.abs(12.5 ** 2 - 100 - 56.25) < 1e-9 && Math.abs(7.5 ** 2 - 56.25) < 1e-9);
  assert.ok(Math.abs(triangleArea(ORIGIN, [8, 6], worked5) - 37.5) < 1e-9);
  // faded 5: P(12, 9) on x^2 + y^2 = 225; T(18.75, 0); PT = 11.25
  assert.equal(xInterceptOfTangent([12, 9]), 18.75); assert.ok(Math.abs(distance([12, 9], [18.75, 0]) - 11.25) < 1e-9);
  // flip: gradient -1/4 on x^2 + y^2 = 153 gives P(3, 12); gradient -20/21 on x^2 + y^2 = 841 gives P(20, 21)
  const flipWorked = firstQuadrantPointWithTangentGradient(153, -1 / 4); assert.ok(Math.abs(flipWorked[0] - 3) < 1e-6 && Math.abs(flipWorked[1] - 12) < 1e-6);
  const flipFaded = firstQuadrantPointWithTangentGradient(841, -20 / 21); assert.ok(Math.abs(flipFaded[0] - 20) < 1e-6 && Math.abs(flipFaded[1] - 21) < 1e-6);
  // parallel tangents at opposite ends of a diameter (the worked example), and perpendicular ones at P(2, 11) and Q(11, -2) on x^2 + y^2 = 125
  assert.equal(tangentAt([1, 3]).gradient, tangentAt([-1, -3]).gradient);
  assert.deepEqual([radiusSquaredThrough([2, 11]), radiusSquaredThrough([11, -2])], [125, 125]);
  assert.ok(Math.abs(tangentAt([2, 11]).gradient * tangentAt([11, -2]).gradient + 1) < 1e-12);
  // the inside-or-on question: (4, -9) is on x^2 + y^2 = 97; the lesson's (1, 3) is inside x^2 + y^2 = 20 and the Try it point (3, 4) outside
  assert.equal(radiusSquaredThrough([4, -9]), 97); assert.ok(radiusSquaredThrough([1, 3]) < 20 && radiusSquaredThrough([3, 4]) > 20);
  // Spot the mistake: (3, 8) is on x^2 + y^2 = 73; Ben's radius to P(2, 7) on x^2 + y^2 = 53 has gradient 7/2, so the tangent has -2/7
  assert.equal(radiusSquaredThrough([3, 8]), 73); assert.equal(radiusSquaredThrough([2, 7]), 53); assert.ok(Math.abs(tangentAt([2, 7]).gradient + 2 / 7) < 1e-12);
  // the show-that question: y = 10 - x is the tangent to x^2 + y^2 = 50 at (5, 5)
  assert.deepEqual(tangentAt([5, 5]), { gradient: -1, intercept: 10, radiusSquared: 50 });
  // an outside point: 6^2 + 7^2 = 85 > 81
  assert.ok(36 + 49 > 81);
  // the point that is outside x^2 + y^2 = 50, and the three that are on it
  assert.deepEqual([[1, -7], [-5, -5], [7, -1], [6, -4]].map((point) => radiusSquaredThrough(point)), [50, 50, 50, 52]);
});

test('the lesson hooks quote results that recompute', () => {
  const lessons = LESSONS['circle-equation'];
  assert.equal(lessons.length, 5);
  const hooks = lessons.map((lesson) => lesson.hook);
  const wholeNumberPointsOn = (radiusSquared) => { let count = 0; for (let x = -20; x <= 20; x += 1) for (let y = -20; y <= 20; y += 1) if (x * x + y * y === radiusSquared) count += 1; return count; };
  // lesson 1: x^2 + y^2 = 65 sorts (8, 1) on, (-7, 4) on, (6, -6) outside, (5, 6) inside; 16 whole-number points
  assert.deepEqual([[8, 1], [-7, 4], [6, -6], [5, 6]].map((point) => radiusSquaredThrough(point)), [65, 65, 72, 61]);
  assert.equal(wholeNumberPointsOn(65), 16);
  assert.match(hooks[0], /= 65/); assert.match(hooks[0], /There are 16/);
  // lesson 2: (5, k) on x^2 + y^2 = 74 gives k = 7 or -7; 74 is a sum of two squares in one way only (8 points); the circle meets the x-axis at 8.6
  assert.equal(otherCoordinate(74, 5, 1), 7); assert.equal(wholeNumberPointsOn(74), 8);
  assert.equal(roundHalfUp(Math.sqrt(74), 1), 8.6); assert.match(hooks[1], /= 74/); assert.match(hooks[1], /8.6/);
  // lesson 3: tangents at P(3, 7) and Q(7, 3) on x^2 + y^2 = 58 have gradients -3/7 and -7/3, which are reciprocals
  assert.equal(radiusSquaredThrough([3, 7]), 58); assert.equal(radiusSquaredThrough([7, 3]), 58);
  assert.ok(Math.abs(tangentAt([3, 7]).gradient + 3 / 7) < 1e-12 && Math.abs(tangentAt([7, 3]).gradient + 7 / 3) < 1e-12);
  assert.ok(Math.abs(tangentAt([3, 7]).gradient * tangentAt([7, 3]).gradient - 1) < 1e-12);
  assert.match(hooks[2], /-3 over 7/); assert.match(hooks[2], /-7 over 3/);
  // lesson 4: the tangent at (3, 7) is y = -3/7 x + 58/7, which is also 3x + 7y = 58, and meets the x-axis at 58/3 = 19.3
  assert.ok(Math.abs(tangentAt([3, 7]).intercept - 58 / 7) < 1e-12); assert.ok(touchesCircle(-3 / 7, 58 / 7, 58));
  assert.equal(3 * 3 + 7 * 7, 58); assert.equal(roundHalfUp(58 / 3, 1), 19.3);
  assert.match(hooks[3], /58 over 7/); assert.match(hooks[3], /19.3/);
  // lesson 5: P(32, 24) on x^2 + y^2 = 1600: OT = 50, OP = 40, PT = 30, area 600; gradient -4/3 in the first quadrant gives P(32, 24) again
  assert.equal(radiusSquaredThrough([32, 24]), 1600);
  assert.equal(xInterceptOfTangent([32, 24]), 50); assert.ok(Math.abs(distance([32, 24], [50, 0]) - 30) < 1e-9);
  assert.ok(Math.abs(triangleArea(ORIGIN, [32, 24], [50, 0]) - 600) < 1e-9);
  const [backX, backY] = firstQuadrantPointWithTangentGradient(1600, -4 / 3); assert.ok(Math.abs(backX - 32) < 1e-6 && Math.abs(backY - 24) < 1e-6);
  assert.match(hooks[4], /OT is 50/); assert.match(hooks[4], /PT is 30/); assert.match(hooks[4], /which is 600/);
});

// ---------- the shape of the page and its registrations ----------
test('the topic is registered: every real prerequisite is listed, it is live, Higher and has spec references', () => {
  const topic = TOPICS.find((entry) => entry.id === 'circle-equation');
  assert.ok(topic, 'listed in topics.mjs');
  assert.equal(topic.status, 'live'); assert.equal(topic.tier, 'H');
  // what the page uses: Pythagoras (distance), coordinates and graphs (gradient, y = mx + c, perpendicular lines), circle theorems (tangent
  // meets radius at a right angle), quadratic equations (x^2 = k has two roots), fractions (gradients such as -7/24) and solving equations.
  for (const prerequisite of ['pythagoras', 'coordinates-graphs', 'circle-theorems', 'quadratic-equations', 'fractions', 'solving-equations']) {
    assert.ok(topic.needs.includes(prerequisite), `needs ${prerequisite}`);
  }
  assert.ok(SPEC_REFS['circle-equation'].includes('A16'));
});

test('the page has the structure every topic needs', () => {
  assert.ok(questions.length >= 45, `${questions.length} questions`);
  assert.ok((html.match(/<section class="ckw"/g) ?? []).length >= 8, 'a Check-your-knowledge set after every chunk');
  assert.ok(html.includes('<section class="flip-section">'), 'a Flip it section');
  assert.ok(html.includes('<h2>Spot the mistake</h2>') && html.includes('<h2>Exam style</h2>'));
  assert.ok((html.match(/class="worked faded"/g) ?? []).length >= 6, 'a faded example after every worked example');
  for (const question of questions) {
    assert.match(question.markup, /<ol class="ladder">(<li>[\s\S]*?<\/li>){2,}<\/ol>/, 'a "Help, I am stuck" ladder of at least two hints');
    assert.match(question.markup, /<div class="solution">/, 'a worked solution');
  }
  const numericQuestions = questions.filter((question) => /data-answers="/.test(question.attributes) && !/data-type="mc"/.test(question.attributes));
  assert.ok(numericQuestions.filter((question) => wrongValues(question).length > 0).length >= numericQuestions.length - 6, 'wrong-answer messages on the numeric questions');
  const multipleChoice = questions.filter((question) => /data-type="mc"/.test(question.attributes));
  for (const question of multipleChoice) {
    const options = [...question.markup.matchAll(/<li( data-correct| data-why="[^"]*")?>/g)];
    assert.equal(options.filter((option) => option[1] === ' data-correct').length, 1, 'exactly one correct option');
    assert.ok(options.filter((option) => option[1]?.startsWith(' data-why')).length >= 2, 'a reason for each wrong option');
  }
});

// ---------- the figures agree with the words ----------
const figuresIn = (markup) => [...markup.matchAll(/<figure class="figure qfig[^"]*"><svg[^>]*>[\s\S]*?<\/svg>/g)].map((match) => {
  const svg = match[0];
  return {
    id: /<title id="([^"]+)-t"/.exec(svg)?.[1] ?? '?',
    title: /<title id="[^"]+">([^<]*)<\/title>/.exec(svg)?.[1] ?? '',
    desc: /<desc id="[^"]+">([^<]*)<\/desc>/.exec(svg)?.[1] ?? '',
    labels: [...svg.matchAll(/<text[^>]*>([^<]*)<\/text>/g)].map((label) => label[1].trim()),
    svg,
  };
});
const allFigures = [...html.matchAll(/<svg[^>]*aria-labelledby="([^"]+)"[^>]*><title id="([^"]+)">([^<]*)<\/title><desc id="([^"]+)">([^<]*)<\/desc>/g)];

test('every figure has a title and a description, a unique id, and its aria-labelledby names both', () => {
  assert.ok(allFigures.length >= 40, `${allFigures.length} figures`);
  const ids = allFigures.map((match) => match[2]);
  assert.equal(new Set(ids).size, ids.length, 'figure ids are unique');
  for (const match of allFigures) assert.equal(match[1], `${match[2]} ${match[4]}`, 'aria-labelledby names the title and the description');
});

test('every "labelled" or "marked" item, question mark and coordinate pair that a figure description mentions is drawn in the figure', () => {
  const figures = figuresIn(html);
  assert.ok(figures.length >= 30, `${figures.length} figures found`);
  for (const figure of figures) {
    const where = `${figure.id}: ${figure.desc}`;
    if (/question mark/.test(figure.desc)) assert.ok(figure.labels.includes('?') || figure.labels.some((label) => /\?/.test(label)), `no ? label (${where})`);
    for (const [, labelled] of figure.desc.matchAll(/(?:labelled|marked) "([^"]+)"/g)) assert.ok(figure.labels.includes(labelled), `no "${labelled}" label (${where})`);
    for (const [pair] of figure.desc.matchAll(/\(-?\d+(?:\.\d+)?, -?\d+(?:\.\d+)?\)/g)) {
      assert.ok(figure.labels.some((label) => plain(label).includes(pair)), `no ${pair} label (${where})`);
    }
    for (const label of figure.labels) assert.notEqual(label, '', `an empty text label (${where})`);
  }
});

// Quantities in a stem that are not facts about the figure, with the reason. Keyed by figure id.
const STEM_NUMBERS_NOT_DRAWN = new Map([
]);
const quantitiesInStem = (stem) => {
  const text = plain(stem).replace(/\s+/g, ' ');
  return [
    ...[...text.matchAll(/\((-?\d+(?:\.\d+)?), (-?\d+(?:\.\d+)?|k)\)/g)].map((match) => match[0]),
    ...[...text.matchAll(/\(k, (-?\d+(?:\.\d+)?)\)/g)].map((match) => match[0]),
    ...[...text.matchAll(/\bradius (\d+(?:\.\d+)?)\b/g)].map((match) => `radius ${match[1]}`),
  ];
};
const drawsQuantity = (labels, quantity) => {
  const radius = /^radius (.+)$/.exec(quantity)?.[1];
  if (radius) return labels.some((label) => label === radius || label === `r = ${radius}`);
  return labels.some((label) => plain(label).includes(quantity));
};

test('every point and radius given in a question stem is labelled in its figure', () => {
  const problems = [];
  for (const question of questions) {
    const figures = figuresIn(question.markup);
    if (figures.length === 0) continue;
    const drawn = figures.flatMap((figure) => figure.labels);
    for (const quantity of quantitiesInStem(stemOf(question))) {
      if (!drawsQuantity(drawn, quantity) && !(STEM_NUMBERS_NOT_DRAWN.get(figures[0].id) ?? []).includes(quantity)) {
        problems.push(`${figures[0].id}: "${quantity}" is in the stem but not in the figure (${plain(stemOf(question)).slice(0, 60)})`);
      }
    }
  }
  assert.deepEqual(problems, []);
});

test('every question that asks about a point on a circle, a radius or a tangent has a figure, apart from the ones where the figure would give the answer away', () => {
  const NO_FIGURE_NEEDED = ['passes through the points (1, 2)', 'Where is the point', 'What does the tangent', 'Which equation', 'Which of these points', 'Why can this not be done', 'How are the tangents', 'Which is the equation', 'What is the angle', 'went wrong', 'What went wrong', 'Which equation is'];
  const missing = questions.filter((question) => figuresIn(question.markup).length === 0 && /\(-?\d+(?:\.\d+)?, -?\d+(?:\.\d+)?\)|radius|tangent/.test(plain(stemOf(question))) && !NO_FIGURE_NEEDED.some((phrase) => plain(stemOf(question)).includes(phrase)) && !/data-type="mc"/.test(question.attributes));
  assert.deepEqual(missing.map((question) => plain(stemOf(question)).slice(0, 70)), []);
});

// ---------- the arithmetic in the solutions ----------
// The page writes maths with entities. Turn them into characters first, so that a split on ". " or "; " never cuts an entity in half.
const toCharacters = (markup) => markup
  .replace(/<[^>]+>/g, ' ')
  .replace(/&sup2;/g, '\u00b2').replace(/&minus;/g, '\u2212').replace(/&times;/g, '\u00d7').replace(/&divide;/g, '\u00f7')
  .replace(/&radic;/g, '\u221a').replace(/&hellip;/g, '\u2026').replace(/&deg;/g, '\u00b0')
  .replace(/\s+/g, ' ');
const toExpression = (piece) => piece
  .replace(/\{frac:([^{}/]+)\/([^{}/]+)\}/g, '(($1)/($2))')
  .replace(/(\d+(?:\.\d+)?)\u00b2/g, '($1**2)').replace(/\)\u00b2/g, ')**2')
  .replace(/\u00d7/g, '*').replace(/\u00f7/g, '/').replace(/\u2212/g, '-')
  .replace(/\u221a(\d+(?:\.\d+)?)/g, 'Math.sqrt($1)');
const evaluablePrefix = (piece) => {
  const prepared = toExpression(piece);
  const match = /^\s*([\d(-][\d.\s+\-*/()Mathsqrt]*?)\s*\u2026?(?=\s*(?:$|\.(?:\s|$)|\s(?:cm|m|units|or|and)\b|\s\((?=[a-zA-Z])))/.exec(prepared);
  if (!match) return null;
  const expression = match[1].trim();
  if (!/[\d)]$/.test(expression)) return null;
  const decimals = /^-?\d+\.(\d+)$/.exec(expression)?.[1].length ?? (/^-?\d+$/.test(expression) ? 0 : null);
  try {
    const value = Function(`"use strict"; return (${expression});`)();
    if (!Number.isFinite(value)) return null;
    // a value written to d decimal places is right to within one unit of the last place; an unrounded expression to within 0.05%
    const tolerance = decimals === null ? Math.max(Math.abs(value) * 5e-4, 1e-9) : (decimals === 0 ? 0.5 : 10 ** -decimals);
    return { expression, value, tolerance };
  } catch { return null; }
};
const rawSolution = (question) => /<div class="solution">([\s\S]*?)<\/div>/.exec(question.markup)?.[1] ?? '';

const solutionChains = (markup) => {
  const text = toCharacters(markup);
  const problems = []; let checked = 0;
  for (const sentence of text.split(/\.\s+|[,;]\s+(?:so|and|which|then|but)\s|\s+and\s|;\s+/)) {
    const pieces = sentence.split(' = ');
    if (pieces.length < 3) continue;
    const evaluated = pieces.map((piece) => evaluablePrefix(piece)).filter(Boolean);
    if (evaluated.length < 2) continue;
    checked += 1;
    const [first, ...rest] = evaluated;
    for (const other of rest) {
      if (Math.abs(first.value - other.value) > Math.max(first.tolerance, other.tolerance)) problems.push(`${sentence.slice(0, 120)}  ->  ${first.expression} is ${first.value}, but ${other.expression} is ${other.value}`);
    }
  }
  return { checked, problems };
};

test('the chain checker catches a wrong line of arithmetic and passes a right one', () => {
  assert.equal(solutionChains('<p>6&sup2; + 8&sup2; = 36 + 64 = 100, and &radic;100 = 10 units.</p>').problems.length, 0);
  assert.equal(solutionChains('<p>6&sup2; + 8&sup2; = 36 + 64 = 101.</p>').problems.length, 1);
  assert.equal(solutionChains('<p>k&sup2; = 169 &minus; 144 = 26 and k = 5.</p>').problems.length, 1);
  assert.equal(solutionChains('<p>c = 4 + {frac:9/4} = 6.25</p>').checked, 1);
});

test('in every solution, the sides of each "a = b = c" chain of arithmetic agree', () => {
  let chainsChecked = 0; const problems = [];
  for (const question of questions) {
    const result = solutionChains(rawSolution(question));
    chainsChecked += result.checked; problems.push(...result.problems);
  }
  assert.ok(chainsChecked >= 28, `only ${chainsChecked} chains were evaluated`);
  assert.deepEqual(problems, []);
});

test('in every worked and faded example and check line (gaps filled in), the sides of each chain of arithmetic agree', () => {
  const blocks = [...html.matchAll(/<div class="worked[^"]*"[\s\S]*?(?=<div class="worked|<\/section>)/g)]
    .map((match) => match[0].replace(/<span class="blank" data-answers="([^";]*)[^"]*">___<\/span>/g, '$1'));
  const result = solutionChains(blocks.join(' '));
  assert.ok(blocks.length >= 12, `${blocks.length} worked and faded examples`);
  assert.ok(result.checked >= 15, `only ${result.checked} chains in the examples were evaluated`);
  assert.deepEqual(result.problems, []);
});

test('every typed gap in a faded example holds the number recomputed from the example\'s own figures', () => {
  const firstAnswers = [...html.matchAll(/<span class="blank" data-answers="([^"]*)">/g)].map((match) => match[1].split(';')[0]);
  const flipRadiusGradient = 21 / 20;
  const expected = [
    // faded 1: circle through (5, 12)
    radiusSquaredThrough([5, 12]), Math.sqrt(radiusSquaredThrough([5, 12])),
    // faded 2: (-3, k) on x^2 + y^2 = 109 with k negative
    109 - 3 ** 2, otherCoordinate(109, -3, -1),
    // faded 3: tangent at (12, 5): the radius gradient 5/12 and the tangent gradient -12/5
    '5/12', '-12/5',
    // faded 4: tangent at (2, 4) to x^2 + y^2 = 20: radius gradient 2, tangent gradient -1/2, then c = 5
    4 / 2, '-1/2', tangentAt([2, 4]).intercept,
    // faded 5: tangent at (12, 9) to x^2 + y^2 = 225 meets the x-axis at T
    '-4/3', 9 / (4 / 3), xInterceptOfTangent([12, 9]), distance([12, 9], [xInterceptOfTangent([12, 9]), 0]),
    // faded flip: gradient -20/21 on x^2 + y^2 = 841, first quadrant
    '21/20', 841 / (1 + flipRadiusGradient ** 2), Math.sqrt(841 / (1 + flipRadiusGradient ** 2)), flipRadiusGradient * 20,
  ];
  assert.equal(firstAnswers.length, expected.length, `${firstAnswers.length} gaps`);
  firstAnswers.forEach((answer, index) => {
    const wanted = typeof expected[index] === 'string' ? numberOf(expected[index]) : expected[index];
    assert.ok(Math.abs(numberOf(answer) - wanted) < 1e-9, `gap ${index + 1}: page says ${answer}, recomputed ${wanted}`);
  });
});


// ---------- the colours in the figures ----------
// WCAG 2.x relative luminance and contrast ratio. Pairings used by the circle figures (checked, not eyeballed), recorded here and in docs/book-authoring.md:
//   navy line #0f2440 on the pale fill #e4eefb          and on white;
//   magenta tangent #ad1f5c on the pale fill #e4eefb    and on white   (UI components need 3:1);
//   ink label text #1b2430 on the pale fill #e4eefb     and on white   (text needs 4.5:1).
const luminance = (hex) => {
  const channel = (index) => { const value = parseInt(hex.slice(1 + 2 * index, 3 + 2 * index), 16) / 255; return value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4; };
  return 0.2126 * channel(0) + 0.7152 * channel(1) + 0.0722 * channel(2);
};
const contrast = (a, b) => { const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x); return (light + 0.05) / (dark + 0.05); };
test('the figure colours clear WCAG AA', () => {
  const paleFill = '#e4eefb'; const white = '#ffffff';
  for (const background of [paleFill, white]) {
    assert.ok(contrast('#0f2440', background) >= 3, `navy line on ${background}: ${contrast('#0f2440', background).toFixed(2)}`);
    assert.ok(contrast('#ad1f5c', background) >= 3, `magenta tangent on ${background}: ${contrast('#ad1f5c', background).toFixed(2)}`);
    assert.ok(contrast('#1b2430', background) >= 4.5, `ink text on ${background}: ${contrast('#1b2430', background).toFixed(2)}`);
  }
  const coloursUsed = new Set([...html.matchAll(/(?:fill|stroke)="(#[0-9a-fA-F]{6})"/g)].map((match) => match[1].toLowerCase()));
  assert.deepEqual([...coloursUsed].filter((colour) => !['#e4eefb', '#0f2440', '#ad1f5c', '#cfe0f6', '#e1f3e6', '#ffffff'].includes(colour)), [], 'only colours that have been checked');
  for (const colour of coloursUsed) if (colour !== '#e4eefb' && colour !== '#cfe0f6' && colour !== '#e1f3e6' && colour !== '#ffffff') assert.ok(contrast(colour, white) >= 3, `${colour} on white`);
});
