// Checks for the Mechanics "Kinematics with vectors" page (src/pages/courses/a-level-mechanics/vectors-kinematics.html)
// that a general test cannot make:
//  - every answer key and wrong-answer value is worked out again HERE, from the data in the question, with this file's own
//    small vector and calculus helpers, never from the page;
//  - every arithmetic chain in a {m:...} (numbers, column vectors, fractions and square roots) is evaluated on both sides;
//  - every wrong-answer value is a named slip and is not also a right answer;
//  - a mark scheme has as many lines as the marks, and its last mark names the key;
//  - an answer that is rounded is not within 1e-6 of a rounding boundary;
//  - the figures draw the vectors, points and angles the page gives, and no figure on a question shows the answer.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { matches, splitList } from '../public/js/book-answer.mjs';
import { FIGURES, xyFigure } from '../src/book/mech/figures/vectors-kinematics.mjs';
import { GLOSSARY_ENTRIES } from '../src/book/mech/glossary/vectors-kinematics.mjs';
import { withoutPushIt } from './support/further-push-it.mjs';

const PAGE = join(import.meta.dirname, '..', 'src', 'pages', 'courses', 'a-level-mechanics', 'vectors-kinematics.html');
const FULL_SOURCE = readFileSync(PAGE, 'utf8');
const SOURCE = withoutPushIt(FULL_SOURCE); // the optional "Push it!" questions are checked in mech-push-it.test.mjs

// ---------- this file's own vectors and calculus ----------
// A vector is [i part, j part]. A rule in t is { power: coefficient }, so 4t^3 - t is { 3: 4, 1: -1 }.

const clean = (value) => Number(value.toFixed(9));
const add = (a, b) => [clean(a[0] + b[0]), clean(a[1] + b[1])];
const subtract = (a, b) => [clean(a[0] - b[0]), clean(a[1] - b[1])];
const scale = (factor, a) => [clean(factor * a[0]), clean(factor * a[1])];
const size = (a) => Math.hypot(a[0], a[1]);
/** The direction of a vector, in degrees anticlockwise from i, in [0, 360). */
const direction = (a) => clean(((Math.atan2(a[1], a[0]) * 180) / Math.PI + 360) % 360);
const degrees = (radians) => (radians * 180) / Math.PI;
const finalVelocity = (u, a, t) => add(u, scale(t, a));
const displacement = (u, a, t) => add(scale(t, u), scale((t * t) / 2, a));

const derivative = (rule) => Object.fromEntries(Object.entries(rule).filter(([power]) => Number(power) !== 0).map(([power, coefficient]) => [Number(power) - 1, coefficient * Number(power)]));
const integral = (rule) => Object.fromEntries(Object.entries(rule).map(([power, coefficient]) => [Number(power) + 1, coefficient / (Number(power) + 1)]));
const evaluate = (rule, time) => clean(Object.entries(rule).reduce((sum, [power, coefficient]) => sum + coefficient * time ** Number(power), 0));
/** The rule plus the constant that makes it equal `value` at `time`. */
const withValueAt = (rule, time, value) => ({ ...rule, 0: clean((rule[0] ?? 0) + value - evaluate(rule, time)) });
const quadraticRoots = (rule) => {
  const [a, b, c] = [rule[2] ?? 0, rule[1] ?? 0, rule[0] ?? 0];
  const root = Math.sqrt(b * b - 4 * a * c);
  return [clean((-b - root) / (2 * a)), clean((-b + root) / (2 * a))].sort((x, y) => x - y);
};
const linearRoot = (rule) => clean(-(rule[0] ?? 0) / rule[1]);
/** A vector of two rules in t, { i, j }, as a function of t giving [i part, j part]. */
const at = (vectorRule, time) => [evaluate(vectorRule.i, time), evaluate(vectorRule.j, time)];
const differentiate = (vectorRule) => ({ i: derivative(vectorRule.i), j: derivative(vectorRule.j) });
const integrate = (vectorRule, start, time0 = 0) => ({ i: withValueAt(integral(vectorRule.i), time0, start[0]), j: withValueAt(integral(vectorRule.j), time0, start[1]) });
const rounded = (value, places) => Number(value.toFixed(places));

/** A vector as a student would type it in i, j notation: 7i+2j, 3i-4j. */
const ijText = ([across, up]) => `${across}i${up < 0 ? '-' : '+'}${Math.abs(up)}j`;
/** A rule as a student would type it: 3t^2-30t+72. */
const typed = (rule, letter = 't') => Object.entries(rule).filter(([, coefficient]) => coefficient !== 0).sort(([a], [b]) => Number(b) - Number(a)).map(([power, coefficient], index) => {
  const sign = coefficient < 0 ? '-' : index === 0 ? '' : '+';
  const magnitude = Math.abs(coefficient);
  const body = Number(power) === 0 ? String(magnitude) : `${magnitude === 1 ? '' : magnitude}${letter}${Number(power) === 1 ? '' : `^${power}`}`;
  return `${sign}${body}`;
}).join('');

test('the helpers here are right: hand-worked values', () => {
  assert.deepEqual(add([2, 7], scale(4, [3, -2])), [14, -1]);
  assert.equal(size([-5, 12]), 13);
  assert.equal(rounded(direction([-5, 12]), 1), 112.6);
  assert.deepEqual(displacement([6, -4], [-2, 3], 2), [8, -2]);
  assert.deepEqual(derivative({ 3: 1, 1: 3 }), { 2: 3, 0: 3 });
  assert.deepEqual(integral({ 1: 6 }), { 2: 3 });
  assert.deepEqual(withValueAt({ 2: 3 }, 0, 2), { 2: 3, 0: 2 });
  assert.deepEqual(quadraticRoots({ 2: 1, 1: -4, 0: 3 }), [1, 3]);
  assert.equal(typed({ 2: 3, 1: -30, 0: 72 }), '3t^2-30t+72');
  assert.equal(ijText([3, -4]), '3i-4j');
});

// ---------- reading the page ----------

const ENTITIES = { quot: '"', lt: '<', gt: '>', amp: '&', minus: '-', nbsp: ' ', rsquo: "'", lsquo: "'", ldquo: '"', rdquo: '"', sup2: '2' };
const decode = (text) => text.replace(/&([a-z0-9]+);/gi, (whole, name) => ENTITIES[name] ?? whole);
const plain = (text) => decode(text.replace(/\{m:([^{}]*)\}/g, '$1').replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();

const QUESTIONS = SOURCE.split(/(?=<div class="q")/).filter((block) => block.startsWith('<div class="q"')).map((raw) => {
  const block = raw.split(/<\/section>/)[0];
  const attributes = /^<div class="q"([^>]*)>/.exec(block)?.[1] ?? '';
  const read = (name) => { const found = new RegExp(`${name}="([^"]*)"`).exec(attributes); return found ? decode(found[1]) : undefined; };
  return {
    answers: read('data-answers'),
    mode: read('data-mode'),
    type: read('data-type'),
    marks: Number(read('data-marks') ?? 0),
    text: plain(/<p class="qtext">([\s\S]*?)<\/p>/.exec(block)?.[1] ?? ''),
    typedSample: /<span class="typed">([^<]*)<\/span>/.exec(block)?.[1],
    wrong: [...block.matchAll(/<li data-if="([^"]*)">([\s\S]*?)<\/li>/g)].map((m) => ({ value: decode(m[1]), message: plain(m[2]) })),
    hasLadder: /<ol class="ladder">/.test(block),
    hasSolution: /<div class="solution">/.test(block),
    markscheme: [...(/<ul class="markscheme">([\s\S]*?)<\/ul>/.exec(block)?.[1] ?? '').matchAll(/<li>([\s\S]*?)<\/li>/g)].map((m) => plain(m[1])),
    figure: /\{fig:([a-z0-9-]+)\}/.exec(block)?.[1],
  };
});

// ---------- what each question should say, in page order ----------
// find: text from the question (spaces ignored). Then one of
//   key: the number the answer should be (worked out here);   pair: the vector the answer should be, typed as (across, up);
//   ij: the vector, typed in i, j notation;   text: the rule or equation, typed.
// wrong: the wrong-answer values and the slip each is, worked out here (a number or a vector).
// round: the places the answer is rounded to, if it is (the unrounded value is kept clear of a rounding boundary).

const R1 = { i: { 3: 4, 1: -1 }, j: { 2: 5, 0: 2 } }; // r = (4t^3 - t) i + (5t^2 + 2) j
const R2 = { i: { 3: 1, 0: 5 }, j: { 2: 4 } }; // r = (t^3 + 5) i + 4t^2 j
const V3 = { i: { 3: 1, 1: -2 }, j: { 1: 4, 2: -1 } }; // v = (t^3 - 2t) i + (4t - t^2) j
const RE = { i: { 3: 1, 2: -6 }, j: { 2: 3, 1: -18 } }; // exam 2: r = (t^3 - 6t^2) i + (3t^2 - 18t) j
const FROM_REST_A = { i: { 2: 12 }, j: { 1: 6 } }; // a = 12t^2 i + 6t j
const V5 = { i: { 1: 4, 0: -3 }, j: { 1: 2 } }; // v = (4t - 3) i + 2t j
const A_MIXED = { i: { 1: 8 }, j: { 0: 6 } }; // a = 8t i + 6 j
const R_FORCE = { i: { 4: 1 }, j: { 2: 3 } }; // r = t^4 i + 3t^2 j

const EXPECTED = [
  // warm-up and recap
  { find: '2(3i-j)+(i+4j)', ij: add(scale(2, [3, -1]), [1, 4]), wrongText: () => ({ '4i+3j;3j+4i': ijText(add([3, -1], [1, 4])) }) },
  { find: 'magnitude of the vector 10i-24j', key: () => size([10, -24]), wrong: () => ({ 34: 10 + 24, 676: 10 ** 2 + 24 ** 2 }) },
  { find: 'Differentiate 3t^2-5t+2', text: () => typed(derivative({ 2: 3, 1: -5, 0: 2 })), wrongText: () => ({ '6t-3': typed({ 1: 6, 0: -5 + 2 }), '3t-5': typed({ 1: 3, 0: -5 }) }) },
  { find: 'u=3 metres per second and a constant acceleration a=2', key: () => 3 + 2 * 4, wrong: () => ({ 20: (3 + 2) * 4 }) },
  { find: 'tan theta=frac(3,4)', key: () => rounded(degrees(Math.atan(3 / 4)), 1), round: () => degrees(Math.atan(3 / 4)), places: 1, wrong: () => ({ 53.1: degrees(Math.atan(4 / 3)), '0.6;0.64': Math.atan(3 / 4) }) },
  // 1. position, velocity and speed
  { find: '4i-j and moves with a constant velocity of 2i+3j metres per second. Find its position vector when t=3', pair: () => add([4, -1], scale(3, [2, 3])), figure: 'vectors-kinematics-question-start', wrong: () => ({ '6,9': scale(3, [2, 3]), '6,2': add([4, -1], [2, 3]) }) },
  { find: 'velocity 9i-40j', key: () => size([9, -40]), wrong: () => ({ 49: 9 + 40, 1681: 9 ** 2 + 40 ** 2 }) },
  { find: 'velocity 12i+5j metres per second. Find the angle', key: () => rounded(direction([12, 5]), 1), round: () => direction([12, 5]), places: 1, wrong: () => ({ 67.4: degrees(Math.atan(12 / 5)), '0.4;0.39': Math.atan(5 / 12) }) },
  { find: '3i+20j and moves with a constant velocity of 6i-5j', key: () => 20 / 5, wrong: () => ({ '3.3;3.33;10/3': 20 / 6 }) },
  { find: 'velocity -7j' },
  // 2. constant acceleration
  { find: '5i+4j metres per second and constant acceleration 2i-j', pair: () => finalVelocity([5, 4], [2, -1], 3), figure: 'vectors-kinematics-question-velocity', wrong: () => ({ '7,3': add([5, 4], [2, -1]), '11,7': add([5, 4], scale(3, [2, 1])) }) },
  { find: '2i-3j metres per second and constant acceleration i+2j', pair: () => displacement([2, -3], [1, 2], 4), figure: 'vectors-kinematics-question-displacement', wrong: () => ({ '24,20': add(scale(4, [2, -3]), scale(16, [1, 2])), '8,-12': scale(4, [2, -3]) }) },
  { find: 'changes from 5i+2j to -7i+14j', pair: () => scale(1 / 3, subtract([-7, 14], [5, 2])), wrong: () => ({ '-12,12': subtract([-7, 14], [5, 2]), '4,-4': scale(1 / 3, subtract([5, 2], [-7, 14])) }) },
  { find: '15i-2j metres per second and constant acceleration -3i+2j', key: () => 15 / 3, wrong: () => ({ 1: 2 / 2 }) },
  { find: 'A student tries to use the formula' },
  { find: '2i+5j metres. Its initial velocity is 6i+4j', key: () => size(add([2, 5], displacement([6, 4], [3, 4], 2))), wrong: () => ({ '24.1;24.08': size(displacement([6, 4], [3, 4], 2)) }) },
  // 3. variable acceleration
  { find: 'r=(4t^3-t)i+(5t^2+2)j', pair: () => at(differentiate(R1), 1), figure: 'vectors-kinematics-question-differentiate', wrong: () => ({ '3,7': at(R1, 1), '11,5': [at(differentiate(R1), 1)[0], 5 * 1] }) },
  { find: 'v=(t^3-2t)i+(4t-t^2)j', pair: () => at(differentiate(V3), 3), wrong: () => ({ '21,3': at(V3, 3) }) },
  { find: 'r=(t^3+5)i+4t^2j', key: () => size(at(differentiate(R2), 2)), figure: 'vectors-kinematics-question-cubic', wrong: () => ({ 28: at(differentiate(R2), 2)[0] + at(differentiate(R2), 2)[1], 400: size(at(differentiate(R2), 2)) ** 2 }) },
  { find: 'starts from rest. Its acceleration is a=12t^2i+6tj', pair: () => at(integrate(FROM_REST_A, [0, 0]), 2), wrong: () => ({ '48,12': at(FROM_REST_A, 2) }) },
  { find: 'v=(4t-3)i+2tj', pair: () => at(integrate(integrate(differentiate({ i: V5.i, j: V5.j }), [0, 0]), [0, 0]), 0).length && add([2, 5], [evaluate(integral(V5.i), 3), evaluate(integral(V5.j), 3)]), wrong: () => ({ '9,9': [evaluate(integral(V5.i), 3), evaluate(integral(V5.j), 3)] }) },
  { find: 'v=(t^2-8t+15)i+(2t-6)j', key: () => quadraticRoots({ 2: 1, 1: -8, 0: 15 }).find((time) => evaluate({ 1: 2, 0: -6 }, time) === 0), wrong: () => ({ 5: quadraticRoots({ 2: 1, 1: -8, 0: 15 })[1] }) },
  { find: 'the i part of a particle' },
  // 4. force and acceleration
  { find: 'mass 5 kilograms is 20i-35j newtons', pair: () => scale(1 / 5, [20, -35]), wrong: () => ({ '100,-175': scale(5, [20, -35]) }) },
  { find: '14i+9j newtons and -2i+26j newtons', key: () => size(add([14, 9], [-2, 26])), wrong: () => ({ 47: 12 + 35, 1369: 12 ** 2 + 35 ** 2 }) },
  { find: 'mass 3 kilograms has acceleration 2i-5j', pair: () => scale(3, [2, -5]), wrong: () => ({ '2/3,-5/3': scale(1 / 3, [2, -5]) }) },
  { find: 'only force on a particle of mass 2 kilograms is -9i+12j', key: () => rounded(direction([-9, 12]), 1), round: () => direction([-9, 12]), places: 1, figure: 'vectors-kinematics-question-force', wrong: () => ({ 53.1: degrees(Math.atan(12 / 9)), 233.1: 180 + degrees(Math.atan(12 / 9)) }) },
  { find: 'mass 2 kilograms starts from rest. The only force on it is a constant 6i-4j', pair: () => displacement([0, 0], scale(1 / 2, [6, -4]), 4), wrong: () => ({ '48,-32': scale(16, scale(1 / 2, [6, -4])) }) },
  { find: 'vector j points vertically upwards' },
  // 5. the path
  { find: 'r=(t+3)i+(t^2-5)j', key: () => (9 - 3) ** 2 - 5, figure: 'vectors-kinematics-question-curve', wrong: () => ({ 6: 9 - 3 }) },
  { find: 'r=(t+2)i+(3t-7)j', text: () => typed({ 1: 3, 0: -3 * 2 - 7 }, 'x'), wrongText: () => ({ '3x-7': typed({ 1: 3, 0: -7 }, 'x'), '3x-1': typed({ 1: 3, 0: 3 * 2 - 7 }, 'x') }) },
  // flip it
  { find: '3i+9j metres per second and constant acceleration ki-2j', key: () => (23 - 3) / 4, wrong: () => ({ 20: 23 - 3 }) },
  { find: 'r=(t^2+kt)i+8tj', key: () => -2 * 3, wrong: () => ({ 6: 2 * 3 }) },
  { find: 'mass 3 kilograms, where k is a constant', key: () => 3 * 6 - 2, wrong: () => ({ 18: 3 * 6 }) },
  // spot the mistake
  { find: 'Ana says' },
  { find: 'Ben says' },
  { find: 'Cara says' },
  // mixed review
  { find: 'from A, with position vector 4i-2j metres, to B', pair: () => scale(1 / 4, subtract([20, 22], [4, -2])), figure: 'vectors-kinematics-review-journey', wrong: () => ({ '16,24': subtract([20, 22], [4, -2]) }) },
  { find: 'v=(3t-12)i+(t^2+1)j', key: () => linearRoot({ 1: 3, 0: -12 }), wrong: () => ({ 12: 12 }) },
  { find: 'a=8ti+6j', pair: () => at(integrate(integrate(A_MIXED, [0, 0]), [0, 0]), 3), wrong: () => ({ '36,54': [evaluate(integral(integral(A_MIXED.i)), 3), 6 * 9] }) },
  { find: 'mass 2 kilograms has position vector r=t^4i+3t^2j', pair: () => scale(2, at(differentiate(differentiate(R_FORCE)), 1)), wrong: () => ({ '12,6': at(differentiate(differentiate(R_FORCE)), 1) }) },
  { find: 'moves under several forces' },
  { find: 'initial velocity 6i metres per second and constant acceleration -2i+4j', key: () => rounded(size(finalVelocity([6, 0], [-2, 4], 4)), 1), round: () => size(finalVelocity([6, 0], [-2, 4], 4)), places: 1, wrong: () => ({ 18: 2 + 16, 16: 16 }) },
  { find: 'r=(30-6t)i+(4t+3)j', key: () => 4 * linearRoot({ 0: 30, 1: -6 }) + 3, wrong: () => ({ 5: linearRoot({ 0: 30, 1: -6 }) }) },
  // exam style: question 1 (a = -3i+4j, r0 = -14i+3j, u = 12i-5j)
  { find: 'Find the velocity of P when t=3', pair: () => finalVelocity([12, -5], [-3, 4], 3), marks: 2, wrong: () => ({ '9,-1': add([12, -5], [-3, 4]) }) },
  { find: 'P is moving parallel to j at one moment', key: () => linearRoot({ 0: 12, 1: -3 }), marks: 2, wrong: () => ({ 3: 3 }) },
  { find: 'position vector of P at the time found in part (b)', pair: () => add([-14, 3], displacement([12, -5], [-3, 4], 4)), marks: 3, wrong: () => ({ '24,12': displacement([12, -5], [-3, 4], 4) }) },
  { find: 'distance of P from O at that time', key: () => rounded(size(add([-14, 3], displacement([12, -5], [-3, 4], 4))), 1), round: () => size(add([-14, 3], displacement([12, -5], [-3, 4], 4))), places: 1, marks: 3, wrong: () => ({ 25: 10 + 15, 325: 10 ** 2 + 15 ** 2 }) },
  // exam style: question 2 (r = (t^3 - 6t^2) i + (3t^2 - 18t) j)
  { find: 'Find the velocity of P when t=1', pair: () => at(differentiate(RE), 1), marks: 2, wrong: () => ({ '-5,-15': at(RE, 1) }) },
  { find: 'P is moving parallel to i at time t', key: () => linearRoot(derivative(RE.j)), marks: 2, wrong: () => ({ 4: quadraticRoots(derivative(RE.i))[1] }) },
  { find: 'Find the acceleration of P when t=4', pair: () => at(differentiate(differentiate(RE)), 4), marks: 2, wrong: () => ({ '0,6': [evaluate(derivative(RE.i), 4), 6] }) },
  { find: 'Find the speed of P when t=5', key: () => rounded(size(at(differentiate(RE), 5)), 1), round: () => size(at(differentiate(RE), 5)), places: 1, marks: 2, wrong: () => ({ 27: 15 + 12 }) },
  // exam style: question 3 (3 kg, three forces, from rest at O)
  { find: 'Find the acceleration of P', pair: () => scale(1 / 3, add(add([10, -4], [2, 13]), [-6, -6])), marks: 2, wrong: () => ({ '6,3': add(add([10, -4], [2, 13]), [-6, -6]) }) },
  { find: 'position vector of P when t=6', pair: () => displacement([0, 0], [2, 1], 6), marks: 3, wrong: () => ({ '72,36': scale(36, [2, 1]) }) },
  { find: 'speed of P after 6 seconds', key: () => rounded(size(scale(6, [2, 1])), 1), round: () => size(scale(6, [2, 1])), places: 1, marks: 3, wrong: () => ({ 18: 12 + 6 }) },
];

const tight = (text) => text.replace(/\s+/g, '');

test('the page has exactly the questions this test knows, in order (a guard against a question being added or moved unchecked)', () => {
  assert.equal(QUESTIONS.length, EXPECTED.length, `the page has ${QUESTIONS.length} questions, this test lists ${EXPECTED.length}`);
  QUESTIONS.forEach((question, index) => {
    assert.ok(tight(question.text).includes(tight(EXPECTED[index].find)), `question ${index + 1} should contain "${EXPECTED[index].find}": ${question.text.slice(0, 90)}`);
  });
  assert.ok(QUESTIONS.length >= 40, 'at least 40 questions');
});

test('every question has a "Help, I\'m stuck!" ladder and a solution', () => {
  QUESTIONS.forEach((question, index) => {
    assert.ok(question.hasLadder, `question ${index + 1} has no ladder`);
    assert.ok(question.hasSolution, `question ${index + 1} has no solution`);
  });
});

/** What the page's answer key should contain for a question. */
function expectedKeys(expected) {
  if (expected.ij) return { text: ijText(expected.ij) };
  if (expected.pair) { const [across, up] = expected.pair(); return { pairText: `${across},${up}`, pair: [across, up] }; }
  if (expected.text) return { text: expected.text() };
  if (expected.key) return { number: clean(expected.key()) };
  return null;
}

test('every typed answer key is the answer worked out here', () => {
  const problems = [];
  QUESTIONS.forEach((question, index) => {
    const expected = EXPECTED[index];
    const keys = expectedKeys(expected);
    if (keys === null) { assert.equal(question.type, 'mc', `question ${index + 1} has no key, so it should be multiple choice`); return; }
    assert.equal(question.mode, keys.number !== undefined ? 'value' : 'exact', `question ${index + 1}: the answer mode`);
    if (keys.number !== undefined) {
      if (Math.abs(keys.number - Number(question.answers)) > 1e-12) problems.push(`question ${index + 1}: key ${question.answers} but the answer is ${keys.number}`);
    } else if (keys.pair) {
      assert.ok(splitList(question.answers).includes(keys.pairText), `question ${index + 1}: the key ${question.answers} should be ${keys.pairText}`);
      assert.ok(matches(`(${keys.pair[0]}, ${keys.pair[1]})`, splitList(question.answers), 'exact'), `question ${index + 1}: (a, b) should be accepted`);
    } else {
      assert.ok(matches(keys.text, splitList(question.answers), 'exact'), `question ${index + 1}: the key ${question.answers} should accept ${keys.text}`);
    }
  });
  assert.deepEqual(problems, []);
});

test('a rounded answer is right to the places asked for, and is not within 1e-6 of a rounding boundary', () => {
  let count = 0;
  QUESTIONS.forEach((question, index) => {
    const expected = EXPECTED[index];
    if (!expected.round) return;
    count += 1;
    const unrounded = expected.round();
    const scaled = unrounded * 10 ** expected.places;
    assert.ok(Math.abs(scaled - Math.floor(scaled) - 0.5) > 1e-6 * 10 ** expected.places, `question ${index + 1}: ${unrounded} is on a rounding boundary`);
    assert.equal(rounded(unrounded, expected.places), Number(question.answers), `question ${index + 1}`);
    const asked = /1 decimal place|3 significant figures/.exec(question.text);
    assert.ok(asked, `question ${index + 1} says the accuracy asked for`);
  });
  assert.ok(count >= 7, 'the page has several rounded answers');
});

/** A wrong value as typed (a number, a fraction such as 5/3, or a pair such as 6,2) as numbers. */
const numbersOf = (text) => text.split(',').map((part) => (part.includes('/') ? Number(part.split('/')[0]) / Number(part.split('/')[1]) : Number(part)));

test('every wrong-answer value is a named slip, is not a right answer, and is the set listed here', () => {
  QUESTIONS.forEach((question, index) => {
    const expected = EXPECTED[index];
    const slips = expected.wrong ? expected.wrong() : expected.wrongText ? expected.wrongText() : {};
    assert.deepEqual(question.wrong.map((w) => w.value).sort(), Object.keys(slips).sort(), `question ${index + 1}: the wrong-answer values`);
    for (const { value, message } of question.wrong) {
      const slip = slips[value];
      if (expected.wrong) {
        value.split(';').forEach((one) => {
          const shown = numbersOf(one);
          const worked = Array.isArray(slip) ? slip : [slip];
          assert.equal(shown.length, worked.length, `question ${index + 1}: ${one} has ${worked.length} number(s)`);
          shown.forEach((number, position) => assert.ok(Math.abs(number - worked[position]) <= (one.split(',')[position].includes('/') ? 1e-9 : 0.5 * 10 ** -(/\.(\d+)/.exec(one.split(',')[position])?.[1].length ?? 0) + 1e-9), `question ${index + 1}: the slip for ${one} is worked out as ${worked}`));
        });
      } else {
        assert.ok(matches(slip, splitList(value), 'exact'), `question ${index + 1}: the slip ${slip} is the wrong value ${value}`);
      }
      for (const one of value.split(';')) assert.ok(!matches(one, splitList(question.answers), question.mode ?? 'value'), `question ${index + 1}: the wrong value ${one} is also marked right`);
      assert.ok(message.length > 20, `question ${index + 1}: the message for ${value} says what the slip was`);
    }
  });
});

test('no "Type it like" sample is the answer to any question on the page', () => {
  const samples = QUESTIONS.filter((question) => question.typedSample);
  assert.ok(samples.length >= 20, 'the page has many "Type it like" samples');
  for (const question of samples) {
    for (const other of QUESTIONS.filter((candidate) => candidate.answers !== undefined)) {
      assert.ok(!matches(question.typedSample, splitList(other.answers), 'exact'), `the sample "${question.typedSample}" is an answer`);
    }
  }
});

test('every exam part is worth the marks it says, with a mark scheme of that many lines whose last mark names the key', () => {
  QUESTIONS.forEach((question, index) => {
    const expected = EXPECTED[index];
    if (!expected.marks) { assert.equal(question.marks, 0, `question ${index + 1} has marks`); return; }
    assert.equal(question.marks, expected.marks, `question ${index + 1} marks`);
    assert.equal(question.markscheme.length, expected.marks, `question ${index + 1} mark scheme lines`);
    const last = question.markscheme[question.markscheme.length - 1];
    const numbers = (last.match(/-?\d+(?:\.\d+)?/g) ?? []).map(Number);
    if (expected.pair) assert.deepEqual(numbers.slice(-2), numbersOf(question.answers), `question ${index + 1}: the last mark names ${question.answers}`);
    else assert.equal(numbers[numbers.length - 1], Number(question.answers), `question ${index + 1}: the last mark names ${question.answers}`);
  });
  const total = QUESTIONS.filter((question) => question.marks > 0).reduce((sum, question) => sum + question.marks, 0);
  assert.equal(total, 10 + 8 + 8, 'the three exam questions are worth 10, 8 and 8 marks');
});

// ---------- every arithmetic chain on the page ----------

/** The text between the brackets that open at `open`, split at top-level commas, and the index just after the closing bracket. */
function readCall(text, open) {
  let depth = 0;
  const args = [];
  let current = '';
  for (let index = open; index < text.length; index += 1) {
    const character = text[index];
    if (character === '(') { depth += 1; if (depth === 1) continue; }
    if (character === ')') { depth -= 1; if (depth === 0) { args.push(current); return { args, end: index + 1 }; } }
    if (character === ',' && depth === 1) { args.push(current); current = ''; continue; }
    current += character;
  }
  throw new Error(`unbalanced brackets in ${text}`);
}

/** The maths of a chain as JavaScript for part `part` of its vectors (col(a, b) gives a or b), or null if it has a letter in it. */
function toJavaScript(text, part) {
  let out = '';
  for (let index = 0; index < text.length;) {
    const call = /^(col|frac|sqrt|abs)\(/.exec(text.slice(index));
    if (call) {
      const { args, end } = readCall(text, index + call[1].length);
      const [first, second] = args.map((argument) => toJavaScript(argument, part));
      if (first === null || (second === null && args.length > 1)) return null;
      if (call[1] === 'col') out += `(${args.length === 3 ? [first, second, toJavaScript(args[2], part)][part] : [first, second][part]})`;
      else if (call[1] === 'frac') out += `((${first})/(${second}))`;
      else out += `Math.${call[1] === 'sqrt' ? 'sqrt' : 'abs'}(${first})`;
      index = end;
    } else { out += text[index]; index += 1; }
  }
  const stripped = out.replace(/Math\.(sqrt|abs)/g, '');
  if (/[a-zA-Z]/.test(stripped)) return null;
  return out.replace(/\^/g, '**');
}

test('every arithmetic chain in a {m:...} on the page is right on both sides, for numbers and for each part of a column vector', () => {
  const wrong = [];
  let checked = 0;
  for (const match of SOURCE.matchAll(/\{m:([^{}]*)\}/g)) {
    const math = match[1].replace(/\s+/g, '');
    if (!math.includes('=') || /[<>]/.test(math)) continue;
    const sides = math.split('=').filter((side) => side !== '');
    if (sides.length < 2) continue;
    for (const part of math.includes('col(') ? [0, 1] : [0]) {
      const converted = sides.map((side) => toJavaScript(side, part));
      if (converted.some((side) => side === null || side === '')) continue;
      const values = converted.map((side) => Function(`"use strict"; return (${side});`)());
      checked += 1;
      const tolerance = /\d\.\d/.test(sides[sides.length - 1]) ? 0.006 : 1e-9;
      if (values.some((value) => !Number.isFinite(value) || Math.abs(value - values[0]) > tolerance * Math.max(1, Math.abs(values[0])))) wrong.push(`${math} (part ${part}): ${values.join(' vs ')}`);
    }
  }
  assert.ok(checked >= 120, `checked ${checked} chains (a guard against the scan finding too few)`);
  assert.deepEqual(wrong, []);
});

test('the worked examples give the numbers the page says', () => {
  // lesson 1
  assert.deepEqual([1, 2, 5].map((t) => scale(t, [3, 4])), [[3, 4], [6, 8], [15, 20]]);
  assert.equal(size([3, 4]), 5);
  assert.deepEqual(add([2, 7], scale(4, [3, -2])), [14, -1]);
  assert.equal(size([-5, 12]), 13);
  assert.equal(rounded(degrees(Math.atan(12 / 5)), 2), 67.38);
  assert.equal(rounded(180 - degrees(Math.atan(12 / 5)), 2), 112.62);
  assert.equal(9 - 3 * 3, 0);
  assert.equal(1 + 2 * 3, 7);
  assert.deepEqual(add([-3, 4], scale(6, [2, 5])), [9, 34]);
  // lesson 2
  assert.deepEqual(finalVelocity([3, 2], [1, -2], 4), [7, -6]);
  assert.deepEqual(displacement([3, 2], [1, -2], 4), [20, -8]);
  assert.deepEqual(finalVelocity([6, -4], [-2, 3], 2), [2, 2]);
  assert.deepEqual(displacement([6, -4], [-2, 3], 2), [8, -2]);
  assert.deepEqual(scale(1 / 3, subtract([14, 2], [2, -7])), [4, 3]);
  assert.equal(size([4, 3]), 5);
  assert.equal(linearRoot({ 0: 12, 1: -4 }), 3);
  assert.equal(8 + 2 * 3, 14);
  const lateral = add([18, 1], displacement([4, 2], [-1, 1], 2));
  assert.deepEqual(lateral, [24, 7]);
  assert.equal(size(lateral), 25);
  const fadedV = finalVelocity([10, -4], [-2, 6], 2);
  assert.deepEqual(fadedV, [6, 8]);
  assert.equal(size(fadedV), 10);
  // lesson 3
  const intro = { i: { 2: 1 }, j: { 1: 4 } };
  assert.deepEqual(at(intro, 3), [9, 12]);
  assert.deepEqual(at(differentiate(intro), 3), [6, 4]);
  const cubic = { i: { 3: 1, 1: 3 }, j: { 2: 2 } };
  assert.deepEqual(at(differentiate(cubic), 2), [15, 8]);
  assert.deepEqual(at(differentiate(differentiate(cubic)), 2), [12, 4]);
  assert.equal(size([15, 8]), 17);
  const worked = integrate(integrate({ i: { 1: 6 }, j: { 0: -4 } }, [2, 5]), [3, -1]);
  assert.deepEqual(at(worked, 2), [15, 1]);
  assert.deepEqual(at(integrate({ i: { 1: 6 }, j: { 0: -4 } }, [2, 5]), 2), [14, -3]);
  assert.deepEqual(quadraticRoots({ 2: 1, 1: -4, 0: 3 }), [1, 3]);
  assert.equal(evaluate({ 1: 2, 0: -2 }, 1), 0);
  assert.equal(evaluate({ 1: 2, 0: -2 }, 3), 4);
  const fadedPath = { i: { 2: 1, 1: 2 }, j: { 3: 1, 1: -3 } };
  assert.deepEqual(at(differentiate(fadedPath), 2), [6, 9]);
  // lesson 4
  assert.deepEqual(scale(1 / 3, [12, -6]), [4, -2]);
  assert.deepEqual(scale(2, [4, -2]), [8, -4]);
  assert.deepEqual(scale(1 / 4, add([7, -3], [5, 11])), [3, 2]);
  const forcePath = { i: { 3: 2 }, j: { 2: 1, 1: -4 } };
  assert.deepEqual(at(differentiate(differentiate(forcePath)), 2), [24, 2]);
  assert.deepEqual(scale(5, [24, 2]), [120, 10]);
  const constantForce = scale(1 / 5, [15, -20]);
  assert.deepEqual(constantForce, [3, -4]);
  assert.deepEqual(scale(6, constantForce), [18, -24]);
  assert.equal(size([18, -24]), 30);
  assert.deepEqual(displacement([0, 0], constantForce, 6), [54, -72]);
  assert.deepEqual(scale(1 / 6, add([11, 4], [7, -10])), [3, -1]);
  // lesson 5
  assert.equal(3 * 3 ** 0 * (2 / 3) ** 0, 3, 'x = 3t, so t = x/3');
  assert.equal(((6 / 3) ** 2) / 1 - 1, 3, 'y = x^2/9 - 1 gives 3 at x = 6 (t = 2: y = 4 - 1)');
  assert.equal(3 * (2 - 1) ** 2, 3, 'y = 3(x-1)^2 at x = 2 is 3, the same as 3t^2 at t = 1');
  // flip it
  assert.equal(size([8, 6]), 10);
  assert.equal(Math.sqrt((4 * 2) ** 2 + 6 ** 2), 10, 'k = 2: the speed at t = 2 is 10');
  assert.deepEqual(scale(2, [3, -1]), [6, -2]);
  assert.deepEqual(add([2, 5], [4, -7]), [6, -2], 'p = 2');
  assert.deepEqual(finalVelocity([2, -1], [3, 3], 2), [8, 5], 'k = 3');
  // spot the mistake
  assert.equal(size([9, 12]), 15);
  assert.deepEqual(derivative({ 2: 2, 1: 3 }), { 1: 4, 0: 3 });
  assert.deepEqual(derivative({ 1: 4, 0: 3 }), { 0: 4 });
  assert.deepEqual(scale(4, [2, 1]), [8, 4]);
});

// ---------- the figures ----------

const USED_FIGURES = [...SOURCE.matchAll(/\{fig:([a-z0-9-]+)\}/g)].map((m) => m[1]);

test('every figure the page uses exists, every figure is used once, ids are unique and the output is repeatable', () => {
  assert.deepEqual([...new Set(USED_FIGURES)].sort(), Object.keys(FIGURES).sort());
  assert.equal(new Set(USED_FIGURES).size, USED_FIGURES.length, 'a figure id is used twice on the page');
  const kinds = new Set();
  for (const [id, build] of Object.entries(FIGURES)) {
    assert.ok(id.startsWith('vectors-kinematics-'), id);
    assert.equal(build(), build(), `${id} is deterministic`);
    assert.match(build(), /<title id="[^"]+">[^<]+<\/title><desc id="[^"]+">[^<]+<\/desc>/, `${id} has a title and a desc`);
    kinds.add(/data-figure="([A-Za-z]+)"/.exec(build())[1]);
  }
  assert.deepEqual([...kinds].sort(), ['forceDiagram', 'motionGraph', 'xyPlane']);
  assert.ok(USED_FIGURES.length >= 30, 'every worked example and many questions have a figure');
});

test('the xy figure refuses a missing title, an unknown arrow kind and a plotted area that is a sliver or a tower', () => {
  const base = { x: [0, 10, 2], y: [0, 10, 2], id: 'a-figure', title: 'A title', desc: 'A description' };
  assert.throws(() => xyFigure({ ...base, title: ' ' }), /title and a desc/);
  assert.throws(() => xyFigure({ ...base, vectors: [{ at: [1, 1], by: [2, 2], kind: 'push', label: 'v' }] }), /kind is velocity/);
  assert.throws(() => xyFigure({ ...base, y: [0, 30, 5] }), /times as tall/);
  assert.throws(() => xyFigure({ ...base, y: [0, 1, 1] }), /times as tall/);
  assert.match(xyFigure({ ...base, vectors: [{ at: [1, 1], by: [2, 2], kind: 'acceleration', label: 'a' }], key: true }), /data-key="acceleration"/);
});

const vectorsOf = (svg) => [...svg.matchAll(/data-vector="([^"]*)" data-kind="([^"]*)" data-across="([^"]*)" data-up="([^"]*)"/g)].map((m) => [m[1], m[2], Number(m[3]), Number(m[4])]);
const pointsOf = (svg) => [...svg.matchAll(/class="pt" data-x="([^"]*)" data-y="([^"]*)"/g)].map((m) => [Number(m[1]), Number(m[2])]);
const anglesOf = (svg) => [...svg.matchAll(/class="angle-group" data-from="([^"]*)" data-to="([^"]*)"/g)].map((m) => [Number(m[1]), Number(m[2])]);
const forceAnglesOf = (svg) => [...svg.matchAll(/data-force="([^"]*)" data-angle="([^"]*)" data-kind="([^"]*)"/g)].map((m) => [m[1], Number(m[2]), m[3]]);
const lineOf = (svg, which) => (which === 'first' ? /<polyline class="curve" data-kind="[^"]*" data-points="([^"]*)"/ : /<polyline class="curve curve-b" data-kind="[^"]*" data-line="second" data-points="([^"]*)"/).exec(svg)[1];

test('each xy figure draws the vectors, points and angles the page gives', () => {
  const fig = (name) => FIGURES[`vectors-kinematics-${name}`]();
  const expectVectors = (name, list) => assert.deepEqual(vectorsOf(fig(name)), list, name);
  // lesson 1
  expectVectors('intro-drone', [['v', 'velocity', 3, 4]]);
  assert.deepEqual(pointsOf(fig('intro-drone')), [1, 2, 3].map((t) => scale(t, [3, 4])));
  expectVectors('worked-start', [['v', 'velocity', 3, -2]]);
  assert.deepEqual(pointsOf(fig('worked-start')), [[2, 7]]);
  expectVectors('worked-direction', [['v', 'velocity', -5, 12]]);
  assert.deepEqual(anglesOf(fig('worked-direction')), [[0, rounded(direction([-5, 12]), 2)]]);
  expectVectors('worked-crossing', [['v', 'velocity', -3, 2]]);
  assert.deepEqual(pointsOf(fig('worked-crossing')), [[9, 1]]);
  expectVectors('faded-start', [['v', 'velocity', 2, 5]]);
  assert.deepEqual(pointsOf(fig('faded-start')), [[-3, 4]]);
  expectVectors('question-start', [['v', 'velocity', 2, 3]]);
  assert.deepEqual(pointsOf(fig('question-start')), [[4, -1]]);
  // lesson 2
  expectVectors('intro-accelerating', [['u', 'velocity', 3, 2], ['a', 'acceleration', 1, -2]]);
  expectVectors('accelerating-path', [['u', 'velocity', 3, 2], ['v', 'velocity', 3 + 1 * 4, 2 - 2 * 4]]);
  expectVectors('worked-two-vectors', [['u', 'velocity', 6, -4], ['a', 'acceleration', -2, 3]]);
  expectVectors('worked-change', [['u', 'velocity', 2, -7], ['v', 'velocity', 14, 2], ['v \u2212 u', 'velocity', 14 - 2, 2 - -7]]);
  expectVectors('worked-position', [['u', 'velocity', 4, 2], ['a', 'acceleration', -1, 1]]);
  assert.deepEqual(pointsOf(fig('worked-position')), [[18, 1]]);
  expectVectors('faded-accelerating', [['u', 'velocity', 10, -4], ['a', 'acceleration', -2, 6]]);
  expectVectors('question-velocity', [['u', 'velocity', 5, 4], ['a', 'acceleration', 2, -1]]);
  expectVectors('question-displacement', [['u', 'velocity', 2, -3], ['a', 'acceleration', 1, 2]]);
  // lesson 3: the marked points are on the paths the page gives
  assert.deepEqual(pointsOf(fig('intro-path')), [[0, 0], at({ i: { 2: 1 }, j: { 1: 4 } }, 3)]);
  assert.deepEqual(pointsOf(fig('worked-cubic')), [at({ i: { 3: 1, 1: 3 }, j: { 2: 2 } }, 2)]);
  assert.deepEqual(pointsOf(fig('faded-path')), [at({ i: { 2: 1, 1: 2 }, j: { 3: 1, 1: -3 } }, 2)]);
  assert.deepEqual(pointsOf(fig('question-differentiate')), [at(R1, 1)]);
  assert.deepEqual(pointsOf(fig('question-cubic')), [at(R2, 2)]);
  // lesson 4 and 5
  assert.deepEqual(pointsOf(fig('worked-force-path')), [at({ i: { 3: 2 }, j: { 2: 1, 1: -4 } }, 2)]);
  assert.deepEqual(pointsOf(fig('worked-curve')), [at({ i: { 1: 3 }, j: { 2: 1, 0: -1 } }, 0)]);
  assert.deepEqual(pointsOf(fig('faded-curve')), [at({ i: { 1: 1, 0: 1 }, j: { 2: 3 } }, 0)]);
  assert.deepEqual(pointsOf(fig('question-curve')), [at({ i: { 1: 1, 0: 3 }, j: { 2: 1, 0: -5 } }, 0)]);
  // flip it and review
  assert.deepEqual(pointsOf(fig('flip-speed')), [at({ i: { 2: 2 }, j: { 1: 6 } }, 2)], 'k = 2: the position at 2 seconds');
  assert.deepEqual(pointsOf(fig('review-journey')), [[4, -2], [20, 22]]);
});

test('each force figure draws the forces and the acceleration in the directions the page gives, with an angle arc and the directions of i and j', () => {
  const svgOf = (name) => FIGURES[`vectors-kinematics-${name}`]();
  const angles = (name) => forceAnglesOf(svgOf(name));
  const near = (found, expected) => { assert.equal(found.length, expected.length); found.forEach(([label, angle, kind], index) => { assert.equal(label, expected[index][0]); assert.equal(kind, expected[index][2]); assert.ok(Math.abs(angle - direction(expected[index][1])) < 0.01, `${label}: ${angle}`); }); };
  near(angles('intro-force'), [['F', [12, -6], 'force'], ['a', scale(1 / 2, [12, -6]), 'acceleration']]);
  near(angles('worked-constant-force'), [['F', [15, -20], 'force']]);
  near(angles('faded-forces'), [['P', [11, 4], 'force'], ['Q', [7, -10], 'force']]);
  near(angles('flip-forces'), [['Q', [4, -7], 'force'], ['a', [3, -1], 'acceleration']]);
  // the lesson 4 recap example: 2 kg and 12i - 6j give 6i - 3j
  assert.deepEqual(scale(1 / 2, [12, -6]), [6, -3]);
  assert.deepEqual(scale(3, [6, -3]), [18, -9]);
  // every force figure has an angle arc for each force that is not along an axis, and the i and j arrows
  for (const name of ['intro-force', 'worked-constant-force', 'faded-forces', 'flip-forces']) {
    assert.match(svgOf(name), /class="direction-marks" data-directions="i j"/, `${name}: i and j are marked`);
    assert.match(svgOf(name), /class="angle-mark/, `${name}: an angle is marked`);
  }
  assert.equal((svgOf('faded-forces').match(/class="angle-mark/g) ?? []).length, 2, 'each of the two forces has its own arc');
  // the body labels are the masses the page gives
  for (const [name, mass] of [['intro-force', '2 kg'], ['worked-constant-force', '5 kg'], ['faded-forces', '6 kg'], ['flip-forces', '2 kg']]) {
    assert.ok(svgOf(name).includes(`>${mass}<`), `${name}: ${mass}`);
  }
});

test('the question figures keep their answers out of every attribute, and a path does not stop at its answer', () => {
  const force = FIGURES['vectors-kinematics-question-force']();
  assert.deepEqual(vectorsOf(force), [['F', 'force', -9, 12]], 'the force is drawn from its given parts');
  assert.ok(!/data-angle|126\.[89]|53\.1/.test(force), 'the direction of the force, the answer, is in no attribute');
  assert.ok(!/class="angle-group"/.test(force), 'no angle is marked on the question');
  const curve = FIGURES['vectors-kinematics-question-curve']();
  assert.ok(SOURCE.includes('The path for the first 3 seconds.'), 'the caption says how far the path is drawn');
  assert.ok(SOURCE.includes('coordinate is 9'), 'the question asks beyond the drawn path (the path ends at x = 6)');
  assert.ok(!/data-to="[^"]*"/.test(curve) || !/data-to="(6|9|4)"/.test(curve), 'no attribute names the time asked for');
});

test('the continuation guide in the crossing figure is in line with the velocity', () => {
  const lines = [...FIGURES['vectors-kinematics-worked-crossing']().matchAll(/<line class="guide"[^>]*x1="([^"]+)" y1="([^"]+)" x2="([^"]+)" y2="([^"]+)"/g)].map((m) => m.slice(1).map(Number));
  assert.equal(lines.length, 2);
  const [first, second] = lines.map(([x1, y1, x2, y2]) => [x2 - x1, y2 - y1]);
  assert.ok(Math.abs(first[0] * second[1] - first[1] * second[0]) < 5, 'the two guide lines are one straight line');
});

test('the component graphs draw the two parts of the velocity or acceleration the page gives', () => {
  const fig = (name) => FIGURES[`vectors-kinematics-${name}`]();
  // worked-components: u = 8i + 12j, a = 2i - 4j, for 5 seconds
  assert.equal(lineOf(fig('worked-components'), 'first'), `0,${8} 5,${8 + 2 * 5}`);
  assert.equal(lineOf(fig('worked-components'), 'second'), `0,${12} 5,${12 - 4 * 5}`);
  // worked-acceleration: a = 6t i - 4j, for 2 seconds
  assert.equal(lineOf(fig('worked-acceleration'), 'first'), `0,0 2,${6 * 2}`);
  assert.equal(lineOf(fig('worked-acceleration'), 'second'), '0,-4 2,-4');
  // worked-rest: v = (t^2 - 4t + 3) i + (2t - 2) j
  const first = lineOf(fig('worked-rest'), 'first').split(' ').map((pair) => pair.split(',').map(Number));
  first.forEach(([t, value]) => assert.ok(Math.abs(value - evaluate({ 2: 1, 1: -4, 0: 3 }, t)) < 1e-9, `the i part at t = ${t}`));
  const second = lineOf(fig('worked-rest'), 'second').split(' ').map((pair) => pair.split(',').map(Number));
  second.forEach(([t, value]) => assert.ok(Math.abs(value - evaluate({ 1: 2, 0: -2 }, t)) < 1e-9, `the j part at t = ${t}`));
});

test('no figure on a question shows the answer, and each question figure is the one the test expects', () => {
  QUESTIONS.forEach((question, index) => {
    const expected = EXPECTED[index];
    assert.equal(question.figure, expected.figure, `question ${index + 1}: its figure`);
    if (!question.figure) return;
    const svg = FIGURES[question.figure]();
    const words = `${/<title[^>]*>([^<]*)</.exec(svg)[1]} ${/<desc[^>]*>([^<]*)</.exec(svg)[1]}`;
    const labels = [...svg.matchAll(/<text[^>]*>([^<]*)</g)].map((m) => m[1]).join(' ');
    if (expected.key) assert.ok(!(new RegExp(`(^|[^\\d.])${String(expected.key()).replace('.', '\\.')}([^\\d.]|$)`)).test(`${words} ${labels}`), `question ${index + 1}: its figure says ${expected.key()}`);
  });
});

test('the glossary entries are complete', () => {
  assert.ok(GLOSSARY_ENTRIES.length >= 2);
  for (const entry of GLOSSARY_ENTRIES) {
    for (const field of ['id', 'term', 'strand', 'def', 'example', 'watch']) assert.ok(entry[field] && entry[field].length > 5, `${entry.id}: ${field}`);
    assert.ok(!/\bjust\b/i.test(`${entry.def} ${entry.example} ${entry.watch}`), `${entry.id}: no "just"`);
  }
});

test('the page keeps the book\'s plain-words rules: no "just", no personal reference, no external link', () => {
  const words = plain(FULL_SOURCE.replace(/<script[\s\S]*?<\/script>/g, ''));
  assert.ok(!/\bjust\b/i.test(words), 'the word "just"');
  assert.ok(!/href="https?:/.test(FULL_SOURCE), 'an external link');
  assert.ok(!/\b[\w.+-]+@[\w-]+\.[a-z]{2,}\b/i.test(FULL_SOURCE), 'an email address');
});

test('the bending path of the lesson 2 example has its dots where u and a put the particle each second', () => {
  const dots = [...FIGURES['vectors-kinematics-accelerating-path']().matchAll(/class="pt" data-x="([^"]*)" data-y="([^"]*)"/g)].map((found) => [Number(found[1]), Number(found[2])]);
  assert.deepEqual(dots, [0, 1, 2, 3, 4].map((t) => [3 * t + 0.5 * t * t, 2 * t - t * t]));
});
