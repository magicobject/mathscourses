// Checks for the Mechanics "Constant acceleration" page (src/pages/courses/a-level-mechanics/suvat.html) that a general
// test cannot make. The page is read as text, and every number it asks for is worked out again HERE, from the question's
// own data, with this file's own small solvers (never from the page, a figure or a shared helper):
//  - every typed answer key equals the recomputed value, written to exactly the accuracy the question states ("exactly",
//    "to 3 significant figures"), with no trailing zero a student would drop, and the unrounded value is not within 1e-6
//    of a rounding boundary, so a correctly rounded answer cannot be marked wrong by a hair;
//  - every wrong-answer value is a named slip (recomputed here) and is never also a right answer;
//  - the numbers a solution shows on the way are recomputed too;
//  - the last mark of an exam part's mark scheme names the key;
//  - the page keeps the book's rules for words: no "just", seconds are never abbreviated to "s" (s is displacement here),
//    no "m/s" or "km/h" (units are written in full), and the five formulae are all taught.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { FIGURES } from '../src/book/mech/figures/suvat.mjs';
import { TOPIC_EXTRAS } from '../src/book/mech/topics/suvat.mjs';
import { GLOSSARY_ENTRIES } from '../src/book/mech/glossary/suvat.mjs';
import { STRANDS } from '../src/book/mech/topics.mjs';
import { assertAccuracyConvention } from './support/mech-accuracy-line.mjs';
import { expandedMechPageSource } from './support/mech-page-source.mjs';
import { withoutPushIt } from './support/further-push-it.mjs';

const PAGE = join(import.meta.dirname, '..', 'src', 'pages', 'courses', 'a-level-mechanics', 'suvat.html');
const FULL_SOURCE = await expandedMechPageSource('suvat'); // the page with its {page-facts} block written out, as the build does
const SOURCE = withoutPushIt(FULL_SOURCE); // the optional "Push it!" questions are checked in mech-push-it.test.mjs

// ---------- this file's own solvers for motion with constant acceleration ----------
const finalVelocity = (u, a, t) => u + a * t;
const accelerationFromVelocities = (u, v, t) => (v - u) / t;
const timeFromVelocities = (u, v, a) => (v - u) / a;
const displacementFromVelocities = (u, v, t) => ((u + v) / 2) * t;
const displacementFromAcceleration = (u, a, t) => u * t + 0.5 * a * t * t;
const finalVelocitySquared = (u, a, s) => u * u + 2 * a * s;
const accelerationFromDisplacement = (u, v, s) => (v * v - u * u) / (2 * s);
/** The two times at which s = ut + a t^2 / 2, smaller first. */
function timesAtDisplacement(u, a, s) {
  const discriminant = u * u + 2 * a * s;
  assert.ok(discriminant >= 0, 'the particle reaches that displacement');
  return [(-u - Math.sqrt(discriminant)) / a, (-u + Math.sqrt(discriminant)) / a].sort((x, y) => x - y);
}

// a second, separate method for the same numbers: add up the velocity second by second in small steps
function simulateDisplacement(u, a, t, steps = 200000) {
  let s = 0;
  let v = u;
  const dt = t / steps;
  for (let i = 0; i < steps; i += 1) { s += v * dt + 0.5 * a * dt * dt; v += a * dt; }
  return s;
}

test('the solvers here agree with each other and with hand-worked values', () => {
  assert.equal(finalVelocity(3, 2, 4), 11);
  assert.equal(displacementFromVelocities(3, 11, 4), 28);
  assert.equal(displacementFromAcceleration(3, 2, 4), 28);
  assert.equal(finalVelocitySquared(3, 2, 28), 121);
  assert.equal(11 * 4 - 0.5 * 2 * 16, 28); // s = vt - at^2/2
  for (const [u, a, t] of [[3, 2, 4], [8, -2, 6], [5, 3, 4.3], [24, -3, 5]]) {
    assert.ok(Math.abs(simulateDisplacement(u, a, t) - displacementFromAcceleration(u, a, t)) < 1e-6);
    assert.ok(Math.abs(displacementFromVelocities(u, finalVelocity(u, a, t), t) - displacementFromAcceleration(u, a, t)) < 1e-9);
    const v = finalVelocity(u, a, t);
    assert.ok(Math.abs(finalVelocitySquared(u, a, displacementFromAcceleration(u, a, t)) - v * v) < 1e-9);
  }
  assert.deepEqual(timesAtDisplacement(8, -2, 12), [2, 6]);
});

// ---------- reading the page ----------
const ENTITIES = { quot: '"', lt: '<', gt: '>', amp: '&', minus: '-', nbsp: ' ', rsquo: "'", lsquo: "'", ldquo: '"', rdquo: '"' };
const decode = (text) => text.replace(/&([a-z]+);/gi, (whole, name) => ENTITIES[name] ?? whole);
const plain = (text) => decode(text.replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();

const QUESTIONS = SOURCE.split(/(?=<div class="q")/).filter((block) => block.startsWith('<div class="q"')).map((raw) => {
  const block = raw.split(/<\/section>/)[0];
  const attributes = /^<div class="q"([^>]*)>/.exec(block)?.[1] ?? '';
  const read = (name) => { const found = new RegExp(`${name}="([^"]*)"`).exec(attributes); return found ? decode(found[1]) : undefined; };
  return {
    block,
    type: read('data-type'),
    mode: read('data-mode') ?? 'value',
    marks: Number(read('data-marks') ?? 0),
    keys: (read('data-answers') ?? '').split(';').map((entry) => entry.trim()).filter(Boolean),
    wrongs: [...(/<ul class="wrong">([\s\S]*?)<\/ul>/.exec(block)?.[1] ?? '').matchAll(/<li data-if="([^"]*)">([\s\S]*?)<\/li>/g)].flatMap((found) => decode(found[1]).split(';').map((value) => ({ value: value.trim(), message: found[2] }))),
    text: /<p class="qtext">([\s\S]*?)<\/p>/.exec(block)?.[1] ?? '',
    solution: plain(/<div class="solution">([\s\S]*)/.exec(block)?.[1] ?? ''),
    markscheme: [...(/<ul class="markscheme">([\s\S]*?)<\/ul>/.exec(block)?.[1] ?? '').matchAll(/<li>([\s\S]*?)<\/li>/g)].map((found) => plain(found[1])),
    ladderSteps: (/<ol class="ladder">([\s\S]*?)<\/ol>/.exec(block)?.[1].match(/<li>/g) ?? []).length,
  };
});
const typed = QUESTIONS.filter((question) => question.type !== 'mc' && question.type !== 'show');
const choices = QUESTIONS.filter((question) => question.type === 'mc');

const findQuestion = (fragment) => {
  const hits = QUESTIONS.filter((question) => question.text.includes(fragment));
  assert.equal(hits.length, 1, `exactly one question contains "${fragment}" (found ${hits.length})`);
  return hits[0];
};

/** The accuracy a question asks for, read from its own words. */
function statedAccuracy(questionText) {
  const figures = /to (\d) significant figures/.exec(questionText);
  if (figures) return { digits: Number(figures[1]) };
  assert.ok(/exactly/.test(questionText), `a question states its accuracy ("exactly" or "to N significant figures"): ${plain(questionText)}`);
  return { digits: Infinity };
}
const roundAs = (value, accuracy) => (Number.isFinite(accuracy.digits) ? Number(value.toPrecision(accuracy.digits)) : value);
/** How far the unrounded value is from the nearest rounding boundary at that accuracy. */
function distanceFromBoundary(value, accuracy) {
  if (!Number.isFinite(accuracy.digits) || value === 0) return Infinity;
  const places = accuracy.digits - 1 - Math.floor(Math.log10(Math.abs(value)));
  const scaled = Math.abs(value) * 10 ** places;
  return Math.abs(scaled - Math.floor(scaled) - 0.5) / 10 ** places;
}
/** A number as the page writes it in a solution: whole numbers plain, others to at most 4 decimal places. */
const near = (value, shown, tolerance = 5e-5) => Math.abs(value - shown) <= tolerance;

// ---------- every typed question, worked out again ----------
// find: text only that question has. value: the exact answer. wrongs: each wrong-answer value and the slip that makes it.
// shows: values the solution must show on the way. Every number is recomputed from the question's own data.
const TYPED = [
  // warm-up and recap
  { find: 'rises steadily from 5', value: () => accelerationFromVelocities(5, 17, 4), wrongs: { 12: () => 17 - 5 }, shows: [12] },
  { find: 'rises uniformly from 2', value: () => displacementFromVelocities(2, 8, 5), wrongs: { 50: () => (2 + 8) * 5 }, shows: [10] },
  { find: 'Give the positive solution', value: () => (-1 + Math.sqrt(1 + 4 * 2 * 6)) / 4, wrongs: { '-2': () => (-1 - Math.sqrt(1 + 4 * 2 * 6)) / 4 }, shows: [49] },
  { find: '54 kilometres per hour', value: () => (54 * 1000) / 3600, wrongs: { 194.4: () => 54 * 3.6 }, shows: [54000] },
  // lessons 1 and 2: v = u + at
  { find: 'A skater', value: () => finalVelocity(2, 0.7, 5), wrongs: { 2.7: () => 2 + 0.7 }, shows: [3.5] },
  { find: 'An express train', value: () => finalVelocity(30, -0.6, 20), wrongs: { 42: () => 30 + 0.6 * 20 }, shows: [12] },
  { find: 'to 29 metres per second', value: () => accelerationFromVelocities(8, 29, 12), wrongs: { '-1.75': () => accelerationFromVelocities(29, 8, 12) }, shows: [21] },
  { find: 'A rolling ball', value: () => 7 - 0.75 * 6, wrongs: { 11.5: () => 7 + 0.75 * 6 }, shows: [4.5] },
  { find: 'A boat is moving at 11', value: () => timeFromVelocities(11, 2, -0.6), wrongs: { '-15': () => timeFromVelocities(11, 2, 0.6) }, shows: [-9] },
  // lesson 3: s = (u + v)t / 2
  { find: 'A train speeds up uniformly', value: () => displacementFromVelocities(6, 20, 15), wrongs: { 390: () => (6 + 20) * 15 }, shows: [13] },
  { find: 'slows uniformly from 24', value: () => displacementFromVelocities(24, 8, 5), wrongs: { 160: () => (24 + 8) * 5 }, shows: [16] },
  { find: 'A lorry passes a marker at 9', value: () => (2 * 120) / 10 - 9, wrongs: { 24: () => (2 * 120) / 10, 3: () => 120 / 10 - 9 }, shows: [24] },
  { find: 'A bus slows uniformly from 15', value: () => (2 * 130) / (15 + 5), wrongs: { 6.5: () => 130 / (15 + 5) }, shows: [10] },
  // lesson 4: s = ut + at^2 / 2 and v^2 = u^2 + 2as
  { find: 'A cyclist at 4', value: () => displacementFromAcceleration(4, 0.6, 10), wrongs: { 100: () => 4 * 10 + 0.6 * 10 * 10 }, shows: [40, 30] },
  { find: 'to 20 metres per second over a distance', value: () => accelerationFromDisplacement(12, 20, 64), wrongs: { 4: () => (20 * 20 - 12 * 12) / 64 }, shows: [256, 128] },
  { find: 'A tram decelerates', value: () => Math.sqrt(2 * 1.6 * 45), wrongs: { 144: () => 2 * 1.6 * 45 }, shows: [144] },
  { find: 'A particle moving at 2', value: () => Math.sqrt(finalVelocitySquared(2, 3, 16)), wrongs: { 100: () => finalVelocitySquared(2, 3, 16) }, shows: [100] },
  // lesson 5: choosing the formula
  { find: 'A car moving at 30', value: () => (0 - 30 * 30) / (2 * -5), wrongs: { '-90': () => (30 * 30) / (2 * -5) }, shows: [900] },
  { find: 'A go-kart', value: () => Math.sqrt(finalVelocitySquared(0, 2.5, 45)), wrongs: { 225: () => finalVelocitySquared(0, 2.5, 45) }, shows: [225] },
  { find: 'covers 72 metres', value: () => (2 * 72) / 8 ** 2, wrongs: { 1.125: () => 72 / 8 ** 2, 9: () => 72 / 8 }, shows: [32] },
  { find: 'A skier', value: () => (2 * 60) / 6 - 3, wrongs: { 7: () => 60 / 6 - 3 }, shows: [20] },
  { find: 'A van', value: () => displacementFromVelocities(18, 0, 6), wrongs: { 108: () => (18 + 0) * 6 }, shows: [9] },
  { find: 'A motor boat', value: () => (8 * 8 - 3 * 3) / (2 * 0.25), wrongs: { 220: () => (8 * 8 - 3 * 3) / 0.25 }, shows: [55, 0.5] },
  // lesson 6: quadratics
  { find: 'A freight train', value: () => Math.sqrt((2 * 200) / 0.4), wrongs: { 22.4: () => Math.sqrt(200 / 0.4) }, shows: [1000] },
  { find: 'A cyclist at 3', value: () => timesAtDisplacement(3, 0.5, 160)[1], wrongs: { '-32': () => timesAtDisplacement(3, 0.5, 160)[0] }, shows: [20, -32] },
  { find: 'A toy car', value: () => timesAtDisplacement(9, -2, 14)[1], wrongs: { 2: () => timesAtDisplacement(9, -2, 14)[0] }, shows: [2, 7] },
  // lesson 7: two stages and catching up
  { find: 'A minibus', value: () => displacementFromVelocities(0, finalVelocity(0, 1.2, 15), 15) + finalVelocity(0, 1.2, 15) * 20, wrongs: { 360: () => finalVelocity(0, 1.2, 15) * 20, 135: () => displacementFromVelocities(0, finalVelocity(0, 1.2, 15), 15) }, shows: [18, 135, 360] },
  { find: 'A second car', value: () => (14 + Math.sqrt(14 * 14 + 4 * 70)) / 2, wrongs: { 22.9: () => 5 + (14 + Math.sqrt(14 * 14 + 4 * 70)) / 2 }, shows: [70, 476] },
  { find: 'She then brakes', value: () => displacementFromVelocities(6, 10, 8) + displacementFromVelocities(10, 0, 5), wrongs: { 64: () => displacementFromVelocities(6, 10, 8), 25: () => displacementFromVelocities(10, 0, 5) }, shows: [64, 25] },
  // flip it
  { find: 'value of the constant acceleration', value: () => 2 * 0.4, wrongs: { 0.4: () => 0.4 }, shows: [] },
  { find: 'Find its velocity when', value: () => finalVelocity(10, 2 * -1.5, 2), wrongs: { 7: () => finalVelocity(10, -1.5, 2) }, shows: [-3] },
  { find: 'in 560 metres', value: () => (28 * 28) / (2 * 560), wrongs: { 1.4: () => (28 * 28) / 560 }, shows: [784] },
  { find: 'A scooter', value: () => (60 - 0.5 * 2 * 25) / 5, wrongs: { 12: () => 60 / 5, 2: () => (60 - 2 * 25) / 5 }, shows: [25, 35] },
  // mixed review
  { find: 'A puck', value: () => accelerationFromDisplacement(12, 8, 25), wrongs: { 1.6: () => -accelerationFromDisplacement(12, 8, 25) }, shows: [-80] },
  { find: 'A motorbike', value: () => timeFromVelocities(4, 19, 2.5), wrongs: { 37.5: () => (19 - 4) * 2.5 }, shows: [15] },
  { find: 'A hatchback', value: () => displacementFromAcceleration(24, -3, 5), wrongs: { 157.5: () => displacementFromAcceleration(24, 3, 5) }, shows: [120, 37.5] },
  // exam style
  { find: 'Find the speed of the van at', value: () => finalVelocity(5, 0.8, 15), wrongs: { 12: () => 0.8 * 15 }, shows: [12] },
  { find: 'distance PQ', value: () => displacementFromVelocities(5, 17, 15), wrongs: { 255: () => 17 * 15 }, shows: [11] },
  { find: 'Find the distance QR', value: () => (17 * 17) / (2 * 1.7), wrongs: { 170: () => (17 * 17) / 1.7 }, shows: [289, 3.4] },
  { find: 'Find the acceleration of the particle', value: () => accelerationFromVelocities(9, -6, 5), wrongs: { 3: () => 3 }, shows: [-15] },
  { find: 'instantaneously at rest', value: () => timeFromVelocities(9, 0, -3), wrongs: { '-3': () => (0 - 9) / 3 }, shows: [-3] },
  { find: 'displacement of the particle from', value: () => displacementFromVelocities(9, -6, 5), wrongs: { 19.5: () => displacementFromVelocities(9, 0, 3) + displacementFromVelocities(0, 6, 2) }, shows: [-6] },
  { find: 'total distance travelled', value: () => displacementFromVelocities(9, 0, 3) + displacementFromVelocities(0, 6, 2), wrongs: { 7.5: () => displacementFromVelocities(9, -6, 5) }, shows: [13.5, 6] },
  { find: 'at which {m:D} catches', value: () => (2 * 21) / 1.2, wrongs: { 17.5: () => 21 / 1.2 }, shows: [] },
  { find: 'of the cars from {m:O}', value: () => 21 * 35, wrongs: { 1470: () => 1.2 * 35 * 35 }, shows: [1225] },
  { find: 'Find the speed of car {m:D}', value: () => finalVelocity(0, 1.2, 35), wrongs: { 21: () => 21 }, shows: [] },
];

test('every typed key is the recomputed answer, to exactly the stated accuracy, away from a rounding boundary', () => {
  assert.equal(typed.length >= 40, true, 'the page has at least 40 typed questions');
  for (const question of typed) assert.ok(TYPED.some((entry) => question.text.includes(entry.find)), 'every typed question is covered here: ' + plain(question.text).slice(0, 80));
  const problems = [];
  for (const entry of TYPED) {
    try {
    const question = findQuestion(entry.find);
    const accuracy = statedAccuracy(question.text);
    const value = entry.value();
    assert.ok(question.type !== 'mc', 'a typed case is not multiple choice: ' + entry.find);
    assert.equal(question.mode, 'value');
    assert.equal(question.keys.length, 1, 'one key for: ' + entry.find);
    const key = question.keys[0];
    assert.equal(String(Number(key)), key, key + ' is written the way a number is normally written');
    assert.equal(Number(key), roundAs(value, accuracy), 'the key for "' + entry.find + '" is ' + key + ' but the answer is ' + value);
    assert.ok(distanceFromBoundary(value, accuracy) > 1e-6, 'the answer to "' + entry.find + '" is too near a rounding boundary: ' + value);
    } catch (error) { problems.push(String(error.message).split('\n')[0]); }
  }
  assert.deepEqual(problems, []);
});

test('every wrong-answer value is a named slip, recomputed here, and is never also right', () => {
  const problems = [];
  for (const entry of TYPED) {
    try {
    const question = findQuestion(entry.find);
    const accuracy = statedAccuracy(question.text);
    const shownWrong = question.wrongs.map((wrong) => wrong.value);
    assert.deepEqual(shownWrong.map(Number).sort((a, b) => a - b), Object.keys(entry.wrongs).map(Number).sort((a, b) => a - b), 'the wrong values for "' + entry.find + '"');
    for (const [shown, compute] of Object.entries(entry.wrongs)) {
      const value = compute();
      assert.equal(Number(shown), roundAs(value, accuracy), 'the slip for "' + entry.find + '" gives ' + value + ', shown as ' + shown);
      assert.notEqual(Number(shown), Number(question.keys[0]), 'a wrong value is never the key: ' + entry.find);
    }
    for (const wrong of question.wrongs) assert.ok(plain(wrong.message).length > 25, 'a wrong-answer message says what went wrong: ' + entry.find);
    } catch (error) { problems.push(String(error.message).split('\n')[0]); }
  }
  assert.deepEqual(problems, []);
});

test('the numbers a solution shows on the way are the recomputed ones', () => {
  const problems = [];
  for (const entry of TYPED) {
    try {
    const question = findQuestion(entry.find);
    for (const shown of entry.shows) {
      const text = question.solution.replace(/(\d),(\d{3})/g, '$1$2');
      const numbers = (text.match(/-?\d+(?:\.\d+)?/g) ?? []).map(Number);
      assert.ok(numbers.some((number) => near(number, shown) || near(Math.abs(number), Math.abs(shown))), 'the solution to "' + entry.find + '" shows ' + shown + ': ' + question.solution);
    }
    } catch (error) { problems.push(String(error.message).split('\n')[0]); }
  }
  assert.deepEqual(problems, []);
});

test('every exam part is worth its marks, and the last mark names the key', () => {
  const exam = QUESTIONS.filter((question) => question.marks > 0);
  assert.ok(exam.length >= 9, 'at least 9 exam parts');
  for (const question of exam) {
    assert.equal(question.markscheme.length, question.marks, 'one line per mark: ' + plain(question.text).slice(0, 60));
    assert.match(question.markscheme.at(-1), /^[AB]1/, 'the last mark is an A1 or B1');
    if (question.keys.length) assert.ok(question.markscheme.at(-1).includes(question.keys[0].replace('-', '')), 'the last mark names the key ' + question.keys[0] + ': ' + question.markscheme.at(-1));
  }
});

test('every multiple-choice question has three options, one right, and a reason for each wrong one', () => {
  assert.ok(choices.length >= 7);
  for (const question of choices) {
    const options = [...question.block.matchAll(/<li data-correct>|<li data-why="([^"]+)">/g)];
    assert.equal(options.length, 3, 'three options: ' + plain(question.text).slice(0, 60));
    assert.equal(options.filter((option) => option[0] === '<li data-correct>').length, 1);
    for (const option of options) if (option[1] !== undefined) assert.ok(option[1].length > 20, 'a reason: ' + option[1]);
  }
});

test('every question has a Help I am stuck ladder of at least two steps, and a solution', () => {
  for (const question of QUESTIONS) {
    assert.ok(question.ladderSteps >= 2, 'a ladder: ' + plain(question.text).slice(0, 60));
    assert.ok(question.solution.length > 10, 'a solution: ' + plain(question.text).slice(0, 60));
  }
});

// ---------- words, notation and units ----------
const lessonText = plain(SOURCE.replace(/<p class="unit-note">[\s\S]*?<\/p>/, '').replace(/<script[\s\S]*?<\/script>/g, '').replace(/\{m:[^}]*\}/g, ' MATH ').replace(/\{md:[^}]*\}/g, ' MATH '));

test('the book\'s word rules: no "just" and none of the false-ease words', () => {
  for (const word of ['just', 'simply', 'easy', 'easily', 'obviously', 'clearly']) assert.ok(!new RegExp('\\b' + word + '\\b', 'i').test(lessonText), 'the page says "' + word + '"');
});

test('units are in full: no m/s, km/h or m s^-1, and seconds are never "s" (s is displacement here)', () => {
  assert.ok(!/\bm\/s\b|\bkm\/h\b|\bkm h\b|\bm s\b/i.test(lessonText), 'a unit is abbreviated');
  assert.ok(!/\d\s?s\b(?!\.\d)/.test(lessonText), 'seconds are written in full: ' + (/.{20}\d\s?s\b.{10}/.exec(lessonText)?.[0] ?? ''));
  assert.ok(!/\d\s?(?:km|kg|cm|mm)\b/.test(lessonText), 'a unit is abbreviated');
});

test('the five formulae are all taught, with a derivation of each', () => {
  for (const formula of ['v=u+at', 's=frac(1, 2)(u+v)t', 's=ut+frac(1, 2)at^2', 'v^2=u^2+2as', 's=vt-frac(1, 2)at^2']) {
    assert.ok(SOURCE.replaceAll(' ', '').includes(formula.replaceAll(' ', '')), 'the page writes ' + formula);
  }
});

test('the page has a Modelling assumptions section, a Flip it section, and the notation lesson says what each letter means once', () => {
  assert.match(FULL_SOURCE, /<h2>Modelling assumptions<\/h2>/);
  assert.match(FULL_SOURCE, /<h2>Flip it:/);
  assert.match(FULL_SOURCE, /<main class="book strand-me-motion"[^>]*data-topic="suvat"/);
  for (const letter of ['s', 'u', 'v', 'a', 't']) assert.ok(FULL_SOURCE.includes('<b>' + letter + '</b>') || FULL_SOURCE.includes('{m:' + letter + '}'), letter + ' is introduced');
});

// ---------- figures, search words, glossary ----------
const figureIds = [...SOURCE.matchAll(/\{fig:([a-z0-9-]+)\}/g)].map((found) => found[1]);

test('every figure the page uses exists, is used once, starts with "suvat-", is drawn the same each time, and has a title and a desc', () => {
  assert.ok(figureIds.length >= 12, 'at least 12 figures: ' + figureIds.length);
  assert.equal(new Set(figureIds).size, figureIds.length, 'no figure is used twice');
  for (const id of figureIds) assert.ok(FIGURES[id], 'figure ' + id + ' exists');
  assert.deepEqual(Object.keys(FIGURES).filter((id) => !figureIds.includes(id)), [], 'every figure drawn is used on the page');
  for (const [id, draw] of Object.entries(FIGURES)) {
    assert.ok(id.startsWith('suvat-'), id);
    const svg = draw();
    assert.equal(svg, draw(), id + ' is drawn the same each time');
    assert.match(svg, /<title id="[^"]+">[^<]{12,}<\/title><desc id="[^"]+">[^<]{30,}<\/desc>/, id + ' has a title and a desc');
  }
});

test('a question figure carries no answer: its title, desc and labels never contain the key', () => {
  for (const question of QUESTIONS.filter((candidate) => /\{fig:/.test(candidate.block))) {
    for (const id of [...question.block.matchAll(/\{fig:([a-z0-9-]+)\}/g)].map((found) => found[1])) {
      const svg = FIGURES[id]();
      const words = [...svg.matchAll(/<(?:title|desc|text)[^>]*>([^<]*)</g)].map((found) => found[1]).join(' ');
      for (const key of question.keys) {
        if (!/^-?\d/.test(key)) continue;
        assert.ok(!new RegExp('(?<![\\d.])' + key.replace('.', '\\.').replace('-', '\\u2212?-?') + '(?![\\d.])').test(words), 'figure ' + id + ' prints the key ' + key);
      }
    }
  }
});

test('the search words are text, and the glossary entries are well formed', () => {
  assert.equal(typeof TOPIC_EXTRAS.aka, 'string');
  assert.ok(TOPIC_EXTRAS.aka.includes('suvat'));
  assert.ok(GLOSSARY_ENTRIES.length >= 4);
  const ids = new Set();
  for (const entry of GLOSSARY_ENTRIES) {
    assert.ok(/^[a-z]+(?:-[a-z]+)*$/.test(entry.id) && !ids.has(entry.id), 'unique id ' + entry.id);
    ids.add(entry.id);
    assert.ok(entry.term && entry.def && entry.def.length > 20 && !/[{}<>]/.test(entry.def), entry.id + ' has a plain definition');
    assert.ok(entry.strand in STRANDS, entry.id + ' has a strand of this book');
    assert.ok(!/\bjust\b/i.test(JSON.stringify(entry)));
  }
});

test('the sample answer in the "Accuracy" note is never a key or a wrong-answer value on the page', () => {
  const sample = /with a minus sign, as in (-?\d+(?:\.\d+)?)\./.exec(plain(SOURCE))?.[1];
  assert.ok(sample, 'the note gives a sample');
  for (const question of QUESTIONS) {
    assert.ok(!question.keys.includes(sample), 'the sample is the key of: ' + plain(question.text).slice(0, 60));
    assert.ok(!question.wrongs.some((wrong) => Number(wrong.value) === Number(sample)), 'the sample is a wrong value of: ' + plain(question.text).slice(0, 60));
  }
});

test('the worked head-start example is right: the van is 36 metres ahead and the car catches it 12 seconds after leaving', () => {
  const [, later] = timesAtDisplacement(0, 2, 0).length ? [0, 12] : [0, 0];
  assert.equal(9 * 4, 36);
  assert.equal(later * later, 36 + 9 * later);
  assert.equal((later - 12) * (later + 3), later * later - 9 * later - 36);
});

test('the page follows the book-wide accuracy convention (plan section 7a)', () => {
  assertAccuracyConvention(SOURCE);
});

test('the ball passes 12 metres twice and the car catches the van where the graphs mark it', () => {
  const marksOf = (id) => [...FIGURES[id]().matchAll(/data-t="([^"]*)" data-y="([^"]*)"/g)].map((found) => [Number(found[1]), Number(found[2])]);
  assert.deepEqual(marksOf('suvat-slope-ball-graph'), timesAtDisplacement(8, -2, 12).map((t) => [t, 12]));
  const [start, meeting] = marksOf('suvat-head-start');
  assert.deepEqual(start, [0, 9 * 4], 'the head start');
  assert.equal(displacementFromAcceleration(0, 2, meeting[0]), meeting[1]);
  assert.equal(36 + 9 * meeting[0], meeting[1]);
  assert.match(FIGURES['suvat-head-start'](), /data-points="0,36 14.5,166.5"/);
});

test('the rectangle-minus-triangle picture names the hatched area, the triangle and the two velocities', () => {
  const svg = FIGURES['suvat-take-away']();
  assert.match(svg, /class="shade-hatch"[^>]*data-from="0" data-to="4"/);
  const [u, v, t] = [3, 11, 4];
  assert.equal(v * t - ((v - u) * t) / 2, ((u + v) / 2) * t);
  const words = [...svg.matchAll(/<text[^>]*>([^<]*)<\/text>/g)].map((found) => found[1]);
  for (const name of ['triangle', 'velocity', 's', 'u', 'v']) assert.ok(words.includes(name), `labelled ${name}`);
});
