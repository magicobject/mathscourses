// Checks for the Mechanics "Connected particles on slopes and rough surfaces" page
// (src/pages/courses/a-level-mechanics/connected-resolved.html) that a general test cannot make:
//  - every answer key and wrong-answer value is worked out again HERE, from the numbers in the question, with this
//    file's own small solvers (a particle on a slope or table joined to a hanging one; the two stages after the hanging
//    particle lands), never from the page;
//  - every arithmetic chain in a {m:...} (such as {m:68.6-29.4=39.2}) is evaluated and each side must agree;
//  - every key is written to exactly the accuracy its question states and is not within 1e-6 of a rounding boundary;
//  - every wrong-answer value is a named slip, is not also a right answer, and the set of them is the one listed here;
//  - a mark scheme's last mark names the key, and has one line for each mark;
//  - the figures draw the forces the page says, and no figure on a question shows its answer.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expandedMechPageSource } from './support/mech-page-source.mjs';
import { matches } from '../public/js/book-answer.mjs';
import { FIGURES } from '../src/book/mech/figures/connected-resolved.mjs';
import { TOPIC_EXTRAS } from '../src/book/mech/topics/connected-resolved.mjs';
import { GLOSSARY_ENTRIES } from '../src/book/mech/glossary/connected-resolved.mjs';
import { STRANDS } from '../src/book/mech/topics.mjs';
import { withoutPushIt } from './support/further-push-it.mjs';

const PAGE = join(import.meta.dirname, '..', 'src', 'pages', 'courses', 'a-level-mechanics', 'connected-resolved.html');
const FULL_SOURCE = await expandedMechPageSource('connected-resolved'); // the page with its {page-facts} block written out, as the build does
const SOURCE = withoutPushIt(FULL_SOURCE); // the optional "Push it!" questions are checked in mech-push-it.test.mjs
const G = 9.8;

// ---------- this file's own solvers ----------

const clean = (value) => Number(value.toPrecision(12));
const sigFigs = (value, figures) => Number(value.toPrecision(figures));
const sin = (degrees) => Math.sin((degrees * Math.PI) / 180);
const cos = (degrees) => Math.cos((degrees * Math.PI) / 180);
const degreesWithSine = (ratio) => (Math.asin(ratio) * 180) / Math.PI;

/**
 * Particle A (mass massA kg) on a slope at `slopeDegrees` (0 for a level table) with coefficient `mu`, joined over a
 * pulley to B (massB kg) hanging. `goesUp` is true when A moves up the slope (B down), false when A moves down it.
 */
const connected = (massA, massB, slopeDegrees, mu, goesUp) => {
  const alongSlope = massA * G * sin(slopeDegrees);
  const friction = mu * massA * G * cos(slopeDegrees);
  const weightB = massB * G;
  const acceleration = (goesUp ? weightB - alongSlope - friction : alongSlope - weightB - friction) / (massA + massB);
  const tension = goesUp ? massB * (G - acceleration) : massB * (G + acceleration);
  return { acceleration, tension, alongSlope, friction, normal: massA * G * cos(slopeDegrees), weightB };
};
/** The two stages: B falls `drop` metres with the string taut, then A moves on alone (string slack) up the slope or along the table. */
const afterLanding = (massA, massB, slopeDegrees, mu, drop) => {
  const first = connected(massA, massB, slopeDegrees, mu, true);
  const speedSquared = 2 * first.acceleration * drop;
  const slowing = G * sin(slopeDegrees) + mu * G * cos(slopeDegrees);
  return { ...first, speedSquared, speed: Math.sqrt(speedSquared), slowing, distance: speedSquared / (2 * slowing) };
};
/** The greatest and least mass of B that keeps A at rest on a rough slope. */
const holdingMass = (massA, slopeDegrees, mu) => ({
  least: massA * (sin(slopeDegrees) - mu * cos(slopeDegrees)),
  greatest: massA * (sin(slopeDegrees) + mu * cos(slopeDegrees)),
});

test('the solvers here are right: hand-worked values', () => {
  // smooth slope with sin = 0.6 (a 3-4-5 triangle): A 20 kg goes down, B 5 kg up
  const smooth = connected(20, 5, degreesWithSine(0.6), 0, false);
  assert.equal(clean(smooth.acceleration), 2.744);
  assert.equal(clean(smooth.tension), 62.72);
  // rough table, A 15 kg, B 5 kg, mu 0.2: friction 29.4, a = 0.98, T = 44.1
  const table = connected(15, 5, 0, 0.2, true);
  assert.equal(clean(table.acceleration), 0.98);
  assert.equal(clean(table.tension), 44.1);
  // rough slope sin 0.6, A 15 kg, B 25 kg, mu 0.5: a = 2.45, T = 183.75
  const rough = connected(15, 25, degreesWithSine(0.6), 0.5, true);
  assert.equal(clean(rough.acceleration), 2.45);
  assert.equal(clean(rough.tension), 183.75);
  // two stages on a rough table: A 3 kg, B 2 kg, mu 0.4, 1 m: v squared 3.136, then 0.4 m
  const stages = afterLanding(3, 2, 0, 0.4, 1);
  assert.equal(clean(stages.speedSquared), 3.136);
  assert.equal(clean(stages.distance), 0.4);
  // on the point of sliding up: sin 0.6 slope, A 10 kg, mu 0.3: the greatest mass is 8.4 kg
  assert.equal(clean(holdingMass(10, degreesWithSine(0.6), 0.3).greatest), 8.4);
  assert.equal(sigFigs(3.4293, 3), 3.43);
});

// ---------- reading the page ----------

const ENTITIES = { quot: '"', lt: '<', gt: '>', amp: '&', minus: '-', nbsp: ' ', rsquo: "'", lsquo: "'", ldquo: '"', rdquo: '"', deg: '°' };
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

/** The wrong-answer table for some raw slip values: each is written to 3 significant figures. */
const slips = (...raw) => Object.fromEntries(raw.map((value) => [String(sigFigs(value, 3)), sigFigs(value, 3)]));

const EXPECTED = [
  // warm-up and recap
  { find: 'component of its weight down the slope', key: () => 8 * G * sin(34), accuracy: 3, wrong: () => slips(8 * G * cos(34), 80 * sin(34)) },
  { find: 'greatest friction the floor can give', key: () => 0.2 * 14 * G, accuracy: 3, wrong: () => slips(0.2 * 14, (14 * G) / 0.2) },
  { find: 'Particle A, of mass 7 kg, rests on a smooth horizontal table', key: () => connected(7, 3, 0, 0, true).acceleration, accuracy: 3, wrong: () => slips(G, (3 * G) / 7) },
  { find: 'T-11=2a', key: () => (15 - 11) / (2 + 3), accuracy: 'exactly', wrong: () => slips(15 - 11, (15 + 11) / 5) },
  { find: 'normal reaction of the slope on the block', key: () => 6 * G * cos(33), accuracy: 3, wrong: () => slips(6 * G * sin(33), 6 * G) },
  // 1. a smooth slope and a hanging particle
  { find: 'of mass 12 kg, is on a smooth slope at 44', key: () => connected(12, 15, 44, 0, true).acceleration, accuracy: 3, figure: 'connected-resolved-s1-q1-system', wrong: () => slips((15 * G) / 27, (15 * G - 12 * G * cos(44)) / 27) },
  { find: 'of mass 3 kg, is on a smooth slope at 48', key: () => connected(3, 2, 48, 0, false).tension, accuracy: 3, figure: 'connected-resolved-s1-q2-system', wrong: () => slips(2 * G, 2 * (G - connected(3, 2, 48, 0, false).acceleration)) },
  { find: 'of mass 5.5 kg, is on a smooth slope at 18', key: () => Math.sqrt(2 * connected(5.5, 6, 18, 0, true).acceleration * 1.2), accuracy: 3, figure: 'connected-resolved-s1-q3-system', wrong: () => slips(Math.sqrt(2 * G * 1.2), Math.sqrt((2 * 1.2 * 6 * G) / 11.5)) },
  { find: 'Which condition makes A move up the slope' },
  { find: 'sin theta=frac(5, 13)', key: () => connected(13, 9, degreesWithSine(5 / 13), 0, true).acceleration, accuracy: 3, figure: 'connected-resolved-s1-q5-system', wrong: () => slips((9 * G) / 22, (9 * G - 13 * G * (12 / 13)) / 22) },
  // 2. a rough table and a hanging particle
  { find: 'coefficient of friction 0.22', key: () => connected(13, 8, 0, 0.22, true).acceleration, accuracy: 3, figure: 'connected-resolved-s2-q1-system', wrong: () => slips((8 * G) / 21, (8 * G - 0.22 * 8 * G) / 21) },
  { find: 'of mass 3.5 kg, which hangs vertically', key: () => connected(6.5, 3.5, 0, 0.3, true).tension, accuracy: 3, figure: 'connected-resolved-s2-q2-system', wrong: () => slips(3.5 * G, 0.3 * 6.5 * G) },
  { find: 'Find the friction on A, in newtons', key: () => 2.5 * G, accuracy: 3, figure: 'connected-resolved-s2-q3-system', wrong: () => slips(0.5 * 10 * G) },
  { find: 'of mass 7.5 kg', key: () => Math.sqrt(2 * connected(7.5, 5, 0, 0.12, true).acceleration * 0.8), accuracy: 3, figure: 'connected-resolved-s2-q4-system', wrong: () => slips(Math.sqrt(2 * ((5 * G) / 12.5) * 0.8), connected(7.5, 5, 0, 0.12, true).acceleration) },
  { find: 'Which statement gives the equation of motion of A', figure: 'connected-resolved-s2-q5-system' },
  // 3. a rough slope and a hanging particle
  { find: 'of mass 7 kg, is on a rough slope at 33', key: () => connected(7, 9, 33, 0.15, true).acceleration, accuracy: 3, figure: 'connected-resolved-s3-q1-system', wrong: () => slips((9 * G - connected(7, 9, 33, 0.15, true).alongSlope) / 16, (9 * G - connected(7, 9, 33, 0.15, true).alongSlope - 0.15 * 7 * G) / 16) },
  { find: 'of mass 9 kg, is on a rough slope at 54', key: () => connected(9, 3, 54, 0.3, false).tension, accuracy: 3, figure: 'connected-resolved-s3-q2-system', wrong: () => slips(3 * G, 3 * (G - connected(9, 3, 54, 0.3, false).acceleration)) },
  { find: 'of mass 10 kg, is on a rough slope at 19', key: () => 4.5 * G - 10 * G * sin(19), accuracy: 3, figure: 'connected-resolved-s3-q3-system', wrong: () => slips(0.5 * 10 * G * cos(19), 4.5 * G) },
  { find: 'In which direction does the friction on A act' },
  { find: 'speed of A after 1.5 seconds', key: () => connected(5, 8, 52, 0.1, true).acceleration * 1.5, accuracy: 3, figure: 'connected-resolved-s3-q5-system', wrong: () => slips(connected(5, 8, 52, 0.1, true).acceleration, (1.5 * (8 * G - 5 * G * sin(52))) / 13) },
  // 4. when the hanging particle reaches the floor
  { find: 'hangs vertically 1.5 m above the floor', key: () => afterLanding(5.5, 2.5, 0, 0.3, 1.5).distance, accuracy: 3, figure: 'connected-resolved-s4-q1-system', wrong: () => slips(afterLanding(5.5, 2.5, 0, 0.3, 1.5).speedSquared / (0.3 * G), afterLanding(5.5, 2.5, 0, 0.3, 1.5).speed / (2 * 0.3 * G)) },
  { find: 'move a further 3 m along the table', key: () => 3 / afterLanding(4.5, 1.5, 0, 0, 0.9).speed, accuracy: 3, figure: 'connected-resolved-s4-q2-system', wrong: () => slips((0.9 + 3) / afterLanding(4.5, 1.5, 0, 0, 0.9).speed, Math.sqrt((2 * 3) / connected(4.5, 1.5, 0, 0, true).acceleration)) },
  { find: 'rough slope at 57', key: () => afterLanding(2, 3, 57, 0.3, 0.7).distance, accuracy: 3, figure: 'connected-resolved-s4-q3-system', wrong: () => slips(afterLanding(2, 3, 57, 0.3, 0.7).speedSquared / (2 * G * sin(57)), afterLanding(2, 3, 57, 0.3, 0.7).speedSquared / (2 * G * cos(57) * 0.3)) },
  { find: 'What is the tension in the string immediately after B stops' },
  // flip it
  { find: 'coefficient of friction between A and the table', key: () => (5 * G - 12 * 2.45) / (7 * G), accuracy: 3, figure: 'connected-resolved-flip-q1-system', wrong: () => slips((5 * G - 7 * 2.45) / (7 * G), (5 * G - 12 * 2.45) / (5 * G)) },
  { find: 'accelerates up the slope at 1.2', key: () => (4 * G * sin(58) + 0.2 * 4 * G * cos(58) + 4 * 1.2) / (G - 1.2), accuracy: 3, figure: 'connected-resolved-flip-q2-system', wrong: () => slips((4 * G * sin(58) + 4 * 1.2) / (G - 1.2), ((4 * G * sin(58) + 0.2 * 4 * G * cos(58) + 4 * 1.2) / (G - 1.2)) * G) },
  { find: 'greatest possible value of', key: () => holdingMass(5, 42, 0.3).greatest, accuracy: 3, figure: 'connected-resolved-flip-q3-system', wrong: () => slips(holdingMass(5, 42, 0.3).least, 5 * sin(42)) },
  // spot the mistake
  { find: 'Dev says' },
  { find: 'Eli says' },
  { find: 'Fay says' },
  // mixed review
  { find: 'of mass 9 kg, rests on a rough horizontal table', key: () => connected(9, 4, 0, 0.15, true).tension, accuracy: 3, figure: 'connected-resolved-mix-q1-system', wrong: () => slips(4 * G, 0.15 * 9 * G) },
  { find: 'move 2 m along the slope', key: () => Math.sqrt((2 * 2) / connected(9, 3.5, 29, 0, false).acceleration), accuracy: 3, figure: 'connected-resolved-mix-q2-system', wrong: () => slips(Math.sqrt((2 * 2) / (G * sin(29))), Math.sqrt(2 / connected(9, 3.5, 29, 0, false).acceleration)) },
  { find: 'The slope is made steeper' },
  { find: 'moving up a rough slope at 41', key: () => G * (sin(41) + 0.15 * cos(41)), accuracy: 3, figure: 'connected-resolved-mix-q4-after', wrong: () => slips(G * sin(41), G * 0.15 * cos(41)) },
  // exam style
  { find: 'Show that the normal reaction of the slope on A is 61.1', type: 'show', marks: 2 },
  { find: 'Find the acceleration of A, in metres per second squared', key: () => connected(7, 6, 27, 0.2, true).acceleration, accuracy: 3, marks: 4, wrong: () => slips((6 * G - 7 * G * sin(27)) / 13, (6 * G - 7 * G * cos(27) - 0.2 * 7 * G * sin(27)) / 13) },
  { find: 'Find the tension in the string, in newtons', key: () => connected(7, 6, 27, 0.2, true).tension, accuracy: 3, marks: 2, wrong: () => slips(6 * G) },
  { find: 'speed of B as it reaches the floor', figure: 'connected-resolved-ex2-system', key: () => Math.sqrt(2 * connected(7, 6, 27, 0.2, true).acceleration * 0.9), accuracy: 3, marks: 2, wrong: () => slips(connected(7, 6, 27, 0.2, true).acceleration) },
  { find: 'acceleration of the particles before B reaches the floor', key: () => connected(5, 3, 0, 0.3, true).acceleration, accuracy: 3, marks: 4, wrong: () => slips((3 * G - 0.3 * 5 * G) / 5, (3 * G - 0.3 * 3 * G) / 8) },
  { find: 'tension in the string before B reaches the floor', key: () => connected(5, 3, 0, 0.3, true).tension, accuracy: 3, marks: 2, wrong: () => slips(3 * G) },
  { find: 'distance A moves after B reaches the floor', key: () => afterLanding(5, 3, 0, 0.3, 0.6).distance, accuracy: 3, marks: 3, wrong: () => slips(afterLanding(5, 3, 0, 0.3, 0.6).speedSquared / (0.3 * G), 0.6) },
  { find: 'State the assumption about the pulley', type: 'show', marks: 1 },
];

test('the page has exactly the questions this test knows, in order (a guard against a question being added or moved unchecked)', () => {
  assert.equal(QUESTIONS.length, EXPECTED.length, `the page has ${QUESTIONS.length} questions, this test lists ${EXPECTED.length}`);
  QUESTIONS.forEach((question, index) => {
    assert.ok(question.text.includes(EXPECTED[index].find), `question ${index + 1} should contain "${EXPECTED[index].find}": ${question.text.slice(0, 80)}`);
    assert.equal(question.figure, EXPECTED[index].figure, `question ${index + 1}: its figure`);
  });
  assert.ok(QUESTIONS.length >= 40, 'at least 40 questions');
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
    const keyText = question.answers.split(';')[0];
    const truth = expected.key();
    if (expected.accuracy === 'exactly') {
      assert.match(question.text, /\bexactly\b/, `question ${index + 1} says "exactly"`);
      if (Math.abs(clean(truth) - Number(keyText)) > 1e-12) problems.push(`question ${index + 1}: key ${keyText} but the answer is ${clean(truth)}`);
    } else {
      assert.match(question.text, new RegExp(`to ${expected.accuracy} significant figures`), `question ${index + 1} states ${expected.accuracy} significant figures`);
      const rightlyRounded = sigFigs(truth, expected.accuracy);
      if (rightlyRounded !== Number(keyText)) problems.push(`question ${index + 1}: key ${keyText} but ${truth} to ${expected.accuracy} significant figures is ${rightlyRounded}`);
      assert.equal(keyText, rightlyRounded.toPrecision(expected.accuracy), `question ${index + 1}: the key is written to exactly ${expected.accuracy} significant figures`);
      const step = 10 ** (Math.floor(Math.log10(Math.abs(truth))) - expected.accuracy + 1);
      const fromBoundary = Math.abs(((Math.abs(truth) / step) % 1) - 0.5) * step;
      assert.ok(fromBoundary > 1e-6, `question ${index + 1}: ${truth} is within 1e-6 of a rounding boundary`);
      // a student who rounds a middle value to 4 significant figures must still land on the key
      assert.ok(Math.abs(Math.abs(truth) - (rightlyRounded)) < step * 0.45, `question ${index + 1}: the unrounded answer is too close to a rounding boundary`);
    }
  });
  assert.deepEqual(problems, []);
});

test('every wrong-answer value is a named slip, is not a right answer, and is the set listed here', () => {
  QUESTIONS.forEach((question, index) => {
    const expected = EXPECTED[index];
    const table = expected.wrong ? expected.wrong() : {};
    assert.deepEqual(question.wrong.map((w) => w.value).sort(), Object.keys(table).sort(), `question ${index + 1}: the wrong-answer values`);
    for (const { value, message } of question.wrong) {
      assert.ok(Math.abs(Number(value) - clean(table[value])) < 1e-9, `question ${index + 1}: the slip for ${value} is worked out as ${table[value]}`);
      assert.ok(!matches(value, question.answers.split(';'), question.mode), `question ${index + 1}: the wrong value ${value} is also marked right`);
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
      assert.equal(last.replace(/[^\d.\-]+/g, ' ').trim().split(' ').pop(), question.answers.split(';')[0], `question ${index + 1}: the last mark names ${question.answers}`);
    }
  });
  assert.equal(QUESTIONS.filter((question) => question.marks > 0).reduce((total, question) => total + question.marks, 0), 20, 'two exam questions of 10 marks');
});

test('every multiple-choice question has three options and exactly one right', () => {
  const blocks = FULL_SOURCE.split(/(?=<div class="q" data-type="mc")/).filter((block) => block.startsWith('<div class="q" data-type="mc"')).map((block) => block.split('<ol class="ladder">')[0]);
  assert.equal(blocks.length, 8);
  for (const block of blocks) {
    assert.equal((block.match(/<li data-correct>/g) ?? []).length, 1);
    assert.equal((block.match(/<li data-/g) ?? []).length, 3);
    assert.doesNotMatch([...block.matchAll(/data-why="([^"]*)"/g)].map((m) => m[1]).join(' '), /[{}<>]/, 'data-why is plain text');
  }
});

// ---------- every arithmetic chain on the page ----------

/** A {m:...} chain such as 68.6-29.4=39.2 or 3*9.8=29.4, with only numbers and arithmetic in it, as a list of its sides. */
function numericSides(math) {
  const text = math.replace(/\s+/g, '').replace(/frac\(([^(),]+),([^()]+)\)/g, '(($1)/($2))').replace(/sqrt\(/g, 'Math.sqrt(').replace(/\^/g, '**');
  if (!text.includes('=')) return null;
  if (/[a-zA-Z]/.test(text.replace(/Math\.sqrt/g, ''))) return null;
  if (!/^[\d.+\-*/()=,Math.sqrt]*$/.test(text)) return null;
  return text.split('=').filter((side) => side !== '');
}

test('every arithmetic chain in a {m:...} on the page is right on both sides', () => {
  const chains = [...SOURCE.matchAll(/\{m:([^{}]*)\}/g)].map((m) => m[1]).map((math) => ({ math, sides: numericSides(math) })).filter((entry) => entry.sides && entry.sides.length >= 2);
  assert.ok(chains.length >= 30, `found ${chains.length} chains (a guard against the scan finding none)`);
  const wrong = chains.filter(({ sides }) => {
    const values = sides.map((side) => Function(`"use strict"; return (${side});`)());
    return values.some((value) => Math.abs(value - values[0]) > 1e-9 * Math.max(1, Math.abs(values[0])));
  }).map(({ math }) => math);
  assert.deepEqual(wrong, []);
});

test('every approximate step (a ~= chain) on the page is right to the digits it shows', () => {
  // {m:X~=Y}: X is evaluated when it has only numbers and arithmetic, and must round to Y at the number of digits Y shows.
  const problems = [];
  let checked = 0;
  for (const [, math] of SOURCE.matchAll(/\{m:([^{}]*~=[^{}]*)\}/g)) {
    const sides = math.split('~=');
    if (sides.length !== 2) continue;
    const [left, right] = sides.map((side) => side.replace(/\s+/g, '').split('=').pop());
    const expression = left.replace(/[a-zA-Z]+=/g, '').replace(/frac\(([^(),]+),([^()]+)\)/g, '(($1)/($2))').replace(/\^/g, '**');
    if (/[a-zA-Z]/.test(expression) || !/^[\d.+\-*/()]+$/.test(expression)) continue;
    const shown = Number(right);
    if (!Number.isFinite(shown)) continue;
    checked += 1;
    const places = (right.split('.')[1] ?? '').length;
    const value = Function(`"use strict"; return (${expression});`)();
    // numbers inside a working step are themselves rounded to 4 significant figures, so allow a little slack
    if (Math.abs(value - shown) > Math.max(0.5 * 10 ** -places, 0.002 * Math.abs(shown)) + 1e-9) problems.push(`${math}: the left side is ${value}`);
  }
  assert.ok(checked >= 20, `checked ${checked} approximate steps`);
  assert.deepEqual(problems, []);
});

test('the worked and faded examples give the numbers the page says, each worked out here', () => {
  const near = (value, expected, places = 3) => assert.ok(Math.abs(value - expected) < 0.5 * 10 ** -places, `${value} is not ${expected}`);
  const smooth = connected(10, 7, 24, 0, true); // worked: B pulls A up
  near(smooth.acceleration, 1.691); near(smooth.tension, 56.77, 2); near(smooth.alongSlope, 39.86, 2);
  const down = connected(8, 3, 50, 0, false); // worked: A slides down
  near(down.acceleration, 2.787); near(down.tension, 37.76, 2); near(down.alongSlope, 60.06, 2);
  assert.equal(clean(connected(20, 5, degreesWithSine(0.6), 0, false).acceleration), 2.744); // faded
  assert.equal(clean(connected(5, 15, degreesWithSine(0.8), 0, true).acceleration), 5.39); // faded
  assert.equal(clean(connected(5, 15, degreesWithSine(0.8), 0, true).tension), 66.15);
  const table = connected(11, 7, 0, 0.18, true); // worked: rough table
  near(table.friction, 19.404); near(table.acceleration, 2.733); near(table.tension, 49.47, 2);
  assert.ok(3 * G < 0.28 * 14 * G, 'worked: A does not move'); // 29.4 is less than 38.416
  near(0.28 * 14 * G, 38.416);
  assert.ok(Math.abs(connected(15, 5, 0, 0.2, true).tension - 44.1) < 1e-9);
  assert.ok(6 * G < 0.55 * 12 * G, 'faded: A stays'); // 58.8 < 64.68
  near(0.55 * 12 * G, 64.68, 2);
  const slope = connected(12, 10, 26, 0.3, true); // worked: rough slope up
  near(slope.acceleration, 0.670); near(slope.tension, 91.30, 2); near(slope.normal, 105.7, 1); near(slope.friction, 31.71, 2);
  const slopeDown = connected(15, 4, 48, 0.2, false); // worked: rough slope down
  near(slopeDown.acceleration, 2.651); near(slopeDown.tension, 49.80, 2);
  assert.ok(slopeDown.alongSlope > 4 * G + slopeDown.friction, 'worked: A goes down');
  // worked: at rest on the rough slope, friction up the slope
  const needed = 10 * G * sin(21) - 2 * G;
  near(needed, 15.52, 2); assert.ok(needed < 0.4 * 10 * G * cos(21)); near(0.4 * 10 * G * cos(21), 36.60, 2);
  assert.equal(clean(connected(15, 25, degreesWithSine(0.6), 0.5, true).tension), 183.75); // faded
  assert.equal(clean(connected(10, 2, degreesWithSine(0.8), 0.25, false).acceleration), 3.675); // faded
  assert.equal(clean(connected(10, 2, degreesWithSine(0.8), 0.25, false).tension), 26.95);
  const first = afterLanding(3.5, 2, 0, 0.25, 0.9); // worked: two stages on the table
  near(first.acceleration, 2.0045, 4); near(first.speedSquared, 3.608); near(first.distance, 0.736);
  const second = afterLanding(4, 5, 46, 0.2, 0.8); // worked: two stages on the slope
  near(second.acceleration, 1.706); near(second.speedSquared, 2.730); near(second.slowing, 8.411); near(second.distance, 0.162);
  assert.ok(second.weightB > second.alongSlope + second.friction, 'worked: A goes up');
  assert.equal(clean(afterLanding(3, 2, 0, 0.4, 0.75).speedSquared), 2.352); // faded
  assert.equal(clean(afterLanding(3, 2, 0, 0.4, 0.75).distance), 0.3);
  assert.equal(clean(connected(9, 1, 0, 0, true).acceleration), 0.98); // faded: smooth table
  assert.equal(clean(Math.sqrt(2 * 0.98 * 1)), 1.4);
  assert.equal(clean(2.8 / 1.4), 2);
  // flip it: the least mass that holds A on a 37 degree slope, and the greatest on the 0.6 slope
  near(holdingMass(8, 37, 0.45).least, 1.939, 3);
  assert.equal(clean(holdingMass(10, degreesWithSine(0.6), 0.3).greatest), 8.4);
  // spot the mistake: Fay's friction is 9.8 N and the most it could be is mu R
  assert.equal(clean(6 * G * sin(30) - 2 * G), 9.8);
  assert.ok(9.8 < 0.5 * 6 * G * cos(30));
});

test('the formulae in the Key ideas (letters) agree with the number examples', () => {
  const upSlope = (massA, massB, theta, mu) => (massB * G - massA * G * sin(theta) - mu * massA * G * cos(theta)) / (massA + massB);
  for (const [massA, massB, theta, mu] of [[10, 7, 24, 0], [12, 10, 26, 0.3], [11, 7, 0, 0.18]]) {
    assert.ok(Math.abs(upSlope(massA, massB, theta, mu) - connected(massA, massB, theta, mu, true).acceleration) < 1e-12);
  }
  // the stage 2 rule: the mass of A cancels
  for (const massA of [2, 3.5, 9]) assert.ok(Math.abs((0.25 * massA * G) / massA - 0.25 * G) < 1e-12);
});

// ---------- the figures ----------

const USED_FIGURES = [...SOURCE.matchAll(/\{fig:([a-z0-9-]+)\}/g)].map((m) => m[1]);

/** [label, kind] of every arrow a figure draws, sorted. */
const arrowsOf = (svg) => [...svg.matchAll(/data-force="([^"]*)" data-angle="([^"]*)" data-kind="([^"]*)"/g)].map((m) => `${m[1]}|${m[3]}`).sort();
/** The page angle of every arrow with this label. */
const anglesOf = (svg, name) => [...svg.matchAll(/data-force="([^"]*)" data-angle="([^"]*)" data-kind="([^"]*)"/g)].filter((m) => m[1] === name).map((m) => Number(m[2]));

test('every figure the page uses exists, every figure is used once, ids are unique and the output is repeatable', () => {
  assert.deepEqual([...new Set(USED_FIGURES)].sort(), Object.keys(FIGURES).sort());
  assert.equal(new Set(USED_FIGURES).size, USED_FIGURES.length, 'a figure id is used twice on the page');
  for (const [id, build] of Object.entries(FIGURES)) {
    assert.ok(id.startsWith('connected-resolved-'), id);
    assert.equal(build(), build(), `${id} is deterministic`);
    assert.match(build(), /<title id="[^"]+">[^<]+<\/title><desc id="[^"]+">[^<]+<\/desc>/, `${id} has a title and a desc`);
    assert.ok(build().includes(`aria-labelledby="${id}-t ${id}-d"`), `${id}: the title and desc are linked`);
  }
  assert.ok(USED_FIGURES.length >= 50);
});

test('each figure draws the forces the page says: weights down, reactions at right angles, the tension along the string, motion dotted or dashed', () => {
  const force = (label) => `${label}|force`;
  const slopeA = (extra) => [force('W_A'), force('R'), ...extra].sort();
  const table = (moving, rough) => [force('W_A'), force('R'), force('T'), ...(rough ? [force('F')] : []), ...(moving ? ['a|acceleration'] : []), force('W_B'), force('T'), ...(moving ? ['a|acceleration'] : [])].sort();
  const plain = (rough) => table(false, rough);
  const expected = {
    's1-w1-a': slopeA([force('T'), 'a|acceleration']),
    's1-w1-b': [force('W_B'), force('T'), 'a|acceleration'].sort(),
    's1-w2-a': slopeA([force('T'), 'a|acceleration']),
    's3-w1-a': slopeA([force('T'), force('F'), 'a|acceleration']),
    's3-w2-a': slopeA([force('T'), force('F'), 'a|acceleration']),
    's3-w3-a': slopeA([force('T'), force('F')]),
    's4-w1-after': [force('W_A'), force('R'), force('F'), 'v|velocity'].sort(),
    's4-w2-after': slopeA([force('F'), 'v|velocity']),
    's4-w1-stages': ['v|velocity'],
    'mix-q4-after': slopeA([force('F'), 'v|velocity']),
    'model-slack': [force('W_A'), force('R'), force('F'), 'v|velocity'].sort(),
    // only a worked example that has already shown the particles move draws the accelerations; every other table figure draws the same
    // forces with W_B and T the same length, so the picture does not say whether the system moves
    's2-w1-system': table(true, true), 's2-w2-system': plain(true), 's2-f1-system': plain(true), 's2-f2-system': plain(true),
    's2-q1-system': plain(true), 's2-q2-system': plain(true), 's2-q3-system': plain(true), 's2-q4-system': plain(true), 's2-q5-system': plain(true),
    's4-w1-system': table(true, true), 's4-f1-system': plain(true), 's4-f2-system': plain(false), 's4-q1-system': plain(true), 's4-q2-system': plain(false),
    'flip-q1-system': plain(true), 'mix-q1-system': plain(true), 'ex2-system': plain(true), 'model-rough': table(true, true),
  };
  for (const [name, arrows] of Object.entries(expected)) assert.deepEqual(arrowsOf(FIGURES[`connected-resolved-${name}`]()), arrows, name);
  // every other figure is a slope-and-pulley picture, which draws no force arrows (the forces are in the force diagrams)
  for (const [id, build] of Object.entries(FIGURES)) {
    const name = id.replace('connected-resolved-', '');
    if (name in expected) continue;
    assert.match(build(), /data-figure="slopePulley"/, `${id} is a slope and pulley picture`);
    assert.deepEqual(arrowsOf(build()), [], `${id} has no arrows`);
  }
  // a weight is always straight down, a table reaction straight up, a normal reaction at right angles to its slope
  for (const [id, build] of Object.entries(FIGURES)) {
    const svg = build();
    for (const angle of [...anglesOf(svg, 'W'), ...anglesOf(svg, 'W_A'), ...anglesOf(svg, 'W_B')]) assert.equal(angle, 270, `${id}: a weight points down`);
    const slope = /data-figure="inclinedPlane" data-angle="([^"]*)"/.exec(svg);
    for (const angle of anglesOf(svg, 'R')) assert.equal(angle, slope ? 90 + Number(slope[1]) : 90, `${id}: R is at right angles to its surface`);
  }
});

test('on a slope, the normal reaction is drawn shorter than the weight, and an unknown force is never drawn at its own length', () => {
  // the arrow's length is the distance from its start to its tip, read from the line inside its group
  const lengthOf = (svg, name) => {
    const group = new RegExp(`<g class="force-arrow-group" data-force="${name}"[^>]*>\\s*<line class="force-arrow" x1="([^"]*)" y1="([^"]*)" x2="([^"]*)" y2="([^"]*)"`).exec(svg);
    if (!group) return null;
    const [x1, y1, x2, y2] = group.slice(1).map(Number);
    return Math.hypot(x2 - x1, y2 - y1);
  };
  for (const [id, build] of Object.entries(FIGURES)) {
    const svg = build();
    if (!/data-figure="inclinedPlane"/.test(svg)) continue;
    const [weight, reaction] = [lengthOf(svg, 'W_A'), lengthOf(svg, 'R')];
    assert.ok(weight !== null && reaction !== null, `${id}: both arrows are drawn`);
    assert.ok(reaction < weight, `${id}: R (${reaction}) is shorter than W (${weight})`);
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
  for (const [figure, values] of [
    ['connected-resolved-s1-q1-system', ['12 kg', '15 kg', '44']],
    ['connected-resolved-s1-q3-system', ['5.5 kg', '6 kg', '18']],
    ['connected-resolved-s2-q1-system', ['13 kg', '8 kg']],
    ['connected-resolved-s3-q1-system', ['7 kg', '9 kg', '33', '0.15']],
    ['connected-resolved-s4-q3-system', ['2 kg', '3 kg', '57', '0.3']],
    ['connected-resolved-flip-q3-system', ['5 kg', '42', '0.3']],
  ]) {
    const question = QUESTIONS.find((candidate) => candidate.figure === figure);
    assert.ok(question, figure);
    // the figure's title and desc speak in words ("12 kilograms" or "44 degrees"), its labels in symbols; both are checked against the question
    const drawn = FIGURES[figure]().replace(/<[^>]+>/g, ' ');
    for (const value of values) {
      const number = value.split(' ')[0];
      assert.ok(drawn.includes(number), `${figure} shows ${value}`);
      assert.match(question.text, new RegExp(`(?<![\\d.])${number.replace('.', '\\.')}(?!\\d|\\.\\d)`), `the question gives ${value}`);
    }
  }
  // every figure that sits in a question carries the masses the question gives (its labels read "A, 12 kg")
  QUESTIONS.forEach((question, index) => {
    if (!question.figure || question.figure === 'connected-resolved-ex2-system') return;
    for (const [, mass] of FIGURES[question.figure]().matchAll(/>[AB], ([\d.]+) kg</g)) assert.match(question.text, new RegExp(`(?<![\\d.])${mass.replace('.', '\\.')} kg`), `question ${index + 1}: its figure shows ${mass} kg`);
  });
  // a figure for an unknown mass names it with a letter, never a number
  assert.match(FIGURES['connected-resolved-flip-q2-system'](), /B, M kg/);
  // a figure whose angle is given by its sine says theta, and draws the 3-4-5 or 5-12-13 slope
  assert.match(FIGURES['connected-resolved-s1-f1-system'](), /data-angle="36.87"/);
  assert.match(FIGURES['connected-resolved-s1-q5-system'](), /data-angle="22.62"/);
});

// ---------- the words ----------

test('the page keeps the mechanics conventions: modelling section, g = 9.8, no "just", a Flip it section, units in words', () => {
  assert.match(FULL_SOURCE, /<h2>Modelling assumptions<\/h2>/);
  const assumptions = FULL_SOURCE.split('<h2>Modelling assumptions</h2>')[1].split('</section>')[0];
  for (const word of ['particle', 'light', 'inextensible', 'smooth', 'rough']) assert.match(assumptions, new RegExp(word, 'i'), `${word} is explained`);
  assert.match(FULL_SOURCE, /g=9\.8/);
  assert.doesNotMatch(FULL_SOURCE, /\bjust\b|\bsimply\b|\bobviously\b|\bclearly\b|\beasy\b|\beasily\b/i);
  assert.match(FULL_SOURCE, /<section class="flip-section">/);
  assert.doesNotMatch(FULL_SOURCE, /@|https?:\/\//, 'no email address and no external link');
  assert.doesNotMatch(FULL_SOURCE, /\bm\/s\b|\bm s\b|\bkm\/h\b/, 'units are written in words');
  assert.doesNotMatch(FULL_SOURCE.replace(/<[^>]+>/g, ' '), /\b[0-9.]+\s*s\b(?!\w)/, 'seconds are written in full');
});

test('the page has the accuracy line of plan section 7a, states its positive direction and names no board without a source', () => {
  assert.match(SOURCE, /Take \{m:g=9\.8\} metres per second squared unless a question says otherwise\. Every question that asks for a number says how accurately to give it\. &ldquo;Exactly&rdquo; is used when the numbers in the question are exact and \{m:g\} is not needed\. Any answer that uses \{m:g=9\.8\} is asked to 3 significant figures, because \{m:g=9\.8\} is itself rounded\./);
  assert.match(SOURCE, /<b>Which way is positive\?<\/b>/);
  assert.match(SOURCE, /check your own board&rsquo;s specification/);
  assert.doesNotMatch(SOURCE, /Edexcel|OCR|AQA|\bMEI\b/);
});

test('the letters keep one meaning: F is friction (never the resultant), R a normal reaction, T a tension, M an unknown mass', () => {
  const text = plain(FULL_SOURCE);
  assert.doesNotMatch(text, /\bF=ma\b|resultant force F\b/, 'F is never the resultant');
  assert.match(FULL_SOURCE, /{m:F} is the friction on {m:A}, and it is never the resultant force/);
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
  for (const entry of GLOSSARY_ENTRIES) for (const see of entry.see ?? []) assert.ok(ids.has(see), `${entry.id} points to a known term, ${see}`);
});

test('a table figure on a question or an example to finish does not say whether the system moves', () => {
  const moving = new Set(['s2-w1-system', 's4-w1-system', 'model-rough']);
  for (const [id, build] of Object.entries(FIGURES)) {
    const name = id.replace('connected-resolved-', '');
    const svg = build();
    if (!/data-figure="pulleySystem"/.test(svg)) continue;
    const description = /<desc[^>]*>([^<]*)/.exec(svg)[1];
    if (moving.has(name)) { assert.match(description, /longer than the tension arrow/, name); continue; }
    assert.doesNotMatch(description, /longer than|neither|does not move|moves|accelerat/i, `${name}: its description gives away whether it moves`);
    assert.match(description, /show directions only/, name);
    assert.deepEqual(arrowsOf(svg).filter((arrow) => arrow.endsWith('|acceleration')), [], `${name}: no acceleration arrows`);
    const lengthOf = (label, which) => [...svg.matchAll(new RegExp(`<g class="force-arrow-group" data-force="${label}"[^>]*>\\s*<line class="force-arrow" x1="([^"]*)" y1="([^"]*)" x2="([^"]*)" y2="([^"]*)"`, 'g'))].map((m) => Math.hypot(m[3] - m[1], m[4] - m[2]))[which];
    assert.ok(Math.abs(lengthOf('W_B', 0) - lengthOf('T', 1)) < 1.5, `${name}: W_B and the tension on B are the same length`);
  }
});

test('a rounded alternative after a semicolon is the 3 significant figure form, and the typed alternative is marked right', () => {
  const alternatives = [...SOURCE.matchAll(/data-answers="(-?[\d.]+);(-?[\d.]+)"/g)];
  assert.ok(alternatives.length >= 15, `found ${alternatives.length}`);
  for (const [, key, other] of alternatives) {
    const isBlank = SOURCE.includes(`class="blank" data-answers="${key};${other}"`);
    if (isBlank) assert.equal(String(Number((Number(key) * (1 + 1e-12)).toPrecision(3))), other, `blank ${key}`);
    assert.ok(matches(key, [key, other], 'value') && matches(other, [key, other], 'value'), `both ${key} and ${other} are marked right`);
  }
});

test('the worked quantities for the changed exam question and the stage 2 question are as the page says', () => {
  const exam = connected(5, 3, 0, 0.3, true);
  assert.equal(clean(exam.acceleration), 1.8375);
  assert.equal(clean(exam.tension), 23.8875);
  const further = afterLanding(5, 3, 0, 0.3, 0.6);
  assert.equal(clean(further.speedSquared), 2.205);
  assert.equal(clean(further.distance), 0.375);
  // using the rounded acceleration 1.84 gives the second accepted value
  assert.equal(sigFigs((2 * 1.84 * 0.6) / (0.3 * G * 2), 3), 0.376);
  // the two other questions that move by one in the last place when a first answer is rounded
  assert.equal(sigFigs(Math.sqrt(2 * 3.66 * 1.2), 3), 2.96);
  assert.equal(sigFigs(2.83 * 1.5, 3), 4.25);
  assert.equal(sigFigs(connected(5, 8, 52, 0.1, true).acceleration * 1.5, 3), 4.24);
});

test('the three moments of the landing example are to one scale: A moves the height of B, and then the distance the working finds', () => {
  const svg = FIGURES['connected-resolved-s4-w1-stages']();
  const pixelsPerMetre = Number(/data-pixels-per-metre="([^"]*)"/.exec(svg)[1]);
  const [released, landed, stopped] = [...svg.matchAll(/data-a-at="([^"]*)"/g)].map((found) => Number(found[1]));
  const speedSquared = 2 * ((2 * 9.8 - 0.25 * 3.5 * 9.8) / 5.5) * 0.9;
  assert.ok(Math.abs((landed - released) / pixelsPerMetre - 0.9) < 0.001);
  assert.ok(Math.abs((stopped - landed) / pixelsPerMetre - speedSquared / (2 * 0.25 * 9.8)) < 0.001);
  assert.deepEqual([...svg.matchAll(/data-slack="([^"]*)"/g)].map((found) => found[1]), ['false', 'false', 'true']);
});
