// Checks for the Mechanics "Newton's second law" page (src/pages/courses/a-level-mechanics/newton-second.html)
// that a general test cannot make:
//  - every answer key and wrong-answer value is worked out again HERE, from the numbers in the question, with this
//    file's own small helpers (weight, resultant force, acceleration, constant acceleration, vector sums), never from
//    the page;
//  - every arithmetic chain in a {m:...} (such as {m:2700-700=2000}) is evaluated and each side must agree;
//  - every key is written to the accuracy its question states ("exactly" or "to 3 significant figures") and its
//    unrounded value is not within 1e-6 of a rounding boundary;
//  - every wrong-answer value is a named slip, is not also a right answer, and the set of them is the one listed here;
//  - a mark scheme's last mark names the key;
//  - the figures are built from the numbers the page gives, and no figure on a question shows the answer.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { matches } from '../public/js/book-answer.mjs';
import { FIGURES } from '../src/book/mech/figures/newton-second.mjs';
import { withoutPushIt } from './support/further-push-it.mjs';

const PAGE = join(import.meta.dirname, '..', 'src', 'pages', 'courses', 'a-level-mechanics', 'newton-second.html');
const FULL_SOURCE = readFileSync(PAGE, 'utf8');
const SOURCE = withoutPushIt(FULL_SOURCE); // the optional "Push it!" questions are checked in mech-push-it.test.mjs
const G = 9.8;

// ---------- this file's own mechanics ----------

const clean = (value) => Number(value.toPrecision(12)); // removes float noise such as 137.20000000000002
const weightOf = (massKg) => clean(massKg * G);
const accelerationFrom = (resultantN, massKg) => clean(resultantN / massKg);
const resultantFrom = (massKg, accelerationMs2) => clean(massKg * accelerationMs2);
const speedAfter = (startSpeed, acceleration, seconds) => clean(startSpeed + acceleration * seconds);
const distanceAfter = (startSpeed, acceleration, seconds) => clean(startSpeed * seconds + 0.5 * acceleration * seconds * seconds);
/** The distance to go from `startSpeed` to `endSpeed` with constant acceleration, from v^2 = u^2 + 2as. */
const distanceBetweenSpeeds = (startSpeed, endSpeed, acceleration) => clean((endSpeed * endSpeed - startSpeed * startSpeed) / (2 * acceleration));
const sumVectors = (...vectors) => vectors.reduce(([x, y], [a, b]) => [clean(x + a), clean(y + b)], [0, 0]);
const scaled = (factor, [x, y]) => [clean(factor * x), clean(factor * y)];
const magnitude = ([x, y]) => Math.sqrt(x * x + y * y);
const sigFigs = (value, figures) => Number(value.toPrecision(figures));
/** A vector as a student types it, for the checker to compare algebraically. */
const asTyped = ([x, y]) => `${x}i${y < 0 ? '-' : '+'}${Math.abs(y)}j`;

test('the helpers here are right: hand-worked values', () => {
  assert.equal(weightOf(25), 245);
  assert.equal(accelerationFrom(20, 8), 2.5);
  assert.equal(resultantFrom(12, 0.75), 9);
  assert.equal(speedAfter(0, 0.5, 8), 4);
  assert.equal(distanceAfter(0, 1, 10), 50);
  assert.equal(distanceBetweenSpeeds(12, 0, -1.5), 48);
  assert.deepEqual(sumVectors([7, -2], [5, 6]), [12, 4]);
  assert.deepEqual(scaled(3, [2, -4]), [6, -12]);
  assert.equal(magnitude([3, 4]), 5);
  assert.equal(sigFigs(7072, 3), 7070);
  assert.equal(asTyped([2, 3]), '2i+3j');
});

// ---------- reading the page ----------

const ENTITIES = { quot: '"', lt: '<', gt: '>', amp: '&', minus: '-', nbsp: ' ', rsquo: "'", lsquo: "'", ldquo: '"', rdquo: '"', divide: '/', times: '*' };
const decode = (text) => text.replace(/&([a-z]+);/gi, (whole, name) => ENTITIES[name] ?? whole);
const plain = (text) => decode(text.replace(/\{m:([^{}]*)\}/g, '$1').replace(/<b>([ijX])<\/b>/g, '$1').replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();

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
// find: text from the question; key: the answer worked out here (a number, or a typed vector); accuracy: 'exactly' or a
// number of significant figures; wrong: the wrong-answer values (and the slip each is), worked out here.

const BOY_WEIGHT = weightOf(48);
const EXPECTED = [
  // warm-up and recap
  { find: 'weight of a sack of mass 15 kg', key: () => weightOf(15), accuracy: 3, wrong: () => ({ 150: 15 * 10, 1.53: 15 / G }) },
  { find: '50 N to the right, 18 N to the left and 12 N to the left', key: () => 50 - 18 - 12, accuracy: 'exactly', wrong: () => ({ 80: 50 + 18 + 12, 44: 50 - 18 + 12 }) },
  { find: 'acceleration of 3 metres per second squared for 4 seconds', key: () => speedAfter(0, 3, 4), accuracy: 'exactly', wrong: () => ({ 7: 3 + 4, 0.75: 3 / 4 }) },
  { find: 'Solve 5x-9=2x+12', key: () => (12 + 9) / (5 - 2), accuracy: 'exactly', wrong: () => ({ 1: (12 - 9) / (5 - 2), 3: (12 + 9) / (5 + 2) }) },
  { find: 'magnitude of the vector 12i-5j', key: () => magnitude([12, -5]), accuracy: 'exactly', wrong: () => ({ 17: 12 + 5 }) },
  // 1. force, mass and acceleration
  { find: 'resultant force of 36 N acts on a body of mass 9 kg', key: () => accelerationFrom(36, 9), accuracy: 'exactly', wrong: () => ({ 324: 36 * 9, 0.25: 9 / 36 }) },
  { find: 'car of mass 900 kg an acceleration of 1.2', key: () => resultantFrom(900, 1.2), accuracy: 'exactly', wrong: () => ({ 750: 900 / 1.2 }) },
  { find: 'resultant force of 105 N gives a sledge', key: () => clean(105 / 0.35), accuracy: 'exactly', wrong: () => ({ 36.75: clean(105 * 0.35) }) },
  { find: 'ice puck is sliding to the right and slowing down' },
  { find: 'resultant force of 5 N gives a body an acceleration of 0.8', key: () => accelerationFrom(20, 5 / 0.8), accuracy: 'exactly', wrong: () => ({ 0.2: 0.8 / 4, 16: clean(0.8 * 20) }) },
  // 2. horizontal motion
  { find: 'cyclist and bicycle have a total mass of 80 kg', key: () => 60 - resultantFrom(80, 0.5), accuracy: 'exactly', figure: 'newton-second-q-cyclist', wrong: () => ({ 100: 60 + resultantFrom(80, 0.5), '-20': -(60 - resultantFrom(80, 0.5)) }) },
  { find: 'wagon of mass 250 kg', key: () => accelerationFrom(180 - 60, 250), accuracy: 'exactly', figure: 'newton-second-q-wagon', wrong: () => ({ 0.96: accelerationFrom(180 + 60, 250) }) },
  { find: 'skater of mass 60 kg', key: () => accelerationFrom(-15, 60), accuracy: 'exactly', figure: 'newton-second-q-skater', wrong: () => ({ 0.25: accelerationFrom(15, 60), '-900': -15 * 60 }) },
  { find: 'van of mass 2000 kg' },
  { find: 'car speeds up along a straight level road with an acceleration of 2', key: () => (3200 - 800) / 2, accuracy: 'exactly', figure: 'newton-second-q-car-mass', wrong: () => ({ 1600: 3200 / 2, 2000: (3200 + 800) / 2 }) },
  // 3. vertical motion
  { find: 'bucket of mass 25 kg', key: () => weightOf(25) + resultantFrom(25, 0.4), accuracy: 3, figure: 'newton-second-q-bucket', wrong: () => ({ 235: weightOf(25) - resultantFrom(25, 0.4), 245: weightOf(25) }) },
  { find: 'lift cage of mass 450 kg', key: () => weightOf(450) + resultantFrom(450, -0.8), accuracy: 3, figure: 'newton-second-q-cage', wrong: () => ({ 4770: weightOf(450) + resultantFrom(450, 0.8), 4410: weightOf(450) }) },
  { find: 'boy of mass 48 kg', key: () => BOY_WEIGHT + resultantFrom(48, 1.2), accuracy: 3, wrong: () => ({ 470: BOY_WEIGHT, 413: BOY_WEIGHT - resultantFrom(48, 1.2) }) },
  { find: 'load of mass 400 kg is pulled up by a light cable', key: () => accelerationFrom(4120 - weightOf(400), 400), accuracy: 3, wrong: () => ({ 10.3: accelerationFrom(4120, 400) }) },
  { find: 'moving upwards and slowing down, held by a light cable' },
  { find: 'bathroom scales in a lift' },
  // 4. the second law and constant acceleration
  { find: 'box of mass 20 kg is at rest', key: () => distanceAfter(0, accelerationFrom(35, 20), 6), accuracy: 'exactly', figure: 'newton-second-q-box-from-rest', wrong: () => ({ 10.5: speedAfter(0, accelerationFrom(35, 20), 6), 63: clean(accelerationFrom(35, 20) * 36) }) },
  { find: 'truck of mass 3000 kg', key: () => distanceBetweenSpeeds(12, 0, accelerationFrom(-4500, 3000)), accuracy: 'exactly', figure: 'newton-second-q-truck-braking', wrong: () => ({ 96: clean(144 / 1.5) }) },
  { find: 'car of mass 1200 kg speeds up from 6 metres per second', key: () => resultantFrom(1200, (20 - 6) / 8) + 400, accuracy: 'exactly', figure: 'newton-second-q-car-speeding', wrong: () => ({ 2100: resultantFrom(1200, (20 - 6) / 8), 1700: resultantFrom(1200, (20 - 6) / 8) - 400 }) },
  { find: 'hoist raises a load of mass 300 kg', key: () => weightOf(300) + resultantFrom(300, 2 * 5 / 4), accuracy: 3, wrong: () => ({ 2190: weightOf(300) - resultantFrom(300, 2.5), 2940: weightOf(300) }) },
  { find: 'resultant force of 150 N acts on a body that starts from rest', key: () => clean(150 / ((12 - 0) / 8)), accuracy: 'exactly', wrong: () => ({ 12.5: 150 / 12, 1200: 150 * 8 }) },
  // 5. the second law with vectors
  { find: 'particle of mass 3 kg moves on a smooth horizontal table under the forces (10i+2j) N', key: () => scaled(1 / 3, sumVectors([10, 2], [-4, 7])), vector: true, wrong: () => ({ '6i+9j': asTyped(sumVectors([10, 2], [-4, 7])) }) },
  { find: 'magnitude of its acceleration, in metres per second squared, exactly', key: () => magnitude(sumVectors([11, -3], [-5, 11])) / 2, accuracy: 'exactly', wrong: () => ({ 10: magnitude(sumVectors([11, -3], [-5, 11])), 7: (6 + 8) / 2 }) },
  { find: '(8i+kj) N', key: () => 4 * 3 - 5, accuracy: 'exactly', wrong: () => ({ 17: 4 * 3 + 5, 12: 4 * 3 }) },
  { find: 'particle of mass 2.5 kg moves in a vertical plane', key: () => accelerationFrom(40 - weightOf(2.5), 2.5), accuracy: 3, figure: 'newton-second-q-vector-weight', wrong: () => ({ 16: 40 / 2.5, 25.8: accelerationFrom(40 + weightOf(2.5), 2.5) }) },
  { find: 'particle of mass 5 kg moves on a smooth horizontal table with an acceleration of (0.4i-0.6j)', key: () => sumVectors(scaled(5, [0.4, -0.6]), scaled(-1, [-3, 1])), vector: true, wrong: () => ({ '2i-3j': asTyped(scaled(5, [0.4, -0.6])) }) },
  { find: 'several forces on it, and its acceleration is (2i-j)' },
  // 6. towing, trains and bodies moving together
  { find: 'tractor of mass 2400 kg', key: () => accelerationFrom(5200 - 600 - 400, 2400 + 1600), accuracy: 'exactly', wrong: () => ({ 1.75: accelerationFrom(4200, 2400), 1.3: accelerationFrom(5200, 4000) }) },
  { find: 'caravan of mass 600 kg', key: () => resultantFrom(600, 0.8) + 250, accuracy: 'exactly', figure: 'newton-second-q-caravan', wrong: () => ({ 230: resultantFrom(600, 0.8) - 250, 480: resultantFrom(600, 0.8) }) },
  { find: 'you want the tension in the tow-bar' },
  { find: 'mass of the trailer', key: () => clean((2880 - 500) / 1.4) - 1150, accuracy: 'exactly', wrong: () => ({ 1700: clean((2880 - 500) / 1.4) }) },
  // flip it
  { find: 'tension in the cable is 2550 N', key: () => clean(2550 / (G + 0.4)), accuracy: 3, wrong: () => ({ 260: sigFigs(2550 / G, 3), 271: sigFigs(2550 / (G - 0.4), 3) }) },
  { find: 'halved and the mass is doubled', key: () => 3 * (1 / 2) / 2, accuracy: 'exactly', wrong: () => ({ 1.5: 3 / 2, 6: 3 * 2 }) },
  { find: 'constant driving force of 2400 N moves it 75 metres', key: () => 2400 - resultantFrom(1000, clean(15 * 15 / (2 * 75))), accuracy: 'exactly', wrong: () => ({ 3900: 2400 + 1500, 1500: resultantFrom(1000, 1.5) }) },
  // spot the mistake
  { find: 'Dev says' },
  { find: 'Eli says' },
  { find: 'Fay says' },
  // mixed review
  { find: 'rocket sledge of mass 500 kg', key: () => speedAfter(0, accelerationFrom(4000 - 1500, 500), 6), accuracy: 'exactly', wrong: () => ({ 48: speedAfter(0, accelerationFrom(4000, 500), 6) }) },
  { find: 'measured in kilograms times metres per second squared' },
  { find: 'particle of mass 4 kg has an acceleration of (3i-4j)', key: () => 4 * magnitude([3, -4]), accuracy: 'exactly', wrong: () => ({ 5: magnitude([3, -4]), 28: 4 * (3 + 4) }) },
  { find: 'tram of mass 14000 kg', key: () => Math.abs(resultantFrom(14000, (0 - 9) / 18)), accuracy: 'exactly', wrong: () => ({ 126000: 14000 * 9 }) },
  // exam style
  { find: 'Explain why, during the first 5 seconds', type: 'show', marks: 2 },
  { find: 'normal reaction of the floor on the passenger during the first 5 seconds', key: () => weightOf(80) + resultantFrom(80, 0.6), accuracy: 3, marks: 2, wrong: () => ({ 784: weightOf(80), 736: weightOf(80) - resultantFrom(80, 0.6) }) },
  { find: 'tension in the cable during the first 5 seconds', key: () => weightOf(680) + resultantFrom(680, 0.6), accuracy: 3, marks: 3, wrong: () => ({ 6660: sigFigs(weightOf(680), 3), 6260: sigFigs(weightOf(680) - resultantFrom(680, 0.6), 3) }) },
  { find: 'speed of the lift at the end of the first 5 seconds', key: () => speedAfter(0, 0.6, 5), accuracy: 'exactly', marks: 2, wrong: () => ({ 1.5: clean(0.5 * 0.6 * 5) }) },
  { find: 'lift moves at constant velocity. Find the tension', key: () => weightOf(680), accuracy: 3, marks: 2, wrong: () => ({ 7070: sigFigs(weightOf(680) + resultantFrom(680, 0.6), 3) }) },
  { find: 'Find the acceleration of the particle, in metres per second squared. Give it with', key: () => scaled(1 / 2.5, sumVectors([12, -7], [3, 15])), vector: true, marks: 2, wrong: () => ({ '15i+8j': asTyped(sumVectors([12, -7], [3, 15])) }) },
  { find: 'Find the magnitude of the acceleration, in metres per second squared, exactly', key: () => magnitude(sumVectors([12, -7], [3, 15])) / 2.5, accuracy: 'exactly', marks: 2, wrong: () => ({ 17: magnitude(sumVectors([12, -7], [3, 15])), 9.2: 6 + 3.2 }) },
  { find: 'third horizontal force X N is now added', key: () => sumVectors(scaled(2.5, [2, 2]), scaled(-1, sumVectors([12, -7], [3, 15]))), vector: true, marks: 3, wrong: () => ({ '5i+5j': asTyped(scaled(2.5, [2, 2])) }) },
];

/** The page spaces out + and - around bold i and j; the finds here are written without those spaces. */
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
    if (expected.vector) {
      assert.ok(matches(asTyped(truth), question.answers, question.mode), `question ${index + 1}: the key ${question.answers} should be ${asTyped(truth)}`);
      assert.ok(!matches(asTyped(scaled(-1, truth)), question.answers, question.mode), `question ${index + 1}: the reversed vector must not be right`);
      return;
    }
    assert.ok(expected.accuracy, `question ${index + 1}: say its accuracy here`);
    if (expected.accuracy === 'exactly') {
      assert.match(question.text, /exactly/, `question ${index + 1} says "exactly"`);
      if (Math.abs(clean(truth) - Number(question.answers)) > 1e-12) problems.push(`question ${index + 1}: key ${question.answers} but the answer is ${clean(truth)}`);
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

test('every numeric question states how accurately to answer', () => {
  QUESTIONS.forEach((question, index) => {
    if (!question.answers || question.mode !== 'value') return;
    assert.match(question.text, /exactly|significant figures/, `question ${index + 1} states no accuracy`);
  });
  // a question whose key uses g is asked to 3 significant figures (the keys test checks the stated accuracy is the one listed)
  const usesG = EXPECTED.filter((expected) => expected.key && expected.accuracy === 3);
  assert.ok(usesG.length >= 10, 'the g questions are asked to 3 significant figures');
});

test('every wrong-answer value is a named slip, is not a right answer, and is the set listed here', () => {
  QUESTIONS.forEach((question, index) => {
    const expected = EXPECTED[index];
    const slips = expected.wrong ? expected.wrong() : {};
    assert.deepEqual(question.wrong.map((w) => w.value).sort(), Object.keys(slips).sort(), `question ${index + 1}: the wrong-answer values`);
    for (const { value, message } of question.wrong) {
      const slip = slips[value];
      if (expected.vector) {
        assert.equal(value, slip, `question ${index + 1}: the wrong vector ${value}`);
      } else {
        const shown = Number(value);
        const places = (value.split('.')[1] ?? '').length;
        const tolerance = 0.5 * 10 ** -places + 1e-9;
        const roundedToSignificant = expected.accuracy === 3 ? Math.abs(shown - sigFigs(slip, 3)) <= 1e-9 || Math.abs(shown - slip) <= tolerance : Math.abs(shown - slip) <= tolerance;
        assert.ok(roundedToSignificant, `question ${index + 1}: the slip for ${value} is worked out as ${slip}`);
      }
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
    assert.equal(question.markscheme.length, expected.marks, `question ${index + 1} mark scheme lines`);
    if (expected.key && !expected.vector) {
      const last = question.markscheme[question.markscheme.length - 1];
      const shown = last.replace(/[^\d.\-]+/g, ' ').trim().split(' ').pop();
      assert.equal(shown, question.answers, `question ${index + 1}: the last mark names ${question.answers}`);
    }
  });
  const marks = QUESTIONS.reduce((total, question) => total + question.marks, 0);
  assert.equal(marks, 11 + 7, 'the two exam questions are worth 11 and 7 marks');
});

// ---------- every arithmetic chain on the page ----------

/** A {m:...} chain such as 2700-700=2000 or 3*9.8=29.4, with only numbers and arithmetic in it, as a list of its sides. */
function numericSides(math) {
  const text = math.replace(/\s+/g, '').replace(/frac\(([^(),]+),([^()]+)\)/g, '(($1)/($2))').replace(/sqrt\(/g, 'Math.sqrt(').replace(/\^/g, '**').replace(/\)\(/g, ')*(').replace(/(\d)\(/g, '$1*(');
  if (!text.includes('=')) return null;
  if (/[a-zA-Z]/.test(text.replace(/Math\.sqrt/g, ''))) return null;
  if (!/^[\d.+\-*/()=,Math.sqrt]*$/.test(text)) return null;
  return text.split('=').filter((side) => side !== '');
}

test('every arithmetic chain in a {m:...} on the page is right on both sides', () => {
  const chains = [...SOURCE.matchAll(/\{m:([^{}]*)\}/g)].map((m) => m[1]).map((math) => ({ math, sides: numericSides(math) })).filter((entry) => entry.sides && entry.sides.length >= 2);
  assert.ok(chains.length >= 50, `found ${chains.length} chains (a guard against the scan finding none)`);
  const wrong = chains.filter(({ sides }) => {
    const values = sides.map((side) => Function(`"use strict"; return (${side});`)());
    return values.some((value) => Math.abs(value - values[0]) > 1e-9 * Math.max(1, Math.abs(values[0])));
  }).map(({ math }) => math);
  assert.deepEqual(wrong, []);
});

test('the worked examples and lesson examples give the numbers the page says', () => {
  // 1. force, mass, acceleration
  assert.equal(accelerationFrom(6, 2), 3);
  assert.equal(accelerationFrom(12, 2), 6);
  assert.equal(accelerationFrom(6, 4), 1.5);
  assert.equal(accelerationFrom(20, 8), 2.5);
  assert.equal(resultantFrom(12, 0.75), 9);
  assert.equal(54 / 0.9, 60);
  assert.equal(accelerationFrom(-15, 5), -3);
  // 2. horizontal motion
  assert.equal(accelerationFrom(130 - 30, 50), 2);
  assert.equal(accelerationFrom(2700 - 700, 1250), 1.6);
  assert.equal(resultantFrom(6000, 0.4) + 1500, 3900);
  assert.equal(accelerationFrom(-12, 5), -2.4);
  assert.equal(accelerationFrom(95 - 35, 40), 1.5);
  // 3. vertical motion
  assert.equal(weightOf(300), 2940);
  assert.equal(3234 - weightOf(300), 294);
  assert.equal(accelerationFrom(294, 300), 0.98);
  assert.equal(weightOf(180) + resultantFrom(180, 0.6), 1872);
  assert.equal(weightOf(60) + resultantFrom(60, -0.8), 540);
  assert.equal(accelerationFrom(weightOf(3), 3), G, 'the stone falls with acceleration g');
  assert.equal(weightOf(800) + resultantFrom(800, 0.25), 8040);
  assert.equal(accelerationFrom(141.6 - weightOf(12), 12), 2);
  // 4. constant acceleration
  assert.equal(speedAfter(0, accelerationFrom(300, 600), 8), 4);
  assert.equal(distanceAfter(0, accelerationFrom(2700 - 1100, 1600), 10), 50);
  const sledgeDeceleration = (0 - 36) / (2 * 15);
  assert.equal(sledgeDeceleration, -1.2);
  assert.equal(resultantFrom(40, sledgeDeceleration), -48);
  assert.equal(distanceAfter(0, 1, 4), 8, 'the lift: a = 1 gives 8 metres in 4 seconds');
  assert.equal(weightOf(900) + resultantFrom(900, 1), 9720);
  assert.equal(speedAfter(0, accelerationFrom(36, 90), 5), 2);
  assert.equal(resultantFrom(75, (2 - 8) / 6), -75);
  // 5. vectors
  assert.deepEqual(scaled(1 / 2, [6, 10]), [3, 5]);
  assert.deepEqual(scaled(1 / 4, sumVectors([7, -2], [5, 6])), [3, 1]);
  assert.equal(sigFigs(magnitude([3, 1]), 3), 3.16);
  assert.deepEqual(sumVectors(scaled(3, [2, -4]), scaled(-1, [5, 8])), [1, -20]);
  assert.deepEqual(sumVectors([3, 30], [-1, -6], [0, -weightOf(2)]), scaled(2, [1, 2.2]), 'k = -6 gives the acceleration (i + 2.2j)');
  assert.deepEqual(scaled(1 / 5, sumVectors([9, -4], [6, 14])), [3, 2]);
  assert.deepEqual(sumVectors(scaled(6, [0.5, -1]), scaled(-1, [4, 7])), [-1, -13]);
  // 6. bodies moving together
  assert.equal(accelerationFrom(3000, 1000 + 500), 2);
  assert.equal(resultantFrom(500, 2), 1000);
  assert.equal(3000 - 1000, resultantFrom(1000, 2), 'the car alone gives the same tension');
  assert.equal(accelerationFrom(3300 - 400 - 200, 1200 + 300), 1.8);
  assert.equal(resultantFrom(300, 1.8) + 200, 740);
  const trainDriving = resultantFrom(30000 + 10000 + 10000, 0.2) + 2400 + 800 + 800;
  assert.equal(trainDriving, 14000);
  const couplingTension = resultantFrom(20000, 0.2) + 800 + 800;
  assert.equal(couplingTension, 5600);
  assert.equal(trainDriving - 2400 - couplingTension, resultantFrom(30000, 0.2), 'the engine alone gives the same coupling tension');
  assert.equal(accelerationFrom(6500 - 1500, 4000 + 1000), 1);
  assert.equal(resultantFrom(1000, 1) + 300, 1300);
  assert.equal(6500 - 1200 - 1300, resultantFrom(4000, 1), 'the lorry alone gives the same tension');
  // flip it
  assert.equal(clean(6180 / (G + 0.5)), 600);
  assert.equal(clean(5200 / (G + 0.6)), 500);
  // exam
  assert.equal(accelerationFrom(17, 2.5), 6.8);
  assert.deepEqual(sumVectors(scaled(2.5, [2, 2]), scaled(-1, [15, 8]), [0, 0]), [-10, -3]);
});

// ---------- the figures ----------

const USED_FIGURES = [...SOURCE.matchAll(/\{fig:([a-z0-9-]+)\}/g)].map((m) => m[1]);

const forcesOf = (svg) => [...svg.matchAll(/data-force="([^"]*)" data-angle="([^"]*)" data-kind="([^"]*)"/g)].map((m) => ({ label: m[1], angle: Number(m[2]), kind: m[3] }));
const angleOfVector = ([x, y]) => (Math.atan2(y, x) * 180) / Math.PI;

test('every figure the page uses exists, every figure is used, ids are unique and the output is repeatable', () => {
  assert.deepEqual([...new Set(USED_FIGURES)].sort(), Object.keys(FIGURES).sort());
  assert.equal(new Set(USED_FIGURES).size, USED_FIGURES.length, 'a figure id is used twice on the page');
  for (const [id, build] of Object.entries(FIGURES)) {
    assert.ok(id.startsWith('newton-second-'), id);
    assert.equal(build(), build(), `${id} is deterministic`);
    assert.match(build(), /<title id="[^"]+">[^<]+<\/title><desc id="[^"]+">[^<]+<\/desc>/, `${id} has a title and a desc`);
  }
  assert.ok(USED_FIGURES.length >= 25);
});

test('each figure draws the forces the page says, each labelled, with velocity and acceleration never drawn as forces', () => {
  const FORCE = 'force';
  const ACCELERATION = 'acceleration';
  const VELOCITY = 'velocity';
  const expected = {
    'trolley-first': [['6 N', 0, FORCE], ['3 m s^-2', 0, ACCELERATION]],
    'trolley-double-force': [['12 N', 0, FORCE], ['6 m s^-2', 0, ACCELERATION]],
    'trolley-double-mass': [['6 N', 0, FORCE], ['1.5 m s^-2', 0, ACCELERATION]],
    'crate-pushed': [['W', 270, FORCE], ['R', 90, FORCE], ['20 N', 0, FORCE], ['a', 0, ACCELERATION]],
    'trolley-track': [['W', 270, FORCE], ['R', 90, FORCE], ['0.75 m s^-2', 0, ACCELERATION]],
    'car-driving': [['W', 270, FORCE], ['R', 90, FORCE], ['2700 N', 0, FORCE], ['700 N', 180, FORCE], ['a', 0, ACCELERATION]],
    'lorry-driving': [['W', 270, FORCE], ['R', 90, FORCE], ['P', 0, FORCE], ['1500 N', 180, FORCE], ['a = 0.4 m s^-2', 0, ACCELERATION]],
    'box-sliding': [['W', 270, FORCE], ['R', 90, FORCE], ['12 N', 180, FORCE], ['v', 0, VELOCITY]],
    'q-cyclist': [['W', 270, FORCE], ['R', 90, FORCE], ['60 N', 0, FORCE], ['D', 180, FORCE], ['a = 0.5 m s^-2', 0, ACCELERATION]],
    'q-wagon': [['W', 270, FORCE], ['R', 90, FORCE], ['180 N', 0, FORCE], ['60 N', 180, FORCE]],
    'q-skater': [['W', 270, FORCE], ['R', 90, FORCE], ['15 N', 180, FORCE], ['v', 0, VELOCITY]],
    'q-car-mass': [['W', 270, FORCE], ['R', 90, FORCE], ['3200 N', 0, FORCE], ['800 N', 180, FORCE], ['a = 2 m s^-2', 0, ACCELERATION]],
    'crate-cable': [['W', 270, FORCE], ['T', 90, FORCE], ['a = 0.6 m s^-2', 90, ACCELERATION]],
    'woman-lift': [['W', 270, FORCE], ['R', 90, FORCE], ['a = 0.8 m s^-2', 270, ACCELERATION]],
    'stone-falling': [['W', 270, FORCE], ['a', 270, ACCELERATION]],
    'load-winched': [['W', 270, FORCE], ['141.6 N', 90, FORCE]],
    'q-bucket': [['W', 270, FORCE], ['T', 90, FORCE], ['a = 0.4 m s^-2', 90, ACCELERATION]],
    'q-cage': [['W', 270, FORCE], ['T', 90, FORCE], ['a = 0.8 m s^-2', 270, ACCELERATION]],
    minibus: [['W', 270, FORCE], ['R', 90, FORCE], ['2700 N', 0, FORCE], ['1100 N', 180, FORCE]],
    'sledge-slowing': [['W', 270, FORCE], ['R', 90, FORCE], ['D', 180, FORCE], ['u = 6 m s^-1', 0, VELOCITY]],
    'lift-from-rest': [['W', 270, FORCE], ['T', 90, FORCE]],
    'q-box-from-rest': [['W', 270, FORCE], ['R', 90, FORCE], ['35 N', 0, FORCE]],
    'q-truck-braking': [['W', 270, FORCE], ['R', 90, FORCE], ['4500 N', 180, FORCE], ['u = 12 m s^-1', 0, VELOCITY]],
    'q-car-speeding': [['W', 270, FORCE], ['R', 90, FORCE], ['P', 0, FORCE], ['400 N', 180, FORCE]],
    'car-and-trailer': [['W', 270, FORCE], ['R', 90, FORCE], ['3300 N', 0, FORCE], ['600 N', 180, FORCE], ['a', 0, ACCELERATION]],
    'trailer-alone': [['W', 270, FORCE], ['R', 90, FORCE], ['T', 0, FORCE], ['200 N', 180, FORCE], ['a', 0, ACCELERATION]],
    train: [['W', 270, FORCE], ['R', 90, FORCE], ['P', 0, FORCE], ['4000 N', 180, FORCE], ['a = 0.2 m s^-2', 0, ACCELERATION]],
    'q-caravan': [['W', 270, FORCE], ['R', 90, FORCE], ['T', 0, FORCE], ['250 N', 180, FORCE], ['a = 0.8 m s^-2', 0, ACCELERATION]],
    coaches: [['W', 270, FORCE], ['R', 90, FORCE], ['T', 0, FORCE], ['1600 N', 180, FORCE], ['a', 0, ACCELERATION]],
    'tow-bar': [['T', 0, FORCE], ['T', 180, FORCE], ['3000 N', 0, FORCE], ['a', 0, ACCELERATION]],
    'tow-bar-system': [['T', 0, FORCE], ['T', 180, FORCE], ['3000 N', 0, FORCE], ['a', 0, ACCELERATION]],
    'train-bodies': [['T', 0, FORCE], ['T', 180, FORCE], ['800 N', 180, FORCE], ['800 N', 180, FORCE], ['2400 N', 180, FORCE], ['P', 0, FORCE], ['a', 0, ACCELERATION]],
    'model-smooth': [['W', 270, FORCE], ['R', 90, FORCE], ['12 N', 0, FORCE], ['a', 0, ACCELERATION]],
    'model-rough': [['W', 270, FORCE], ['R', 90, FORCE], ['12 N', 0, FORCE], ['5 N', 180, FORCE], ['a', 0, ACCELERATION]],
    'lift-slowing': [['W', 270, FORCE], ['T', 90, FORCE], ['v', 90, VELOCITY], ['a', 270, ACCELERATION]],
    'load-mass-unknown': [['mg', 270, FORCE], ['6180 N', 90, FORCE], ['a = 0.5 m s^-2', 90, ACCELERATION]],
    'faded-cart': [['W', 270, FORCE], ['R', 90, FORCE], ['54 N', 0, FORCE], ['a = 0.9 m s^-2', 0, ACCELERATION]],
    'faded-particle-left': [['W', 270, FORCE], ['R', 90, FORCE], ['15 N', 180, FORCE]],
    'faded-sledge': [['W', 270, FORCE], ['R', 90, FORCE], ['95 N', 0, FORCE], ['35 N', 180, FORCE], ['a', 0, ACCELERATION]],
    'faded-lift-raised': [['W', 270, FORCE], ['T', 90, FORCE], ['a = 0.25 m s^-2', 90, ACCELERATION]],
    'faded-trolley-from-rest': [['W', 270, FORCE], ['R', 90, FORCE], ['36 N', 0, FORCE]],
    'faded-cyclist-slowing': [['W', 270, FORCE], ['R', 90, FORCE], ['D', 180, FORCE], ['u = 8 m s^-1', 0, VELOCITY]],
    'faded-lorry-trailer': [['T', 0, FORCE], ['T', 180, FORCE], ['300 N', 180, FORCE], ['6500 N', 0, FORCE], ['D', 180, FORCE], ['a', 0, ACCELERATION]],
    'model-trailer': [['W', 270, FORCE], ['R', 90, FORCE], ['T', 0, FORCE], ['D', 180, FORCE], ['a', 0, ACCELERATION]],
  };
  const vectorFigures = {
    'vector-forces': [['(7i - 2j) N', angleOfVector([7, -2]), FORCE], ['(5i + 6j) N', angleOfVector([5, 6]), FORCE]],
    'vector-unknown': [['(5i + 8j) N', angleOfVector([5, 8]), FORCE], ['(2i - 4j) m s^-2', angleOfVector([2, -4]), ACCELERATION]],
    'vector-weight': [['W', 270, FORCE], ['(3i + 30j) N', angleOfVector([3, 30]), FORCE], ['(i + 2.2j) m s^-2', angleOfVector([1, 2.2]), ACCELERATION]],
    'q-vector-weight': [['W', 270, FORCE], ['(6i + 40j) N', angleOfVector([6, 40]), FORCE]],
  };
  assert.deepEqual([...Object.keys(expected), ...Object.keys(vectorFigures)].map((name) => `newton-second-${name}`).sort(), Object.keys(FIGURES).sort());
  for (const [name, forces] of Object.entries({ ...expected, ...vectorFigures })) {
    const drawn = forcesOf(FIGURES[`newton-second-${name}`]());
    assert.equal(drawn.length, forces.length, `${name}: the number of arrows`);
    drawn.forEach((arrow, index) => {
      assert.equal(arrow.label, forces[index][0], `${name}: label ${index + 1}`);
      assert.ok(Math.abs(arrow.angle - forces[index][1]) < 0.01, `${name}: ${arrow.label} points at ${forces[index][1]}, not ${arrow.angle}`);
      assert.equal(arrow.kind, forces[index][2], `${name}: ${arrow.label} is a ${forces[index][2]}`);
    });
  }
  // a weight is always straight down, a normal reaction straight up, and an acceleration or a velocity never has a force's name
  for (const [id, build] of Object.entries(FIGURES)) {
    for (const arrow of forcesOf(build())) {
      if (arrow.label === 'W') assert.equal(arrow.angle, 270, `${id}: W points down`);
      if (arrow.label === 'R') assert.equal(arrow.angle, 90, `${id}: R points up`);
      if (arrow.kind !== 'force') assert.ok(/^(a|v|u)\b|m s/.test(arrow.label), `${id}: ${arrow.label} is a motion arrow, so it is named a, v or u`);
    }
  }
});

test('a figure shows the numbers on the page, and a question figure never shows its own answer', () => {
  const figureText = (id) => FIGURES[id]().replace(/<[^>]+>/g, ' ').replace(/data-[a-z]+="[^"]*"/g, ' ');
  QUESTIONS.forEach((question, index) => {
    if (!question.figure) return;
    const key = EXPECTED[index].key;
    if (!key || EXPECTED[index].vector) return;
    const answer = String(clean(Math.abs(key())));
    const wholeFigure = figureText(question.figure);
    assert.ok(!new RegExp(`(?<![\\d.])${answer.replace('.', '\\.')}(?![\\d.])`).test(wholeFigure), `question ${index + 1}: its figure shows the answer ${answer}`);
  });
  // given values in a question figure are in its question text
  for (const [figure, given] of [['newton-second-q-cyclist', ['60 N', '0.5']], ['newton-second-q-wagon', ['180 N', '60 N']], ['newton-second-q-skater', ['15 N']], ['newton-second-q-car-mass', ['3200 N', '800 N']], ['newton-second-q-bucket', ['25 kg', '0.4']], ['newton-second-q-cage', ['450 kg', '0.8']], ['newton-second-q-box-from-rest', ['35 N', '20 kg']], ['newton-second-q-truck-braking', ['4500 N', '12']], ['newton-second-q-car-speeding', ['400 N', '1200 kg']], ['newton-second-q-vector-weight', ['2.5 kg', '6i + 40j']], ['newton-second-q-caravan', ['250 N', '0.8', '600 kg']]]) {
    const questionText = tight(QUESTIONS.find((q) => q.figure === figure).text);
    for (const value of given) {
      assert.match(figureText(figure), new RegExp(value.replace(/[+.]/g, '\\$&').replace(/ /g, '\\s*')), `${figure} shows ${value}`);
      assert.ok(questionText.includes(tight(value.split(' ')[0])), `${figure}: ${value} is also in the question`);
    }
  }
  // the worked-example figures show the numbers in their worked examples, and an unknown is a letter
  assert.match(figureText('newton-second-crate-pushed'), /8 kg/);
  assert.match(figureText('newton-second-crate-pushed'), /20 N/);
  assert.doesNotMatch(figureText('newton-second-crate-pushed'), /2\.5/, 'the crate figure does not show the acceleration it asks for');
  assert.doesNotMatch(figureText('newton-second-lorry-driving'), /3900/);
  assert.doesNotMatch(figureText('newton-second-crate-cable'), /1872/);
  assert.doesNotMatch(figureText('newton-second-woman-lift'), /540/);
  assert.doesNotMatch(figureText('newton-second-sledge-slowing'), /48/);
  assert.doesNotMatch(figureText('newton-second-lift-from-rest'), /9720/);
  assert.doesNotMatch(figureText('newton-second-car-and-trailer'), /1\.8|740/);
  assert.doesNotMatch(figureText('newton-second-train'), /14000|5600/);
  assert.doesNotMatch(figureText('newton-second-coaches'), /5600/);
  assert.doesNotMatch(figureText('newton-second-load-winched'), /\b2\b.*m s/, 'the winch figure does not show the acceleration');
  for (const [figure, kg] of [['crate-cable', '180 kg'], ['woman-lift', '60 kg'], ['stone-falling', '3 kg'], ['load-winched', '12 kg'], ['minibus', '1600 kg'], ['sledge-slowing', '40 kg'], ['lift-from-rest', '900 kg'], ['car-and-trailer', '1500 kg'], ['trailer-alone', '300 kg'], ['train', '50000 kilograms']]) {
    assert.match(figureText(`newton-second-${figure}`), new RegExp(kg), `${figure} shows ${kg}`);
  }
});

test('the page keeps the mechanics conventions: modelling section, g = 9.8, no banned words, a Flip it section, units in words', () => {
  assert.match(SOURCE, /<h2>Modelling assumptions<\/h2>/);
  for (const word of ['particle', 'light', 'rigid', 'inextensible', 'smooth', 'rough']) assert.match(SOURCE.split('<h2>Modelling assumptions</h2>')[1], new RegExp(word, 'i'), `${word} is explained`);
  assert.match(SOURCE, /g=9\.8/);
  assert.doesNotMatch(SOURCE, /\bjust\b|\bsimply\b|\bobviously\b|\bclearly\b|\beasy\b|\beasily\b/i);
  assert.match(SOURCE, /<section class="flip-section">/);
  assert.doesNotMatch(SOURCE, /@|https?:\/\//, 'no email address and no external link');
  assert.doesNotMatch(SOURCE, /\bm\/s\b|\bm s-/, 'units are written in words, or as m s with a true superscript');
  // one meaning per letter: F is the resultant force only, and the resistance and the driving force have their own letters
  assert.doesNotMatch(SOURCE, /\{m:S\b/, 'S is not used (it would clash with the displacement s)');
});

/** The drawn length of the arrow of a kind: from the start of its line to the furthest tip of its heads. */
const drawnLength = (svg, kind) => {
  const group = svg.split(`data-kind="${kind}"`)[1].split('</g>')[0];
  const start = Number(/ x1="([^"]*)"/.exec(group)[1]);
  return Math.max(...[...group.matchAll(/points="([^," ]*),/g)].map((m) => Number(m[1]))) - start;
};

test('the three trolleys are drawn to one scale, from the masses and forces in "An example first"', () => {
  const unitsPerNewton = [];
  const unitsPerAcceleration = [];
  for (const [name, mass, force] of [['first', 2, 6], ['double-force', 2, 12], ['double-mass', 4, 6]]) {
    const svg = FIGURES[`newton-second-trolley-${name}`]();
    const acceleration = force / mass;
    assert.ok(svg.includes(`>${mass} kg<`));
    assert.ok(svg.includes(`data-force="${force} N"`));
    assert.ok(svg.includes(`data-force="${acceleration} m s^-2"`));
    unitsPerNewton.push(drawnLength(svg, 'force') / force);
    unitsPerAcceleration.push(drawnLength(svg, 'acceleration') / acceleration);
  }
  for (const scales of [unitsPerNewton, unitsPerAcceleration]) for (const scale of scales) assert.ok(Math.abs(scale - scales[0]) < 0.01, 'one scale');
});

test('no picture on a "Now you finish it" example shows the number a blank asks for', () => {
  const page = readFileSync(join(import.meta.dirname, '..', 'src/pages/courses/a-level-mechanics/newton-second.html'), 'utf8');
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
