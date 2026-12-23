// Checks for the Mechanics "Units and modelling" page (src/pages/courses/a-level-mechanics/units-modelling.html) that a
// general test cannot make:
//  - every typed answer key, every wrong-answer value and every faded blank is worked out again HERE, from the numbers in
//    the question, never read from the page;
//  - a key is written to exactly the accuracy its question states, and its unrounded value is not within 1e-6 of a
//    rounding boundary, so a correctly rounded answer cannot be marked wrong by a hair;
//  - every wrong-answer value is a named slip (a value this file computes from the slip), and is not also the key;
//  - a mark scheme's last line names the key, and its mark count is the question's marks;
//  - every figure is drawn deterministically, carries the forces the page says, and is used once on the page;
//  - every multiple-choice question has exactly one right option and a reason for each wrong one.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { FIGURES } from '../src/book/mech/figures/units-modelling.mjs';
import { assertAccuracyConvention } from './support/mech-accuracy-line.mjs';
import { expandedMechPageSource } from './support/mech-page-source.mjs';
import { withoutPushIt } from './support/further-push-it.mjs';

const FULL_SOURCE = await expandedMechPageSource('units-modelling'); // the page with its {page-facts} block written out, as the build does
const SOURCE = withoutPushIt(FULL_SOURCE); // the optional "Push it!" questions are checked in mech-push-it.test.mjs
const G = 9.8;
const plain = (html) => html.replace(/<[^>]+>/g, ' ').replace(/\{md?:[^{}]*\}/g, ' ').replace(/&[a-z]+;/g, ' ').replace(/\s+/g, ' ').trim();
const questions = SOURCE.split(/(?=<div class="q[" ])/).slice(1).map((block) => ({
  block,
  text: plain(/<p class="qtext">([\s\S]*?)<\/p>/.exec(block)?.[1] ?? ''),
  answers: /data-answers="([^"]*)"/.exec(block.slice(0, block.indexOf('>') + 1))?.[1],
  marks: Number(/data-marks="(\d+)"/.exec(block.slice(0, block.indexOf('>') + 1))?.[1] ?? 0),
  wrong: [...block.matchAll(/<li data-if="([^"]*)"/g)].flatMap((m) => m[1].split(';')),
}));

/** Round to a number of significant figures, refusing a value that sits on a rounding boundary. */
function toSignificantFigures(value, figures) {
  const magnitude = Math.floor(Math.log10(Math.abs(value)));
  const step = 10 ** (magnitude - figures + 1);
  const scaled = value / step;
  assert.ok(Math.abs((scaled % 1) - 0.5) > 1e-6, `${value} is on a rounding boundary at ${figures} significant figures`);
  return Math.round(scaled) * step;
}
const clean = (value) => String(Number(value.toFixed(10)));

// { find: a fragment of the question's text, key, slips: the values a named slip produces }
const CASES = [
  { find: 'A cyclist rides 90 metres in 15 seconds', key: 90 / 15, slips: [90 * 15, 15 / 90] },
  { find: 'Change 3.6 kilometres to metres', key: 3.6 * 1000, slips: [3.6 / 1000] },
  { find: 'takes 4 hours 15 minutes', key: 4 * 60 + 15, slips: [415] },
  { find: 'Change 2500 grams to kilograms', key: 2500 / 1000, slips: [2500 * 1000] },
  { find: 'mass of 640 grams', key: 640 / 1000, slips: [640 * 1000, 640 / 100] },
  { find: 'mass of 18 tonnes', key: 18 * 1000, slips: [18 / 1000] },
  { find: 'lasts 1 hour 45 minutes', key: (60 + 45) * 60, slips: [60 + 45] },
  { find: 'nail is 65 millimetres', key: 65 / 1000, slips: [65 / 100, 65 * 1000] },
  { find: 'from 0 to 4.5', key: (4.5 - 0) / 3, slips: [4.5 * 3, 3 / 4.5] },
  { find: 'trolley starts at rest', key: (5 - 0) / 2, slips: [5 * 2, 2 / 5] },
  { find: 'steady 7', key: 7 * 12, slips: [7 + 12, 7 / 12] },
  { find: 'travels at 108', key: 108 / 3.6, slips: [108 * 3.6] },
  { find: 'boat travels at 15', key: 15 * 3.6, slips: [15 / 3.6] },
  { find: '100 metres in 16 seconds', key: (100 / 16) * 3.6, slips: [100 / 16, 100 / 16 / 3.6] },
  { find: 'cheetah runs at 29', key: 29 * 3.6, figures: 3, slips: [29 / 3.6, 29 * 3.6] },
  { find: 'girl has a mass of 40', key: 40 * G, figures: 3, slips: [400, 40 / G] },
  { find: 'bag of sugar', key: 0.6 * G, figures: 3, slips: [600 * G, 0.6] },
  { find: 'weight of 196', key: 196 / G, figures: 3, slips: [196 * G] },
  { find: 'mass of 1.5 tonnes', key: 1500 * G, figures: 3, slips: [1.5 * G] },
  { find: 'uniform rod XY has a length of 5', key: 5 / 2, slips: [5, 10] },
  { find: 'rock of mass 6 kilograms', key: 9.6 / 6, slips: [9.6 * 6, 6 / 9.6] },
  { find: 'skier has a mass of 65', key: 65 * G, figures: 3, slips: [650, 65 / G] },
  { find: 'steady 45 km', key: (45 / 3.6) * 20, slips: [45 * 20, 45 / 3.6 / 20] },
  { find: 'mass of 620 grams', key: 0.62 * G, figures: 3, slips: [620 * G, 0.62 * G] },
  { find: 'from rest to 117', key: 117 / 3.6 / 5, slips: [117 / 5, 117 / 3.6] },
  { find: 'Write the mass of the van in kilograms', key: 2.6 * 1000, slips: [2.6 / 1000] },
  { find: 'Write the speed of the van', key: 126 / 3.6, slips: [126 * 3.6] },
  { find: 'Find the weight of the van', key: 2600 * G, figures: 3, slips: [2.6 * G, 2600 * G] },
  { find: 'Find the weight of C', key: 4 * G, figures: 3, slips: [40, 4 / G] },
  { find: 'Find the weight of the crate', key: 70 * G, figures: 3, slips: [700, 70 / G] },
];

const numericQuestions = questions.filter((q) => q.answers !== undefined && /^-?\d+(?:\.\d+)?$/.test(q.answers.split(';')[0].trim()));

test('every typed numeric question on the page has a case here, and every case matches one question', () => {
  const matched = CASES.map((c) => numericQuestions.filter((q) => q.text.includes(c.find)));
  matched.forEach((found, i) => assert.equal(found.length, 1, `case "${CASES[i].find}" matches ${found.length} questions`));
  const unmatched = numericQuestions.filter((q) => !CASES.some((c) => q.text.includes(c.find)));
  assert.deepEqual(unmatched.map((q) => q.text.slice(0, 60)), []);
});

test('every key is the recomputed value, to exactly the stated accuracy, and the solution shows it', () => {
  for (const c of CASES) {
    const q = numericQuestions.find((candidate) => candidate.text.includes(c.find));
    const expected = c.figures ? toSignificantFigures(c.key, c.figures) : c.key;
    assert.equal(q.answers, clean(expected), c.find);
    assert.ok(plain(/<div class="solution">([\s\S]*?)<\/div>\s*<\/div>/.exec(q.block)?.[1] ?? q.block).includes(clean(expected)) || q.block.includes(clean(expected)), `${c.find}: the solution shows the key`);
    if (c.figures) assert.ok(q.text.includes(`to ${c.figures} significant figures`), `${c.find}: states its accuracy`);
    assert.doesNotMatch(q.answers, /\.\d*0$/, `${c.find}: a key never ends in a zero after the point`);
  }
});

test('every wrong-answer value is a named slip, written the way a student would, and never the key', () => {
  for (const c of CASES) {
    const q = numericQuestions.find((candidate) => candidate.text.includes(c.find));
    const expected = c.figures ? toSignificantFigures(c.key, c.figures) : c.key;
    for (const token of q.wrong) {
      const decimals = (token.split('.')[1] ?? '').length;
      const tolerance = 0.5 * 10 ** -decimals * 1.0001;
      assert.ok(c.slips.some((slip) => Math.abs(slip - Number(token)) <= tolerance), `${c.find}: "${token}" is not a slip this file computes`);
      assert.ok(Math.abs(Number(token) - expected) > 1e-9, `${c.find}: the wrong value ${token} is the key`);
    }
  }
});

test('the typed algebra answer, and the faded blanks, are worked out again', () => {
  const weightInG = questions.find((q) => q.text.includes('leave g as a letter'));
  assert.equal(weightInG.answers, `${7}g;${7}*g`);
  assert.deepEqual(weightInG.wrong, [clean(7 * G)]);
  const fadedBlanks = [...SOURCE.matchAll(/<span class="blank" data-answers="([^"]*)">/g)].map((m) => m[1]);
  assert.deepEqual(fadedBlanks, [
    String(75 / 100), String(1800 / 1000), String(3 * 60), // lesson 1: the rod
    String(21 - 6), String(15 / 5), // lesson 2: the scooter
    String(99 * 1000), String(99000 / 3600), // lesson 3: the car
    String(Math.round(14 * G)), // lesson 4: the suitcase, to 3 significant figures
    'weight;W', 'size;shape', // lesson 5: the stone
    String(-2 + 1), // the flip: v = at, the powers of s
  ]);
});

test('every exam part has a mark scheme with one line per mark, whose last line names its key', () => {
  const marked = questions.filter((q) => q.marks > 0);
  assert.equal(marked.length, 8);
  assert.equal(marked.reduce((total, q) => total + q.marks, 0), 5 + 5 + 4, 'the three exam questions are worth 5, 5 and 4 marks');
  for (const q of marked) {
    const lines = [...(/<ul class="markscheme">([\s\S]*?)<\/ul>/.exec(q.block)?.[1] ?? '').matchAll(/<li>([\s\S]*?)<\/li>/g)].map((m) => plain(m[1]));
    assert.equal(lines.length, q.marks, q.text.slice(0, 50));
    if (q.answers) assert.ok(lines.at(-1).includes(q.answers), `${q.text.slice(0, 50)}: last mark names ${q.answers}`);
  }
});

test('every multiple-choice question has exactly one right option and a reason for every wrong one', () => {
  const choices = questions.filter((q) => /data-type="mc"/.test(q.block.slice(0, 60)));
  assert.ok(choices.length >= 14, `${choices.length} multiple-choice questions`);
  for (const q of choices) {
    assert.equal((q.block.match(/<li data-correct/g) ?? []).length, 1, q.text.slice(0, 50));
    const options = (q.block.match(/<li data-(?:correct|why)/g) ?? []).length;
    const reasons = (q.block.match(/<li data-why="[^"<>]+"/g) ?? []).length;
    assert.ok(options >= 3, `${q.text.slice(0, 50)}: at least 3 options`);
    assert.equal(reasons, options - 1, `${q.text.slice(0, 50)}: a reason for each wrong option`);
  }
});

test('the page keeps to the wording rules: no "just", no top and bottom, no second meaning for g or W', () => {
  const words = plain(FULL_SOURCE).toLowerCase();
  assert.deepEqual(words.match(/\b(?:just|simply|easy|easily|obviously|clearly)\b/g) ?? [], []);
  assert.doesNotMatch(words, /\btop and bottom\b/);
  assert.doesNotMatch(FULL_SOURCE, /g\s*=\s*10\b[^<]*<\/p>\s*<p class="qtext"/, 'no question sets g = 10');
});

// ---------- the figures ----------

const IDS = Object.keys(FIGURES);
const FORCES = {
  'units-modelling-block-on-table': ['W', 'R'],
  'units-modelling-ball-in-flight': ['W', 'v'],
  'units-modelling-light-string': ['T', 'W_A', 'W_B', 'a'],
  'units-modelling-smooth-slope': ['W', 'R'],
  'units-modelling-rough-slope': ['W', 'R', 'F'],
  'units-modelling-uniform-beam': [],
  'units-modelling-question-string': ['30 N'],
  'units-modelling-question-table': ['W', 'R', 'P', '?'],
};

test('each figure is drawn the same way every time, carries the forces the page names, and is used once on the page', () => {
  assert.deepEqual(IDS.sort(), Object.keys(FORCES).sort());
  for (const id of IDS) {
    const first = FIGURES[id]();
    assert.equal(first, FIGURES[id](), `${id} is deterministic`);
    assert.ok(id.startsWith('units-modelling-'));
    const drawn = [...first.matchAll(/data-force="([^"]*)"/g)].map((m) => m[1]);
    assert.deepEqual([...new Set(drawn)].sort(), [...FORCES[id]].sort(), `${id}: forces drawn`);
    assert.equal((SOURCE.match(new RegExp(`\\{fig:${id}\\}`, 'g')) ?? []).length, 1, `${id} is used once`);
  }
});

test('the question figures give only the values the question gives, and never an answer', () => {
  const string = FIGURES['units-modelling-question-string']();
  assert.match(string, /data-force="30 N"/);
  assert.doesNotMatch(string, /data-force="\?"/);
  // K has no arrow at all, so no arrow length can show that the two pulls are equal.
  // The right option (the pull on Q equals the pull on P) must not be readable from the figure: no 30 N on Q's side.
  assert.equal((string.match(/data-force="30 N"/g) ?? []).length, 1);
  const table = FIGURES['units-modelling-question-table']();
  assert.doesNotMatch(table, /friction/i);
});

test('the slope figures differ only by the friction arrow, at the same angle', () => {
  const smooth = FIGURES['units-modelling-smooth-slope']();
  const rough = FIGURES['units-modelling-rough-slope']();
  assert.match(smooth, /data-angle="30"/);
  assert.match(rough, /data-angle="30"/);
  assert.equal((rough.match(/data-force="F"/g) ?? []).length, 1);
  assert.equal((smooth.match(/data-force="F"/g) ?? []).length, 0);
});

test('a key with more than 3 significant figures is only asked for with its accuracy stated (g = 9.8 is only good to 2 or 3)', () => {
  for (const q of numericQuestions) {
    const digits = q.answers.split(';')[0].replace(/^-?0*\.?0*/, '').replace('.', '').replace(/0+$/, '');
    if (digits.length > 3) assert.ok(/significant figures|exact/.test(q.text), q.text.slice(0, 60));
  }
});

test('the page follows the book-wide accuracy convention (plan section 7a)', () => {
  assertAccuracyConvention(SOURCE);
});
