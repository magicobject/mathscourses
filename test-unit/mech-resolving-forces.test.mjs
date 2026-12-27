// Checks for the Mechanics "Resolving forces" page (src/pages/courses/a-level-mechanics/resolving-forces.html) that a
// general test cannot make:
//  - every answer key and wrong-answer value is worked out again HERE, from the numbers in the question, with this file's
//    own small helpers (components, resultant, two-string equilibrium), never from the page;
//  - every arithmetic chain in a {m:...} that holds only numbers, arithmetic, sin, cos, tan and their inverses is
//    evaluated, and each side must agree to the accuracy the page prints;
//  - every key is written to the accuracy its question states and is not within 1e-6 of a rounding boundary;
//  - every wrong-answer value is a named slip and is not also a right answer;
//  - a mark scheme's last mark names the key;
//  - the figures are built from the numbers the page gives, component arrows are drawn to scale, and no figure on a
//    question shows the answer.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { matches } from '../public/js/book-answer.mjs';
import { FIGURES } from '../src/book/mech/figures/resolving-forces.mjs';
import { withoutPushIt } from './support/further-push-it.mjs';

const PAGE = join(import.meta.dirname, '..', 'src', 'pages', 'courses', 'a-level-mechanics', 'resolving-forces.html');
const FULL_SOURCE = readFileSync(PAGE, 'utf8');
const SOURCE = withoutPushIt(FULL_SOURCE); // the optional "Push it!" questions are checked in mech-push-it.test.mjs
const G = 9.8;

// ---------- this file's own mechanics ----------

const radians = (degrees) => (degrees * Math.PI) / 180;
const degrees = (rad) => (rad * 180) / Math.PI;
const sin = (angle) => Math.sin(radians(angle));
const cos = (angle) => Math.cos(radians(angle));
const clean = (value) => Number(value.toPrecision(12));
const weightOf = (massKg, g = G) => clean(massKg * g);
const hypotenuse = (a, b) => Math.hypot(a, b);
const sigFigs = (value, figures) => Number(value.toPrecision(figures));
const rounded = (value, places) => Number(value.toFixed(places));

/** Two light strings hold a weight: the left string (tension T) at `leftAngle` and the right (tension S) at `rightAngle`
 * above the horizontal. Solved from the two equations by substitution. */
function twoStrings(weightN, leftAngle, rightAngle) {
  const rightTension = weightN / (sin(rightAngle) + (sin(leftAngle) * cos(rightAngle)) / cos(leftAngle));
  const leftTension = (rightTension * cos(rightAngle)) / cos(leftAngle);
  return { left: leftTension, right: rightTension };
}

test('the helpers here are right: hand-worked values', () => {
  assert.ok(Math.abs(12 * sin(30) - 6) < 1e-12);
  assert.equal(hypotenuse(8, 6), 10);
  assert.equal(weightOf(8), 78.4);
  const lamp = twoStrings(29.4, 30, 50);
  assert.equal(rounded(lamp.left, 1), 19.2);
  assert.equal(rounded(lamp.right, 1), 25.9);
  // the answer satisfies both equations
  assert.ok(Math.abs(lamp.right * cos(50) - lamp.left * cos(30)) < 1e-9);
  assert.ok(Math.abs(lamp.left * sin(30) + lamp.right * sin(50) - 29.4) < 1e-9);
  assert.equal(sigFigs(degrees(Math.atan(4 / 9)), 3), 24);
});

// ---------- reading the page ----------

const ENTITIES = { quot: '"', lt: '<', gt: '>', amp: '&', minus: '-', nbsp: ' ', rsquo: "'", lsquo: "'", ldquo: '"', rdquo: '"', deg: ' degrees' };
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
// find: text from the question; key: the answer worked out here; accuracy: 'exactly', a number of significant figures, or
// { places }; wrong: the wrong-answer values (and the slip each is), worked out here, to the accuracy the page prints.

const EXPECTED = [
  // warm-up and recap
  { find: 'Find the length of the side opposite the 30', key: () => 12 * sin(30), accuracy: 'exactly', wrong: () => ({ 10.4: rounded(12 * cos(30), 1) }) },
  { find: 'magnitude of the vector 24 i + 10 j', key: () => hypotenuse(24, 10), accuracy: 'exactly', wrong: () => ({ 34: 24 + 10 }) },
  { find: 'Which statement must be true' },
  { find: 'Solve tan(theta)=0.75', key: () => degrees(Math.atan(0.75)), accuracy: { places: 1 }, wrong: () => ({ 53.1: rounded(degrees(Math.atan(1 / 0.75)), 1) }) },
  { find: 'Solve 0.8T=24', key: () => 24 / 0.8, wrong: () => ({ 19.2: 0.8 * 24 }) },
  // 1. components
  { find: 'force of 45 N acts at 60', key: () => 45 * sin(60), accuracy: 3, figure: 'resolving-forces-q-sixty', wrong: () => ({ 22.5: 45 * cos(60) }) },
  { find: 'force of 8 N acts at 70', key: () => 8 * cos(70), accuracy: 3, wrong: () => ({ 7.52: sigFigs(8 * sin(70), 3) }) },
  { find: 'Which expression gives its horizontal component', figure: 'resolving-forces-q-angle-to-vertical' },
  { find: 'force of 40 N acts at 15', key: () => 40 * cos(15), accuracy: 3, wrong: () => ({ 10.4: sigFigs(40 * sin(15), 3) }) },
  { find: 'force of 35 N acts down and to the right', key: () => -35 * sin(50), accuracy: 3, figure: 'resolving-forces-q-down-right', wrong: () => ({ 26.8: sigFigs(35 * sin(50), 3), '-22.5': sigFigs(-35 * cos(50), 3) }) },
  // 2. resultant
  { find: 'Forces of 7 N to the right and 24 N upwards', key: () => hypotenuse(7, 24), wrong: () => ({ 31: 7 + 24 }) },
  { find: 'Forces of 9 N to the right and 4 N upwards', key: () => degrees(Math.atan(4 / 9)), accuracy: 3, wrong: () => ({ '66.0': sigFigs(degrees(Math.atan(9 / 4)), 3) }) },
  { find: 'Find the horizontal total of the two forces', key: () => 14 * cos(25) - 5, accuracy: 3, figure: 'resolving-forces-q-two-angled', wrong: () => ({ 17.7: sigFigs(14 * cos(25) + 5, 3), 9: 14 - 5 }) },
  { find: 'A force of 20 N acts at 60', key: () => hypotenuse(20 * cos(60) - 4, 20 * sin(60) - 7), accuracy: 3, wrong: () => ({ 17.5: sigFigs(hypotenuse(20 - 4, -7), 3) }) },
  { find: 'Which is the force written in terms of i and j' },
  { find: 'Find the angle it makes with the leftward horizontal', key: () => degrees(Math.atan(2 / 5)), accuracy: 3, wrong: () => ({ 68.2: sigFigs(degrees(Math.atan(5 / 2)), 3) }) },
  // 3. equilibrium
  { find: 'Find P, in newtons, exactly', key: () => 12 / sin(30), accuracy: 'exactly', figure: 'resolving-forces-q-three-forces', wrong: () => ({ 6: 12 * sin(30), 13.9: sigFigs(12 / cos(30), 3) }) },
  { find: 'traffic light of mass 9 kg', key: () => weightOf(9) / sin(50), accuracy: 3, figure: 'resolving-forces-q-traffic-light', wrong: () => ({ '74.0': sigFigs((weightOf(9) / sin(50)) * cos(50), 3), 137: sigFigs(weightOf(9) / cos(50), 3), 117: sigFigs(weightOf(9, 10) / sin(50), 3) }) },
  { find: 'garden roller of mass 25 kg', key: () => weightOf(25) + 80 * sin(30), accuracy: 3, figure: 'resolving-forces-q-roller', wrong: () => ({ 205: weightOf(25) - 40, 325: weightOf(25) + 80, 290: weightOf(25, 10) + 40 }) },
  { find: 'Which equation is correct for the horizontal forces', figure: 'resolving-forces-q-which-equation' },
  { find: 'basket of mass 5 kg', key: () => twoStrings(weightOf(5), 20, 45).right, accuracy: 3, figure: 'resolving-forces-q-basket', wrong: () => ({ 38.2: sigFigs(twoStrings(weightOf(5), 20, 45).left, 3), 69.3: sigFigs(weightOf(5) / sin(45), 3), 51.8: sigFigs(twoStrings(weightOf(5, 10), 20, 45).right, 3) }) },
  // 4. triangle of forces
  { find: 'Which set of three forces could keep a particle in equilibrium' },
  { find: 'Two forces of 20 N and 21 N', key: () => hypotenuse(20, 21), wrong: () => ({ 41: 20 + 21 }) },
  // flip it
  { find: 'horizontal component of 20 N', key: () => degrees(Math.acos(20 / 50)), accuracy: 3, wrong: () => ({ 23.6: sigFigs(degrees(Math.asin(20 / 50)), 3) }) },
  { find: 'force of 17 N has a vertical component of 8 N', key: () => Math.sqrt(17 * 17 - 8 * 8), wrong: () => ({ 25: 17 + 8 }) },
  { find: 'its horizontal component is 10 N', key: () => 10 / cos(35), accuracy: 3, wrong: () => ({ 8.19: sigFigs(10 * cos(35), 3) }) },
  // spot the mistake
  { find: 'Ana says' },
  { find: 'Ben says' },
  { find: 'Cara says' },
  // mixed review
  { find: 'forces of 36 N and 49 N', key: () => degrees(Math.atan(36 / 49)), accuracy: 3, wrong: () => ({ 53.7: sigFigs(degrees(Math.atan(49 / 36)), 3) }) },
  { find: 'mirror of mass 2.5 kg', key: () => weightOf(2.5) / (2 * cos(50)), accuracy: 3, figure: 'resolving-forces-q-picture', wrong: () => ({ '16.0': sigFigs(weightOf(2.5) / (2 * sin(50)), 3), 12.25: weightOf(2.5) / 2, 24.5: weightOf(2.5), 19.4: sigFigs(weightOf(2.5, 10) / (2 * cos(50)), 3) }) },
  { find: 'bookcase of mass 40 kg', key: () => 120 * cos(20), accuracy: 3, wrong: () => ({ '41.0': sigFigs(120 * sin(20), 3) }) },
  // exam style
  { find: 'Write down an equation for the horizontal forces', type: 'show', marks: 2 },
  { find: 'Find S, in newtons', key: () => twoStrings(weightOf(10), 40, 60).right, accuracy: 3, marks: 3, wrong: () => ({ 113: sigFigs(weightOf(10) / sin(60), 3), 77.8: sigFigs(twoStrings(weightOf(10, 10), 40, 60).right, 3) }) },
  { find: 'Find T, in newtons', key: () => twoStrings(weightOf(10), 40, 60).left, accuracy: 3, marks: 3, wrong: () => ({ 117: sigFigs((twoStrings(weightOf(10), 40, 60).right * cos(40)) / cos(60), 3) }) },
  { find: 'total of the horizontal components of the three forces', key: () => 16 * cos(50) - 9, accuracy: 3, marks: 2, wrong: () => ({ 19.3: sigFigs(16 * cos(50) + 9, 3) }) },
  { find: 'total of the vertical components of the three forces', key: () => 16 * sin(50) - 6, accuracy: 3, marks: 2, wrong: () => ({ 18.3: sigFigs(16 * sin(50) + 6, 3) }) },
  { find: 'magnitude of the resultant of the three forces', key: () => hypotenuse(16 * cos(50) - 9, 16 * sin(50) - 6), accuracy: 3, marks: 3, wrong: () => ({ 7.54: sigFigs(16 * cos(50) - 9, 3) + sigFigs(16 * sin(50) - 6, 3) }) },
];

const tight = (text) => text.replace(/\s*([+-])\s*/g, '$1');

test('the page has exactly the questions this test knows, in order (a guard against a question being added or moved unchecked)', () => {
  assert.equal(QUESTIONS.length, EXPECTED.length, `the page has ${QUESTIONS.length} questions, this test lists ${EXPECTED.length}`);
  QUESTIONS.forEach((question, index) => {
    assert.ok(tight(question.text).includes(tight(EXPECTED[index].find)), `question ${index + 1} should contain "${EXPECTED[index].find}": ${question.text.slice(0, 80)}`);
  });
  assert.ok(QUESTIONS.length >= 30, 'at least 30 questions');
});

test('every question has a "Help, I\'m stuck!" ladder and a solution', () => {
  QUESTIONS.forEach((question, index) => {
    assert.ok(question.hasLadder, `question ${index + 1} has no ladder`);
    assert.ok(question.hasSolution, `question ${index + 1} has no solution`);
  });
});

test('every typed answer key is the answer worked out here, to the accuracy the question states', () => {
  const problems = [];
  QUESTIONS.forEach((question, index) => {
    const expected = EXPECTED[index];
    if (!expected.key) {
      if (expected.type !== 'show') assert.equal(question.type, 'mc', `question ${index + 1} has no key, so it should be multiple choice`);
      return;
    }
    const truth = expected.key();
    const accuracy = expected.accuracy ?? 'exactly';
    if (accuracy === 'exactly') {
      if (Math.abs(truth - Number(question.answers)) > 1e-9) problems.push(`question ${index + 1}: key ${question.answers} but the answer is ${truth}`);
    } else if (typeof accuracy === 'object') {
      assert.match(question.text, new RegExp(`to ${accuracy.places} decimal place`), `question ${index + 1} states ${accuracy.places} decimal place`);
      if (rounded(truth, accuracy.places) !== Number(question.answers)) problems.push(`question ${index + 1}: key ${question.answers} but ${truth} to ${accuracy.places} d.p. is ${rounded(truth, accuracy.places)}`);
    } else {
      assert.match(question.text, new RegExp(`to ${accuracy} significant figures`), `question ${index + 1} states ${accuracy} significant figures`);
      const rightlyRounded = sigFigs(truth, accuracy);
      if (rightlyRounded !== Number(question.answers)) problems.push(`question ${index + 1}: key ${question.answers} but ${truth} to ${accuracy} significant figures is ${rightlyRounded}`);
      assert.equal(question.answers, rightlyRounded.toPrecision(accuracy), `question ${index + 1}: the key is written to exactly ${accuracy} significant figures`);
      const step = 10 ** (Math.floor(Math.log10(Math.abs(truth))) - accuracy + 1);
      const fromBoundary = Math.abs(((Math.abs(truth) / step) % 1) - 0.5) * step;
      assert.ok(fromBoundary > 1e-4, `question ${index + 1}: ${truth} is within 1e-4 of a rounding boundary`);
    }
  });
  assert.deepEqual(problems, []);
});

test('every wrong-answer value is a named slip, is not a right answer, and is the set listed here', () => {
  QUESTIONS.forEach((question, index) => {
    const expected = EXPECTED[index];
    const slips = expected.wrong ? expected.wrong() : {};
    assert.deepEqual(question.wrong.map((w) => w.value).sort(), Object.keys(slips).sort(), `question ${index + 1}: the wrong-answer values`);
    for (const { value, message } of question.wrong) {
      const decimals = (value.split('.')[1] ?? '').length;
      assert.ok(Math.abs(Number(value) - slips[value]) <= 0.5 * 10 ** -decimals + 1e-9, `question ${index + 1}: the slip for ${value} is worked out as ${slips[value]}`);
      assert.ok(!matches(value, question.answers, question.mode), `question ${index + 1}: the wrong value ${value} is also marked right`);
      assert.ok(message.length > 20, `question ${index + 1}: the message for ${value} says what the slip was`);
    }
  });
});

test('every g = 10 slip is named, and no question sets g = 10', () => {
  for (const question of QUESTIONS) assert.ok(!/g\s*=\s*10(?!\.)/.test(question.text), 'no question sets g = 10');
  const questionsUsingWeight = QUESTIONS.filter((question) => /\bmass\b/.test(question.text) && question.wrong.length > 0 && question.answers !== '24');
  for (const question of questionsUsingWeight) {
    if (question.text.includes('roller') || question.text.includes('bookcase')) continue; // bookcase: friction does not use the weight
    assert.ok(question.wrong.some((wrong) => wrong.message.includes('g=10') || wrong.message.includes('g = 10')), `a mass question has no g = 10 message: ${question.text.slice(0, 50)}`);
  }
});

test('every exam part is worth the marks it says, with a mark scheme of that many lines whose last mark names the key', () => {
  QUESTIONS.forEach((question, index) => {
    const expected = EXPECTED[index];
    if (!expected.marks) { assert.equal(question.marks, 0, `question ${index + 1} has marks`); return; }
    assert.equal(question.marks, expected.marks, `question ${index + 1} marks`);
    assert.equal(question.markscheme.length, expected.marks, `question ${index + 1} mark scheme lines`);
    if (expected.key) {
      const last = question.markscheme[question.markscheme.length - 1];
      const shown = last.replace(/[^\d.\-]+/g, ' ').trim().split(' ').pop();
      assert.equal(shown, question.answers, `question ${index + 1}: the last mark names ${question.answers}`);
    }
  });
});

// ---------- every arithmetic chain on the page ----------

/** A chain such as 20*cos(25deg)=18.1 as the sides of an equation, each side as a number, or null when it holds a letter. */
function numericSides(math) {
  let text = math.replace(/\s+/g, '').replace(/frac\(([^(),]+),([^()]+)\)/g, '(($1)/($2))').replace(/sqrt\(/g, 'Math.sqrt(').replace(/\^/g, '**');
  text = text.replace(/(arcsin|arccos|arctan)\(/g, (whole, name) => `inverse${name}(`).replace(/(sin|cos|tan)\(/g, 'trig$1(');
  text = text.replace(/deg\b/g, '').replace(/(\d)deg/g, '$1');
  if (!text.includes('=')) return null;
  if (/[a-zA-Z]/.test(text.replace(/Math\.sqrt|inverse(arcsin|arccos|arctan)|trig(sin|cos|tan)/g, ''))) return null;
  return text.split('=').filter((side) => side !== '');
}
const evaluate = (side) => Function('Math', 'trigsin', 'trigcos', 'trigtan', 'inversearcsin', 'inversearccos', 'inversearctan', `"use strict"; return (${side});`)(
  Math, (x) => sin(x), (x) => cos(x), (x) => Math.tan(radians(x)), (x) => degrees(Math.asin(x)), (x) => degrees(Math.acos(x)), (x) => degrees(Math.atan(x)),
);

test('every arithmetic chain in a {m:...} on the page is right, to the accuracy it prints', () => {
  const chains = [...SOURCE.matchAll(/\{m:([^{}]*)\}/g)].map((m) => m[1]).map((math) => ({ math, sides: numericSides(math) })).filter((entry) => entry.sides && entry.sides.length >= 2);
  assert.ok(chains.length >= 40, `found ${chains.length} chains (a guard against the scan finding none)`);
  const wrong = chains.filter(({ sides }) => {
    const values = sides.map(evaluate);
    return values.slice(1).some((value, position) => {
      // a printed number is right to its own last decimal place (a printed 0 is allowed 1e-3 of drift)
      const printed = sides[position + 1];
      const isLiteral = /^-?\d+(\.\d+)?$/.test(printed);
      const decimals = isLiteral ? (printed.split('.')[1] ?? '').length : null;
      const tolerance = isLiteral ? (Number(printed) === 0 ? 1e-3 : 0.5 * 10 ** -decimals + 1e-9) : 1e-9 * Math.max(1, Math.abs(values[0]));
      return Math.abs(value - values[0]) > tolerance;
    });
  }).map(({ math }) => math);
  assert.deepEqual(wrong, []);
});

test('the numbers the page states for its worked examples are right', () => {
  assert.equal(rounded(10 * cos(30), 2), 8.66);
  assert.equal(10 * sin(30) > 4.999999, true);
  assert.deepEqual([sigFigs(20 * cos(25), 3), sigFigs(20 * sin(25), 3)], [18.1, 8.45]);
  assert.deepEqual([sigFigs(15 * sin(40), 3), sigFigs(15 * cos(40), 3)], [9.64, 11.5]);
  assert.deepEqual([sigFigs(-12 * cos(35), 3), sigFigs(-12 * sin(35), 3)], [-9.83, -6.88]);
  assert.deepEqual([sigFigs(30 * cos(20), 3), sigFigs(30 * sin(20), 3)], [28.2, 10.3]);
  assert.deepEqual([sigFigs(18 * sin(55), 3), sigFigs(-18 * cos(55), 3)], [14.7, -10.3]);
  // three forces: 15 right, 10 at 60 above the leftward horizontal, 6 down
  const [x, y] = [15 - 10 * cos(60), 10 * sin(60) - 6];
  assert.deepEqual([sigFigs(x, 3), sigFigs(y, 3), sigFigs(hypotenuse(x, y), 3), sigFigs(degrees(Math.atan(y / x)), 3)], [10, 2.66, 10.3, 14.9]);
  // forces in i and j: the 12 N force and 7i - 2j
  assert.deepEqual([rounded(-12 * cos(30) + 7, 2), rounded(12 * sin(30) - 2, 2)], [-3.39, 4]);
  assert.equal(sigFigs(degrees(Math.atan(8 / 6)), 3), 53.1);
  // the faded resultant: 12 right, 10 at 40 above the leftward horizontal, 3 down
  assert.deepEqual([sigFigs(12 - 10 * cos(40), 3), sigFigs(10 * sin(40) - 3, 3)], [4.34, 3.43]);
  // the sack: mass 8 kg, string at 25 degrees to the vertical
  assert.deepEqual([sigFigs(weightOf(8) / cos(25), 3), sigFigs((weightOf(8) / cos(25)) * sin(25), 3)], [86.5, 36.6]);
  // the lamp on two equal strings: mass 4 kg, 35 degrees to the horizontal
  assert.equal(sigFigs(weightOf(4) / (2 * sin(35)), 3), 34.2);
  // the box on rough ground: 8 kg, 40 N at 40 degrees above the horizontal
  assert.deepEqual([rounded(weightOf(8) - 40 * sin(40), 1), sigFigs(40 * cos(40), 3)], [52.7, 30.6]);
  // the faded lantern and crate
  assert.deepEqual([sigFigs(weightOf(6) / cos(35), 3), sigFigs(71.8 * sin(35), 3), sigFigs((weightOf(6) / cos(35)) * sin(35), 3)], [71.8, 41.2, 41.2], 'rounding T first gives the same P');
  assert.deepEqual([sigFigs(weightOf(20) - 30 * sin(25), 3), sigFigs(30 * cos(25), 3)], [183, 27.2]);
  // the triangle of forces: 9 N and 12 N at right angles
  assert.equal(hypotenuse(9, 12), 15);
  assert.ok(Math.abs(9 - 15 * cos(degrees(Math.atan(12 / 9)))) < 1e-9 && Math.abs(12 - 15 * sin(degrees(Math.atan(12 / 9)))) < 1e-9);
  // flip it
  assert.deepEqual([sigFigs(degrees(Math.acos(30 / 40)), 3), sigFigs(Math.sqrt(40 * 40 - 30 * 30), 3)], [41.4, 26.5]);
  assert.deepEqual([sigFigs(degrees(Math.asin(7 / 25)), 3), Math.sqrt(25 * 25 - 7 * 7)], [16.3, 24]);
  // the stage light: T = 49.8 does not change when S is rounded first only to the accuracy the question warns about
  const light = twoStrings(weightOf(10), 40, 60);
  assert.deepEqual([sigFigs(light.right, 3), sigFigs(light.left, 3), sigFigs((76.2 * cos(60)) / cos(40), 3)], [76.2, 49.8, 49.7], 'the question warns about the rounded 76.2');
  // the resolving of Ben and Cara
  assert.equal(50 - 20 * sin(30), 40);
});

// ---------- the figures ----------

const USED_FIGURES = [...SOURCE.matchAll(/\{fig:([a-z0-9-]+)\}/g)].map((m) => m[1]);

/** Every arrow in a figure: its label, direction, kind, and its drawn length from the start of the line to the arrowhead tip. */
function arrowsOf(svg) {
  return [...svg.matchAll(/<g class="(?:force|motion)-arrow-group" data-force="([^"]*)" data-angle="([^"]*)" data-kind="([^"]*)"([^>]*)><line [^>]*x1="([^"]*)" y1="([^"]*)" x2="[^"]*" y2="[^"]*"\/><polygon [^>]*points="([^," ]*),([^," ]*)/g)].map((m) => ({
    label: m[1], angle: Number(m[2]), kind: m[3], unknown: /data-unknown="true"/.test(m[4]), length: Math.hypot(Number(m[7]) - Number(m[5]), Number(m[8]) - Number(m[6])),
  }));
}

test('every figure the page uses exists, every figure is used, ids are unique and the output is repeatable', () => {
  assert.deepEqual([...new Set(USED_FIGURES)].sort(), Object.keys(FIGURES).sort());
  assert.equal(new Set(USED_FIGURES).size, USED_FIGURES.length, 'a figure id is used twice on the page');
  for (const [id, build] of Object.entries(FIGURES)) {
    assert.ok(id.startsWith('resolving-forces-'), id);
    assert.equal(build(), build(), `${id} is deterministic`);
    assert.match(build(), /<title id="[^"]+">[^<]+<\/title><desc id="[^"]+">[^<]+<\/desc>/, `${id} has a title and a desc`);
  }
  assert.ok(USED_FIGURES.length >= 15);
});

/** Where each arrow of a head-to-tail figure starts and ends, in the figure's units. */
const endsOf = (svg) => [...svg.matchAll(/data-kind="force"[^>]*><line [^>]*x1="([^"]*)" y1="([^"]*)"[^>]*\/><polygon [^>]*points="([^," ]*),([^," ]*)/g)].map((m) => ({ tail: [Number(m[1]), Number(m[2])], tip: [Number(m[3]), Number(m[4])] }));
const distance = ([x1, y1], [x2, y2]) => Math.hypot(x2 - x1, y2 - y1);

test('a triangle of forces closes when the forces balance, and does not when they cannot', () => {
  const closed = (arrows, name) => arrows.forEach(({ tip }, index) => assert.ok(distance(tip, arrows[(index + 1) % arrows.length].tail) < 0.5, `${name}: arrow ${index + 1} ends where the next starts`));
  const moved = endsOf(FIGURES['resolving-forces-head-to-tail']());
  assert.equal(moved.length, 6);
  closed(moved.slice(3), 'head-to-tail');
  moved.slice(0, 3).forEach((arrow, index) => assert.ok(Math.abs(distance(arrow.tail, arrow.tip) - distance(moved[index + 3].tail, moved[index + 3].tip)) < 0.5, 'an arrow keeps its length when it is moved'));
  const right = endsOf(FIGURES['resolving-forces-closing-side']());
  closed(right, 'closing-side');
  const newton = distance(right[0].tail, right[0].tip) / 9;
  assert.deepEqual(right.map(({ tail, tip }) => Math.round((distance(tail, tip) / newton) * 10) / 10), [9, 12, 15]);
  const [nine, three, four] = endsOf(FIGURES['resolving-forces-no-triangle']());
  const unit = distance(nine.tail, nine.tip) / 9;
  assert.ok(Math.abs(distance(three.tail, three.tip) / unit - 3) < 0.02 && Math.abs(distance(four.tail, four.tip) / unit - 4) < 0.02, 'drawn to scale');
  assert.ok(distance(three.tail, nine.tip) < 0.5 && distance(four.tip, nine.tail) < 0.5, 'each short force is laid from an end of the 9 N force');
  assert.ok(distance(three.tip, four.tail) > 1.9 * unit, 'the short forces do not meet: the gap is at least 9 - 3 - 4 = 2 N');
});

test('each figure draws the forces the page says, each in the direction the page says', () => {
  const expected = {
    general: [['force', 35], ['force cos \u03b8', 0], ['force sin \u03b8', 90]],
    trolley: [['20 N', 25], ['20 cos 25\u00b0', 0], ['20 sin 25\u00b0', 90]],
    'from-vertical': [['15 N', 50], ['15 sin 40\u00b0', 0], ['15 cos 40\u00b0', 90]],
    'down-left': [['12 N', 215], ['12 cos 35\u00b0', 180], ['12 sin 35\u00b0', 270]],
    'q-sixty': [['45 N', 60]],
    'first-equilibrium': [['5 N', 0], ['W', 270], ['A', 120], ['A cos 60\u00b0', 180]],
    'angle-from-part': [['40 N', 41.41], ['30 N', 0], ['?', 90]],
    'q-angle-to-vertical': [['force', 60]],
    'q-down-right': [['35 N', 310]],
    'q-eighteen': [['18 N', 325], ['horizontal', 0], ['vertical', 270]],
    'six-eight': [['6 N', 0], ['8 N', 90], ['resultant 10 N', 53.13]],
    'three-totals': [['total 10 N', 0], ['total 2.66 N', 90], ['resultant 10.3 N', 14.9]],
    'three-forces': [['15 N', 0], ['10 N', 120], ['6 N', 270]],
    'q-two-angled': [['14 N', 25], ['5 N', 180]],
    sack: [['T', 115], ['P', 0], ['W', 270]],
    'lamp-two-strings': [['T', 35], ['S', 145], ['W', 270]],
    'lamp-unequal': [['T', 150], ['S', 50], ['W', 270]],
    'box-rope': [['40 N', 40], ['W', 270], ['R', 90], ['friction', 180]],
    'q-three-forces': [['12 N', 0], ['P', 120], ['Q', 270]],
    'q-traffic-light': [['T', 50], ['S', 180], ['W', 270]],
    'q-roller': [['80 N', 330], ['W', 270], ['R', 90], ['friction', 180]],
    'q-which-equation': [['14 N', 55], ['P', 180], ['T', 90], ['W', 270]],
    'q-basket': [['T', 160], ['S', 45], ['W', 270]],
    'q-picture': [['T', 40], ['S', 140], ['W', 270]],
    'q-stage-light': [['T', 140], ['S', 60], ['W', 270]],
    'q-three-coplanar': [['16 N', 50], ['9 N', 180], ['6 N', 270]],
    'ij-forces': [['12 N', 150], ['7i \u2212 2j', 344.05]],
    'right-angled-three': [['9 N', 0], ['12 N', 90], ['15 N', 233.13]],
    'head-to-tail': [['P', 0], ['Q', 120], ['S', 235.69], ['P', 0], ['Q', 120], ['S', 235.69]],
    'no-triangle': [['9 N', 0], ['3 N', 162], ['4 N', 194]],
    'closing-side': [['9 N', 0], ['12 N', 90], ['15 N', 233.13]],
  };
  assert.deepEqual(Object.keys(expected).map((name) => `resolving-forces-${name}`).sort(), Object.keys(FIGURES).sort());
  for (const [name, forces] of Object.entries(expected)) {
    const drawn = arrowsOf(FIGURES[`resolving-forces-${name}`]());
    assert.deepEqual(drawn.map(({ label }) => label), forces.map(([label]) => label), `${name}: the arrows`);
    drawn.forEach(({ angle }, index) => assert.ok(Math.abs(angle - forces[index][1]) < 0.01, `${name}: ${forces[index][0]} points at ${forces[index][1]}, not ${angle}`));
  }
  // a weight is always straight down, and a normal reaction straight up
  for (const [id, build] of Object.entries(FIGURES)) {
    for (const arrow of arrowsOf(build())) {
      if (arrow.label === 'W') assert.equal(arrow.angle, 270, `${id}: W points down`);
      if (arrow.label === 'R') assert.equal(arrow.angle, 90, `${id}: R points up`);
    }
  }
});

test('component arrows are drawn to scale: a dashed arrow is the force times the cosine or sine of its angle', () => {
  const scaled = {
    general: 35, trolley: 25, 'from-vertical': 50, 'down-left': 215,
  };
  for (const [name, angle] of Object.entries(scaled)) {
    const [force, horizontal, vertical] = arrowsOf(FIGURES[`resolving-forces-${name}`]());
    assert.equal(force.kind, 'force');
    assert.deepEqual([horizontal.kind, vertical.kind], ['velocity', 'velocity'], `${name}: components are dashed`);
    assert.ok(Math.abs(horizontal.length - Math.abs(force.length * cos(angle))) < 0.6, `${name}: the horizontal component is ${force.length * Math.abs(cos(angle))} long, not ${horizontal.length}`);
    assert.ok(Math.abs(vertical.length - Math.abs(force.length * sin(angle))) < 0.6, `${name}: the vertical component is ${force.length * Math.abs(sin(angle))} long, not ${vertical.length}`);
  }
});

test('worked-example forces are drawn in proportion to their sizes', () => {
  const sizes = { 'three-forces': [15, 10, 6], sack: [86.5, 36.6, 78.4], 'lamp-two-strings': [34.2, 34.2, 39.2], 'lamp-unequal': [19.2, 25.9, 29.4], 'right-angled-three': [9, 12, 15] };
  for (const [name, expectedSizes] of Object.entries(sizes)) {
    const drawn = arrowsOf(FIGURES[`resolving-forces-${name}`]());
    const scale = drawn[0].length / expectedSizes[0];
    drawn.forEach((arrow, index) => assert.ok(Math.abs(arrow.length - expectedSizes[index] * scale) < 1.5, `${name}: arrow ${index + 1} is not in proportion`));
  }
});

test('a question figure draws its unknown force at one neutral length, and never shows its own answer', () => {
  const unknownForces = { 'q-three-forces': ['P', 'Q'], 'q-traffic-light': ['T', 'S'], 'q-roller': ['R', 'friction'], 'q-which-equation': ['P', 'T'], 'q-basket': ['T', 'S'], 'q-picture': ['T', 'S'], 'q-stage-light': ['T', 'S'] };
  for (const [name, labels] of Object.entries(unknownForces)) {
    const drawn = arrowsOf(FIGURES[`resolving-forces-${name}`]());
    for (const label of labels) assert.ok(drawn.find((arrow) => arrow.label === label)?.unknown, `${name}: ${label} is drawn as unknown`);
  }
  QUESTIONS.forEach((question, index) => {
    if (!question.figure || !EXPECTED[index].key) return;
    const answer = String(clean(Number(question.answers)));
    assert.ok(!new RegExp(`(?<![\\d.])${answer.replace('.', '\\.')}(?![\\d.])`).test(FIGURES[question.figure]().replace(/data-[a-z-]+="[^"]*"/g, ' ')), `question ${index + 1}: its figure shows the answer ${answer}`);
  });
  // given values in a question figure appear in its question
  for (const [name, given] of [['q-sixty', '45 N'], ['q-down-right', '35 N'], ['q-two-angled', '14 N'], ['q-roller', '80 N'], ['q-three-forces', '12 N']]) {
    assert.match(FIGURES[`resolving-forces-${name}`]().replace(/<[^>]+>/g, ' '), new RegExp(given));
    assert.match(QUESTIONS.find((question) => question.figure === `resolving-forces-${name}`)?.text ?? '', new RegExp(given));
  }
});

test('the page keeps the mechanics conventions: modelling section, g = 9.8, no banned words, a Flip it section, no external links', () => {
  assert.match(SOURCE, /<h2>Modelling assumptions<\/h2>/);
  for (const word of ['particle', 'light', 'inextensible', 'smooth', 'rough']) assert.match(SOURCE.split('<h2>Modelling assumptions</h2>')[1], new RegExp(word, 'i'), `${word} is explained`);
  assert.match(SOURCE, /g=9\.8/);
  assert.doesNotMatch(SOURCE, /\bjust\b|\bsimply\b|\bobviously\b|\bclearly\b|\beasy\b|\beasily\b/i);
  assert.match(SOURCE, /<section class="flip-section">/);
  assert.doesNotMatch(SOURCE, /@|https?:\/\//, 'no email address and no external link');
  assert.doesNotMatch(SOURCE, /[^\x00-\x7f]/, 'the page source is plain ASCII');
  assert.doesNotMatch(SOURCE, /\bm\/s\b/, 'units are written in words');
});

test('the resultant pictures are to scale from the page\'s forces, and the 18 N picture gives no component away', () => {
  const totals = [15 - 10 * cos(60), 10 * sin(60) - 6];
  for (const [name, [across, up]] of [['six-eight', [6, 8]], ['three-totals', totals]]) {
    const [first, second, resultant] = arrowsOf(FIGURES[`resolving-forces-${name}`]());
    assert.equal(resultant.kind, 'velocity', 'the resultant is dashed');
    assert.ok(Math.abs(resultant.angle - (Math.atan2(up, across) * 180) / Math.PI) < 0.01);
    assert.ok(Math.abs(second.length / first.length - up / across) < 0.01, `${name}: the sides are in proportion`);
    assert.ok(Math.abs(resultant.length / first.length - Math.hypot(across, up) / across) < 0.01, `${name}: the diagonal is in proportion`);
  }
  const faded = FIGURES['resolving-forces-q-eighteen']();
  const [force, horizontal, vertical] = arrowsOf(faded);
  assert.equal(force.angle, 270 + 55);
  assert.ok(Math.abs(horizontal.length - force.length * sin(55)) < 0.6 && Math.abs(vertical.length - force.length * cos(55)) < 0.6);
  const words = [...faded.matchAll(/<(?:text|title|desc)[^>]*>(.*?)<\/(?:text|title|desc)>/g)].map((m) => m[1]).join(' ');
  assert.doesNotMatch(words, /14\.7|10\.3|\bsin|\bcos/);
});
