// Checks for the Mechanics "Connected particles and pulleys" page
// (src/pages/courses/a-level-mechanics/connected-particles.html) that a general test cannot make:
//  - every answer key and wrong-answer value is worked out again HERE, from the numbers in the question, with this
//    file's own small solvers (a pulley, a table with a hanging particle, a lift, a tow), never from the page;
//  - every arithmetic chain in a {m:...} (such as {m:30-12=18}) is evaluated and each side must agree;
//  - every key is written to exactly the accuracy its question states ("exactly", "to 3 significant figures") and its
//    unrounded value is not within 1e-6 of a rounding boundary;
//  - every wrong-answer value is a named slip, is not also a right answer, and the set of them is the one listed here;
//  - a mark scheme's last mark names the key, and has one line for each mark;
//  - the figures draw the forces the page says, and no figure on a question shows its answer.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expandedMechPageSource } from './support/mech-page-source.mjs';
import { matches } from '../public/js/book-answer.mjs';
import { FIGURES } from '../src/book/mech/figures/connected-particles.mjs';
import { TOPIC_EXTRAS } from '../src/book/mech/topics/connected-particles.mjs';
import { GLOSSARY_ENTRIES } from '../src/book/mech/glossary/connected-particles.mjs';
import { GLOSSARY } from '../src/book/mech/glossary.mjs';
import { STRANDS } from '../src/book/mech/topics.mjs';
import { withoutPushIt } from './support/further-push-it.mjs';

const PAGE = join(import.meta.dirname, '..', 'src', 'pages', 'courses', 'a-level-mechanics', 'connected-particles.html');
const FULL_SOURCE = await expandedMechPageSource('connected-particles'); // the page with its {page-facts} block written out, as the build does
const SOURCE = withoutPushIt(FULL_SOURCE); // the optional "Push it!" questions are checked in mech-push-it.test.mjs
const G = 9.8;

// ---------- this file's own solvers ----------

const clean = (value) => Number(value.toPrecision(12)); // removes float noise such as 137.20000000000002
const weightOf = (massKg) => clean(massKg * G);
const sigFigs = (value, figures) => Number(value.toPrecision(figures));
const rounded = (value, places) => Number(value.toFixed(places));
const speedFromRest = (accelerationMs2, distanceM) => Math.sqrt(2 * accelerationMs2 * distanceM);

/** Two particles hanging over a smooth pulley: the heavier goes down. */
const hangingPair = (heavierKg, lighterKg) => {
  const acceleration = clean(((heavierKg - lighterKg) * G) / (heavierKg + lighterKg));
  return { acceleration, tension: clean(lighterKg * (G + acceleration)) };
};
/** A particle on a smooth table joined over a smooth pulley to a hanging particle. */
const tablePair = (tableKg, hangingKg) => {
  const acceleration = clean((hangingKg * G) / (tableKg + hangingKg));
  return { acceleration, tension: clean(tableKg * acceleration) };
};
/** Two particles in a line on a smooth surface, a force on the front one, and a resistance on the rear one. */
const linePair = (forceN, frontKg, rearKg, rearResistanceN = 0) => {
  const acceleration = clean((forceN - rearResistanceN) / (frontKg + rearKg));
  return { acceleration, tension: clean(rearResistanceN + rearKg * acceleration) };
};
/** A block lifted (or lowered) by a cable, with a second block hanging below it. `direction` is 'up' or 'down'. */
const hangingBelow = (cablePullN, upperKg, lowerKg, direction) => {
  const totalWeight = weightOf(upperKg + lowerKg);
  const acceleration = clean(direction === 'up' ? (cablePullN - totalWeight) / (upperKg + lowerKg) : (totalWeight - cablePullN) / (upperKg + lowerKg));
  const tension = clean(direction === 'up' ? lowerKg * (G + acceleration) : lowerKg * (G - acceleration));
  return { acceleration, tension };
};

test('the solvers here are right: hand-worked values', () => {
  assert.deepEqual(hangingPair(4, 3), { acceleration: 1.4, tension: 33.6 });
  assert.deepEqual(hangingPair(9, 5), { acceleration: 2.8, tension: 63 });
  assert.deepEqual(tablePair(4, 3), { acceleration: 4.2, tension: 16.8 });
  assert.deepEqual(linePair(30, 6, 4), { acceleration: 3, tension: 12 });
  assert.deepEqual(linePair(2400, 800, 400, 240), { acceleration: 1.8, tension: 960 });
  assert.deepEqual(hangingBelow(120, 8, 2, 'up'), { acceleration: 2.2, tension: 24 });
  assert.deepEqual(hangingBelow(400, 30, 20, 'down'), { acceleration: 1.8, tension: 160 });
  assert.equal(sigFigs(3.4293, 3), 3.43);
});

// ---------- reading the page ----------

const ENTITIES = { quot: '"', lt: '<', gt: '>', amp: '&', minus: '-', nbsp: ' ', rsquo: "'", lsquo: "'", ldquo: '"', rdquo: '"' };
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
    hintCount: (/<ol class="ladder">([\s\S]*?)<\/ol>/.exec(block)?.[1].match(/<li>/g) ?? []).length,
    hasSolution: /<div class="solution">/.test(block),
    markscheme: [...(/<ul class="markscheme">([\s\S]*?)<\/ul>/.exec(block)?.[1] ?? '').matchAll(/<li>([\s\S]*?)<\/li>/g)].map((m) => plain(m[1])),
    figure: /\{fig:([a-z0-9-]+)\}/.exec(block)?.[1],
  };
});

// ---------- what each question should say, in page order ----------
// find: text from the question; key: the answer worked out here; accuracy: 'exactly' or a number of significant
// figures; wrong: the wrong-answer values, each worked out here as the slip it names.

const EXPECTED = [
  // warm-up and recap
  { find: 'resultant force of 36 newtons', key: () => 36 / 9, accuracy: 'exactly', wrong: () => ({ 324: 36 * 9, 0.25: 9 / 36 }) },
  { find: 'Solve the simultaneous equations p+q=11', key: () => (11 + 3) / 2, accuracy: 'exactly', wrong: () => ({ 4: (11 - 3) / 2, 14: 11 + 3 }) },
  { find: 'weight of a particle of mass 7 kilograms', key: () => weightOf(7), accuracy: 3, wrong: () => ({ 70: 7 * 10, 0.714: rounded(7 / G, 3) }) },
  { find: 'Find T, exactly, if T-12=3a', key: () => 3 * 2 + 12, accuracy: 'exactly', wrong: () => ({ 6: 3 * 2, '-6': 3 * 2 - 12 }) },
  { find: 'hangs at rest from a light string', key: () => weightOf(5), accuracy: 3, wrong: () => ({ 5: 5, 50: 5 * 10 }) },
  // 1. particles joined along a line
  { find: 'mass of 12 kg and particle B has a mass of 3 kg', key: () => linePair(60, 12, 3).acceleration, accuracy: 'exactly', wrong: () => ({ 5: 60 / 12, 20: 60 / 3 }) },
  { find: 'Two trolleys', key: () => (56 / (2 + 6)) * 6, accuracy: 'exactly', wrong: () => ({ 56: 56, 14: 2 * (56 / (2 + 6)) }) },
  { find: 'speedboat of mass 500 kg', key: () => linePair(1740, 500, 300, 140).acceleration, accuracy: 'exactly', figure: 'connected-particles-q-dinghy', wrong: () => ({ 2.175: 1740 / 800, 3.2: (1740 - 140) / 500 }) },
  { find: 'Two particles move in a straight line' },
  // 2. one particle hanging below another
  { find: 'bucket of mass 4 kg', key: () => hangingBelow(55, 4, 1, 'up').tension, accuracy: 3, figure: 'connected-particles-q-pot', wrong: () => ({ 9.8: weightOf(1), 8.6: clean(G - hangingBelow(55, 4, 1, 'up').acceleration) }) },
  { find: 'block A of mass 14 kg', key: () => hangingBelow(230, 14, 6, 'up').acceleration, accuracy: 3, wrong: () => ({ 11.5: 230 / 20, 1.5: (230 - 20 * 10) / 20 }) },
  { find: 'block B of mass 5 kg hangs below A' },
  { find: 'block A of mass 9 kg', key: () => hangingBelow(90, 9, 3, 'down').acceleration, accuracy: 3, wrong: () => ({ 7.5: 90 / 12, 17.3: (weightOf(12) + 90) / 12 }) },
  // 3. two particles over a smooth pulley
  { find: 'masses 23 kg and 17 kg hang', key: () => hangingPair(23, 17).acceleration, accuracy: 3, figure: 'connected-particles-q-pulley-hanging', wrong: () => ({ 58.8: weightOf(23) - weightOf(17), 2.56: rounded((weightOf(23) - weightOf(17)) / 23, 2) }) },
  { find: 'masses 8 kg and 2 kg hang', key: () => hangingPair(8, 2).tension, accuracy: 3, wrong: () => ({ 78.4: weightOf(8), 19.6: weightOf(2) }) },
  { find: 'Which statement about the tension is correct' },
  { find: 'each of mass 6 kg, hang', key: () => hangingPair(6, 6).tension, accuracy: 3, wrong: () => ({ 117.6: weightOf(12), 0: 0 }) },
  { find: 'masses 10 kg and 6 kg hang', key: () => clean(hangingPair(10, 6).acceleration * 2), accuracy: 3, wrong: () => ({ 19.6: G * 2, 2.45: hangingPair(10, 6).acceleration }) },
  // 4. a particle on a table, joined to a hanging particle
  { find: 'Particle A, of mass 9 kg, rests', key: () => tablePair(9, 5).acceleration, accuracy: 3, figure: 'connected-particles-q-pulley-table', wrong: () => ({ 9.8: G, 17.64: clean((9 * G) / 5) }) },
  { find: 'block of mass 9 kg rests', key: () => tablePair(9, 6).tension, accuracy: 3, wrong: () => ({ 58.8: weightOf(6), 23.52: clean(6 * tablePair(9, 6).acceleration) }) },
  { find: 'Which pair of equations is correct', figure: 'connected-particles-q-pulley-equations' },
  { find: 'block of mass 6 kg rests', key: () => speedFromRest(tablePair(6, 4).acceleration, 1.5), accuracy: 3, wrong: () => ({ 5.42: rounded(speedFromRest(G, 1.5), 2), 11.76: clean(2 * tablePair(6, 4).acceleration * 1.5) }) },
  { find: 'block of mass 22 kg rests', key: () => clean(speedFromRest(tablePair(22, 6).acceleration, 1.05) * 1.5), accuracy: 3, wrong: () => ({ 2.36: rounded(0.5 * tablePair(22, 6).acceleration * 1.5 ** 2, 2), 0: 0 }) },
  // 5. the whole system
  { find: 'car of mass 1000 kg', key: () => (3200 - 480) / (1000 + 600), accuracy: 'exactly', wrong: () => ({ 2: 3200 / 1600, 2.72: (3200 - 480) / 1000 }) },
  { find: 'engine of mass 20000 kg', key: () => (8000 + 2000) * (9000 / (20000 + 8000 + 2000)), accuracy: 'exactly', wrong: () => ({ 9000: 9000, 2400: clean(8000 * (9000 / 30000)) }) },
  { find: 'Why does the tension not appear' },
  { find: 'masses 11 kg and 9 kg hang', key: () => hangingPair(11, 9).tension, accuracy: 3, wrong: () => ({ 107.8: weightOf(11), 88.2: weightOf(9) }) },
  // flip it
  { find: 'The tension in the string is 14 N', key: () => clean(14 / (G - 14 / 5)), accuracy: 3, figure: 'connected-particles-q-flip-table', wrong: () => ({ 2.8: 14 / 5, 1.43: rounded(14 / G, 2) }) },
  { find: 'force of P newtons', key: () => 10 + 8 * (10 / 5), accuracy: 'exactly', wrong: () => ({ 10: 10, 16: 8 * (10 / 5) }) },
  { find: 'heavier particle goes down with an acceleration of 4.9', key: () => clean((5 * (G + 4.9)) / (G - 4.9)), accuracy: 3, wrong: () => ({ 10: clean(weightOf(5) / (G - 4.9)) }) },
  // spot the mistake
  { find: 'Ana says' },
  { find: 'Ben says' },
  { find: 'Cara says' },
  // mixed review
  { find: 'masses 17 kg and 3 kg hang', key: () => clean(hangingPair(17, 3).acceleration * 0.6), accuracy: 3, wrong: () => ({ 5.88: clean(G * 0.6), 6.86: hangingPair(17, 3).acceleration }) },
  { find: 'container A of mass 50 kg', key: () => hangingBelow(735, 50, 20, 'up').tension, accuracy: 3, wrong: () => ({ 196: weightOf(20), 14: clean(20 * hangingBelow(735, 50, 20, 'up').acceleration) }) },
  { find: 'Two identical particles', key: () => tablePair(5, 5).tension, accuracy: 3, wrong: () => ({ 49: weightOf(5), 4.9: tablePair(5, 5).acceleration }) },
  { find: 'light elastic string' },
  // exam style
  { find: 'Find the acceleration of A', key: () => tablePair(2, 5).acceleration, accuracy: 3, marks: 3, wrong: () => ({ 9.8: G, 24.5: clean(weightOf(5) / 2) }) },
  { find: 'Find the tension in the string, in newtons, to 3', key: () => tablePair(2, 5).tension, accuracy: 3, marks: 2, wrong: () => ({ 49: weightOf(5), 35: clean(5 * tablePair(2, 5).acceleration) }) },
  { find: 'Find the speed of B as it reaches the floor', key: () => speedFromRest(tablePair(2, 5).acceleration, 0.9), accuracy: 3, marks: 2, wrong: () => ({ 12.6: sigFigs(2 * tablePair(2, 5).acceleration * 0.9, 3) }) },
  { find: 'Describe the motion of A', type: 'show', marks: 1 },
  { find: 'Find the acceleration of the blocks', key: () => hangingBelow(520, 32, 18, 'up').acceleration, accuracy: 3, marks: 2, wrong: () => ({ 10.4: 520 / 50, 0.4: (520 - 50 * 10) / 50 }) },
  { find: 'Find the tension in the rope', key: () => hangingBelow(520, 32, 18, 'up').tension, accuracy: 3, marks: 2, wrong: () => ({ 176.4: weightOf(18), 10.8: clean(18 * hangingBelow(520, 32, 18, 'up').acceleration) }) },
  { find: 'State three modelling assumptions', type: 'show', marks: 3 },
];

test('the page has exactly the questions this test knows, in order (a guard against a question being added or moved unchecked)', () => {
  assert.equal(QUESTIONS.length, EXPECTED.length, `the page has ${QUESTIONS.length} questions, this test lists ${EXPECTED.length}`);
  QUESTIONS.forEach((question, index) => {
    assert.ok(question.text.includes(EXPECTED[index].find), `question ${index + 1} should contain "${EXPECTED[index].find}": ${question.text.slice(0, 80)}`);
  });
  assert.ok(QUESTIONS.length >= 30, 'at least 30 questions');
});

test('every question has a "Help, I\'m stuck!" ladder of at least two hints, and a solution', () => {
  QUESTIONS.forEach((question, index) => {
    assert.ok(question.hintCount >= 2, `question ${index + 1} has ${question.hintCount} hints`);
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
    const accuracy = expected.accuracy;
    if (accuracy === 'exactly') {
      assert.match(question.text, /\bexactly\b/, `question ${index + 1} says "exactly"`);
      if (Math.abs(clean(truth) - Number(question.answers)) > 1e-12) problems.push(`question ${index + 1}: key ${question.answers} but the answer is ${clean(truth)}`);
    } else {
      assert.match(question.text, new RegExp(`to ${accuracy} significant figures`), `question ${index + 1} states ${accuracy} significant figures`);
      const rightlyRounded = sigFigs(truth, accuracy);
      if (rightlyRounded !== Number(question.answers)) problems.push(`question ${index + 1}: key ${question.answers} but ${truth} to ${accuracy} significant figures is ${rightlyRounded}`);
      assert.equal(question.answers, rightlyRounded.toPrecision(accuracy), `question ${index + 1}: the key is written to exactly ${accuracy} significant figures`);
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
      assert.ok(Math.abs(Number(value) - clean(slips[value])) < 1e-9, `question ${index + 1}: the slip for ${value} is worked out as ${slips[value]}`);
      assert.ok(!matches(value, question.answers, question.mode), `question ${index + 1}: the wrong value ${value} is also marked right`);
      assert.ok(message.length > 20, `question ${index + 1}: the message for ${value} says what the slip was`);
    }
  });
});

test('no question uses g = 10 as its own value, and every typed question says to type the number only', () => {
  QUESTIONS.forEach((question, index) => {
    assert.ok(!/g\s*=\s*10(?!\.)/.test(question.text), `question ${index + 1} sets g = 10`);
    if (question.type !== 'mc' && question.type !== 'show') assert.match(question.text, /Type the number only/, `question ${index + 1}`);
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
      assert.equal(last.replace(/[^\d.\-]+/g, ' ').trim().split(' ').pop(), question.answers, `question ${index + 1}: the last mark names ${question.answers}`);
    }
  });
});

// ---------- every arithmetic chain on the page ----------

/** A {m:...} chain such as 30-12=18 or 3*9.8=29.4, with only numbers and arithmetic in it, as a list of its sides. */
function numericSides(math) {
  const text = math.replace(/\s+/g, '').replace(/frac\(([^(),]+),([^()]+)\)/g, '(($1)/($2))').replace(/sqrt\(/g, 'Math.sqrt(').replace(/\^/g, '**');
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

test('the worked and faded examples give the numbers the page says, each worked out here', () => {
  const pair = (solved, a, t) => { assert.equal(solved.acceleration, a); assert.equal(solved.tension, t); };
  pair(linePair(30, 6, 4), 3, 12); // worked: two particles on a smooth table
  pair(linePair(2400, 800, 400, 240), 1.8, 960); // worked: lorry and trailer
  pair(linePair(40, 5, 3), 5, 15); // faded
  pair(linePair(3000, 700, 300, 100), 2.9, 970); // faded: van and trailer
  pair(hangingBelow(120, 8, 2, 'up'), 2.2, 24); // worked: lifting
  pair(hangingBelow(400, 30, 20, 'down'), 1.8, 160); // worked: lowering
  pair(hangingBelow(195, 12, 3, 'up'), 3.2, 39); // faded
  pair(hangingBelow(332, 25, 15, 'down'), 1.5, 124.5); // faded
  pair(hangingPair(4, 3), 1.4, 33.6); // worked: pulley
  pair(hangingPair(9, 5), 2.8, 63); // worked: pulley and a speed
  assert.equal(clean(2.8 * 1.5), 4.2);
  pair(hangingPair(5, 2), 4.2, 28); // faded
  assert.equal(hangingPair(11, 3).acceleration, 5.6); // faded: time to fall 2.8 m
  assert.equal(clean((2 * 2.8) / 5.6), 1);
  pair(tablePair(4, 3), 4.2, 16.8); // worked: table
  pair(tablePair(6, 8), 5.6, 33.6); // worked: B reaches the floor
  assert.equal(clean(speedFromRest(5.6, 0.7)), 2.8);
  pair(tablePair(3, 1), 2.45, 7.35); // faded
  assert.equal(clean(72 / (12 + 8 + 4)), 3); // worked: three sledges
  assert.equal(clean((8 + 4) * 3), 36);
  assert.equal(clean(4 * 3), 12);
  pair(tablePair(4, 1), 1.96, 7.84); // worked: the system, table and hanging
  assert.equal(clean(1800 / (1200 + 400 + 200)), 1); // faded: tractor
  assert.equal(clean((400 + 200) * 1), 600);
  pair(hangingPair(13, 7), 2.94, 89.18); // faded: the system, two hanging
  // flip it: the heavier particle has mass 4 kg (acceleration 1.4), and the table block's partner has mass 4.5 kg
  assert.equal(hangingPair(4, 3).acceleration, 1.4);
  assert.equal(clean((4.5 * G) / (6 + 4.5)), 4.2);
  assert.equal(clean(6 * 4.2), 25.2);
  assert.equal(clean(25.2 / (G - 4.2)), 4.5);
  // spot the mistake: Ana's system has a = 1.96 and T = 15.68, less than the weight 19.6
  pair(tablePair(8, 2), 1.96, 15.68);
  assert.equal(clean(48 / (9 + 3)), 4);
});

test('the formulae in the Key idea (letters) agree with the number examples', () => {
  const check = (heavier, lighter) => {
    const fromLetters = clean(((heavier - lighter) * G) / (heavier + lighter));
    assert.equal(fromLetters, hangingPair(heavier, lighter).acceleration);
    assert.ok(Math.abs((2 * heavier * lighter * G) / (heavier + lighter) - hangingPair(heavier, lighter).tension) < 1e-9);
  };
  check(4, 3);
  check(9, 5);
  check(11, 3);
  for (const [tableKg, hangingKg] of [[4, 3], [6, 8], [9, 5], [12, 9]]) {
    assert.ok(Math.abs((hangingKg * G) / (tableKg + hangingKg) - tablePair(tableKg, hangingKg).acceleration) < 1e-9);
    assert.ok(Math.abs((tableKg * hangingKg * G) / (tableKg + hangingKg) - tablePair(tableKg, hangingKg).tension) < 1e-9);
  }
});

// ---------- the figures ----------

const USED_FIGURES = [...SOURCE.matchAll(/\{fig:([a-z0-9-]+)\}/g)].map((m) => m[1]);

const PULLEY_ACCELERATION_KIND = /data-force="a" data-angle="[^"]*" data-kind="acceleration"/.test(FIGURES['connected-particles-flip-pulley']()) ? 'acceleration' : 'motion';

/** [label, angle, kind] of every arrow a figure draws, sorted so the order of drawing does not matter. */
const arrowsOf = (svg) => [...svg.matchAll(/data-force="([^"]*)" data-angle="([^"]*)" data-kind="([^"]*)"/g)]
  .map((m) => `${m[1]}|${Number(m[2])}|${m[3]}`).sort();

test('every figure the page uses exists, every figure is used once, ids are unique and the output is repeatable', () => {
  assert.deepEqual([...new Set(USED_FIGURES)].sort(), Object.keys(FIGURES).sort());
  assert.equal(new Set(USED_FIGURES).size, USED_FIGURES.length, 'a figure id is used twice on the page');
  for (const [id, build] of Object.entries(FIGURES)) {
    assert.ok(id.startsWith('connected-particles-'), id);
    assert.equal(build(), build(), `${id} is deterministic`);
    assert.match(build(), /<title id="[^"]+">[^<]+<\/title><desc id="[^"]+">[^<]+<\/desc>/, `${id} has a title and a desc`);
  }
  assert.ok(USED_FIGURES.length >= 18);
});

test('each figure draws the forces the page says: weights down, tensions along the string, the acceleration dotted', () => {
  const force = (label, angle) => `${label}|${angle}|force`;
  // forceDiagram draws the acceleration dotted with a double head (kind "acceleration"). pulleySystem still draws its
  // acceleration with the shared "motion" style until the library lets it choose, so a pulley figure's arrow is read as
  // either, and the page text says "dotted" for both.
  const acceleration = (angle) => `a|${angle}|acceleration`;
  const pulleyAcceleration = (angle) => `a|${angle}|${PULLEY_ACCELERATION_KIND}`;
  const along = (extra) => [force('W', 270), force('R', 90), acceleration(0), ...extra].sort();
  const joined = (extra) => [force('T', 0), force('T', 180), acceleration(0), ...extra].sort();
  const pulleyTable = [force('W_A', 270), force('R', 90), force('T', 0), pulleyAcceleration(0), force('W_B', 270), force('T', 90), pulleyAcceleration(270)].sort();
  const pulleyHanging = [force('W_A', 270), force('T', 90), pulleyAcceleration(90), force('W_B', 270), force('T', 90), pulleyAcceleration(270)].sort();
  const expected = {
    'table-a': along([force('30 N', 0), force('T', 180)]),
    'table-b': along([force('T', 0)]),
    lorry: along([force('2400 N', 0), force('T', 180)]),
    trailer: along([force('T', 0), force('240 N', 180)]),
    'q-dinghy': along([force('T', 0), force('140 N', 180)]),
    'lift-a': [force('120 N', 90), force('W', 270), force('T', 270), acceleration(90)].sort(),
    'lift-b': [force('T', 90), force('W', 270), acceleration(90)].sort(),
    'lower-a': [force('400 N', 90), force('W', 270), force('T', 270), acceleration(270)].sort(),
    'lower-b': [force('T', 90), force('W', 270), acceleration(270)].sort(),
    'q-pot': [force('55 N', 90), force('W', 270), force('T', 270), acceleration(90)].sort(),
    'pulley-hanging': pulleyHanging,
    'pulley-hanging-second': pulleyHanging,
    'q-pulley-hanging': [force('W_A', 270), force('T', 90), force('W_B', 270), force('T', 90)].sort(),
    'pulley-table': pulleyTable,
    'pulley-table-second': pulleyTable,
    'q-pulley-table': pulleyTable,
    'q-pulley-equations': pulleyTable,
    sledges: [force('72 N', 0), force('W', 270), force('R', 90), acceleration(0)].sort(),
    'system-table': [force('9.8 N', 0), acceleration(0)].sort(),
    'sledge-last': along([force('Y', 0)]),
    'sledges-behind': along([force('X', 0)]),
    // the bodies joined in a line: each string pulls both of its ends inwards
    'table-line': joined([force('30 N', 0)]),
    'lorry-line': joined([force('2400 N', 0), force('240 N', 180)]),
    'boxes-line': joined([force('40 N', 0)]),
    'van-line': joined([force('3000 N', 0), force('100 N', 180)]),
    'sledges-line': [force('X', 0), force('X', 180), force('Y', 0), force('Y', 180), force('72 N', 0), acceleration(0)].sort(),
    'tractor-line': [force('X', 0), force('X', 180), force('1800 N', 0), acceleration(0)].sort(),
    // a cable, A, a string and B below it, before each is drawn alone; the exam pictures draw given forces only
    'lift-chain': [force('120 N', 90), force('T', 270), force('T', 90), force('W_A', 270), force('W_B', 270), acceleration(90)].sort(),
    'lower-chain': [force('400 N', 90), force('T', 270), force('T', 90), force('W_A', 270), force('W_B', 270), acceleration(270)].sort(),
    'ex-chain': [force('520 N', 90), acceleration(90)].sort(),
    'ex-table-floor': [],
    'table-landed': [force('W_A', 270), force('R', 90), 'v|0|velocity'].sort(),
    'string-path': [force('9.8 N', 270)],
    'string-straight': joined([force('9.8 N', 0)]),
    'string-straight-hanging': joined([force('Mg', 0), force('mg', 180)]),
    'flip-pulley': [force('T', 90), pulleyAcceleration(90), force('T', 90), pulleyAcceleration(270)].sort(),
    'q-flip-table': [force('14 N', 0), pulleyAcceleration(0), force('14 N', 90), pulleyAcceleration(270)].sort(),
  };
  assert.deepEqual(Object.keys(expected).map((name) => `connected-particles-${name}`).sort(), Object.keys(FIGURES).sort());
  for (const [name, arrows] of Object.entries(expected)) {
    assert.deepEqual(arrowsOf(FIGURES[`connected-particles-${name}`]()), arrows, name);
  }
  // a weight is always straight down, and a normal reaction straight up
  for (const [id, build] of Object.entries(FIGURES)) {
    for (const entry of arrowsOf(build())) {
      const [label, angle] = entry.split('|');
      if (/^W/.test(label)) assert.equal(Number(angle), 270, `${id}: ${label} points down`);
      if (label === 'R') assert.equal(Number(angle), 90, `${id}: R points up`);
    }
  }
});

test('the numbers in a figure are the numbers on the page, and a question figure never shows its own answer', () => {
  const figureText = (id) => FIGURES[id]().replace(/<[^>]+>/g, ' ');
  QUESTIONS.forEach((question, index) => {
    if (!question.figure) return;
    const key = EXPECTED[index].key;
    if (!key) return;
    const answer = String(clean(key()));
    assert.ok(!new RegExp(`(?<![\\d.])${answer.replace('.', '\\.')}(?![\\d.])`).test(figureText(question.figure)), `question ${index + 1}: its figure shows the answer ${answer}`);
  });
  // given values in a question figure appear in its question text
  for (const [figure, values] of [['connected-particles-q-dinghy', ['300 kg', '140 N']], ['connected-particles-q-pot', ['55 N', '4 kg']], ['connected-particles-q-pulley-hanging', ['23 kg', '17 kg']], ['connected-particles-q-pulley-table', ['9 kg', '5 kg']], ['connected-particles-q-flip-table', ['14 N', '5 kg']]]) {
    const question = QUESTIONS.find((q) => q.figure === figure);
    for (const value of values) {
      assert.match(figureText(figure), new RegExp(value.replace(/ /g, '\\s+').replace('kg', '(?:kg|kilogram)')), `${figure} shows ${value}`);
      assert.match(question.text, new RegExp(`${value.split(' ')[0]}\\s*(?:kg|N|newtons|kilograms)`), `the question gives ${value}`);
    }
  }
  // the worked-example figures show the numbers in their worked examples
  assert.match(figureText('connected-particles-lorry'), /2400 N/);
  assert.match(figureText('connected-particles-trailer'), /240 N/);
  assert.match(figureText('connected-particles-lift-a'), /120 N/);
  assert.match(figureText('connected-particles-lower-a'), /400 N/);
  assert.match(figureText('connected-particles-sledges'), /72 N/);
});

test('an arrow whose size is the thing to find is drawn at the neutral length when the library supports it', () => {
  // The library marks such an arrow data-unknown="true" once the shared change has landed; until then it ignores the
  // request, so this checks the page's figures only when the mark exists.
  const svg = FIGURES['connected-particles-table-b']();
  if (!svg.includes('data-unknown')) return;
  const tension = /<g class="force-arrow-group" data-force="T"[^>]*data-unknown="true"/.test(svg);
  assert.ok(tension, 'the tension T is marked unknown');
});

// ---------- the words ----------

test('the page keeps the mechanics conventions: modelling section, g = 9.8, no "just", a Flip it section, units in words', () => {
  assert.match(FULL_SOURCE, /<h2>Modelling assumptions<\/h2>/);
  const assumptions = FULL_SOURCE.split('<h2>Modelling assumptions</h2>')[1].split('</section>')[0];
  for (const word of ['particle', 'light', 'inextensible', 'smooth', 'taut']) assert.match(assumptions, new RegExp(word, 'i'), `${word} is explained`);
  assert.match(FULL_SOURCE, /g=9\.8/);
  assert.doesNotMatch(FULL_SOURCE, /\bjust\b|\bsimply\b|\bobviously\b|\bclearly\b|\beasy\b|\beasily\b/i);
  assert.match(FULL_SOURCE, /<section class="flip-section">/);
  assert.doesNotMatch(FULL_SOURCE, /@|https?:\/\//, 'no email address and no external link');
  assert.doesNotMatch(FULL_SOURCE, /\bm\/s\b|\bm s\b|\bkm\/h\b/, 'units are written in words');
  assert.doesNotMatch(FULL_SOURCE.replace(/<[^>]+>/g, ' '), /\b[0-9.]+\s*s\b(?!\w)/, 'seconds are written in full');
});

test('the page states its positive direction, and its exam-board claim names its source', () => {
  assert.match(SOURCE, /<b>Which way is positive\?<\/b>/);
  assert.match(SOURCE, /item R4/);
  assert.match(SOURCE, /8\.4/);
  assert.match(SOURCE, /3\.03c/);
  assert.match(SOURCE, /Check your own board&rsquo;s specification/);
});

test('the search words are text, and the glossary entries are well formed', () => {
  assert.equal(typeof TOPIC_EXTRAS.aka, 'string');
  assert.ok(TOPIC_EXTRAS.aka.includes('pulley'));
  assert.ok(GLOSSARY_ENTRIES.length >= 2);
  const ids = new Set();
  for (const entry of GLOSSARY_ENTRIES) {
    assert.ok(/^[a-z]+(?:-[a-z]+)*$/.test(entry.id) && !ids.has(entry.id), `unique id ${entry.id}`);
    ids.add(entry.id);
    assert.ok(entry.term && entry.def && entry.def.length > 20 && !/[{}<>]/.test(entry.def), `${entry.id} has a plain definition`);
    assert.ok(entry.strand in STRANDS, `${entry.id} has a strand of this book`);
    assert.ok(!/\bjust\b/i.test(JSON.stringify(entry)));
  }
  for (const entry of GLOSSARY_ENTRIES) for (const see of entry.see ?? []) assert.ok(GLOSSARY.some((g) => g.id === see),`${entry.id} points to a known term, ${see}`);
});

test('the stages: B is above the floor with the string taut, then on it with the string slack, and the exam pictures hold back what they ask for', () => {
  const [before, after] = ['pulley-table-second', 'table-landed'].map((name) => FIGURES[`connected-particles-${name}`]());
  assert.match(before, /data-stage="above"/); assert.match(before, /data-slack="false"/); assert.match(before, /class="dimension" data-label="0\.7 m"/);
  assert.match(after, /data-stage="landed"/); assert.match(after, /data-slack="true"/); assert.doesNotMatch(after, /data-force="T"/);
  const blockX = (svg, name) => Number(svg.split(`data-body="${name}"`)[1].split(' x="')[1].split('"')[0]);
  assert.ok(blockX(after, 'A, 6 kg') > blockX(before, 'A, 6 kg'), 'A has moved towards the pulley');
  assert.equal(blockX(after, 'B, 8 kg'), blockX(before, 'B, 8 kg'), 'B has moved straight down');
  for (const name of ['ex-table-floor', 'ex-chain']) assert.doesNotMatch(FIGURES[`connected-particles-${name}`](), /data-force="(?:T|W|R)/, name);
  assert.match(FIGURES['connected-particles-ex-table-floor'](), /class="dimension" data-label="0\.9 m"/);
});
