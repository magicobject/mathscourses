// Checks for the Mechanics "Moments and rigid bodies" page (src/pages/courses/a-level-mechanics/moments.html) that a general
// test cannot make:
//  - every answer key and wrong-answer value is worked out again HERE, from the numbers in the question, with this file's
//    own small helpers (moments about a point, a ladder, a hinged rod), never from the page;
//  - every arithmetic chain in a {m:...} that holds only numbers is evaluated, and each side must agree to the accuracy printed;
//  - every key is written to the accuracy its question states and is not within 1e-4 of a rounding boundary;
//  - every wrong-answer value is a named slip and is not also a right answer;
//  - a mark scheme's last mark names the key;
//  - the figures are built from the numbers the page gives, dimension lines agree with the positions they join, and no figure
//    on a question shows the answer.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expandedMechPageSource } from './support/mech-page-source.mjs';
import { matches } from '../public/js/book-answer.mjs';
import { FIGURES, TILTING_BEAM, tiltingReactions } from '../src/book/mech/figures/moments.mjs';
import { withoutPushIt } from './support/further-push-it.mjs';

const PAGE = join(import.meta.dirname, '..', 'src', 'pages', 'courses', 'a-level-mechanics', 'moments.html');
const FULL_SOURCE = await expandedMechPageSource('moments'); // the page with its {page-facts} block written out, as the build does
const SOURCE = withoutPushIt(FULL_SOURCE); // the optional "Push it!" questions are checked in mech-push-it.test.mjs
const G = 9.8;

// ---------- this file's own mechanics ----------

const radians = (degrees) => (degrees * Math.PI) / 180;
const degrees = (rad) => (rad * 180) / Math.PI;
const sin = (angle) => Math.sin(radians(angle));
const cos = (angle) => Math.cos(radians(angle));
const tan = (angle) => Math.tan(radians(angle));
const sigFigs = (value, figures) => Number(value.toPrecision(figures));
const rounded = (value, places) => Number(value.toFixed(places));
const weightOf = (massKg, g = G) => massKg * g;

/** The reaction at the far support of a beam that rests on supports at 0 and at `supportAt`, from the moments of the loads
 * [{ at, force }] (all downwards) about the support at 0. */
const reactionAt = (supportAt, loads) => loads.reduce((sum, { at, force }) => sum + force * at, 0) / supportAt;
/** The push of a smooth wall on a ladder that leans at `angle`, length `length`, with loads [{ along, force }] on it. */
const wallPush = (angle, length, loads) => loads.reduce((sum, { along, force }) => sum + force * along * cos(angle), 0) / (length * sin(angle));
/** The tension in a string at `angle` to a rod of `length` hinged at one end, with loads [{ at, force }] on the rod. */
const stringTension = (angle, length, loads) => loads.reduce((sum, { at, force }) => sum + force * at, 0) / (length * sin(angle));

test('the helpers here are right: hand-worked values', () => {
  assert.equal(reactionAt(4, [{ at: 1, force: 60 }]), 15, 'the light rod: R_B = 15');
  assert.ok(Math.abs(reactionAt(3, [{ at: 2, force: 150 }, { at: 4, force: 30 }]) - 140) < 1e-9, 'the faded beam: R_C = 140');
  assert.ok(Math.abs(wallPush(Math.atan2(4, 3) * 180 / Math.PI, 5, [{ along: 2.5, force: 200 }]) - 75) < 1e-9, 'the 3-4-5 ladder: S = 75');
  assert.ok(Math.abs(stringTension(40, 2, [{ at: 1, force: 60 }, { at: 2, force: 20 }]) - 77.786) < 1e-3, 'the hinged rod: T = 77.8');
  assert.equal(sigFigs(degrees(Math.atan(30 / (50 / tan(40)))), 3), 26.7);
});

// ---------- reading the page ----------

const ENTITIES = { quot: '"', lt: '<', gt: '>', amp: '&', minus: '-', nbsp: ' ', rsquo: "'", lsquo: "'", ldquo: '"', rdquo: '"', deg: ' degrees', times: 'x' };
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
// { places }; wrong: the wrong-answer values (and the slip each is), worked out here, to the accuracy the page prints;
// weight: true when the key uses g = 9.8, so a g = 10 slip must be named.

const EXPECTED = [
  // warm-up and recap
  { find: 'Find its vertical component', key: () => 26 * sin(30), accuracy: 'exactly', wrong: () => ({ 22.5: rounded(26 * cos(30), 1) }) },
  { find: 'Find the weight of a mass of 6 kg', key: () => weightOf(6), accuracy: 3, weight: true, wrong: () => ({ 60: 6 * 10 }) },
  { find: 'Solve 4x=3*5+9', key: () => (3 * 5 + 9) / 4, wrong: () => ({ 24: 3 * 5 + 9 }) },
  { find: 'hypotenuse of 5 m and an angle of 60', key: () => 5 * cos(60), accuracy: 'exactly', wrong: () => ({ 4.33: rounded(5 * sin(60), 2) }) },
  { find: 'Solve 3(x-2)=2x+1', key: () => 7, wrong: () => ({ 3: 3 }) },
  // 1. the moment of a force
  { find: 'A force of 30 N acts at right angles', key: () => 30 * 0.4, accuracy: 'exactly', wrong: () => ({ 75: 30 / 0.4 }) },
  { find: 'Which has the biggest moment' },
  { find: 'Forces of 12 N and 6 N act downwards', key: () => 6 * 1.5 - 12 * 0.5, accuracy: 'exactly', figure: 'moments-q-two-forces', wrong: () => ({ '-3': 12 * 0.5 - 6 * 1.5, 15: 12 * 0.5 + 6 * 1.5 }) },
  { find: 'moment of 9 N m about a pivot', key: () => 9 / 15, accuracy: 'exactly', wrong: () => ({ 135: 15 * 9 }) },
  { find: 'child of mass 30 kg sits 1.5 m', key: () => weightOf(30) * 1.5, accuracy: 3, weight: true, wrong: () => ({ 450: 30 * 10 * 1.5, 294: weightOf(30) }) },
  // 2. a rod or beam on two supports
  { find: 'A load of 48 N hangs on it 2 m from A', key: () => reactionAt(6, [{ at: 2, force: 48 }]), accuracy: 'exactly', figure: 'moments-q-light-rod', wrong: () => ({ 32: 48 - reactionAt(6, [{ at: 2, force: 48 }]), 96: 48 * 2 }) },
  { find: 'weight 200 N and length 10 m rests on supports at A and at C', key: () => reactionAt(8, [{ at: 5, force: 200 }]), accuracy: 'exactly', figure: 'moments-q-beam-ten', wrong: () => ({ 100: (200 * 5) / 10, 75: 200 - reactionAt(8, [{ at: 5, force: 200 }]) }) },
  { find: 'Which equation comes from taking moments about A', figure: 'moments-q-which-equation' },
  { find: 'uniform plank AB of mass 24 kg', key: () => reactionAt(4, [{ at: 2, force: weightOf(24) }, { at: 1, force: 320 }]), accuracy: 3, weight: true, figure: 'moments-q-plank-child', wrong: () => ({ 200: reactionAt(4, [{ at: 2, force: 240 }, { at: 1, force: 320 }]), 80: 320 / 4 }) },
  { find: 'girl of mass 30 kg sits 1.8 m', key: () => (30 * 1.8) / 45, accuracy: 'exactly', wrong: () => ({ 2.7: (45 * 1.8) / 30 }) },
  // 3. tilting
  { find: 'about to tilt about C. Which statement is true' },
  { find: 'weight 90 N and length 5 m rests on supports at A and at C', key: () => (90 * (3.5 - 2.5)) / (5 - 3.5), accuracy: 'exactly', figure: 'moments-q-tilt-end', wrong: () => ({ 135: (90 * 1.5) / 1, 90: 90 }) },
  { find: 'woman of mass 80 kg', key: () => (32 * (4 - 3)) / 80, accuracy: 'exactly', figure: 'moments-q-tilt-woman', wrong: () => ({ 2.5: 80 / 32 }) },
  { find: 'Find the reaction R_A at A', key: () => 100 + 30 - reactionAt(4, [{ at: 3, force: 100 }, { at: 6, force: 30 }]), accuracy: 'exactly', figure: 'moments-q-beam-six', wrong: () => ({ 120: reactionAt(4, [{ at: 3, force: 100 }, { at: 6, force: 30 }]) }) },
  { find: 'gives a negative number' },
  // 4. a non-uniform rod
  { find: 'reaction at B is 40 N', key: () => (40 * 6) / 100, accuracy: 'exactly', figure: 'moments-q-centre-rod', wrong: () => ({ 3.6: 6 - (40 * 6) / 100 }) },
  { find: 'weight 60 N and length 5 m is balanced', key: () => 4 - (30 * 1) / 60, accuracy: 'exactly', figure: 'moments-q-centre-load', wrong: () => ({ 0.5: (30 * 1) / 60, 4.5: 4 + (30 * 1) / 60 }) },
  { find: 'centre of mass is closer to B than to A' },
  { find: 'non-uniform plank AB of mass 10 kg', key: () => ((weightOf(10) - 58.8) * 3) / weightOf(10), accuracy: 3, figure: 'moments-q-centre-plank', wrong: () => ({ '1.80': 3 - ((weightOf(10) - 58.8) * 3) / weightOf(10) }) },
  { find: 'Find the weight W of the rod', key: () => (26 * 4) / 1.6, accuracy: 'exactly', figure: 'moments-q-centre-weight', wrong: () => ({ 10.4: (26 * 1.6) / 4 }) },
  // 5. forces at an angle, and ladders
  { find: 'force of 20 N acts on a light rod', key: () => 20 * sin(30) * 0.8, accuracy: 'exactly', figure: 'moments-q-angled-force', wrong: () => ({ 13.9: sigFigs(20 * cos(30) * 0.8, 3) }) },
  { find: 'weight 90 N and length 3 m is hinged', key: () => stringTension(20, 3, [{ at: 1.5, force: 90 }]), accuracy: 3, figure: 'moments-q-string-rod', wrong: () => ({ 47.9: sigFigs(135 / (3 * cos(20)), 3), 263: sigFigs(stringTension(20, 3, [{ at: 3, force: 90 }]), 3) }) },
  { find: 'Which expression gives its moment about O', figure: 'moments-q-vertical-angle' },
  { find: 'A load of 56 N hangs from B', key: () => stringTension(35, 1.8, [{ at: 1.8, force: 56 }]), accuracy: 3, figure: 'moments-q-light-string', wrong: () => ({ 68.4: sigFigs(56 / cos(35), 3), 56: 56 }) },
  { find: 'In what direction does the wall push on the ladder' },
  { find: 'ladder of weight 288 N', key: () => wallPush(degrees(Math.atan2(12, 5)), 13, [{ along: 6.5, force: 288 }]), accuracy: 'exactly', figure: 'moments-q-ladder-wall', wrong: () => ({ 156: (288 * 6.5) / 12, 120: (288 * 5) / 12 }) },
  { find: 'ladder of weight 150 N rests against a smooth vertical wall', key: () => wallPush(65, 1, [{ along: 0.5, force: 150 }]), accuracy: 3, figure: 'moments-q-ladder-angle', wrong: () => ({ 161: sigFigs(wallPush(25, 1, [{ along: 0.5, force: 150 }]), 3), 75: 150 / 2 }) },
  { find: 'length 8 m and weight 100 N rests with A on rough', key: () => wallPush(60, 8, [{ along: 4, force: 100 }, { along: 3, force: 500 }]), accuracy: 3, figure: 'moments-q-ladder-person', wrong: () => ({ 28.9: sigFigs(wallPush(60, 8, [{ along: 4, force: 100 }]), 3) }) },
  { find: 'ladder of mass 12 kg', key: () => weightOf(12) + 600, accuracy: 3, weight: true, wrong: () => ({ 118: sigFigs(weightOf(12), 3), 720: 12 * 10 + 600 }) },
  // flip it
  { find: 'Find the weight of the load', key: () => 15 + 20, accuracy: 'exactly', wrong: () => ({ 5: 20 - 15 }) },
  { find: 'distance of the load from A', key: () => (14 * 6) / 42, accuracy: 'exactly', wrong: () => ({ 4: 6 - (14 * 6) / 42 }) },
  { find: 'Find the distance AC', key: () => (84 * 3) / 56, accuracy: 'exactly', figure: 'moments-q-flip-plank', wrong: () => ({ 3: (84 * 3) / 84 }) },
  // spot the mistake
  { find: 'Ana says' },
  { find: 'Ben says' },
  { find: 'Cara says' },
  // mixed review
  { find: 'plank AB of length 5 m and weight 110 N', key: () => (110 * 2.5) / 5, accuracy: 'exactly', wrong: () => ({ 110: 110 }) },
  { find: 'non-uniform rod AB of weight 60 N and length 3 m', key: () => (60 * (3 - 1)) / 3, accuracy: 'exactly', wrong: () => ({ 20: 60 - (60 * 2) / 3 }) },
  // exam style
  { find: 'Find the reaction R_D at D', key: () => reactionAt(4, [{ at: 2, force: 240 }, { at: 1, force: 600 }]), accuracy: 'exactly', marks: 3, wrong: () => ({ 420: (240 * 2 + 600 * 2) / 4 }) },
  { find: 'about to tilt about D', key: () => (240 * 2) / 600, accuracy: 'exactly', marks: 3, wrong: () => ({ 1.25: 600 / (240 * 2) }) },
  { find: 'uniform plank', type: 'show', marks: 1 },
  { find: 'Find the push R_w of the wall on the ladder', key: () => (240 * 1.25) / 6, accuracy: 'exactly', marks: 3, wrong: () => ({ 130: (240 * 3.25) / 6 }) },
  { find: 'Find the new push R_w', key: () => (240 * 1.25 + 120 * 2.6 * (2.5 / 6.5)) / 6, accuracy: 'exactly', marks: 4, wrong: () => ({ 102: (240 * 1.25 + 120 * 2.6) / 6 }) },
  { find: 'smooth', type: 'show', marks: 1 },
  { find: 'Find the tension T in the string', key: () => stringTension(50, 2.4, [{ at: 1.2, force: 80 }, { at: 2.4, force: 30 }]), accuracy: 3, marks: 3, wrong: () => ({ 109: sigFigs(70 / cos(50), 3) }) },
  { find: 'Find the vertical force V', key: () => 110 - stringTension(50, 2.4, [{ at: 1.2, force: 80 }, { at: 2.4, force: 30 }]) * sin(50), accuracy: 'exactly', marks: 2, wrong: () => ({ 110: 80 + 30 }) },
  { find: 'Find the horizontal force H', key: () => stringTension(50, 2.4, [{ at: 1.2, force: 80 }, { at: 2.4, force: 30 }]) * cos(50), accuracy: 3, marks: 2, wrong: () => ({ 70: 70 }) },
];

const tight = (text) => text.replace(/\s*([+-])\s*/g, '$1').replace(/&times;/g, 'x');

test('the page has exactly the questions this test knows, in order (a guard against a question being added or moved unchecked)', () => {
  assert.equal(QUESTIONS.length, EXPECTED.length, `the page has ${QUESTIONS.length} questions, this test lists ${EXPECTED.length}`);
  QUESTIONS.forEach((question, index) => {
    assert.ok(tight(question.text).includes(tight(EXPECTED[index].find)), `question ${index + 1} should contain "${EXPECTED[index].find}": ${question.text.slice(0, 80)}`);
    if (EXPECTED[index].figure) assert.equal(question.figure, EXPECTED[index].figure, `question ${index + 1} figure`);
  });
  assert.ok(QUESTIONS.length >= 40, 'at least 40 questions');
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
      assert.match(question.text, /exactly/, `question ${index + 1} says "exactly"`);
    } else {
      assert.match(question.text, new RegExp(`to ${accuracy} significant figures`), `question ${index + 1} states ${accuracy} significant figures`);
      const rightlyRounded = sigFigs(truth, accuracy);
      if (rightlyRounded !== Number(question.answers)) problems.push(`question ${index + 1}: key ${question.answers} but ${truth} to ${accuracy} significant figures is ${rightlyRounded}`);
      assert.equal(question.answers, rightlyRounded.toPrecision(accuracy), `question ${index + 1}: the key is written to exactly ${accuracy} significant figures`);
      const step = 10 ** (Math.floor(Math.log10(Math.abs(truth))) - accuracy + 1);
      const fromBoundary = Math.abs(((Math.abs(truth) / step) % 1) - 0.5) * step;
      assert.ok(fromBoundary > 1e-3, `question ${index + 1}: ${truth} is within 1e-3 of a rounding boundary`);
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

test('every question whose answer uses g = 9.8 names the g = 10 slip, and no question sets g = 10', () => {
  for (const question of QUESTIONS) assert.ok(!/g\s*=\s*10(?!\.)/.test(question.text), 'no question sets g = 10');
  QUESTIONS.forEach((question, index) => {
    if (!EXPECTED[index].weight) return;
    assert.ok(question.wrong.some((wrong) => /g=10|g = 10/.test(wrong.message)), `question ${index + 1} has no g = 10 message`);
  });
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

/** A chain such as 20*sin(30deg)*0.8=8 as the sides of an equation, each side as a number, or null when it holds a letter. */
function numericSides(math) {
  let text = math.replace(/\s+/g, '').replace(/frac\(([^(),]+),([^()]+)\)/g, '(($1)/($2))').replace(/sqrt\(/g, 'Math.sqrt(').replace(/\^/g, '**');
  text = text.replace(/(arcsin|arccos|arctan)\(/g, (whole, name) => `inverse${name}(`).replace(/(sin|cos|tan)\(/g, 'trig$1(');
  text = text.replace(/deg\b/g, '').replace(/(\d)deg/g, '$1');
  if (!text.includes('=')) return null;
  if (/[a-zA-Z]/.test(text.replace(/Math\.sqrt|inverse(arcsin|arccos|arctan)|trig(sin|cos|tan)/g, ''))) return null;
  return text.split('=').filter((side) => side !== '');
}
const evaluate = (side) => Function('Math', 'trigsin', 'trigcos', 'trigtan', 'inversearcsin', 'inversearccos', 'inversearctan', `"use strict"; return (${side});`)(
  Math, (x) => sin(x), (x) => cos(x), (x) => tan(x), (x) => degrees(Math.asin(x)), (x) => degrees(Math.acos(x)), (x) => degrees(Math.atan(x)),
);

test('every arithmetic chain in a {m:...} on the page is right, to the accuracy it prints', () => {
  const chains = [...SOURCE.matchAll(/\{m:([^{}]*)\}/g)].map((m) => m[1]).map((math) => ({ math, sides: numericSides(math) })).filter((entry) => entry.sides && entry.sides.length >= 2);
  assert.ok(chains.length >= 60, `found ${chains.length} chains (a guard against the scan finding none)`);
  const wrong = chains.filter(({ sides }) => {
    const values = sides.map(evaluate);
    return values.slice(1).some((value, position) => {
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
  // lesson 1
  assert.deepEqual([20 * 0.3, 15 * 0.8], [6, 12]);
  assert.equal(-24 + 6 * 0.5 + 10 * 2, -1, 'three forces about C: 1 N m anticlockwise');
  assert.equal(7 * 2.5 - 18 * 0.5, 8.5, 'the faded resultant moment');
  // lesson 2: light rod, uniform beam, plank with two loads, the faded examples
  assert.deepEqual([reactionAt(4, [{ at: 1, force: 60 }]), 60 - 15], [15, 45]);
  assert.equal(45 * 4, 60 * 3);
  const beamWeight = weightOf(30);
  assert.ok(Math.abs(beamWeight - 294) < 1e-9);
  const supportD = (beamWeight * 2) / 3;
  assert.ok(Math.abs(supportD - 196) < 1e-9 && Math.abs(beamWeight - supportD - 98) < 1e-9);
  assert.deepEqual([reactionAt(5, [{ at: 2.5, force: 120 }, { at: 1, force: 90 }]), 210 - 78], [78, 132]);
  assert.deepEqual([reactionAt(5, [{ at: 2, force: 100 }]), 100 - 40], [40, 60]);
  assert.deepEqual([reactionAt(3, [{ at: 2, force: 150 }, { at: 4, force: 30 }]), 180 - 140], [140, 40]);
  // lesson 3: the man on the plank, the greatest block mass, the diving board
  assert.equal(3 + 200 / 800, 3.25);
  assert.equal((40 * 1.5) / 1, 60, 'the greatest mass, with g cancelled');
  assert.equal(2 + (120 * 0.5) / 240, 2.25);
  // lesson 4
  assert.deepEqual([80 - 50, (30 * 4) / 80], [30, 1.5]);
  assert.ok(Math.abs(1.2 + (20 * 1.2) / 40 - 1.8) < 1e-9);
  assert.deepEqual([(48 * 5) / 120, 120 - 48], [2, 72]);
  assert.ok(Math.abs(0.9 + (18 * 0.9) / 36 - 1.35) < 1e-9);
  // lesson 5: the hinged rod (T, V, H, the hinge force and its direction)
  const tension = stringTension(40, 2, [{ at: 1, force: 60 }, { at: 2, force: 20 }]);
  const vertical = 80 - tension * sin(40);
  const horizontal = tension * cos(40);
  assert.deepEqual([sigFigs(tension, 3), sigFigs(vertical, 3), sigFigs(horizontal, 3)], [77.8, 30, 59.6]);
  assert.deepEqual([sigFigs(Math.hypot(horizontal, vertical), 3), sigFigs(degrees(Math.atan(vertical / horizontal)), 3)], [66.7, 26.7]);
  assert.equal(sigFigs(12 * sin(25) * 0.6, 3), 3.04);
  const faded = stringTension(55, 1.5, [{ at: 1.5, force: 45 }]);
  assert.deepEqual([sigFigs(faded, 3), sigFigs(faded * cos(55), 3)], [54.9, 31.5]);
  // ladders
  assert.equal((200 * 1.5) / 4, 75);
  assert.equal(sigFigs(wallPush(60, 6, [{ along: 3, force: 240 }, { along: 2, force: 600 }]), 3), 185);
  assert.equal(240 + 600, 840);
  assert.equal((150 * 2) / 3, 100);
  // flip it
  assert.deepEqual([36 + 24, (24 * 5) / 60, (12 * 4) / 30], [60, 2, 1.6]);
  // the exam parts: the figure's own numbers
  assert.ok(Math.abs(2.6 * (2.5 / 6.5) - 1) < 1e-12, 'the child is 1 m horizontally from A');
  assert.equal(2.5 / 6.5, 5 / 13);
});

// ---------- the figures ----------

const USED_FIGURES = [...SOURCE.matchAll(/\{fig:([a-z0-9-]+)\}/g)].map((m) => m[1]);
const textOf = (svg) => svg.replace(/data-[a-z-]+="[^"]*"/g, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
const numbersOf = (svg, pattern) => [...svg.matchAll(pattern)];

test('every figure the page uses exists, every figure is used once, ids are unique and the output is repeatable', () => {
  assert.deepEqual([...new Set(USED_FIGURES)].sort(), Object.keys(FIGURES).sort());
  assert.equal(new Set(USED_FIGURES).size, USED_FIGURES.length, 'a figure id is used twice on the page');
  for (const [id, build] of Object.entries(FIGURES)) {
    assert.ok(id.startsWith('moments-'), id);
    assert.equal(build(), build(), `${id} is deterministic`);
    assert.match(build(), /<title id="[^"]+">[^<]+<\/title><desc id="[^"]+">[^<]+<\/desc>/, `${id} has a title and a desc`);
  }
  assert.ok(USED_FIGURES.length >= 30);
});

test('every dimension line on a beam figure joins the two positions its label says', () => {
  for (const [id, build] of Object.entries(FIGURES)) {
    const svg = build();
    if (!svg.includes('data-figure="beam"')) continue;
    const length = Number(/data-length="([^"]*)"/.exec(svg)[1]);
    for (const [, from, to, text] of svg.matchAll(/<g class="dimension" data-from="([^"]*)" data-to="([^"]*)" data-label="([^"]*)"/g)) { // a dimension with an unknown end has no data-from or data-to, so it is not read here
      assert.ok(Number(to) > Number(from) && Number(to) <= length, `${id}: the dimension ${text} is on the beam`);
      const metres = /^([\d.]+) m$/.exec(text);
      if (metres) assert.ok(Math.abs(Number(to) - Number(from) - Number(metres[1])) < 1e-9, `${id}: the dimension "${text}" joins ${from} and ${to}`);
    }
    for (const [, at] of svg.matchAll(/<g class="(?:load|beam-support|beam-point)" data-at="([^"]*)"/g)) assert.ok(Number(at) >= 0 && Number(at) <= length, `${id}: a load or support is on the beam`);
  }
});

test('each beam figure carries the loads and supports the page describes', () => {
  const read = (id) => {
    const svg = FIGURES[`moments-${id}`]();
    return {
      loads: numbersOf(svg, /<g class="load" data-at="([^"]*)" data-label="([^"]*)" data-direction="down"/g).map((m) => [Number(m[1]), m[2]]),
      supports: numbersOf(svg, /<g class="beam-support" data-at="([^"]*)" data-kind="([^"]*)" data-label="([^"]*)"/g).map((m) => [Number(m[1]), m[2], m[3]]),
    };
  };
  assert.deepEqual(read('spanner'), { loads: [[1.6, '15 N']], supports: [[0.8, 'pin', 'C']] });
  assert.deepEqual(read('three-forces'), { loads: [[0, '24 N'], [1.5, '6 N'], [3, '10 N']], supports: [[1, 'pin', 'C']] });
  assert.deepEqual(read('light-rod'), { loads: [[1, '60 N']], supports: [[0, 'reaction', 'R_A'], [4, 'reaction', 'R_B']] });
  assert.deepEqual(read('uniform-beam'), { loads: [[3, 'W']], supports: [[1, 'reaction', 'R_C'], [4, 'reaction', 'R_D']] });
  assert.deepEqual(read('plank-two-loads'), { loads: [[1, '90 N'], [2.5, 'W']], supports: [[0, 'reaction', 'R_A'], [5, 'reaction', 'R_B']] });
  assert.deepEqual(read('tilt-plank'), { loads: [[2, 'W'], [3.25, '800 N']], supports: [[3, 'reaction', 'R_C']] });
  assert.deepEqual(read('tilt-load'), { loads: [[2.5, 'W'], [5, 'mg']], supports: [[4, 'reaction', 'R_D']] });
  assert.deepEqual(read('centre-reactions'), { loads: [[1.5, 'W']], supports: [[0, 'reaction', 'R_A'], [4, 'reaction', 'R_B']] });
  assert.deepEqual(read('centre-balance'), { loads: [[0, '20 N'], [1.8, 'W']], supports: [[1.2, 'pin', 'C']] });
  assert.deepEqual(read('flip-load'), { loads: [[2, 'P']], supports: [[0, 'reaction', '36 N'], [5, 'reaction', '24 N']] });
  assert.deepEqual(read('q-exam-plank'), { loads: [[2, '600 N'], [3, '240 N']], supports: [[1, 'reaction', 'R_C'], [5, 'reaction', 'R_D']] });
});

/** Every arrow in a hand-drawn figure: its label and direction. */
const arrowsOf = (svg) => numbersOf(svg, /<g class="force-arrow-group" data-force="([^"]*)" data-angle="([^"]*)"/g).map((m) => [m[1], Number(m[2])]);

test('the hand-drawn figures draw the forces the page says, in the directions it says, and weights point down', () => {
  const expected = {
    'angle-parts': [['10 N', 150]],
    'angle-perpendicular': [['10 N', 150]],
    'string-rod': [['60 N', 270], ['20 N', 270], ['T', 140]],
    'hinge-components': [['60 N', 270], ['20 N', 270], ['T', 140], ['V', 90], ['H', 0]],
    'q-angled-force': [['20 N', 330]],
    'q-string-rod': [['90 N', 270], ['T', 160]],
    'q-vertical-angle': [['Q', 60]],
    'q-light-string': [['56 N', 270], ['T', 145]],
    'q-exam-hinge': [['80 N', 270], ['30 N', 270], ['T', 130], ['V', 90], ['H', 0]],
    'ladder-smooth': [['W', 270], ['R_w', 180], ['R', 90], ['F', 0]],
    'ladder-person': [['W', 270], ['600 N', 270], ['R_w', 180], ['R', 90], ['F', 0]],
    'q-ladder-wall': [['W', 270], ['R_w', 180], ['R', 90], ['F', 0]],
    'q-ladder-angle': [['W', 270], ['R_w', 180], ['R', 90], ['F', 0]],
    'q-ladder-person': [['W', 270], ['500 N', 270], ['R_w', 180], ['R', 90], ['F', 0]],
    'q-exam-ladder': [['W', 270], ['R_w', 180], ['R', 90], ['F', 0]],
  };
  for (const [name, forces] of Object.entries(expected)) assert.deepEqual(arrowsOf(FIGURES[`moments-${name}`]()), forces, name);
  // the angle on a string figure is the angle the page says: the string arrow is 180 minus it
  const angles = { 'string-rod': 40, 'hinge-components': 40, 'q-string-rod': 20, 'q-light-string': 35, 'q-exam-hinge': 50 };
  for (const [name, angle] of Object.entries(angles)) {
    const svg = FIGURES[`moments-${name}`]();
    assert.ok(arrowsOf(svg).some(([label, direction]) => label === 'T' && direction === 180 - angle), `${name}: T makes ${angle} degrees with the rod`);
    assert.match(svg, new RegExp(`data-label="${angle}\\u00b0"`), `${name}: the ${angle} degree mark`);
  }
});

test('the force at 30 degrees: its parts and its perpendicular distance are drawn to the same scale and give one moment', () => {
  const lineEnds = (svg, pattern) => { const [, x1, y1, x2, y2] = pattern.exec(svg); return [x1, y1, x2, y2].map(Number); };
  const svg = FIGURES['moments-angle-perpendicular']();
  const [pivotX, pivotY, footX, footY] = lineEnds(svg, /data-perpendicular="1"><line [^>]*x1="([^"]*)" y1="([^"]*)" x2="([^"]*)" y2="([^"]*)"/);
  const [startX, startY, endX, endY] = lineEnds(svg, /data-line="line of action" x1="([^"]*)" y1="([^"]*)" x2="([^"]*)" y2="([^"]*)"/);
  const along = [endX - startX, endY - startY];
  assert.ok(Math.abs((footX - pivotX) * along[0] + (footY - pivotY) * along[1]) / Math.hypot(...along) < 0.5, 'the shortest distance meets the line of action at a right angle');
  assert.ok(Math.abs((footX - startX) * along[1] - (footY - startY) * along[0]) / Math.hypot(...along) < 0.5, 'and its foot is on the line');
  const parts = FIGURES['moments-angle-parts']();
  assert.deepEqual([...parts.matchAll(/data-part="([^"]*)"/g)].map((m) => m[1]), ['along the rod', 'across the rod']);
  assert.ok(Math.abs(10 * sin(30) * 2 - 10 * 2 * sin(30)) < 1e-9 && Math.abs(2 * sin(30) - 1) < 1e-9, '10 N m both ways');
});

test('a ladder figure is drawn from the page\'s measurements', () => {
  const measurements = {
    'ladder-smooth': [3, 4], 'q-ladder-wall': [5, 12], 'q-exam-ladder': [2.5, 6], 'q-ladder-person': [4, 4 * Math.sqrt(3)], 'ladder-person': [3, 3 * Math.sqrt(3)],
  };
  for (const [name, [foot, height]] of Object.entries(measurements)) {
    const svg = FIGURES[`moments-${name}`]();
    assert.equal(Number(/data-foot-to-wall="([^"]*)"/.exec(svg)[1]), foot, name);
    assert.ok(Math.abs(Number(/data-height="([^"]*)"/.exec(svg)[1]) - height) < 0.01, name);
  }
  const angle = (name) => degrees(Math.atan2(Number(/data-height="([^"]*)"/.exec(FIGURES[name]())[1]), Number(/data-foot-to-wall="([^"]*)"/.exec(FIGURES[name]())[1])));
  assert.ok(Math.abs(angle('moments-q-ladder-angle') - 65) < 0.01, 'the 65 degree ladder is at 65 degrees');
  assert.ok(Math.abs(angle('moments-ladder-person') - 60) < 0.01 && Math.abs(angle('moments-q-ladder-person') - 60) < 0.01, 'the 60 degree ladders are at 60 degrees');
  assert.ok(Math.abs(degrees(Math.atan2(6, 2.5)) - degrees(Math.acos(2.5 / 6.5))) < 1e-9, 'the exam ladder is a 5, 12, 13 triangle');
});

test('a question figure never shows its own answer, and its given values appear in its question', () => {
  QUESTIONS.forEach((question, index) => {
    if (!question.figure || !EXPECTED[index].key) return;
    const answer = String(Number(question.answers));
    const words = textOf(FIGURES[question.figure]());
    assert.ok(!new RegExp(`(?<![\\d.])${answer.replace('.', '\\.')}(?![\\d.])`).test(words), `question ${index + 1}: its figure shows the answer ${answer}`);
  });
  // the exam figures serve several parts, so they are checked against every key of their question
  for (const [figure, answers] of [['moments-q-exam-plank', ['270', '0.8']], ['moments-q-exam-ladder', ['50', '70']], ['moments-q-exam-hinge', ['91.4', '40', '58.7']]]) {
    const words = textOf(FIGURES[figure]());
    for (const answer of answers) assert.ok(!new RegExp(`(?<![\\d.])${answer.replace('.', '\\.')}(?![\\d.])`).test(words), `${figure} shows ${answer}`);
  }
  // an unknown force on a hand-drawn question figure is drawn at one neutral length: here, the T and the ladder's S, R and F
  for (const name of ['q-string-rod', 'q-light-string', 'q-exam-hinge', 'q-ladder-wall', 'q-ladder-angle', 'q-ladder-person', 'q-exam-ladder']) {
    assert.match(FIGURES[`moments-${name}`](), /data-unknown="true"/, name);
  }
});

test('the page keeps the mechanics conventions: modelling section, g = 9.8, no banned words, a Flip it section, no external links', () => {
  assert.match(SOURCE, /<h2>Modelling assumptions<\/h2>/);
  for (const word of ['particle', 'light', 'inextensible', 'smooth', 'rough']) assert.match(SOURCE.split('<h2>Modelling assumptions</h2>')[1], new RegExp(word, 'i'), `${word} is explained`);
  assert.match(SOURCE, /g=9\.8/);
  assert.match(SOURCE, /check your board&rsquo;s specification|Check your board&rsquo;s specification/i, 'ladders and angled forces carry the "check your board" label');
  assert.doesNotMatch(SOURCE, /\bjust\b|\bsimply\b|\bobviously\b|\bclearly\b|\beasy\b|\beasily\b/i);
  assert.match(SOURCE, /<section class="flip-section">/);
  assert.doesNotMatch(SOURCE, /@|https?:\/\//, 'no email address and no external link');
  assert.doesNotMatch(SOURCE, /[^\x00-\x7f]/, 'the page source is plain ASCII');
  assert.doesNotMatch(SOURCE, /\bm\/s\b/, 'units are written in words');
  assert.match(SOURCE, /Take \{m:g=9\.8\} metres per second squared unless a question says otherwise\. Every question that asks for a number says how accurately to give it\./, 'the accuracy line of plan section 7a');
});

// ---------- the review fixes: arrows in proportion, no answer in a figure's data, the lettered beam ----------

/** Every arrow of a figure: its label, whether it is an unknown, and its length in pixels (the line plus the head). */
function arrowsWithLength(svg) {
  return [...svg.matchAll(/<g class="force-arrow-group" data-force="([^"]*)" data-angle="[^"]*" data-kind="force"( data-unknown="true")?><line class="force-arrow" x1="([^"]*)" y1="([^"]*)" x2="([^"]*)" y2="([^"]*)"/g)]
    .map(([, name, unknown, x1, y1, x2, y2]) => ({ name, unknown: Boolean(unknown), length: Math.round(Math.hypot(Number(x2) - Number(x1), Number(y2) - Number(y1))) + 20 }));
}

test('arrows are in proportion: a known force is as long as its size says, and an unknown is never shorter than a known one', () => {
  const lengthsOf = (id) => Object.fromEntries(arrowsWithLength(FIGURES[id]()).map((arrow) => [arrow.name, arrow.length]));
  assert.deepEqual(lengthsOf('moments-three-forces'), { '24 N': 110, '6 N': 36, '10 N': 46 });
  assert.deepEqual(lengthsOf('moments-q-two-forces'), { '12 N': 110, '6 N': 55 });
  assert.deepEqual(lengthsOf('moments-q-exam-plank'), { '600 N': 110, '240 N': 44, R_C: 130, R_D: 130 });
  assert.deepEqual(lengthsOf('moments-ladder-person'), { W: 44, '600 N': 110, R_w: 130, R: 150, F: 130 });
  assert.deepEqual(lengthsOf('moments-q-ladder-person'), { W: 36, '500 N': 110, R_w: 130, R: 150, F: 130 });
  assert.deepEqual(lengthsOf('moments-string-rod'), { '60 N': 110, '20 N': 37, T: 150 });
  for (const [id, build] of Object.entries(FIGURES)) {
    if (id.startsWith('moments-tilt-')) continue; // one scale across the three pictures, checked in their own test
    const arrows = arrowsWithLength(build());
    const known = arrows.filter((arrow) => !arrow.unknown);
    const unknown = arrows.filter((arrow) => arrow.unknown);
    assert.ok(Math.max(0, ...known.map((arrow) => arrow.length)) <= 110, `${id}: the longest known arrow is 110`);
    for (const arrow of unknown) {
      assert.ok(arrow.length >= Math.max(0, ...known.map((other) => other.length)), `${id}: the unknown ${arrow.name} is shorter than a known force`);
    }
  }
  // the ladders' R is the biggest arrow on the picture, as the ground pushes up with the weights of everything on it
  for (const id of ['moments-ladder-smooth', 'moments-ladder-person', 'moments-q-ladder-wall', 'moments-q-ladder-angle', 'moments-q-ladder-person', 'moments-q-exam-ladder']) {
    const arrows = arrowsWithLength(FIGURES[id]());
    assert.equal(arrows.find((arrow) => arrow.name === 'R').length, Math.max(...arrows.map((arrow) => arrow.length)), id);
  }
});

test('no figure on a question holds its answer in its data: not a position, a length, a height or an angle', () => {
  QUESTIONS.forEach((question, index) => {
    if (!question.figure || !EXPECTED[index].key) return;
    const key = Number(question.answers);
    const svg = FIGURES[question.figure]();
    const held = [...svg.matchAll(/ data-(?!label|force|kind|unknown|figure|angle)([a-z-]+)="(-?[\d.]+)"/g)].filter(([, , value]) => Math.abs(Number(value) - key) < 1e-9);
    assert.deepEqual(held.map(([whole]) => whole.trim()), [], `question ${index + 1}: the figure's data holds the answer ${key}`);
  });
  for (const [figure, answers] of [['moments-q-exam-plank', [270, 0.8]], ['moments-q-exam-ladder', [50, 70]], ['moments-q-exam-hinge', [91.4, 40, 58.7]]]) {
    const svg = FIGURES[figure]();
    for (const answer of answers) assert.ok(![...svg.matchAll(/ data-(?!label|force|kind|unknown|figure|angle)([a-z-]+)="(-?[\d.]+)"/g)].some(([, , value]) => Math.abs(Number(value) - answer) < 1e-9), `${figure} holds ${answer}`);
  }
});

test('where a question asks for a position, the figure draws it somewhere else, says so, and has no data-at, data-from or data-to for it', () => {
  const unknownPositions = {
    'moments-q-tilt-woman': { drawnAt: 5.2, answerAt: 4.4 },
    'moments-q-centre-rod': { drawnAt: 4, answerAt: 2.4 },
    'moments-q-centre-load': { drawnAt: 2, answerAt: 3.5 },
    'moments-q-centre-plank': { drawnAt: 2.1, answerAt: 1.2 },
    'moments-q-flip-plank': { drawnAt: 5, answerAt: 4.5 },
  };
  for (const [id, { drawnAt, answerAt }] of Object.entries(unknownPositions)) {
    const svg = FIGURES[id]();
    assert.match(svg, /The figure is not drawn to scale\./, `${id} says it is not to scale`);
    assert.notEqual(drawnAt, answerAt);
    assert.ok(!svg.includes(`data-at="${drawnAt}"`) && !svg.includes(`data-to="${drawnAt}"`), `${id} records the unknown position it draws`);
  }
  assert.equal((SOURCE.match(/<figcaption>Not to scale\.<\/figcaption>/g) ?? []).length, Object.keys(unknownPositions).length, 'each of those figures says "Not to scale." in its caption');
});

test('the beams have their ends lettered A and B, and the centre of mass G is marked where a question uses it', () => {
  for (const [id, build] of Object.entries(FIGURES)) {
    const svg = build();
    if (!svg.includes('data-figure="beam"')) continue;
    assert.match(svg, /data-end="A"[^>]*>A<\/text>/, `${id}: A`);
    assert.match(svg, /data-end="B"[^>]*>B<\/text>/, `${id}: B`);
  }
  for (const id of ['moments-q-centre-load', 'moments-q-centre-plank', 'moments-q-centre-weight']) assert.match(FIGURES[id](), /<g class="beam-point"[^>]*data-label="G"/, `${id}: G is on the bar`);
});

test('the wall\'s push is R_w, the page says why, and no {m:...} uses S for it', () => {
  assert.doesNotMatch(SOURCE, /\{m:[^{}]*\bS\b[^{}]*\}/, 'a stray S');
  assert.match(SOURCE, /calls the wall&rsquo;s push \{m:R_w\}, with w for wall/);
  assert.match(SOURCE, /centre of mass of laminas/, 'the laminas line is under the key box');
  assert.doesNotMatch(SOURCE, /tan\(\d+deg\)/, 'tan is not used as sine over cosine');
});

test('every force a question figure labels is one the question gives (its distances may be given by the diagram alone)', () => {
  QUESTIONS.forEach((question, index) => {
    if (!question.figure || question.marks) return; // an exam figure serves a whole question, not one part
    const svg = FIGURES[question.figure]();
    const labels = [...svg.matchAll(/data-(?:label|force)="([\d.]+ N)"/g)].map((m) => m[1]);
    for (const text of new Set(labels)) assert.ok(question.text.includes(text), `question ${index + 1}: its figure shows ${text}, which the question does not give`);
  });
});

test('the seesaw figure balances as the page says: 60 N m each way about C', () => {
  const svg = FIGURES['moments-seesaw']();
  const pivotAt = Number(/<g class="beam-support" data-at="([^"]*)" data-kind="pin"/.exec(svg)[1]);
  const moments = [...svg.matchAll(/<g class="load" data-at="([^"]*)" data-label="(\d+) N"/g)].map(([, at, newtons]) => Number(newtons) * (pivotAt - Number(at)));
  assert.deepEqual(moments, [60, -60], 'anticlockwise, then clockwise');
  assert.match(textOf(svg), /anticlockwise/);
});

test('the opening ladder is 2 m out and 5 m up, so its two distances from the foot are 5 m and 1 m', () => {
  for (const id of ['moments-ladder-example', 'moments-ladder-example-distances']) assert.match(FIGURES[id](), /data-foot-to-wall="2" data-height="5"/, id);
  const svg = FIGURES['moments-ladder-example-distances']();
  assert.deepEqual([...svg.matchAll(/<g class="dimension" data-label="([^"]*)"/g)].map((m) => m[1]).sort(), ['1 m', '5 m']);
  assert.equal((svg.match(/data-line="line of action of /g) ?? []).length, 2);
});

test('no figure on a "Now you finish it" example shows one of its answers, in its words or its data', () => {
  // each figure with the blanks of its example and the values only its check line works out
  const faded = {
    'faded-one-force': { blanks: [14], worked: [] },
    'faded-two-forces': { blanks: [9, 17.5, 8.5], worked: [2.5] },
    'faded-light-rod': { blanks: [40, 60], worked: [] },
    'faded-end-load': { blanks: [420, 140, 40], worked: [180] },
    'faded-diving-board': { blanks: [60, 2.25], worked: [0.25] },
    'faded-centre-reaction': { blanks: [240, 2], worked: [72] },
    'faded-centre-balance': { blanks: [16.2, 1.35], worked: [0.45] },
    'faded-angled-force': { blanks: [3.04], worked: [] },
    'faded-light-string': { blanks: [54.9, 31.5], worked: [54.93] },
    'faded-ladder': { blanks: [100, 100], worked: [] },
    'faded-flip-load': { blanks: [30, 1.6], worked: [] },
  };
  const pageBlanks = [...SOURCE.matchAll(/<div class="worked faded">([\s\S]*?)<\/details>/g)].map(([, example]) => ({
    figure: /\{fig:moments-(faded-[a-z-]+)\}/.exec(example)?.[1],
    blanks: [...example.matchAll(/data-answers="([^"]*)"/g)].map((m) => Number(m[1])),
  }));
  assert.deepEqual(pageBlanks, Object.entries(faded).map(([figure, { blanks }]) => ({ figure, blanks })), 'the table matches the page');
  for (const [name, { blanks, worked }] of Object.entries(faded)) {
    const svg = FIGURES[`moments-${name}`]();
    const held = [...svg.matchAll(/ data-(?:at|from|to|length|foot-to-wall|height)="(-?[\d.]+)"/g)].map((m) => Number(m[1]));
    for (const answer of [...blanks, ...worked]) {
      assert.ok(!new RegExp(`(?<![\\d.])${String(answer).replace('.', '\\.')}(?!\\.?\\d)`).test(textOf(svg)), `${name} shows ${answer}`);
      assert.ok(!held.includes(answer), `${name} holds ${answer} in its data`);
    }
  }
});

test('the three tilting pictures: the reactions balance, R_A shrinks to 0 at the moment of tilting, and the arrows are to scale', () => {
  const { length, weight, load, supportC } = TILTING_BEAM;
  const drawn = (id) => Object.fromEntries([...FIGURES[id]().matchAll(/data-kind="reaction" data-label="([^"]*)" data-pixels="([^"]*)"/g)].map((found) => [found[1], Number(found[2])]));
  const loadAt = (id) => Number(/class="load" data-at="([^"]*)" data-label="load"/.exec(FIGURES[id]())[1]);
  for (const id of ['moments-tilt-both-press', 'moments-tilt-about-to']) {
    const { atA, atC } = tiltingReactions(loadAt(id));
    assert.ok(Math.abs(atA + atC - weight - load) < 1e-9, 'forces up and down balance');
    assert.ok(Math.abs(atC * supportC - weight * (length / 2) - load * loadAt(id)) < 1e-9, 'moments about A balance');
    const pixels = drawn(id);
    assert.ok(Math.abs(pixels.R_A / pixels.R_C - atA / atC) < 0.001, 'to scale');
  }
  assert.ok(drawn('moments-tilt-both-press').R_A > 0);
  assert.ok(Math.abs(drawn('moments-tilt-about-to').R_A) < 1e-9);
  assert.deepEqual(drawn('moments-tilt-turned'), {}, 'no reactions once it is turning');
  assert.ok(tiltingReactions(loadAt('moments-tilt-turned')).atA < 0, 'past the point of tilting');
});

test('the two spanners, the balanced ruler and the matching pieces are drawn where their numbers say', () => {
  const spanners = [...FIGURES['moments-spanner-two-distances']().matchAll(/<g data-at="([^"]*)" data-moment="([^"]*)">[\s\S]*?data-force="20 N"[^>]*><line class="force-arrow" x1="([^"]*)"/g)].map((found) => found.slice(1).map(Number));
  assert.equal(spanners.length, 2);
  for (const [at, moment, x] of spanners) { assert.ok(Math.abs(20 * at - moment) < 1e-9); assert.ok(Math.abs((x - 120) / 1200 - at) < 1e-9); }
  const ruler = FIGURES['moments-ruler-lump']();
  assert.match(ruler, /data-at="0\.6" points="412,/);
  assert.match(ruler, /data-force="W"[^>]*><line class="force-arrow" x1="412"/);
  const pieces = FIGURES['moments-matching-pieces']();
  const middle = 96 + 6 * 44;
  const [left, right] = [...pieces.matchAll(/data-force="w"[^>]*><line class="force-arrow" x1="([^"]*)"/g)].map((found) => Number(found[1]));
  assert.equal(middle - left, right - middle);
  assert.equal([...pieces.matchAll(/data-piece="pair"/g)].length, 2);
});
