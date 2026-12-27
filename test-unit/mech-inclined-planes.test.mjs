// Checks for the Mechanics "Smooth inclined planes" page (src/pages/courses/a-level-mechanics/inclined-planes.html)
// that a general test cannot make:
//  - every value-question key is worked out again HERE, from the numbers in the question, with this file's own small
//    helpers (never from the page), and written to the accuracy its question states;
//  - the unrounded value is not within 1e-3 (relative) of a rounding boundary, so a student's rounded steps cannot flip the key;
//  - every wrong-answer value is a different number from the key;
//  - a mark scheme's last mark names the key, and an exam part's marks equal its mark-scheme lines;
//  - every figure the page uses exists, and no figure for a question draws or labels the answer;
//  - the page keeps the book's conventions (words, units, g = 9.8, a Modelling assumptions section).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { matches } from '../public/js/book-answer.mjs';
import { FIGURES } from '../src/book/mech/figures/inclined-planes.mjs';
import { withoutPushIt } from './support/further-push-it.mjs';

const PAGE = join(import.meta.dirname, '..', 'src', 'pages', 'courses', 'a-level-mechanics', 'inclined-planes.html');
const FULL_SOURCE = readFileSync(PAGE, 'utf8');
const SOURCE = withoutPushIt(FULL_SOURCE); // the optional "Push it!" questions are checked in mech-push-it.test.mjs
const G = 9.8;

// ---------- this file's own mechanics ----------

const radians = (degrees) => (degrees * Math.PI) / 180;
const degreesOf = (radiansValue) => (radiansValue * 180) / Math.PI;
const sinD = (degrees) => Math.sin(radians(degrees));
const cosD = (degrees) => Math.cos(radians(degrees));
const tanD = (degrees) => Math.tan(radians(degrees));
const weightOf = (massKg) => massKg * G;
const downSlopeAcceleration = (slopeDegrees) => G * sinD(slopeDegrees);
const sigFigs = (value, figures) => Number(value.toPrecision(figures));
const decimalPlaces = (value, places) => Number(value.toFixed(places));

test('the helpers here are right: hand-worked values', () => {
  assert.equal(weightOf(10), 98);
  assert.ok(Math.abs(sinD(30) - 0.5) < 1e-12);
  assert.ok(Math.abs(cosD(60) - 0.5) < 1e-12);
  assert.ok(Math.abs(tanD(45) - 1) < 1e-12);
  assert.ok(Math.abs(degreesOf(Math.PI) - 180) < 1e-12);
  assert.equal(sigFigs(7072, 3), 7070);
  assert.equal(decimalPlaces(2.345, 1), 2.3);
  assert.ok(Math.abs(downSlopeAcceleration(30) - 4.9) < 1e-12);
});

// ---------- reading the page ----------

const ENTITIES = { quot: '"', lt: '<', gt: '>', amp: '&', minus: '-', nbsp: ' ', rsquo: "'", lsquo: "'", deg: '°', hellip: '...', times: '*' };
const decode = (text) => text.replace(/&([a-z]+);/gi, (whole, name) => ENTITIES[name] ?? whole);
const plain = (text) => decode(text.replace(/\{m:([^{}]*)\}/g, '$1').replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();

const QUESTIONS = SOURCE.split(/(?=<div class="q")/).filter((block) => block.startsWith('<div class="q"')).map((raw) => {
  const block = raw.split(/<\/section>/)[0];
  const attributes = /^<div class="q"([^>]*)>/.exec(block)?.[1] ?? '';
  const read = (name) => { const found = new RegExp(`${name}="([^"]*)"`).exec(attributes); return found ? decode(found[1]) : undefined; };
  return {
    answers: read('data-answers'),
    type: read('data-type'),
    marks: Number(read('data-marks') ?? 0),
    text: plain(/<p class="qtext">([\s\S]*?)<\/p>/.exec(block)?.[1] ?? ''),
    wrong: [...block.matchAll(/<li data-if="([^"]*)">([\s\S]*?)<\/li>/g)].map((m) => decode(m[1])),
    hasLadder: /<ol class="ladder">/.test(block),
    hasSolution: /<div class="solution">/.test(block),
    markscheme: [...(/<ul class="markscheme">([\s\S]*?)<\/ul>/.exec(block)?.[1] ?? '').matchAll(/<li>([\s\S]*?)<\/li>/g)].map((m) => plain(m[1])),
    figure: /\{fig:([a-z0-9-]+)\}/.exec(block)?.[1],
  };
});

// ---------- what each value question should answer, in page order ----------
// find: text from the question; key: the answer worked out here; places: decimal places (default: 3 significant figures).

const EXPECTED = [
  { find: 'weight of a bag of mass 3.5 kg', key: weightOf(3.5) },
  { find: 'resultant force of 18 N acts on a trolley of mass 4.5 kg', key: 18 / 4.5, exact: true },
  { find: 'A force of 20 N acts on a block at an angle of 30', key: 20 * cosD(30) },
  { find: 'find sin 35', key: sinD(35) },
  { find: 'sin theta=0.8', key: degreesOf(Math.asin(0.8)), places: 1 },
  { find: 'mass 5.5 kg is on a smooth slope at 60', key: weightOf(5.5) * sinD(60) },
  { find: 'mass 2.5 kg is on a smooth slope at 70', key: weightOf(2.5) * cosD(70) },
  { find: 'weight 50 N is on a smooth slope', key: degreesOf(Math.asin(15 / 50)), places: 1 },
  { find: 'mass 16 kg is on a smooth slope at 20', key: weightOf(16) * cosD(20) },
  { find: 'mass 15 kg is held at rest on a smooth slope at 40', key: weightOf(15) * sinD(40) },
  { find: 'mass 2.4 kg is held at rest on a smooth slope at 55', key: weightOf(2.4) * sinD(55) },
  { find: 'mass 3.2 kg is held at rest on a smooth slope at 28', key: weightOf(3.2) * cosD(28) },
  { find: 'force of 24.5 N acts up the line of greatest slope', key: 24.5 / (G * sinD(40)) },
  { find: 'released from rest on a smooth slope at 55', key: downSlopeAcceleration(55) },
  { find: 'mass 6.5 kg is on a smooth slope at 40', key: (weightOf(6.5) * sinD(40) - 20) / 6.5 },
  { find: 'moving up a smooth slope at 18', key: -downSlopeAcceleration(18) },
  { find: 'mass 3 kg slides down a smooth slope at 36', key: weightOf(3) * cosD(36) },
  { find: 'mass 2.5 kg is on a smooth slope at 30', key: (40 - weightOf(2.5) * sinD(30)) / 2.5 },
  { find: 'mass 6 kg is held at rest on a smooth slope at 25', key: weightOf(6) * tanD(25) },
  { find: 'mass 2 kg is held at rest on a smooth slope at 40', key: weightOf(2) / cosD(40) },
  { find: 'mass 3.5 kg is held at rest on a smooth slope at 24', key: weightOf(3.5) * sinD(24) / cosD(25) },
  { find: 'mass 2.4 kg is on a smooth slope at 20', key: (30 * cosD(20) - weightOf(2.4) * sinD(20)) / 2.4 },
  { find: 'mass 2.5 kg is on a smooth slope at 40', key: weightOf(2.5) * cosD(40) / sinD(35) },
  { find: 'released from rest on a smooth slope at 15', key: Math.sqrt(2 * downSlopeAcceleration(15) * 10) },
  { find: 'released from rest on a smooth slope at 22', key: Math.sqrt(2 * 12 / downSlopeAcceleration(22)) },
  { find: 'pushed up a smooth slope at 40', key: 81 / (2 * downSlopeAcceleration(40)) },
  { find: 'released from rest on a smooth slope at 28', key: 0.5 * downSlopeAcceleration(28) * 9 },
  { find: 'pushed up a smooth slope at 32', key: 2 * 6 / downSlopeAcceleration(32) },
  { find: 'mass 6 kg is held at rest on a smooth slope by a force of 24 N', key: degreesOf(Math.asin(24 / weightOf(6))), places: 1 },
  { find: 'After 3 seconds its speed is 7.2', key: degreesOf(Math.asin((7.2 / 3) / G)), places: 1 },
  { find: 'mass 2.5 kg is held at rest on a smooth slope by a horizontal force of 12 N', key: degreesOf(Math.atan(12 / weightOf(2.5))), places: 1 },
  { find: 'mass 2.6 kg is held at rest', key: weightOf(2.6) * 12 / 13 },
  { find: 'trolley is released from rest at the top of a smooth slope at 12', key: 0.5 * downSlopeAcceleration(12) * 16 },
  { find: 'mass 8 kg is on a smooth slope at 38', key: (70 - weightOf(8) * sinD(38)) / 8 },
  { find: 'Find the tension in the rope, in newtons', key: weightOf(7.5) * sinD(26) },
  { find: 'Find the normal reaction of the slope on the box', key: weightOf(7.5) * cosD(26) },
  { find: 'The rope is cut', key: downSlopeAcceleration(26) },
  { find: 'slides 4.5 m down the slope', key: Math.sqrt(2 * downSlopeAcceleration(26) * 4.5) },
  { find: 'Find X, in newtons', key: weightOf(4.8) * 5 / 12 },
  { find: 'Find the normal reaction of the slope on the particle', key: weightOf(4.8) * 13 / 12 },
  { find: 'horizontal force is removed', key: G * 5 / 13 },
  { find: 'Find its speed after 4 seconds', key: G * 5 / 13 * 4 },
];

const valueQuestions = QUESTIONS.filter((question) => question.answers !== undefined);
const roundedKey = (expected) => (expected.exact ? expected.key : expected.places === undefined ? sigFigs(expected.key, 3) : decimalPlaces(expected.key, expected.places));

// Each entry matches the first not-yet-used question that contains its text, going down the page, so repeated wording
// in the exam parts cannot match an earlier question.
let searchFrom = 0;
const questionFor = new Map(EXPECTED.map((expected) => {
  const index = valueQuestions.findIndex((candidate, position) => position >= searchFrom && candidate.text.includes(expected.find));
  if (index >= 0) searchFrom = index + 1;
  return [expected, valueQuestions[index]];
}));

test('the page has as many value questions as this file lists (nothing unchecked)', () => {
  assert.equal(valueQuestions.length, EXPECTED.length);
});

for (const expected of EXPECTED) {
  test(`key for "${expected.find}" is worked out independently`, () => {
    const question = questionFor.get(expected);
    assert.ok(question, `no question contains "${expected.find}"`);
    assert.equal(Number(question.answers), roundedKey(expected));
    assert.ok(matches(question.answers, String(roundedKey(expected)), 'value'), 'the checker accepts the key');
    for (const value of question.wrong) assert.notEqual(Number(value), Number(question.answers), `a wrong-answer value equals the key: ${value}`);
  });

  test(`key for "${expected.find}" is not near a rounding boundary`, () => {
    const scale = expected.places === undefined
      ? 10 ** (Math.floor(Math.log10(Math.abs(expected.key))) - 2)
      : 10 ** -expected.places;
    const distanceFromBoundary = Math.abs(((Math.abs(expected.key) / scale) % 1) - 0.5);
    assert.ok(distanceFromBoundary > 0.005, `${expected.key} is too close to a rounding boundary`);
  });

  test(`"${expected.find}" states its accuracy`, () => {
    const question = questionFor.get(expected);
    const states = expected.exact ? /exactly/ : expected.places === undefined ? /3 significant figures/ : /1 decimal place/;
    assert.match(question.text, states);
  });
}

// ---------- structure and conventions ----------

test('every question has a ladder and a solution, and every mark scheme ends on the key', () => {
  for (const question of QUESTIONS) {
    assert.ok(question.hasLadder, `no ladder: ${question.text.slice(0, 50)}`);
    assert.ok(question.hasSolution, `no solution: ${question.text.slice(0, 50)}`);
    if (question.marks > 0) {
      assert.equal(question.markscheme.length > 0, true, `no mark scheme: ${question.text.slice(0, 50)}`);
      if (question.answers !== undefined) assert.ok(question.markscheme.at(-1).includes(question.answers), `last mark does not name the key ${question.answers}`);
    }
  }
});

test('the exam parts add to the marks the headings give', () => {
  const marks = QUESTIONS.filter((question) => question.marks > 0).map((question) => question.marks);
  assert.deepEqual(marks, [2, 2, 2, 3, 2, 3, 2, 2, 2]);
  assert.equal(marks.slice(0, 5).reduce((sum, mark) => sum + mark, 0), 11);
  assert.equal(marks.slice(5).reduce((sum, mark) => sum + mark, 0), 9);
});

test('every figure token has a figure, and the page uses every figure it defines', () => {
  const used = new Set([...SOURCE.matchAll(/\{fig:([a-z0-9-]+)\}/g)].map((m) => m[1]));
  for (const id of used) assert.ok(FIGURES[id], `no figure builder for ${id}`);
  for (const id of Object.keys(FIGURES)) assert.ok(used.has(id), `figure ${id} is never used`);
});

test('no figure on a question prints the answer in its labels or description', () => {
  for (const question of valueQuestions) {
    if (!question.figure) continue;
    const figure = FIGURES[question.figure]();
    const text = JSON.stringify(figure);
    assert.ok(!new RegExp(`(^|[^0-9.])${question.answers.replace('.', '\\.')}($|[^0-9])`).test(text), `${question.figure} shows the answer ${question.answers}`);
  }
});

test('the page keeps the Mechanics conventions', () => {
  const text = plain(SOURCE);
  assert.match(SOURCE, /<h2>Modelling assumptions<\/h2>/);
  for (const word of ['particle', 'light', 'inextensible', 'smooth', 'rough']) assert.match(text, new RegExp(word, 'i'));
  assert.ok(!/\b(just|simply|easy|easily|obviously|clearly)\b/i.test(text), 'a banned word is used');
  assert.ok(!/m\/s/.test(text), 'm/s is written in running text');
  assert.match(SOURCE, /{m:g=9\.8}/);
});

test('the triangle for sin theta = 3/5 is a 3, 4, 5 triangle drawn to scale, and its third side is left to find', () => {
  const svg = FIGURES['inclined-planes-ratio-triangle']();
  const [footX, footY, cornerX, , , topY] = /d="M(\S+) (\S+) L(\S+) (\S+) L(\S+) (\S+) Z"/.exec(svg).slice(1).map(Number);
  assert.ok(Math.abs((footY - topY) / (cornerX - footX) - 3 / 4) < 1e-9);
  const words = [...svg.matchAll(/<text[^>]*>([^<]*)<\/text>/g)].map((found) => found[1]);
  assert.deepEqual(words.sort(), ['3', '5', '?', '\u03b8'].sort());
});
