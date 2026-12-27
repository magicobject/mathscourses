// Checks for the Mechanics "Friction" page (src/pages/courses/a-level-mechanics/friction.html) that a general test cannot make:
//  - every answer key and wrong-answer value is worked out again HERE, from the numbers in the question, with this
//    file's own small helpers (weight, normal reaction and friction on a level floor and on a slope, constant
//    acceleration, the contact force), never from the page;
//  - every arithmetic chain in a {m:...} (such as {m:0.4*245=98}) is evaluated and each side must agree (a rounded
//    result is written with ~=, never =);
//  - every key is written to the accuracy its question states and its unrounded value is not within 1e-6 of a rounding
//    boundary;
//  - every wrong-answer value is a named slip, is not also a right answer, and the set of them is the one listed here;
//  - a mark scheme's last mark names the key;
//  - the figures are built from the numbers the page gives, and no figure on a question shows the answer.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { matches } from '../public/js/book-answer.mjs';
import { FIGURES } from '../src/book/mech/figures/friction.mjs';
import { withoutPushIt } from './support/further-push-it.mjs';

const PAGE = join(import.meta.dirname, '..', 'src', 'pages', 'courses', 'a-level-mechanics', 'friction.html');
const FULL_SOURCE = readFileSync(PAGE, 'utf8');
const SOURCE = withoutPushIt(FULL_SOURCE); // the optional "Push it!" questions are checked in mech-push-it.test.mjs
const G = 9.8;

// ---------- this file's own mechanics ----------

const clean = (value) => Number(value.toPrecision(12)); // removes float noise such as 137.20000000000002
const radians = (degrees) => (degrees * Math.PI) / 180;
const sin = (degrees) => Math.sin(radians(degrees));
const cos = (degrees) => Math.cos(radians(degrees));
const tan = (degrees) => Math.tan(radians(degrees));
const degreesOf = (value) => (value * 180) / Math.PI;
const sigFigs = (value, figures) => Number(value.toPrecision(figures));
const weightOf = (massKg) => clean(massKg * G);
/** The greatest friction on a body whose normal reaction is `normalReaction`. */
const greatestFriction = (coefficient, normalReaction) => coefficient * normalReaction;
const reactionOnSlope = (massKg, angle) => weightOf(massKg) * cos(angle);
const weightAlongSlope = (massKg, angle) => weightOf(massKg) * sin(angle);
/** Acceleration down a rough slope of a body sliding down (negative if the friction wins). */
const accelerationDownRoughSlope = (angle, coefficient) => G * (sin(angle) - coefficient * cos(angle));
/** Acceleration (up the slope positive) of a body moving up with no pull. */
const accelerationUpRoughSlope = (angle, coefficient) => -G * (sin(angle) + coefficient * cos(angle));
const distanceToStop = (speed, acceleration) => (speed * speed) / (-2 * acceleration);
const contactForce = (friction, normalReaction) => Math.hypot(friction, normalReaction);

test('the helpers here are right: hand-worked values', () => {
  assert.equal(weightOf(25), 245);
  assert.equal(clean(greatestFriction(0.4, 245)), 98);
  assert.equal(clean(reactionOnSlope(2, 60) * 2), clean(weightOf(2) * 2 * cos(60)));
  assert.ok(Math.abs(weightAlongSlope(2, 30) - 9.8) < 1e-9);
  assert.ok(Math.abs(accelerationDownRoughSlope(30, 0) - 4.9) < 1e-9);
  assert.ok(Math.abs(accelerationUpRoughSlope(0, 0.3) + 2.94) < 1e-9);
  assert.equal(clean(distanceToStop(6, -2)), 9);
  assert.equal(contactForce(5, 12), 13);
  assert.equal(sigFigs(41.16, 3), 41.2);
});

// ---------- reading the page ----------

const ENTITIES = { quot: '"', lt: '<', gt: '>', amp: '&', minus: '-', nbsp: ' ', rsquo: "'", lsquo: "'", ldquo: '"', rdquo: '"', divide: '/', times: '*', deg: '\u00b0' };
const decode = (text) => text.replace(/&([a-z]+);/gi, (whole, name) => ENTITIES[name] ?? whole);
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
    wrong: [...block.matchAll(/<li data-if="([^"]*)">([\s\S]*?)<\/li>/g)].map((m) => ({ value: decode(m[1]), message: plain(m[2]) })),
    hasLadder: /<ol class="ladder">/.test(block),
    hasSolution: /<div class="solution">/.test(block),
    markscheme: [...(/<ul class="markscheme">([\s\S]*?)<\/ul>/.exec(block)?.[1] ?? '').matchAll(/<li>([\s\S]*?)<\/li>/g)].map((m) => plain(m[1])),
    figure: /\{fig:([a-z0-9-]+)\}/.exec(block)?.[1],
  };
});

// ---------- what each question should say, in page order ----------
// find: text from the question; key: the answer worked out here; accuracy: a number of significant figures, 'exactly',
// 'nearest degree' or a number of decimal places as { places }; wrong: the wrong-answer values (and the slip each is).

const EXPECTED = [
  // warm-up and recap
  { find: 'rests on a horizontal table', key: () => weightOf(11), accuracy: 3, wrong: () => ({ 11: 11, 110: 11 * 10 }) },
  { find: 'smooth slope at 22', key: () => weightAlongSlope(5, 22), accuracy: 3, wrong: () => ({ 45.4: reactionOnSlope(5, 22) }) },
  { find: 'resultant force on a body of mass 2.5 kg is 20 N', key: () => 20 / 2.5, accuracy: 'exactly', wrong: () => ({ 50: 20 * 2.5 }) },
  { find: 'Solve 0.35R=12.6', key: () => 12.6 / 0.35, accuracy: 'exactly', wrong: () => ({ 4.41: 12.6 * 0.35 }) },
  { find: 'has tan theta=0.6', key: () => Math.round(degreesOf(Math.atan(0.6))), accuracy: 'nearest degree', wrong: () => ({ 37: Math.round(degreesOf(Math.asin(0.6))) }) },
  // 1. friction and the limit
  { find: 'block of mass 7 kg is on a rough horizontal floor', key: () => greatestFriction(0.6, weightOf(7)), accuracy: 3, figure: 'friction-q-block', wrong: () => ({ 4.2: 7 * 0.6, 114: weightOf(7) / 0.6 }) },
  { find: 'box of mass 12 kg is on a rough horizontal floor. It is on the point of sliding', key: () => 58.8 / weightOf(12), accuracy: 3, wrong: () => ({ 2: weightOf(12) / 58.8, 6: 58.8 / 9.8 }) },
  { find: 'greatest friction the floor can give is 30 N' },
  { find: 'suitcase of mass 30 kg', key: () => greatestFriction(0.25, weightOf(30)), accuracy: 3, figure: 'friction-q-suitcase', wrong: () => ({ 7.5: 30 * 0.25, 1176: weightOf(30) / 0.25 }) },
  { find: 'box of mass 9 kg is on a rough horizontal floor with coefficient of friction 0.45', figure: 'friction-q-box-pushed' },
  // 2. rough horizontal surfaces
  { find: 'block of mass 8 kg is pushed along a rough horizontal floor', key: () => (40 - greatestFriction(0.3, weightOf(8))) / 8, accuracy: 3, figure: 'friction-q-block-pushed', wrong: () => ({ 5: 40 / 8, 4.7: (40 - 0.3 * 8) / 8 }) },
  { find: 'puck of mass 0.4 kg', key: () => 0.15 * G, accuracy: 3, figure: 'friction-q-puck', wrong: () => ({ 0.15: 0.15, 1.5: 0.15 * 10 }) },
  { find: 'crate of mass 8 kg moves at 8 metres per second', key: () => distanceToStop(8, -0.25 * G), accuracy: 3, figure: 'friction-q-crate-stopping', wrong: () => ({ 12.8: distanceToStop(8, -0.25 * 10), 26.1: 64 / (0.25 * G) }) },
  { find: 'One person pushes it along with a horizontal force of 50 N', key: () => weightOf(12) + 25, accuracy: 3, figure: 'friction-q-box-shoved', wrong: () => ({ 92.6: weightOf(12) - 25, 118: weightOf(12) }) },
  { find: 'Why is the friction smaller the second time' },
  { find: 'sled of mass 35 kg', key: () => 56 / weightOf(35), accuracy: 3, figure: 'friction-q-sled', wrong: () => ({ 6.13: weightOf(35) / 56, 5.71: 56 / 9.8 }) },
  // 3. rough slopes: will the body slip?
  { find: 'toboggan of mass 3 kg', key: () => weightAlongSlope(3, 40), accuracy: 3, figure: 'friction-q-slope-skier', wrong: () => ({ 20.3: greatestFriction(0.9, reactionOnSlope(3, 40)), 22.5: reactionOnSlope(3, 40) }) },
  { find: 'tile is on a tray tilted at 25', figure: 'friction-q-slope-tray' },
  { find: 'block of mass 4 kg is on the point of slipping down a rough slope at 38', key: () => reactionOnSlope(4, 38), accuracy: 3, figure: 'friction-q-slope-limiting', wrong: () => ({ 24.1: weightAlongSlope(4, 38), 39.2: weightOf(4) }) },
  { find: 'suitcase is at rest on a ramp at 18', figure: 'friction-q-slope-suitcase' },
  { find: 'light block stays at rest on a rough slope' },
  // 4. rough slopes: sliding
  { find: 'block of mass 2.5 kg slides down a rough slope at 42', key: () => accelerationDownRoughSlope(42, 0.2), accuracy: 3, figure: 'friction-q-down-42', wrong: () => ({ 6.56: G * sin(42), '4.60': G * sin(42) - 0.2 * G }) },
  { find: 'sledge of mass 20 kg is hauled up', key: () => (150 - weightAlongSlope(20, 25) - 0.1 * reactionOnSlope(20, 25)) / 20, accuracy: 3, figure: 'friction-q-hauled-up', wrong: () => ({ 4.25: (150 - weightAlongSlope(20, 25) + 0.1 * reactionOnSlope(20, 25)) / 20 }) },
  { find: 'slides down a rough slope at 35', key: () => (G * sin(35) - 2.5) / (G * cos(35)), accuracy: 3, figure: 'friction-q-down-35', wrong: () => ({ '0.700': tan(35) }) },
  { find: 'slides up a rough slope. In which direction' },
  { find: 'projected up a rough slope at 20', key: () => distanceToStop(6, accelerationUpRoughSlope(20, 0.4)), accuracy: 3, figure: 'friction-q-up-20', wrong: () => ({ 5.37: distanceToStop(6, -G * sin(20)), 4.89: distanceToStop(6, -0.4 * G * cos(20)) }) },
  { find: 'released from rest on a rough slope at 32', key: () => Math.sqrt(2 * accelerationDownRoughSlope(32, 0.35) * 3), accuracy: 3, figure: 'friction-q-released', wrong: () => ({ 5.58: Math.sqrt(2 * G * sin(32) * 3), 2.28: accelerationDownRoughSlope(32, 0.35) }) },
  // 5. the contact force
  { find: 'normal reaction of 70 N and a friction of 24 N', key: () => contactForce(24, 70), accuracy: 'exactly', wrong: () => ({ 94: 70 + 24 }) },
  { find: 'contact force of the surface on the body is 61 N', key: () => Math.sqrt(61 * 61 - 60 * 60), accuracy: 'exactly', wrong: () => ({ 1: 61 - 60, 85.6: Math.hypot(61, 60) }) },
  { find: 'contact force of the slope on the body is correct' },
  { find: 'coefficient of friction 0.75. The magnitude of the contact force', key: () => 65 / Math.hypot(0.75, 1), accuracy: 'exactly', wrong: () => ({ 48.75: 65 * 0.75, 37.1: 65 / 1.75 }) },
  // flip it
  { find: 'steepest angle the slope can have', figure: 'friction-q-steepest', key: () => degreesOf(Math.atan(0.45)), accuracy: { places: 1 }, wrong: () => ({ 26.7: degreesOf(Math.asin(0.45)), 65.8: degreesOf(Math.atan(1 / 0.45)) }) },
  { find: 'on the point of sliding when a horizontal force of 36 N', key: () => (36 / 0.3) / G, accuracy: 3, figure: 'friction-q-box-flip', wrong: () => ({ 120: 36 / 0.3, 10.8: 36 * 0.3 }) },
  { find: 'sledge of mass 4 kg is pulled up a rough slope', key: () => (40 - weightAlongSlope(4, 25) - 4 * 1.5) / reactionOnSlope(4, 25), accuracy: 3, figure: 'friction-q-sledge-flip', wrong: () => ({ 0.957: (40 - 4 * 1.5) / reactionOnSlope(4, 25), 0.445: (40 - weightAlongSlope(4, 25) - 4 * 1.5) / weightOf(4) }) },
  // spot the mistake
  { find: 'Dev says' },
  { find: 'Eli says' },
  { find: 'Fay says' },
  // mixed review
  { find: 'box of mass 20 kg is at rest on a rough horizontal floor', key: () => ((90 - greatestFriction(0.25, weightOf(20))) / 20) * 4, accuracy: 3, wrong: () => ({ 18: (90 / 20) * 4 }) },
  { find: 'units of the coefficient of friction' },
  { find: 'slides 2.4 metres down the slope in 2 seconds', figure: 'friction-q-slide-time', key: () => (G * sin(30) - (2 * 2.4) / 4) / (G * cos(30)), accuracy: 3, wrong: () => ({ 0.577: tan(30) }) },
  { find: 'block of mass 10 kg is on a rough horizontal floor with coefficient of friction 0.3', key: () => greatestFriction(0.3, weightOf(10)), accuracy: 3, wrong: () => ({ 98: weightOf(10), 40: 40 }) },
  // exam style
  { find: 'Show that the normal reaction of the floor on the crate', type: 'show', marks: 2 },
  { find: 'crate moves at a constant speed. Find', key: () => (0.12 * weightOf(28)) / (cos(25) + 0.12 * sin(25)), accuracy: 3, marks: 4, wrong: () => ({ 32.9: 0.12 * weightOf(28), 36.3: (0.12 * weightOf(28)) / cos(25) }) },
  { find: 'tension is now increased to 50 N', key: () => (50 * cos(25) - 0.12 * (weightOf(28) - 50 * sin(25))) / 28, accuracy: 3, marks: 3, wrong: () => ({ 1.62: (50 * cos(25)) / 28, 0.442: (50 * cos(25) - 0.12 * weightOf(28)) / 28 }) },
  { find: 'Find the normal reaction of the plane on the parcel', key: () => reactionOnSlope(7, 26), accuracy: 3, marks: 2, wrong: () => ({ 68.6: weightOf(7), 30.1: weightAlongSlope(7, 26) }) },
  { find: 'Find the acceleration of the parcel', key: () => accelerationDownRoughSlope(26, 0.45), accuracy: 3, marks: 3, wrong: () => ({ '4.30': G * sin(26) }) },
  { find: 'time the parcel takes to slide the first 6 metres', key: () => Math.sqrt((2 * 6) / accelerationDownRoughSlope(26, 0.45)), accuracy: 3, marks: 2, wrong: () => ({ 36.1: (2 * 6) / accelerationDownRoughSlope(26, 0.45) }) },
  { find: 'Show that the parcel would then stay at rest', type: 'show', marks: 2 },
];

/** The page spaces out + and - around some symbols; the finds here are written without those spaces. */
const tight = (text) => text.replace(/\s*([+-])\s*/g, '$1');

test('the page has exactly the questions this test knows, in order (a guard against a question being added or moved unchecked)', () => {
  assert.equal(QUESTIONS.length, EXPECTED.length, `the page has ${QUESTIONS.length} questions, this test lists ${EXPECTED.length}`);
  QUESTIONS.forEach((question, index) => {
    assert.ok(tight(question.text).includes(tight(EXPECTED[index].find)), `question ${index + 1} should contain "${EXPECTED[index].find}": ${question.text.slice(0, 80)}`);
  });
  assert.ok(QUESTIONS.length >= 40, 'at least 40 questions');
});

test('every question has a "Help, I\'m stuck!" ladder and a solution', () => {
  QUESTIONS.forEach((question, index) => {
    assert.ok(question.hasLadder, `question ${index + 1} has no ladder`);
    assert.ok(question.hasSolution, `question ${index + 1} has no solution`);
  });
});

/** The number of significant figures a written number shows (trailing zeros of a whole number are not counted). */
const writtenFigures = (text) => text.replace(/^-/, '').replace('.', '').replace(/^0+/, '').replace(/0+$/, '').length;

test('every typed answer key is the answer worked out here, to the accuracy the question states', () => {
  const problems = [];
  QUESTIONS.forEach((question, index) => {
    const expected = EXPECTED[index];
    if (!expected.key) { // multiple choice or a "show" part: no typed key
      if (expected.type !== 'show') assert.equal(question.type, 'mc', `question ${index + 1} has no key, so it should be multiple choice`);
      return;
    }
    const truth = expected.key();
    assert.ok(expected.accuracy, `question ${index + 1}: say its accuracy here`);
    if (expected.accuracy === 'exactly') {
      assert.match(question.text, /exactly/, `question ${index + 1} says "exactly"`);
      if (Math.abs(clean(truth) - Number(question.answers)) > 1e-12) problems.push(`question ${index + 1}: key ${question.answers} but the answer is ${clean(truth)}`);
    } else if (expected.accuracy === 'nearest degree') {
      assert.match(question.text, /to the nearest degree/, `question ${index + 1} says "to the nearest degree"`);
      if (Math.round(truth) !== Number(question.answers)) problems.push(`question ${index + 1}: key ${question.answers} but ${truth} to the nearest degree is ${Math.round(truth)}`);
      assert.ok(Math.abs((truth % 1) - 0.5) > 1e-6, `question ${index + 1}: ${truth} is on a rounding boundary`);
    } else if (typeof expected.accuracy === 'object') {
      assert.match(question.text, /to 1 decimal place/, `question ${index + 1} says "to 1 decimal place"`);
      const rounded = Number(truth.toFixed(expected.accuracy.places));
      if (rounded !== Number(question.answers)) problems.push(`question ${index + 1}: key ${question.answers} but ${truth} to ${expected.accuracy.places} decimal place is ${rounded}`);
      assert.ok(Math.abs(((truth * 10 ** expected.accuracy.places) % 1) - 0.5) > 1e-6, `question ${index + 1}: ${truth} is on a rounding boundary`);
    } else {
      assert.match(question.text, new RegExp(`to ${expected.accuracy} significant figures`), `question ${index + 1} states ${expected.accuracy} significant figures`);
      const rightlyRounded = sigFigs(truth, expected.accuracy);
      if (rightlyRounded !== Number(question.answers)) problems.push(`question ${index + 1}: key ${question.answers} but ${truth} to ${expected.accuracy} significant figures is ${rightlyRounded}`);
      assert.ok(writtenFigures(question.answers) <= expected.accuracy, `question ${index + 1}: the key shows more than ${expected.accuracy} significant figures`);
      const step = 10 ** (Math.floor(Math.log10(Math.abs(truth))) - expected.accuracy + 1);
      const fromBoundary = Math.abs(((Math.abs(truth) / step) % 1) - 0.5) * step;
      assert.ok(fromBoundary > 1e-6, `question ${index + 1}: ${truth} is within 1e-6 of a rounding boundary`);
    }
  });
  assert.deepEqual(problems, []);
});

test('every numeric question states how accurately to answer, and an answer that uses g is asked to 3 significant figures', () => {
  QUESTIONS.forEach((question, index) => {
    if (!question.answers || question.mode !== 'value') return;
    assert.match(question.text, /exactly|significant figures|decimal place|nearest degree/, `question ${index + 1} states no accuracy`);
  });
  assert.ok(EXPECTED.filter((expected) => expected.key && expected.accuracy === 3).length >= 25, 'the g questions are asked to 3 significant figures');
});

test('every wrong-answer value is a named slip, is not a right answer, and is the set listed here', () => {
  QUESTIONS.forEach((question, index) => {
    const expected = EXPECTED[index];
    const slips = expected.wrong ? expected.wrong() : {};
    assert.deepEqual(question.wrong.map((w) => w.value).sort(), Object.keys(slips).sort(), `question ${index + 1}: the wrong-answer values`);
    for (const { value, message } of question.wrong) {
      const slip = slips[value];
      const shown = Number(value);
      const places = (value.split('.')[1] ?? '').length;
      const tolerance = 0.5 * 10 ** -places + 1e-9;
      const sameAsSlip = expected.accuracy === 3 ? Math.abs(shown - sigFigs(slip, 3)) <= 1e-9 || Math.abs(shown - slip) <= tolerance : Math.abs(shown - slip) <= tolerance;
      assert.ok(sameAsSlip, `question ${index + 1}: the slip for ${value} is worked out as ${slip}`);
      assert.ok(!matches(value, question.answers, question.mode), `question ${index + 1}: the wrong value ${value} is also marked right`);
      assert.ok(message.length > 20, `question ${index + 1}: the message for ${value} says what the slip was`);
    }
  });
});

test('no question sets g = 10', () => {
  for (const question of QUESTIONS) assert.ok(!/g\s*=\s*10(?!\.)/.test(question.text), 'no question sets g = 10');
});

test('every exam part is worth the marks it says, with a mark scheme of that many lines whose last mark names the key', () => {
  QUESTIONS.forEach((question, index) => {
    const expected = EXPECTED[index];
    if (!expected.marks) { assert.equal(question.marks, 0, `question ${index + 1} has marks`); return; }
    assert.equal(question.marks, expected.marks, `question ${index + 1} marks`);
    assert.equal(question.markscheme.length, expected.marks === 4 && !expected.key ? 4 : expected.marks, `question ${index + 1} mark scheme lines`);
    if (expected.key) {
      const last = question.markscheme[question.markscheme.length - 1];
      const shown = last.replace(/[^\d.\-]+/g, ' ').trim().split(' ').pop();
      assert.equal(shown, question.answers, `question ${index + 1}: the last mark names ${question.answers}`);
    }
  });
  const marks = QUESTIONS.reduce((total, question) => total + question.marks, 0);
  assert.equal(marks, 9 + 9, 'the two exam questions are worth 9 and 9 marks');
});

// ---------- every arithmetic chain on the page ----------

/** A {m:...} chain such as 0.4*245=98, with only numbers and arithmetic in it, as a list of its sides. */
function numericSides(math) {
  const text = math.replace(/\s+/g, '').replace(/frac\(([^(),]+),([^()]+)\)/g, '(($1)/($2))').replace(/sqrt\(/g, 'Math.sqrt(').replace(/\^/g, '**').replace(/\)\(/g, ')*(').replace(/(\d)\(/g, '$1*(');
  if (!text.includes('=')) return null;
  if (/[a-zA-Z]/.test(text.replace(/Math\.sqrt/g, ''))) return null;
  if (!/^[\d.+\-*/()=,Math.sqrt]*$/.test(text)) return null;
  return text.split('=').filter((side) => side !== '');
}

test('every arithmetic chain in a {m:...} on the page is right on both sides', () => {
  const chains = [...SOURCE.matchAll(/\{m:([^{}]*)\}/g)].map((m) => m[1]).map((math) => ({ math, sides: numericSides(math) })).filter((entry) => entry.sides && entry.sides.length >= 2);
  assert.ok(chains.length >= 20, `found ${chains.length} chains (a guard against the scan finding none)`);
  const wrong = chains.filter(({ sides }) => {
    const values = sides.map((side) => Function(`"use strict"; return (${side});`)());
    return values.some((value) => Math.abs(value - values[0]) > 1e-9 * Math.max(1, Math.abs(values[0])));
  }).map(({ math }) => math);
  assert.deepEqual(wrong, []);
});

test('the worked examples and lesson examples give the numbers the page says', () => {
  const near = (actual, expected, places = 2) => assert.ok(Math.abs(actual - expected) < 0.5 * 10 ** -places + 1e-9, `${actual} should round to ${expected}`);
  // 1. friction and the limit
  assert.equal(weightOf(10), 98);
  assert.equal(clean(0.5 * 98), 49);
  assert.equal(clean(greatestFriction(0.4, weightOf(25))), 98, 'the crate: 80 N is less than 98 N');
  assert.ok(80 < 98);
  assert.equal(clean(greatestFriction(0.3, weightOf(15))), 44.1);
  assert.equal(weightOf(40), 392);
  assert.equal(clean(greatestFriction(0.35, 392)), 137.2);
  assert.equal(weightOf(18), 176.4);
  assert.equal(clean(greatestFriction(0.2, 176.4)), 35.28);
  assert.ok(30 < 35.28, 'the sled stays at rest');
  // 2. rough horizontal surfaces
  assert.equal(clean((60 - 49) / 10), 1.1);
  assert.equal(clean((150 - greatestFriction(0.2, weightOf(30))) / 30), 3.04);
  assert.equal(clean(weightOf(1.5)), 14.7);
  assert.equal(clean(0.4 * weightOf(1.5)), 5.88);
  near(-0.4 * G, -3.92);
  const sackReaction = weightOf(20) - 60 * sin(40);
  near(60 * sin(40), 38.57);
  near(sackReaction, 157.4, 1);
  near(0.2 * sackReaction, 31.49);
  near(60 * cos(40), 45.96);
  near((60 * cos(40) - 0.2 * sackReaction) / 20, 0.724, 3);
  assert.equal(clean((150 - greatestFriction(0.25, weightOf(40))) / 40), 1.3);
  assert.ok(Math.abs(weightOf(10) - 40 * sin(30) - 78) < 1e-9);
  // 3. rough slopes at rest
  near(weightOf(2) * cos(30), 16.97);
  near(weightAlongSlope(2, 30), 9.8);
  near(tan(30), 0.577, 3);
  near(reactionOnSlope(6, 30), 50.92);
  near(greatestFriction(0.4, reactionOnSlope(6, 30)), 20.4, 1);
  assert.ok(weightAlongSlope(6, 30) > greatestFriction(0.4, reactionOnSlope(6, 30)), 'the 6 kg block slips');
  assert.ok(tan(30) > 0.4);
  near(reactionOnSlope(8, 20), 73.7, 1);
  near(greatestFriction(0.5, reactionOnSlope(8, 20)), 36.8, 1);
  near(weightAlongSlope(8, 20), 26.8, 1);
  assert.ok(weightAlongSlope(8, 20) < greatestFriction(0.5, reactionOnSlope(8, 20)), 'the 8 kg box stays');
  near(tan(20), 0.364, 3);
  near(tan(28), 0.532, 3);
  near(reactionOnSlope(10, 15), 94.66);
  near(greatestFriction(0.3, reactionOnSlope(10, 15)), 28.4, 1);
  near(weightAlongSlope(10, 15), 25.4, 1);
  assert.ok(weightAlongSlope(10, 15) < greatestFriction(0.3, reactionOnSlope(10, 15)), 'the crate on the ramp stays');
  assert.equal(weightOf(4.5), 44.1);
  near(44.1 * sin(24), 17.9, 1);
  // 4. rough slopes sliding
  near(accelerationDownRoughSlope(30, 0.3) * 2, 4.708, 3);
  near(accelerationDownRoughSlope(30, 0.3), 2.35);
  near(reactionOnSlope(4, 30), 33.9, 1);
  near(0.2 * reactionOnSlope(4, 30), 6.79);
  near(accelerationDownRoughSlope(30, 0.2), 3.20);
  near((70 - weightAlongSlope(10, 15) - 0.25 * reactionOnSlope(10, 15)) / 10, 2.10);
  near(accelerationUpRoughSlope(25, 0.3), -6.81);
  near(distanceToStop(5, accelerationUpRoughSlope(25, 0.3)), 1.84);
  assert.ok(tan(25) > 0.3, 'the particle slides back down');
  near(reactionOnSlope(15, 20), 138.1, 1);
  near(0.1 * reactionOnSlope(15, 20), 13.81);
  near(accelerationDownRoughSlope(20, 0.1), 2.43);
  near(tan(33), 0.649, 3);
  // 5. the contact force
  assert.equal(contactForce(5, 12), 13);
  near(contactForce(12, weightOf(5)), 50.4, 1);
  near(contactForce(0.5 * weightOf(4.5), weightOf(4.5)), 49.3, 1);
  near(contactForce(weightAlongSlope(6, 35), reactionOnSlope(6, 35)), weightOf(6), 9);
  assert.equal(contactForce(6, 8), 10);
  // flip it
  near((100 - weightAlongSlope(12, 30)) / reactionOnSlope(12, 30), 0.405, 3);
  assert.equal(clean(147 / weightOf(50)), 0.3);
  // the contact figure's direction: up and to the left, from R = 49 and F = 12
  near(degreesOf(Math.atan2(weightOf(5), -12)), 104, 0);
});

// ---------- the figures ----------

const USED_FIGURES = [...SOURCE.matchAll(/\{fig:([a-z0-9-]+)\}/g)].map((m) => m[1]);

const arrowsOf = (svg) => [...svg.matchAll(/data-force="([^"]*)" data-angle="([^"]*)" data-kind="([^"]*)"( data-offset="[^"]*")?( data-unknown="true")?/g)].map((m) => ({ label: m[1], angle: Number(m[2]), kind: m[3], unknown: Boolean(m[5]) }));
const slopeAngleOf = (svg) => Number(/data-figure="inclinedPlane" data-angle="([^"]*)"/.exec(svg)?.[1] ?? NaN);

test('every figure the page uses exists, every figure is used, ids are unique and the output is repeatable', () => {
  assert.deepEqual([...new Set(USED_FIGURES)].sort(), Object.keys(FIGURES).sort());
  assert.equal(new Set(USED_FIGURES).size, USED_FIGURES.length, 'a figure id is used twice on the page');
  for (const [id, build] of Object.entries(FIGURES)) {
    assert.ok(id.startsWith('friction-'), id);
    assert.equal(build(), build(), `${id} is deterministic`);
    assert.match(build(), /<title id="[^"]+">[^<]+<\/title><desc id="[^"]+">[^<]+<\/desc>/, `${id} has a title and a desc`);
  }
  assert.ok(USED_FIGURES.length >= 30);
});

test('each figure draws its forces the right way: weight down, reaction at right angles, friction along the surface and against the motion', () => {
  for (const [id, build] of Object.entries(FIGURES)) {
    const svg = build();
    if (id === 'friction-push-graph') continue; // a graph, with no forces drawn on it: tested on its own below
    const arrows = arrowsOf(svg);
    assert.ok(arrows.length >= (['friction-block-slope-contact', 'friction-faded-trunk'].includes(id) ? 2 : 3), `${id}: enough arrows`); // W and C alone once R and F are one force; nothing pushes the trunk along the floor
    const onSlope = svg.includes('data-figure="inclinedPlane"');
    const theta = onSlope ? slopeAngleOf(svg) : 0;
    const labels = arrows.map((arrow) => arrow.label);
    assert.equal(new Set(labels).size, labels.length, `${id}: arrow labels are unique`);
    for (const arrow of arrows) {
      if (arrow.label === 'W') assert.equal(arrow.angle, 270, `${id}: W points down`);
      if (arrow.label === 'R') assert.ok(Math.abs(arrow.angle - (90 + theta)) < 0.01, `${id}: R is at right angles to the surface`);
      if (arrow.label === 'F') {
        const alongSurface = [theta, theta + 180].some((angle) => Math.abs(arrow.angle - angle) < 0.01);
        assert.ok(alongSurface, `${id}: F lies along the surface`);
        assert.equal(arrow.kind, 'force');
        if (!id.startsWith('friction-model-') && id !== 'friction-block-components' && id !== 'friction-slope-parts') assert.equal(arrow.unknown, true, `${id}: the size of F is never drawn`);
      }
      if (arrow.kind !== 'force') assert.ok(/^(a|v|u)\b|^W (sin|cos) /.test(arrow.label), `${id}: ${arrow.label} is dashed or dotted, so it is named a, v or u, or is a part of W`);
    }
    // friction opposes a velocity drawn beside it
    const friction = arrows.find((arrow) => arrow.label === 'F');
    const velocity = arrows.find((arrow) => arrow.kind === 'velocity');
    if (friction && velocity) assert.ok(Math.abs((((friction.angle - velocity.angle) % 360) + 360) % 360 - 180) < 0.01, `${id}: friction points against the velocity`);
  }
});

/** The length of the arrow labelled `label`: from where it starts on the body to the tip of its head, in picture units. */
const lengthOf = (svg, label) => {
  const found = new RegExp(`data-force="${label}"[^>]*><line class="force-arrow" x1="([^"]*)" y1="([^"]*)"[^>]*/><polygon[^>]*points="([^,]*),([^ ]*)`).exec(svg);
  assert.ok(found, `no arrow labelled ${label}`);
  return Math.hypot(Number(found[3]) - Number(found[1]), Number(found[4]) - Number(found[2]));
};

test('arrow lengths agree with the sizes: on a slope R is cos(theta) times W and W is not cut short; balanced forces are drawn equal', () => {
  for (const [id, build] of Object.entries(FIGURES)) {
    const svg = build();
    if (svg.includes('data-figure="inclinedPlane"') && svg.includes('data-force="R"')) {
      const theta = slopeAngleOf(svg);
      const weightLength = lengthOf(svg, 'W');
      assert.ok(weightLength >= 87, `${id}: W is cut short (${weightLength})`);
      if (!/data-force="R"[^>]*data-unknown="true"/.test(svg)) {
        assert.ok(Math.abs(lengthOf(svg, 'R') - weightLength * cos(theta)) < 1.5, `${id}: R is cos(theta) times W`);
      }
      assert.ok(lengthOf(svg, 'R') < weightLength, `${id}: R is shorter than W on a slope`);
    }
  }
  // a push that balances the friction is drawn as long as the friction
  for (const id of ['crate-pushed', 'q-box-pushed', 'q-sled', 'trolley-flip', 'q-box-flip']) {
    const svg = FIGURES[`friction-${id}`]();
    const pushLabel = arrowsOf(svg).find((arrow) => /N$/.test(arrow.label)).label;
    assert.ok(Math.abs(lengthOf(svg, pushLabel) - lengthOf(svg, 'F')) < 1, `${id}: the push and the friction balance, so they are the same length`);
  }
  // the lengths in the contact-force pair
  const components = FIGURES['friction-block-components']();
  assert.ok(Math.abs(lengthOf(components, 'W') - lengthOf(components, 'R')) < 1);
  assert.ok(Math.abs(lengthOf(components, '12 N') - lengthOf(components, 'F')) < 1);
  const contact = FIGURES['friction-block-contact']();
  assert.ok(lengthOf(contact, 'C') > lengthOf(contact, 'W'), 'C is a little longer than W (50.4 N against 49 N)');
});

test('a figure shows the numbers on the page, and a question figure never shows its own answer', () => {
  const figureText = (id) => FIGURES[id]().replace(/<[^>]+>/g, ' ').replace(/data-[a-z-]+="[^"]*"/g, ' ');
  QUESTIONS.forEach((question, index) => {
    if (!question.figure) return;
    const key = EXPECTED[index].key;
    if (!key) return;
    const answer = String(clean(Math.abs(key())));
    assert.ok(!new RegExp(`(?<![\\d.])${answer.replace('.', '\\.')}(?![\\d.])`).test(figureText(question.figure)), `question ${index + 1}: its figure shows the answer ${answer}`);
  });
  // a number in a question figure's label is also in the question
  QUESTIONS.forEach((question, index) => {
    if (!question.figure) return;
    const labels = [...figureText(question.figure).matchAll(/(\d+(?:\.\d+)?)\s*(?:N|kg|m s)/g)].map((m) => m[1]);
    for (const value of labels) assert.ok(question.text.includes(value), `question ${index + 1}: ${value} is in its figure but not in the question`);
  });
  // an unknown is a letter
  assert.match(figureText('friction-q-block'), /\bP\b/);
  assert.doesNotMatch(figureText('friction-crate-pushed'), /\b98\b/, 'the crate figure does not show the greatest friction');
  assert.doesNotMatch(figureText('friction-box-limiting'), /44\.1/);
  assert.doesNotMatch(figureText('friction-trolley-pushed'), /3\.04/);
  assert.doesNotMatch(figureText('friction-block-sliding-down'), /3\.20/);
  assert.doesNotMatch(figureText('friction-block-contact'), /50\.4/);
  assert.doesNotMatch(figureText('friction-slope-limiting'), /0\.532/);
  for (const [figure, kg] of [['crate-pushed', '25 kg'], ['box-limiting', '15 kg'], ['trolley-pushed', '30 kg'], ['box-sliding', '1.5 kg'], ['sack-pulled', '20 kg'], ['trolley-flip', '50 kg'], ['block-components', '5 kg'], ['exam-crate', '28 kg']]) {
    assert.match(figureText(`friction-${figure}`), new RegExp(kg), `${figure} shows ${kg}`);
  }
  // slope figures carry the slope's own angle
  for (const [figure, angle] of [['block-slope', 30], ['box-ramp', 20], ['slope-limiting', 28], ['block-sliding-down', 30], ['parcel-pulled-up', 15], ['particle-up-slows', 25], ['q-slope-limiting', 38], ['q-down-35', 35], ['exam-parcel', 26], ['block-slope-35', 35], ['q-down-42', 42], ['q-released', 32], ['q-slide-time', 30], ['q-steepest', 30]]) {
    assert.equal(slopeAngleOf(FIGURES[`friction-${figure}`]()), angle, `${figure} is drawn at ${angle} degrees`);
  }
});

test('the page keeps the mechanics conventions: modelling section, g = 9.8, no banned words, a Flip it section, units in words', () => {
  assert.match(SOURCE, /<h2>Modelling assumptions<\/h2>/);
  for (const word of ['particle', 'light', 'inextensible', 'smooth', 'rough']) assert.match(SOURCE.split('<h2>Modelling assumptions</h2>')[1], new RegExp(word, 'i'), `${word} is explained`);
  assert.match(SOURCE, /g=9\.8/);
  assert.doesNotMatch(SOURCE, /\bjust\b|\bsimply\b|\bobviously\b|\bclearly\b|\beasy\b|\beasily\b/i);
  assert.match(SOURCE, /<section class="flip-section">/);
  assert.doesNotMatch(SOURCE, /@|https?:\/\//, 'no email address and no external link');
  assert.doesNotMatch(SOURCE, /\bm\/s\b|\bm s-/, 'units are written in words');
  assert.doesNotMatch(SOURCE, /\{m:S\b/, 'S is not used (it would clash with the displacement s)');
  // one meaning per letter: F is the friction only, so it is never named as the resultant force
  assert.doesNotMatch(SOURCE, /resultant force \{m:F\}|\{m:F\} is the resultant/, 'F is the friction, never the resultant force');
  assert.doesNotMatch(SOURCE, /\{m:[^{}]*\bF=ma\b/, 'F=ma is not written: F is the friction');
});

test('the pushed box: the push and the friction are drawn to one scale in all three pictures, and the graph has the same numbers', () => {
  const unitsPerNewton = [];
  for (const [push, friction] of [[20, 20], [40, 40], [60, 49]]) {
    const svg = FIGURES[`friction-push-${push}`]();
    unitsPerNewton.push(lengthOf(svg, `push ${push} N`) / push, lengthOf(svg, `friction ${friction} N`) / friction);
    assert.ok(Math.abs(lengthOf(svg, 'W') - lengthOf(svg, 'R')) < 0.01, 'the weight and the reaction balance');
    assert.equal(/data-kind="acceleration"/.test(svg), push > 49, 'only the box that slides has an acceleration');
  }
  for (const scale of unitsPerNewton) assert.ok(Math.abs(scale - unitsPerNewton[0]) < 0.01, 'one scale');
  assert.match(FIGURES['friction-push-graph'](), /data-points="0,0 49,49 80,49"/, 'friction equals the push up to 49 N, then stays there');
});

test('the split of the weight is to scale at 30 degrees, and C on the slope is as long as W and straight up', () => {
  const sine = (degrees) => Math.sin((degrees * Math.PI) / 180);
  const cosine = (degrees) => Math.cos((degrees * Math.PI) / 180);
  const parts = FIGURES['friction-slope-parts']();
  const byLabel = Object.fromEntries(arrowsOf(parts).map((arrow) => [arrow.label, arrow]));
  assert.equal(slopeAngleOf(parts), 30);
  assert.equal(byLabel['W sin \u03b8'].angle, 210);
  assert.equal(byLabel['W cos \u03b8'].angle, 300);
  // lengths, read from whichever kind of line draws the arrow
  const length = (svg, label) => {
    const group = svg.split(`data-force="${label}"`)[1];
    const found = /<line [^>]*x1="([^"]*)" y1="([^"]*)"[^>]*\/><polygon[^>]*points="([^,]*),([^ ]*)/.exec(group);
    return Math.hypot(Number(found[3]) - Number(found[1]), Number(found[4]) - Number(found[2]));
  };
  const weightLength = length(parts, 'W');
  for (const [label, share] of [['W sin \u03b8', sine(30)], ['F', sine(30)], ['W cos \u03b8', cosine(30)], ['R', cosine(30)]]) assert.ok(Math.abs(length(parts, label) - weightLength * share) < 1.5, label);
  const contact = FIGURES['friction-block-slope-contact']();
  assert.equal(slopeAngleOf(contact), 35);
  assert.deepEqual(arrowsOf(contact).map(({ label, angle }) => [label, angle]), [['W', 270], ['C', 90]]);
  assert.ok(Math.abs(length(contact, 'W') - length(contact, 'C')) < 1);
});

test('no picture on a "Now you finish it" example shows the number a blank asks for', () => {
  const page = readFileSync(join(import.meta.dirname, '..', 'src/pages/courses/a-level-mechanics/friction.html'), 'utf8');
  const examples = [...page.matchAll(/<div class="worked faded">([\s\S]*?)<details/g)].map((found) => found[1]).filter((example) => example.includes('{fig:'));
  assert.ok(examples.length >= 8, `${examples.length} examples with a picture`);
  const numbersIn = (text) => (text.match(/\d+(?:\.\d+)?/g) ?? []).map(Number);
  for (const example of examples) {
    const [token, id] = /\{fig:([a-z0-9-]+)\}/.exec(example);
    const onFigure = numbersIn([...FIGURES[id]().matchAll(/<(?:text|title|desc)[^>]*>([\s\S]*?)<\/(?:text|title|desc)>/g)].map((found) => found[1]).join(' ').replace(/<tspan[^>]*>[-\u2212]\d<\/tspan>/g, '')); // without the power in a unit, as in m s^-1
    const given = numbersIn(example.slice(0, example.indexOf('<ol')).replace(token, ''));
    for (const [, answers] of example.matchAll(/data-answers="([^"]*)"/g)) {
      for (const answer of numbersIn(answers)) assert.ok(given.includes(answer) || !onFigure.includes(answer), `${id} shows ${answer}`);
    }
  }
});
