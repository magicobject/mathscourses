// Checks for the Mechanics "Forces and equilibrium" page (src/pages/courses/a-level-mechanics/forces-equilibrium.html)
// that a general test cannot make:
//  - every answer key and wrong-answer value is worked out again HERE, from the numbers in the question, with this file's
//    own small helpers (weight, vector sum, magnitude), never from the page;
//  - every arithmetic chain in a {m:...} (such as {m:85-62=23}) is evaluated and each side must agree;
//  - every key is written to exactly the accuracy its question states ("exactly", "to 3 significant figures") and its
//    unrounded value is not within 1e-6 of a rounding boundary;
//  - every wrong-answer value is a named slip, is not also a right answer, and the set of them is the one listed here;
//  - a mark scheme's last mark names the key;
//  - the figures are built from the numbers the page gives, and no figure on a question shows the answer.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { matches } from '../public/js/book-answer.mjs';
import { FIGURES } from '../src/book/mech/figures/forces-equilibrium.mjs';
import { assertAccuracyConvention } from './support/mech-accuracy-line.mjs';
import { expandedMechPageSource } from './support/mech-page-source.mjs';
import { withoutPushIt } from './support/further-push-it.mjs';

const PAGE = join(import.meta.dirname, '..', 'src', 'pages', 'courses', 'a-level-mechanics', 'forces-equilibrium.html');
const FULL_SOURCE = await expandedMechPageSource('forces-equilibrium'); // the page with its {page-facts} block written out, as the build does
const SOURCE = withoutPushIt(FULL_SOURCE); // the optional "Push it!" questions are checked in mech-push-it.test.mjs
const G = 9.8;

// ---------- this file's own mechanics ----------

const clean = (value) => Number(value.toPrecision(12)); // removes float noise such as 137.20000000000002
const weightOf = (massKg) => clean(massKg * G);
const massOf = (weightN) => clean(weightN / G);
const sumVectors = (...vectors) => vectors.reduce(([x, y], [a, b]) => [clean(x + a), clean(y + b)], [0, 0]);
const reversed = ([x, y]) => [clean(-x), clean(-y)];
const magnitude = ([x, y]) => Math.sqrt(x * x + y * y);
const sigFigs = (value, figures) => Number(value.toPrecision(figures));
const rounded = (value, places) => Number(value.toFixed(places));
/** A vector as a student types it, for the checker to compare algebraically. */
const asTyped = ([x, y]) => `${x}i${y < 0 ? '-' : '+'}${Math.abs(y)}j`;

test('the helpers here are right: hand-worked values', () => {
  assert.equal(weightOf(4), 39.2);
  assert.equal(weightOf(16), 156.8);
  assert.equal(massOf(343), 35);
  assert.deepEqual(sumVectors([2, 9], [7, 3]), [9, 12]);
  assert.equal(magnitude([9, 12]), 15);
  assert.equal(magnitude([15, -8]), 17);
  assert.deepEqual(reversed([-3, 2]), [3, -2]);
  assert.equal(sigFigs(23.52, 3), 23.5);
});

// ---------- reading the page ----------

const ENTITIES = { quot: '"', lt: '<', gt: '>', amp: '&', minus: '-', nbsp: ' ', rsquo: "'", lsquo: "'", ldquo: '"', rdquo: '"' };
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

const EXPECTED = [
  // warm-up and recap
  { find: 'Work out (2i+5j)+(3i-9j)', key: () => sumVectors([2, 5], [3, -9])[1], wrong: () => ({ 14: 5 + 9, 5: 2 + 3 }) },
  { find: 'magnitude of the vector 5i+12j', key: () => magnitude([5, 12]), wrong: () => ({ 17: 5 + 12 }) },
  { find: 'SI unit of mass' },
  { find: 'Solve 3x-18=0', key: () => 18 / 3, wrong: () => ({ '-6': -18 / 3, 18: 18 }) },
  { find: 'Write down -(-4i+9j)', key: () => reversed([-4, 9])[0], wrong: () => ({ '-4': -4 }) },
  // 1. the resultant force and weight
  { find: 'weight of a parcel of mass 25 kg', key: () => weightOf(25), accuracy: 3, wrong: () => ({ 250: 25 * 10, 2.55: rounded(25 / G, 2) }) },
  { find: '64 N to the right, 90 N to the left and 15 N to the left', key: () => 64 - 90 - 15, wrong: () => ({ 41: Math.abs(64 - 90 - 15), '-11': 64 - 90 + 15 }) },
  { find: 'weight of 343 N', key: () => massOf(343), accuracy: 3, wrong: () => ({ 3361.4: weightOf(343), 34.3: 343 / 10 }) },
  { find: 'taken from the Earth to the Moon' },
  { find: '10 N and 6 N' },
  // 2. force diagrams
  { find: 'How many forces act on the ball', key: () => 1, wrong: () => ({ 2: 2, 0: 0 }) },
  { find: 'normal reaction R on the sack' },
  { find: 'Which force is missing', figure: 'forces-equilibrium-q-mug-sliding' },
  { find: 'woman stands in a lift' },
  { find: 'hangs at rest from two light strings', key: () => 3, wrong: () => ({ 2: 2 }) },
  // 3. Newton's first law and equilibrium in a line
  { find: 'lantern of mass 7 kg', key: () => weightOf(7), accuracy: 3, figure: 'forces-equilibrium-q-lantern', wrong: () => ({ 70: 7 * 10, 0.714: rounded(7 / G, 3) }) },
  { find: 'box of mass 10 kg rests on the ground', key: () => weightOf(10) - 40, accuracy: 3, wrong: () => ({ 138: weightOf(10) + 40, 98: weightOf(10) }) },
  { find: 'thrust of 640 N', key: () => 640 + 85, wrong: () => ({ 555: 640 - 85 }) },
  { find: 'sign of weight 36 N', key: () => 36 / 2, wrong: () => ({ 36: 36, 72: 2 * 36 }) },
  { find: 'parachutist falls at a constant speed' },
  { find: 'space probe is far from any star' },
  // 4. two perpendicular directions
  { find: 'sled of mass 16 kg', key: () => weightOf(16), accuracy: 3, figure: 'forces-equilibrium-q-sled', wrong: () => ({ 48: 48, 205: sigFigs(weightOf(16) + 48, 3) }) },
  { find: 'particle of mass 3.5 kg', key: () => weightOf(3.5), accuracy: 3, figure: 'forces-equilibrium-q-weight-and-pull', wrong: () => ({ 14: 14, 0.357: rounded(3.5 / G, 3) }) },
  { find: '23 N to the right, 12 N to the left, and P to the left', key: () => 23 - 12, wrong: () => ({ 35: 23 + 12, '-11': -(23 - 12) }) },
  { find: 'only forces on a particle are 4 N to the right' },
  // 5. forces as vectors
  { find: 'Forces (9i+4j) N and (-2i-11j) N', key: () => reversed(sumVectors([9, 4], [-2, -11])), vector: true, wrong: () => ({ '7i-7j': asTyped(sumVectors([9, 4], [-2, -11])) }) },
  { find: '(6i+kj) N', key: () => -(-2 + 11), wrong: () => ({ 9: -2 + 11, '-11': -11 }) },
  { find: 'magnitude of the resultant force, in newtons', key: () => magnitude(sumVectors([11, -3], [4, -5])), wrong: () => ({ 23: 15 + 8, 7: 15 - 8 }) },
  { find: 'mass 7.5 kg', key: () => weightOf(7.5) - 8, accuracy: 3, wrong: () => ({ 81.5: weightOf(7.5) + 8, 73.5: weightOf(7.5) }) },
  // 6. Newton's third law
  { find: 'vase stands on a shelf' },
  { find: 'woman of mass 66 kg', key: () => weightOf(66), accuracy: 3, wrong: () => ({ 66: 66, 6.73: rounded(66 / G, 2) }) },
  { find: 'two forces of a Newton' },
  // flip it
  { find: 'Forces (3i+7j) N and (-11i+2j) N', key: () => reversed(sumVectors([3, 7], [-11, 2])), vector: true, wrong: () => ({ '-8i+9j': asTyped(sumVectors([3, 7], [-11, 2])) }) },
  { find: 'tension in the rope is 686 N', key: () => massOf(686), accuracy: 3, wrong: () => ({ 6722.8: weightOf(686), 68.6: 686 / 10 }) },
  { find: 'driving force is 65 N', key: () => 65 / 4, accuracy: 'exactly', wrong: () => ({ 21.67: rounded(65 / 3, 2), 48.75: 3 * (65 / 4) }) },
  // spot the mistake
  { find: 'Ana says' },
  { find: 'Ben says' },
  { find: 'Cara says' },
  // mixed review
  { find: '(5i+hj) N', key: () => -(5 + 1), wrong: () => ({ 6: 5 + 1, '-5': -5 }) },
  { find: 'Which of these is not a force' },
  { find: 'drone of mass 2.4 kg', key: () => weightOf(2.4), accuracy: 3, wrong: () => ({ 0.245: rounded(2.4 / G, 3), 24: 2.4 * 10 }) },
  { find: 'tension T in the chain is correct' },
  // exam style
  { find: 'Describe the forces on the girder', type: 'show', marks: 2 },
  { find: 'tension in the cable while the girder is being raised', key: () => weightOf(600), accuracy: 3, marks: 2, wrong: () => ({ 600: 600 }) },
  { find: 'Explain why the tension', type: 'show', marks: 2 },
  { find: 'crate of mass 150 kg', key: () => weightOf(600 + 150), accuracy: 3, marks: 2, wrong: () => ({ 1470: weightOf(150), 5880: weightOf(600) }) },
  { find: 'Find a.', key: () => -(3 - 7), marks: 2, wrong: () => ({ '-4': 3 - 7, 10: 3 + 7 }) },
  { find: 'Find b.', key: () => -(-2 + 6), marks: 2, wrong: () => ({ 4: -2 + 6, '-8': -2 - 6 }) },
  { find: 'magnitude of the resultant of the other two forces', key: () => magnitude(sumVectors([3, -2], [4, 6])), accuracy: 3, marks: 3, wrong: () => ({ 65: 7 * 7 + 4 * 4, 7: 7 }) },
];

/** The page spaces out + and - around bold i and j; the finds here are written without those spaces. */
const tight = (text) => text.replace(/\s*([+-])\s*/g, '$1');
const keyText = (value) => String(value);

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
    if (!expected.key) { // multiple choice or a "show" part: no typed key
      if (expected.type !== 'show') assert.equal(question.type, 'mc', `question ${index + 1} has no key, so it should be multiple choice`);
      return;
    }
    const truth = expected.key();
    if (expected.vector) {
      assert.ok(matches(asTyped(truth), question.answers, question.mode), `question ${index + 1}: the key ${question.answers} should be ${asTyped(truth)}`);
      assert.ok(!matches(asTyped(reversed(truth)), question.answers, question.mode), `question ${index + 1}: the reversed vector must not be right`);
      return;
    }
    const accuracy = expected.accuracy ?? 'exactly';
    if (accuracy === 'exactly') {
      if (Math.abs(clean(truth) - Number(question.answers)) > 1e-12) problems.push(`question ${index + 1}: key ${question.answers} but the answer is ${clean(truth)}`);
    } else {
      assert.match(question.text, new RegExp(`to ${accuracy} significant figures`), `question ${index + 1} states ${accuracy} significant figures`);
      const rightlyRounded = sigFigs(truth, accuracy);
      if (rightlyRounded !== Number(question.answers)) problems.push(`question ${index + 1}: key ${question.answers} but ${truth} to ${accuracy} significant figures is ${rightlyRounded}`);
      assert.equal(question.answers, String(Number(rightlyRounded.toPrecision(accuracy))), `question ${index + 1}: the key is the answer to ${accuracy} significant figures, written without a trailing zero`);
      const step = 10 ** (Math.floor(Math.log10(Math.abs(truth))) - accuracy + 1);
      const fromBoundary = Math.abs(((Math.abs(truth) / step) % 1) - 0.5) * step;
      assert.ok(fromBoundary > 1e-6, `question ${index + 1}: ${truth} is within 1e-6 of a rounding boundary`);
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
      const slip = slips[value];
      if (expected.vector) {
        assert.equal(value, slip, `question ${index + 1}: the wrong vector ${value}`);
      } else {
        const shown = Number(value);
        assert.ok(Math.abs(shown - clean(slip)) < 1e-9, `question ${index + 1}: the slip for ${value} is worked out as ${slip}`);
      }
      assert.ok(!matches(value, question.answers, question.mode), `question ${index + 1}: the wrong value ${value} is also marked right`);
      assert.ok(message.length > 20, `question ${index + 1}: the message for ${value} says what the slip was`);
    }
  });
});

test('a question that asks for the answer exactly says so only when the page works to an exact value (no g = 10 key)', () => {
  for (const question of QUESTIONS) assert.ok(!/g\s*=\s*10(?!\.)/.test(question.text), 'no question sets g = 10');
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

/** A {m:...} chain such as 85-62=23 or 3*9.8=29.4, with only numbers and arithmetic in it, as a list of its sides. */
function numericSides(math) {
  const text = math.replace(/\s+/g, '').replace(/frac\(([^(),]+),([^()]+)\)/g, '(($1)/($2))').replace(/sqrt\(/g, 'Math.sqrt(').replace(/\^/g, '**');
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

test('the vector sums on the page are right', () => {
  assert.deepEqual(sumVectors([4, -3], [-7, 5]), [-3, 2]);
  assert.deepEqual(reversed([-3, 2]), [3, -2]);
  assert.ok(SOURCE.includes('<b>X</b> = &minus;(&minus;3<b>i</b> + 2<b>j</b>) = 3<b>i</b> &minus; 2<b>j</b>'));
  assert.deepEqual(sumVectors([5, -2], [3, 7], [-8, -5]), [0, 0], 'a = 3 and b = -5 make the forces cancel');
  assert.deepEqual(sumVectors([8, 1], [-3, 6]), [5, 7]);
  assert.ok(SOURCE.includes('X</b> = &minus;5<b>i</b> &minus; 7<b>j</b>'));
  assert.deepEqual(sumVectors([2, 9], [7, 3]), [9, 12]);
  assert.deepEqual(sumVectors([5, 2], [3, -6]), [8, -4]);
  assert.deepEqual(sumVectors([2, 6], [-2, -1.1], [0, -weightOf(0.5)]), [0, 0], 'the 0.5 kg particle: s = -1.1');
  assert.deepEqual(sumVectors([3, -2], [4, 6], [-7, -4]), [0, 0], 'Question 2: a = 4 and b = -4 give equilibrium');
  assert.deepEqual(sumVectors([2, 5], [-7, 1], [5, -6]), [0, 0]);
  assert.deepEqual(sumVectors([6, -9], [2, -2], [-8, 11]), [0, 0], 'k = -9 and m = 2');
  assert.deepEqual(sumVectors([4, 8], [-4, 65.5], [0, -weightOf(7.5)]), [0, 0]);
});

test('the worked examples give the numbers the page says', () => {
  assert.equal(85 - 62, 23);
  assert.equal(weightOf(4), 39.2);
  assert.equal(73 - 56 - 29, -12);
  assert.equal(weightOf(2.5), 24.5);
  assert.equal(weightOf(3), 29.4);
  assert.equal(clean(weightOf(6) + 20), 78.8);
  assert.equal(weightOf(20), 196);
  assert.equal(weightOf(250), 2450);
  assert.equal(9 + 4, 13);
  assert.equal(clean(weightOf(2) - 5), 14.6);
  assert.equal(7 - 3, 4);
  assert.equal(clean(weightOf(1.5) + 6), 20.7);
  assert.equal(weightOf(62), 607.6);
  assert.equal(weightOf(45), 441);
  assert.equal(massOf(539), 55);
  assert.equal(massOf(117.6), 12);
});

// ---------- the figures ----------

const USED_FIGURES = [...FULL_SOURCE.matchAll(/\{fig:([a-z0-9-]+)\}/g)].map((m) => m[1]);

const forcesOf = (svg) => [...svg.matchAll(/data-force="([^"]*)" data-angle="([^"]*)" data-kind="([^"]*)"/g)].map((m) => ({ label: m[1], angle: Number(m[2]), kind: m[3] }));

test('every figure the page uses exists, every figure is used, ids are unique and the output is repeatable', () => {
  assert.deepEqual([...new Set(USED_FIGURES)].sort(), Object.keys(FIGURES).sort());
  assert.equal(new Set(USED_FIGURES).size, USED_FIGURES.length, 'a figure id is used twice on the page');
  for (const [id, build] of Object.entries(FIGURES)) {
    assert.ok(id.startsWith('forces-equilibrium-'), id);
    assert.equal(build(), build(), `${id} is deterministic`);
    assert.match(build(), /<title id="[^"]+">[^<]+<\/title><desc id="[^"]+">[^<]+<\/desc>/, `${id} has a title and a desc`);
  }
  assert.ok(USED_FIGURES.length >= 15);
});

test('each figure draws the forces the page says, each starting on the body and labelled, motion never drawn as a force', () => {
  const expected = {
    'two-pushes': [['30 N', 0], ['20 N', 180]],
    sledge: [['85 N', 0], ['62 N', 180]],
    'bag-weight': [['W', 270]],
    'q-parcel-weight': [['W', 270]],
    'laptop-table': [['W', 270], ['R', 90]],
    lamp: [['W', 270], ['T', 90]],
    car: [['W', 270], ['R', 90], ['thrust', 0], ['resistance', 180], ['v', 0]],
    'q-mug-sliding': [['W', 270], ['R', 90], ['v', 180]],
    bucket: [['W', 270], ['T', 90]],
    cyclist: [['W', 270], ['R', 90], ['P', 0], ['38 N', 180]],
    'crate-steady': [['W', 270], ['R', 90], ['90 N', 0], ['D', 180]],
    lift: [['W', 270], ['T', 90]],
    'q-lantern': [['W', 270], ['T', 90]],
    'q-sled': [['W', 270], ['R', 90], ['48 N', 0], ['D', 180]],
    'two-directions': [['8 N', 0], ['P', 180], ['6 N', 90], ['Q', 270]],
    'trolley-three': [['73 N', 0], ['56 N', 180], ['29 N', 180]],
    'crate-dragged': [['W', 270], ['R', 90], ['T', 0], ['D', 180], ['v', 0]],
    'p-and-q': [['7 N', 0], ['3 N', 180], ['P', 180], ['Q', 90], ['W', 270], ['6 N', 270]],
    'q-weight-and-pull': [['14 N', 0], ['P', 180], ['Q', 90], ['W', 270]],
    components: [['3i + 4j', 53.13], ['3i', 0], ['4j', 90]],
    'block-pressed': [['R', 90], ['W', 270], ['20 N', 270]],
    'two-rights': [['9 N', 0], ['4 N', 0], ['P', 180], ['R', 90], ['5 N', 90], ['W', 270]],
    'model-smooth': [['W', 270], ['R', 90], ['15 N', 0]],
    'model-rough': [['W', 270], ['R', 90], ['15 N', 0], ['D', 180]],
    'not-a-pair': [['W', 270], ['R', 90]],
    'contact-pair': [['R', 90], ['push of the laptop on the table', 270]],
    'gravity-pair': [['W', 270], ['pull of the laptop on the Earth', 90]],
    'scales-pair': [['R', 90], ['push of the person on the scales', 270]],
    'holding-two': [['(4i - 3j) N', -36.87], ['(-7i + 5j) N', 144.46], ['resultant', 146.31]],
    'holding-three': [['(4i - 3j) N', -36.87], ['(-7i + 5j) N', 144.46], ['resultant', 146.31], ['X', -33.69]],
    'q-painter': [], // a set-up: which forces act is what the question asks the reader to work out
  };
  assert.deepEqual(Object.keys(expected).map((name) => `forces-equilibrium-${name}`).sort(), Object.keys(FIGURES).sort());
  for (const [name, forces] of Object.entries(expected)) {
    const svg = FIGURES[`forces-equilibrium-${name}`]();
    const drawn = forcesOf(svg);
    assert.deepEqual(drawn.map(({ label, angle }) => [label, angle]), forces, name);
    // arrows that share a line must be spread apart, so the figure asks the library to do so
    const directions = drawn.map(({ angle }) => angle);
    if (new Set(directions).size < directions.length) {
      const definition = readFileSync(join(import.meta.dirname, '..', 'src', 'book', 'mech', 'figures', 'forces-equilibrium.mjs'), 'utf8').split(`diagram('${name}'`)[1]?.split('}),')[0] ?? '';
      assert.match(definition, /spreadParallel: true/, `${name}: two arrows lie along one line and are not spread`);
    }
  }
  // the components figure: dashed components, a solid force, the force at the angle of 3i + 4j
  const drawn = forcesOf(FIGURES['forces-equilibrium-components']());
  assert.deepEqual(drawn.map(({ kind }) => kind), ['force', 'motion', 'motion']);
  assert.ok(Math.abs(drawn[0].angle - (Math.atan2(4, 3) * 180) / Math.PI) < 0.01);
  // the dashed arrows are drawn to scale: the solid arrow is 5 long, so 3i is 3/5 and 4j is 4/5 of it
  const figureSource = readFileSync(join(import.meta.dirname, '..', 'src', 'book', 'mech', 'figures', 'forces-equilibrium.mjs'), 'utf8');
  const lengths = /\['3i', RIGHT, ([\d.]+), 'motion'\], \['4j', UP, ([\d.]+), 'motion'\]/.exec(figureSource);
  assert.ok(lengths, 'the dashed component arrows have lengths');
  assert.equal(Number(lengths[1]), 3 / 5);
  assert.equal(Number(lengths[2]), 4 / 5);
  // a weight is always straight down, a normal reaction and a tension straight up
  for (const [id, build] of Object.entries(FIGURES)) {
    for (const force of forcesOf(build())) {
      if (force.label === 'W') assert.equal(force.angle, 270, `${id}: W points down`);
      if (force.label === 'R' || force.label === 'T') assert.equal(force.angle === 90 || force.angle === 0, true, `${id}: ${force.label}`);
    }
  }
});

test('the numbers in a figure are the numbers on the page, and a question figure never shows its own answer', () => {
  const figureText = (id) => FIGURES[id]().replace(/<[^>]+>/g, ' ').replace(/data-[a-z]+="[^"]*"/g, ' ');
  QUESTIONS.forEach((question, index) => {
    if (!question.figure) return;
    const key = EXPECTED[index].key;
    if (!key) return;
    const answer = keyText(clean(key()));
    const wholeFigure = FIGURES[question.figure]();
    assert.ok(!new RegExp(`(?<![\\d.])${answer.replace('.', '\\.')}(?![\\d.])`).test(wholeFigure), `question ${index + 1}: its figure shows the answer ${answer}`);
  });
  // given values in a question figure appear in its question text
  assert.match(figureText('forces-equilibrium-q-sled'), /48 N/);
  assert.match(QUESTIONS.find((q) => q.figure === 'forces-equilibrium-q-sled').text, /48 N/);
  assert.match(figureText('forces-equilibrium-q-weight-and-pull'), /14 N/);
  assert.match(QUESTIONS.find((q) => q.figure === 'forces-equilibrium-q-weight-and-pull').text, /14 N/);
  assert.match(figureText('forces-equilibrium-q-lantern'), /7 kg/);
  assert.match(figureText('forces-equilibrium-q-parcel-weight'), /25 kg/);
  // the worked-example figures show the numbers in their worked examples
  assert.match(figureText('forces-equilibrium-crate-steady'), /20 kg/);
  assert.match(figureText('forces-equilibrium-lift'), /250 kg/);
  assert.match(figureText('forces-equilibrium-bucket'), /3 kg/);
});

test('the page keeps the mechanics conventions: modelling section, g = 9.8, no "just", a Flip it section, units in words', () => {
  assert.match(FULL_SOURCE, /<h2>Modelling assumptions<\/h2>/);
  for (const word of ['particle', 'light', 'inextensible', 'smooth', 'rough']) assert.match(FULL_SOURCE.split('<h2>Modelling assumptions</h2>')[1], new RegExp(word, 'i'), `${word} is explained`);
  assert.match(FULL_SOURCE, /g=9\.8/);
  assert.doesNotMatch(FULL_SOURCE, /\bjust\b|\bsimply\b|\bobviously\b|\bclearly\b|\beasy\b|\beasily\b/i);
  assert.match(FULL_SOURCE, /<section class="flip-section">/);
  assert.doesNotMatch(FULL_SOURCE, /@|https?:\/\//, 'no email address and no external link');
});

test('the page follows the book-wide accuracy convention (plan section 7a)', () => {
  assertAccuracyConvention(SOURCE);
});

test('a third-law pair is drawn as two equal and opposite forces, each starting on a different body', () => {
  for (const name of ['contact-pair', 'gravity-pair', 'scales-pair']) {
    const svg = FIGURES[`forces-equilibrium-${name}`]();
    const arrows = [...svg.matchAll(/data-angle="(\d+)" data-kind="force" data-on="([^"]*)"><line [^>]*y1="([\d.]+)"[^>]*\/><polygon [^>]*points="[\d.]+,([\d.]+)/g)].map(([, angle, on, start, tip]) => ({ angle: Number(angle), on, start: Number(start), length: Math.abs(tip - start) }));
    assert.equal(arrows.length, 2, name);
    assert.notEqual(arrows[0].on, arrows[1].on, `${name}: on different bodies`);
    assert.equal(Math.abs(arrows[0].angle - arrows[1].angle), 180, `${name}: opposite`);
    assert.equal(arrows[0].length, arrows[1].length, `${name}: equal`);
  }
});

test('the particle held still: both pictures are drawn to one scale from the page\'s vectors, and X is the dashed resultant reversed', () => {
  const given = [[4, -3], [-7, 5]];
  for (const [i, j] of given) assert.ok(SOURCE.includes(`<b>i</b> ${j < 0 ? '&minus;' : '+'} ${Math.abs(j)}<b>j</b>`), `the page gives ${i}i and ${j}j`);
  const resultant = [given[0][0] + given[1][0], given[0][1] + given[1][1]];
  const vectors = [...given, resultant, [-resultant[0], -resultant[1]]];
  const arrows = [...FIGURES['forces-equilibrium-holding-three']().matchAll(/data-angle="([^"]*)" data-kind="([^"]*)"[^>]*><line [^>]*x1="([^"]*)" y1="([^"]*)"[^>]*\/><polygon [^>]*points="([^," ]*),([^," ]*)/g)]
    .map((m) => ({ angle: Number(m[1]), kind: m[2], length: Math.hypot(Number(m[5]) - Number(m[3]), Number(m[6]) - Number(m[4])) }));
  assert.deepEqual(arrows.map(({ kind }) => kind), ['force', 'force', 'motion', 'force']);
  const unitsPerNewton = arrows[1].length / Math.hypot(...given[1]);
  arrows.forEach(({ angle, length }, index) => {
    const [i, j] = vectors[index];
    assert.ok(Math.abs(angle - (Math.atan2(j, i) * 180) / Math.PI) < 0.01, `arrow ${index + 1} points along (${i}, ${j})`);
    assert.ok(Math.abs(length - unitsPerNewton * Math.hypot(i, j)) < 0.2, `arrow ${index + 1} is to scale`);
  });
});

test('no picture on a "Now you finish it" example shows the number a blank asks for', () => {
  const page = readFileSync(join(import.meta.dirname, '..', 'src/pages/courses/a-level-mechanics/forces-equilibrium.html'), 'utf8');
  const examples = [...page.matchAll(/<div class="worked faded">([\s\S]*?)<details/g)].map((found) => found[1]).filter((example) => example.includes('{fig:'));
  assert.ok(examples.length >= 2, `${examples.length} examples with a picture`);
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
