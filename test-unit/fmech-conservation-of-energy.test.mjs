// The Potential energy and conservation of energy topic page (src/pages/courses/further-mechanics/conservation-of-energy.html):
// every answer key, every wrong-answer value, every faded blank and the numbers printed in the teaching text are
// recomputed here, from the numbers in each question, by formula (not read back from the page's own generator), and the
// page's figures are read back from their data.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { FIGURES, PENDULUM, HELD_POT, LEDGE_HEIGHT } from '../src/book/fmech/figures/conservation-of-energy.mjs';
import { drawnArrow, drawnPolygon } from '../test/support/fmech-drawn-marks.mjs';
import { TOPIC_EXTRAS } from '../src/book/fmech/topics/conservation-of-energy.mjs';
import { GLOSSARY_ENTRIES } from '../src/book/fmech/glossary/conservation-of-energy.mjs';
import { withoutPushIt } from './support/further-push-it.mjs';

const fullPage = readFileSync(join(import.meta.dirname, '..', 'src', 'pages', 'courses', 'further-mechanics', 'conservation-of-energy.html'), 'utf8');
const page = withoutPushIt(fullPage); // the optional "Push it!" questions are checked in fmech-push-it.test.mjs

// ---- independent formulae -------------------------------------------------------------------------------------
const G = 9.8;
/** An exact value written as the page writes it (no floating point dust). */
const exactText = (value) => String(Number(value.toFixed(9)));
const threeSignificantFigures = (value) => String(Number(value.toPrecision(3)));
const radians = (degrees) => (degrees * Math.PI) / 180;
const sine = (degrees) => Math.sin(radians(degrees));
const cosine = (degrees) => Math.cos(radians(degrees));
const potentialEnergy = (mass, height) => mass * G * height;
const kineticEnergy = (mass, speed) => 0.5 * mass * speed ** 2;
/** the speed after falling a height from a starting speed, with only the weight doing work */
const speedAfterFall = (startSpeed, fall) => Math.sqrt(startSpeed ** 2 + 2 * G * fall);
const speedFromEnergy = (mass, energy) => Math.sqrt((2 * energy) / mass);
const fourSignificant = (value) => String(Number(value.toPrecision(4)));
const sig = threeSignificantFigures;
const fiveSignificant = (value) => String(Number(value.toPrecision(5)));
/** a key to 3 significant figures, written the way the page must write it: 49.0 and 9.80 keep their zeros, 5390 and 28400 are whole numbers */
const threeSignificantKey = (value) => { const text = value.toPrecision(3); return text.includes('e') ? String(Number(text)) : text; };

const questions = page.split(/(?=<div class="q[" ])/).slice(1).map((block) => {
  const opening = block.slice(0, block.indexOf('>') + 1);
  const answers = /data-answers="([^"]*)"/.exec(opening)?.[1];
  return {
    block,
    opening,
    text: /<p class="qtext">([\s\S]*?)<\/p>/.exec(block)[1].replace(/\{m:|\}/g, ''),
    keys: answers === undefined ? null : answers.split(';'),
    wrongs: [...block.matchAll(/data-if="([^"]*)"/g)].flatMap((m) => m[1].split(';')),
    markscheme: [...(/<ul class="markscheme">([\s\S]*?)<\/ul>/.exec(block)?.[1] ?? '').matchAll(/<li>([\s\S]*?)<\/li>/g)].map((m) => m[1]),
    solution: /<div class="solution">([\s\S]*?)<\/div>\s*<\/div>/.exec(block)?.[1] ?? '',
  };
});
const typed = questions.filter((q) => q.keys !== null);

/** sig: the key is rounded to 3 significant figures; otherwise it is exact. wrongs are written as the page writes them. */
const CASES = [
  // warm-up
  { q: 'Find the weight of a body of mass 4 kilograms', keys: [4 * G], sig: true, wrongs: [4] },
  { q: 'kinetic energy of a body of mass 3 kilograms moving at 4', keys: [kineticEnergy(3, 4)], wrongs: [0.5 * 3 * 4, 3 * 4 ** 2] },
  { q: 'at rest on a smooth horizontal surface. A horizontal force of 5 newtons', keys: [speedFromEnergy(2, 5 * 4)], sig: true, wrongs: [5 * 4] },
  { q: 'Work out 12 sin(30deg)', keys: [12 * sine(30)], wrongs: ['10.4', '10.39'] },
  // lesson 1
  { q: 'A tray of mass 0.8 kilograms', keys: [potentialEnergy(0.8, 1.5)], sig: true, wrongs: [0.8 * 1.5] },
  { q: 'diver of mass 55 kilograms stands on a platform', keys: [potentialEnergy(55, 10)], sig: true, wrongs: [55 * 10] },
  { q: 'window cleaner', keys: [potentialEnergy(4, 11 - 3)], sig: true, wrongs: [sig(potentialEnergy(4, 11))] },
  { q: 'parachutist of mass 70 kilograms', keys: [potentialEnergy(70, 500 - 800)], sig: true, wrongs: [sig(potentialEnergy(70, 800 - 500))] },
  // lesson 2
  { q: 'pot of paint of mass 2.5 kilograms', keys: [potentialEnergy(2.5, 6 - 4)], sig: true, wrongs: [sig(potentialEnergy(2.5, 6))] },
  { q: 'ski lift cabin', keys: [potentialEnergy(800, -180)], sig: true, wrongs: [sig(potentialEnergy(800, 180))] },
  { q: 'parcel of mass 4 kilograms is moved', keys: [potentialEnergy(4, 2.1 - 0.9)], sig: true, wrongs: [sig(potentialEnergy(4, 2.1))] },
  { q: 'cyclist and her bicycle have a total mass of 85', keys: [potentialEnergy(85, 195 - 120)], sig: true, wrongs: [sig(potentialEnergy(85, 195))] },
  // lesson 3
  { q: 'stone is thrown vertically upwards at 15', keys: [15 ** 2 / (2 * G)], sig: true, wrongs: [sig(15 ** 2 / G)] },
  { q: 'bolt falls from rest', keys: [speedAfterFall(0, 45)], sig: true, wrongs: [2 * G * 45] },
  { q: 'diver of mass 60 kilograms leaves a board', keys: [speedAfterFall(2, 3)], sig: true, wrongs: [sig(speedAfterFall(0, 3))] },
  { q: 'beanbag of mass 0.4 kilograms', keys: [kineticEnergy(0.4, 10) - potentialEnergy(0.4, 3)], sig: true, wrongs: [sig(potentialEnergy(0.4, 3)), sig(kineticEnergy(0.4, 10) + potentialEnergy(0.4, 3))] },
  // lesson 4
  { q: 'A trolley starts from rest at the top of a smooth slope', keys: [speedAfterFall(0, 6 * sine(40))], sig: true, wrongs: [sig(speedAfterFall(0, 6))] },
  { q: 'ball is released from rest at the top of a smooth curved ramp', keys: [speedAfterFall(0, 0.8)], sig: true, wrongs: [2 * G * 0.8] },
  { q: 'child on a swing', keys: [speedAfterFall(0, 0.9)], sig: true, wrongs: [sig(Math.sqrt(G * 0.9))] },
  { q: 'A cart is moving at 1.5 metres per second', keys: [speedAfterFall(1.5, 12 * sine(15))], sig: true, wrongs: [sig(speedAfterFall(1.5, 12))] },
  // lesson 5
  { q: 'crate of mass 8 kilograms starts from rest', keys: [speedFromEnergy(8, potentialEnergy(8, 5 * sine(30)) - 22 * 5)], sig: true, wrongs: ['7', sig(speedFromEnergy(8, potentialEnergy(8, 5 * sine(30)) - 22 * 5 * sine(30)))] },
  { q: 'go-kart and driver have a total mass of 80', keys: [potentialEnergy(80, 40) - (kineticEnergy(80, 11) - kineticEnergy(80, 3))], sig: true, wrongs: [sig(potentialEnergy(80, 40)), sig(potentialEnergy(80, 40) + kineticEnergy(80, 11) - kineticEnergy(80, 3))] },
  { q: 'ball of mass 0.2 kilograms is dropped from rest from a window', keys: [potentialEnergy(0.2, 12) - kineticEnergy(0.2, 14)], sig: true, wrongs: [sig(potentialEnergy(0.2, 12)), sig(kineticEnergy(0.2, 14))] },
  { q: 'block of mass 2 kilograms is released from rest on a rough slope', keys: [speedFromEnergy(2, potentialEnergy(2, 4 * sine(35)) - 0.3 * 2 * G * cosine(35) * 4)], sig: true, wrongs: [sig(speedFromEnergy(2, potentialEnergy(2, 4 * sine(35)) - 0.3 * 2 * G * 4))] },
  // lesson 6
  { q: 'builder', keys: [speedFromEnergy(4 + 1, (4 - 1) * G * 2.5)], sig: true, wrongs: [sig(speedFromEnergy(4, (4 - 1) * G * 2.5))] },
  { q: 'toy car is released from rest on a smooth straight track', keys: [speedAfterFall(0, 4.5 * sine(35)) / (G * sine(35))], sig: true, wrongs: [sig(speedAfterFall(0, 4.5 * sine(35)) / G)] },
  // flip it
  { q: 'marble is released from rest at the top of a smooth curved ramp', keys: [5.5 ** 2 / (2 * G)], sig: true, wrongs: [sig(5.5 ** 2 / G)] },
  { q: 'volleyball', keys: [Math.sqrt(2 * G * 4.9)], sig: true, wrongs: [2 * G * 4.9, '96.0'] },
  { q: 'loaded barrow', keys: [(potentialEnergy(40, 3) - kineticEnergy(40, 4)) / 25], sig: true, wrongs: [sig(potentialEnergy(40, 3) / 25), sig((potentialEnergy(40, 3) - kineticEnergy(40, 4)) / 3)] },
  { q: 'puck is released from rest on a smooth ramp', keys: [(3.5 ** 2 / (2 * G)) / sine(20)], sig: true, wrongs: [sig(3.5 ** 2 / (2 * G))] },
  // mixed review
  { q: 'stack of bricks', keys: [potentialEnergy(3.5, 9)], sig: true, wrongs: [3.5 * 9] },
  { q: 'toy train is released from rest', keys: [speedAfterFall(0, 0.45)], sig: true, wrongs: [2 * G * 0.45] },
  { q: 'basketball of mass 0.6 kilograms', keys: [(kineticEnergy(0.6, 16) - kineticEnergy(0.6, 10)) / (0.6 * G)], sig: true, wrongs: [sig(16 ** 2 / (2 * G))] },
  { q: 'girl of mass 40 kilograms slides', keys: [potentialEnergy(40, 2.5) - kineticEnergy(40, 4.5)], sig: true, wrongs: [sig(potentialEnergy(40, 2.5)), sig(kineticEnergy(40, 4.5))] },
  { q: 'lift of mass 600 kilograms descends', keys: [potentialEnergy(600, -24)], sig: true, wrongs: [sig(potentialEnergy(600, 24))] },
  // exam question 1: the smooth track with a rough section
  { q: 'Find the speed of the particle at B', keys: [speedAfterFall(0, 1.6)], sig: true, wrongs: [sig(2 * G * 1.6), 2 * G * 1.6] },
  { q: 'Find the length of BC', keys: [kineticEnergy(0.6, speedAfterFall(0, 1.6)) / 1.8], sig: true, wrongs: [sig(kineticEnergy(0.6, speedAfterFall(0, 1.6))), kineticEnergy(0.6, speedAfterFall(0, 1.6))] },
  // exam question 2: two particles over a pulley
  { q: 'speed of the particles when B hits the floor', keys: [speedFromEnergy(2 + 5, (5 - 2) * G * 1.4)], sig: true, wrongs: [sig(speedFromEnergy(5, (5 - 2) * G * 1.4))] },
  { q: 'by finding the acceleration of the particles from Newton', keys: [((5 - 2) * G) / (2 + 5)], sig: true, wrongs: [sig(((5 - 2) * G) / 5)] },
  { q: 'Find the further height A rises', keys: [(2 * (5 - 2) * G * 1.4 / (2 + 5)) / (2 * G)], sig: true, wrongs: [sig((2 * (5 - 2) * G * 1.4 / (2 + 5)) / G)] },
  // exam question 3: the lorry on a hill
  { q: 'Find the speed of the lorry at B', keys: [speedFromEnergy(5000, kineticEnergy(5000, 6) + potentialEnergy(5000, 120 * sine(4)) - 1500 * 120)], sig: true, wrongs: [sig(speedFromEnergy(5000, potentialEnergy(5000, 120 * sine(4)) - 1500 * 120))] },
  { q: 'speed of the lorry at B is measured', keys: [(kineticEnergy(5000, 6) + potentialEnergy(5000, 120 * sine(4)) - kineticEnergy(5000, 9)) / 120], sig: true, wrongs: [sig((kineticEnergy(5000, 6) + potentialEnergy(5000, 120 * sine(4)) - kineticEnergy(5000, 9)) / (120 * sine(4)))] },
  // exam question 4: the roller-coaster car
  { q: 'Find the speed of the car at O', keys: [speedAfterFall(3, 22)], sig: true, wrongs: [sig(speedAfterFall(0, 22))] },
  { q: 'Find its speed at B, in metres per second', keys: [speedAfterFall(3, 22 - 15)], sig: true, wrongs: [sig(Math.sqrt(speedAfterFall(3, 22) ** 2 - 2 * G * 22 + 2 * G * 15))] },
];

test('every typed-answer question on the page has a recomputed case, and every case is on the page', () => {
  assert.equal(CASES.length, typed.length, `${typed.length} typed questions on the page`);
  for (const testCase of CASES) {
    const matches = typed.filter((q) => q.text.includes(testCase.q));
    assert.equal(matches.length, 1, `"${testCase.q}" should match exactly one typed question, matched ${matches.length}`);
  }
});

for (const testCase of CASES) {
  test(`key, wrong answers and solution of: ${testCase.q}`, () => {
    const question = typed.find((q) => q.text.includes(testCase.q));
    const written = (value) => (testCase.sig ? threeSignificantKey(value) : exactText(value));
    const expectedKeys = [...new Set(testCase.keys.map(written))];
    assert.deepEqual(question.keys, expectedKeys, 'the keys');
    if (testCase.sig) {
      for (const value of testCase.keys) {
        const magnitude = 10 ** (Math.floor(Math.log10(Math.abs(value))) - 2);
        const scaled = Math.abs(value) / magnitude;
        assert.ok(Math.abs(scaled - Math.floor(scaled) - 0.5) * magnitude > 1e-6, `${value} is within 1e-6 of a rounding boundary`);
      }
      assert.match(question.text, /3 significant figures/);
    }
    const expectedWrongs = testCase.wrongs.map((value) => (typeof value === 'string' ? value : exactText(value)));
    assert.deepEqual(question.wrongs, expectedWrongs, 'the wrong-answer values');
    for (const wrong of expectedWrongs) assert.ok(!question.keys.includes(wrong), `wrong ${wrong} is also a key`);
    if (question.markscheme.length > 0) assert.ok(question.keys.some((key) => question.markscheme.at(-1).includes(key)), 'the last mark names the answer');
  });
}

// ---- the multiple-choice questions ---------------------------------------------------------------------------------
test('every multiple-choice question has one right option, a reason on each wrong one, and a ladder', () => {
  const multipleChoice = questions.filter((q) => /data-type="mc"/.test(q.opening));
  assert.equal(multipleChoice.length, 12);
  for (const q of multipleChoice) {
    assert.equal([...q.block.matchAll(/<li data-correct>/g)].length, 1, q.text.slice(0, 50));
    assert.ok([...q.block.matchAll(/<li data-why="/g)].length >= 2, q.text.slice(0, 50));
    assert.match(q.block, /<ol class="ladder">/);
  }
});

// ---- the faded examples ---------------------------------------------------------------------------------------
const fadedBlanks = [...page.matchAll(/<div class="worked faded">([\s\S]*?)<\/details>/g)].map((m) => [...m[1].matchAll(/<span class="blank" data-answers="([^"]*)"/g)].map((b) => b[1]));
test('every faded blank is recomputed', () => {
  assert.deepEqual(fadedBlanks, [
    [15 * G, potentialEnergy(15, 1.2), -potentialEnergy(15, 1.2)].map(exactText),
    [6 * G, potentialEnergy(6, -9), potentialEnergy(6, -5)].map(exactText),
    [kineticEnergy(0.05, 4), potentialEnergy(0.05, 15), (2 * (kineticEnergy(0.05, 4) + potentialEnergy(0.05, 15))) / 0.05].map(exactText).concat(threeSignificantFigures(speedAfterFall(4, 15))),
    [potentialEnergy(55, 1.4), (2 * potentialEnergy(55, 1.4)) / 55].map(exactText).concat(threeSignificantFigures(speedAfterFall(0, 1.4))),
    [potentialEnergy(5, 2), potentialEnergy(5, 2) - 30, (2 * (potentialEnergy(5, 2) - 30)) / 5].map(exactText).concat(threeSignificantFigures(speedFromEnergy(5, potentialEnergy(5, 2) - 30))),
    [potentialEnergy(3, 0.9), (2 * potentialEnergy(3, 0.9)) / (2 + 3)].map(exactText).concat(threeSignificantFigures(speedFromEnergy(2 + 3, potentialEnergy(3, 0.9)))),
    [potentialEnergy(6, 1.5), kineticEnergy(6, 3), (potentialEnergy(6, 1.5) - kineticEnergy(6, 3)) / 4].map(exactText),
  ]);
});

// ---- the numbers in the teaching text ----------------------------------------------------------------------------
test('the numbers printed in the examples, solutions and check-lines are the recomputed ones', () => {
  const printed = [
    potentialEnergy(2, 1.5) /* the box */, potentialEnergy(3, 2), potentialEnergy(3, 1.2), potentialEnergy(3, 0.8), potentialEnergy(3, 2.4), potentialEnergy(70, 150),
    potentialEnergy(0.5, -12), potentialEnergy(65, 1800), potentialEnergy(65, 1650), potentialEnergy(65, -150),
    kineticEnergy(0.5, 7), 0.5 * 7 ** 2 / (0.5 * G), speedAfterFall(0, 6.5) ** 2,
    potentialEnergy(25, 4 * sine(30)), potentialEnergy(2, 1.5) - 20,
    potentialEnergy(80, 40), kineticEnergy(80, 11) - kineticEnergy(80, 3), potentialEnergy(0.2, 12), kineticEnergy(0.2, 14),
    potentialEnergy(3, 1.5) - potentialEnergy(2, 1.5), potentialEnergy(40, 2.5), kineticEnergy(40, 4.5),
    potentialEnergy(800, -180), (5 - 2) * G * 1.4, (4 - 1) * G * 2.5, (2 * (4 - 1) * G * 2.5) / (4 + 1), kineticEnergy(0.6, 5.6), 2 * G * 1.6, potentialEnergy(2, 4), potentialEnergy(2, 4) - 10, 0.25 * 10 ** 2 / 2, 0.5 * 11 ** 2 / (0.5 * G) * 0, 2 * G * 4.9,
  ].map((value) => exactText(value));
  for (const text of printed.filter((text) => text !== '0')) assert.ok(page.includes(text), `${text} is printed on the page`);
  const fourFigures = [
    speedAfterFall(0, 4 * sine(30)),  12 ** 2 / (2 * G) + 1, speedAfterFall(0, 6.5),
    20 * sine(25), speedAfterFall(3, 20 * sine(25)), 8 * sine(20), 3 * G * 8 * sine(20) * 1, 3 * G * cosine(20),
    150 * sine(12), potentialEnergy(72, 150 * sine(12)),
    speedFromEnergy(72, kineticEnergy(72, 4) + potentialEnergy(72, 150 * sine(12)) - 45 * 150),
    speedAfterFall(0, 6 * sine(20)), G * sine(20), speedAfterFall(0, 6 * sine(20)) / (G * sine(20)),
    120 * sine(4), potentialEnergy(5000, 120 * sine(4)), 90 * sine(12), potentialEnergy(75, 90 * sine(12)), 11 ** 2 / (2 * G),
    speedAfterFall(3, 22) , 22 + 9 / (2 * G), (3.5 ** 2 / (2 * G)) / sine(20), speedFromEnergy(2 + 5, (5 - 2) * G * 1.4), speedFromEnergy(4 + 1, (4 - 1) * G * 2.5),
  ].map(fourSignificant);
  // the two roundings the review asked to show to 5 significant figures, so the last digit is not a half
  for (const text of [speedFromEnergy(3 + 2, (3 - 2) * G * 1.5), speedAfterFall(2, 3)].map(fiveSignificant)) assert.ok(page.includes(text), `${text} is printed on the page`);
  for (const text of fourFigures) assert.ok(page.includes(text), `${text} is printed on the page`);
});

// ---- mark schemes, the page's claims, the figures ----------------------------------------------------------------
test('every exam part has one mark-scheme line per mark', () => {
  const marked = questions.filter((q) => /data-marks="\d+"/.test(q.opening));
  assert.equal(marked.length, 12);
  for (const q of marked) assert.equal(q.markscheme.length, Number(/data-marks="(\d+)"/.exec(q.opening)[1]), q.text.slice(0, 50));
  assert.equal(marked.reduce((sum, q) => sum + Number(/data-marks="(\d+)"/.exec(q.opening)[1]), 0), 30);
});

test('the university paragraph is 40 to 80 words, names no institution and has no link', () => {
  const section = /<h2>Where this is used at university<\/h2>\s*<p>([\s\S]*?)<\/p>/.exec(page)[1];
  const words = section.replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length;
  assert.ok(words >= 40 && words <= 80, `${words} words`);
  assert.doesNotMatch(section, /<a |University of|College/);
});

test('the page words are the glossary ids, in order, and every term is used', () => {
  assert.deepEqual(TOPIC_EXTRAS.words, GLOSSARY_ENTRIES.map((entry) => entry.id));
  for (const id of TOPIC_EXTRAS.words) assert.ok(page.includes(`{term:${id}|`), `${id} is used on the page`);
});

test('no question or option uses a {term:...} (terms are for teaching text only)', () => {
  for (const q of questions) assert.doesNotMatch(q.block.split(/\r?\n    <\/div>\r?\n/)[0], /\{term:/);
});

test('the pendulum picture is to scale and does not print the height fallen', () => {
  const svg = FIGURES['conservation-of-energy-pendulum']();
  const fall = PENDULUM.length * (1 - Math.cos((PENDULUM.angle * Math.PI) / 180));
  assert.ok(Math.abs(fall - 0.4) < 1e-9);
  assert.ok(Math.abs(Number(/data-fall="([^"]+)"/.exec(svg)[1]) - fall) < 0.001);
  assert.doesNotMatch(svg.replace(/<[^>]*>/g, ' '), /0\.4\b/);
});

test('the figures are drawn from the numbers the page states', () => {
  const names = Object.keys(FIGURES);
  assert.ok(names.length >= 3);
  for (const name of names) assert.ok(page.includes(`{fig:${name}}`), `${name} is on the page`);
  const bars = (name) => [...FIGURES[name]().matchAll(/data-value="([\d.]+)"/g)].map((m) => Number(m[1]));
  const expectedBars = (values) => values.map((value) => Number(exactText(value)));
  assert.deepEqual(bars('conservation-of-energy-bars-zero'), expectedBars([potentialEnergy(3, 1.2), potentialEnergy(3, 2)]));
  assert.deepEqual(bars('conservation-of-energy-bars-ball'), expectedBars([kineticEnergy(0.5, 7), kineticEnergy(0.5, 7) / 2, kineticEnergy(0.5, 7) / 2, kineticEnergy(0.5, 7)]));
  assert.deepEqual(bars('conservation-of-energy-bars-rough'), expectedBars([potentialEnergy(2, 1.5), potentialEnergy(2, 1.5) - 20, 20]));
  for (const [name, text] of [['conservation-of-energy-box-lift', '19.6 N'], ['conservation-of-energy-box-lift', '1.5 m'], ['conservation-of-energy-slide', '4 m'], ['conservation-of-energy-q-slope', '6 m'], ['conservation-of-energy-q-ramp', '5 m']]) {
    assert.ok(FIGURES[name]().includes(text), `${name} shows ${text}`);
  }
  assert.equal(potentialEnergy(2, 1.5), 19.6 * 1.5, 'the box figure and its working agree');
  // the slide shows the height fallen as a letter, from a marked zero level, and never the 2 m the working finds
  const slide = FIGURES['conservation-of-energy-slide']();
  assert.match(slide, /<g class="dimension" data-label="h">/);
  assert.match(slide, /<g class="zero-level" data-label="zero level">/);
  assert.doesNotMatch(slide, /2 m/);
  // a figure on a question never states the answer
  for (const name of names.filter((n) => n.includes('-q-'))) {
    const svg = FIGURES[name]();
    const words = svg.match(/<desc[^>]*>[\s\S]*?<\/desc>|<title>[\s\S]*?<\/title>/g)?.join(' ') ?? '';
    for (const answer of ['8.69', '4.64']) assert.doesNotMatch(words, new RegExp(`\\b${answer}\\b`), `${name}: ${answer}`);
  }
});

test('the worked examples agree with each other: energy and constant acceleration give the same speeds', () => {
  // lesson 6 example: a smooth slope of 20 m at 30 degrees (energy, then a = g sin(theta))
  assert.ok(Math.abs(speedAfterFall(0, 20 * sine(30)) - Math.sqrt(2 * (G * sine(30)) * 20)) < 1e-9);
  assert.ok(Math.abs(speedAfterFall(0, 20 * sine(30)) - 14) < 1e-9);
  // lesson 6 worked example: two sacks, by energy and by Newton's second law
  const accelerationOfSacks = ((3 - 2) * G) / (3 + 2);
  assert.ok(Math.abs(speedFromEnergy(3 + 2, (3 - 2) * G * 1.5) ** 2 - 2 * accelerationOfSacks * 1.5) < 1e-9);
  // exam question 2: the same check, and the further rise after the string goes slack
  const accelerationInExam = ((5 - 2) * G) / (2 + 5);
  assert.ok(Math.abs(speedFromEnergy(2 + 5, (5 - 2) * G * 1.4) ** 2 - 2 * accelerationInExam * 1.4) < 1e-9);
  assert.ok(Math.abs(11.76 / (2 * G) - 0.6) < 1e-12);
  // the rounded speed gives the same 3 significant figures, and is not near a rounding boundary
  assert.equal(threeSignificantKey(3.43 ** 2 / (2 * G)), '0.600');
  // lesson 3 example: the ball reaches 2.5 m, which is also what u^2 / 2g gives
  assert.ok(Math.abs(7 ** 2 / (2 * G) - 2.5) < 1e-12);
  // exam question 1: the speed at B is exactly 5.6, so the kinetic energy at B is the potential energy lost
  assert.ok(Math.abs(speedAfterFall(0, 1.6) - 5.6) < 1e-12);
  assert.ok(Math.abs(kineticEnergy(0.6, 5.6) - potentialEnergy(0.6, 1.6)) < 1e-9);
  // the pendulum bob falls 0.4 m and reaches exactly 2.8 m/s
  assert.ok(Math.abs(speedAfterFall(0, 0.8 * (1 - cosine(60))) - 2.8) < 1e-9);
  // the energy bars of the ball: halfway up (1.25 m) the kinetic and potential energy are equal
  assert.ok(Math.abs(potentialEnergy(0.5, 1.25) - kineticEnergy(0.5, 7) / 2) < 1e-9);
});

test('the zero level is stated, g is 9.8, and the page never writes the work done as W', () => {
  assert.match(page, /<b>Which way is positive\?<\/b> Heights are measured upwards from a zero level/);
  assert.doesNotMatch(page, /\{md?:W\s*=/);
  assert.match(page, /\{m:g\} is 9\.8 metres per second squared/);
});

test('the Just enough box is on the page, links to the two A-level Mechanics pages, and works one number example', () => {
  assert.match(page, /<div class="key just-enough">\s*<p><b>Just enough of weight down a slope and friction\.<\/b>/);
  assert.match(page, /<a href="\.\.\/a-level-mechanics\/inclined-planes\.html">Inclined planes<\/a>/);
  assert.match(page, /<a href="\.\.\/a-level-mechanics\/friction\.html">Friction<\/a>/);
  assert.ok(Math.abs(3 * G * sine(30) - 14.7) < 1e-9);
  assert.ok(Math.abs(3 * G * cosine(30) - 25.46) < 0.005);
  assert.ok(Math.abs(0.4 * 25.46 - 10.18) < 0.005);
});

test('the board line is every board, AS content for all four', () => {
  assert.match(TOPIC_EXTRAS.facts.examBoards, /AS content for all four/);
});

test('every ladder says what to do and prints no evaluated number', () => {
  const ladders = [...page.matchAll(/<ol class="ladder">([\s\S]*?)<\/ol>/g)].map((match) => match[1]);
  assert.equal(ladders.length, questions.length);
  for (const ladder of ladders) {
    assert.doesNotMatch(ladder, /\d\s*[*/^+-]\s*\d[^}]*=\s*-?\d/, `a ladder prints a sum worked out: ${ladder.slice(0, 90)}`);
  }
});

test('no ladder rung prints a number that only the solution works out', () => {
  const problems = [];
  for (const q of questions) {
    const ladder = (/<ol class="ladder">([\s\S]*?)<\/ol>/.exec(q.block)?.[1] ?? '').replace(/<[^>]+>/g, ' ');
    const beforeLadder = q.block.slice(0, Math.max(0, q.block.indexOf('<ol class="ladder">')));
    const given = new Set((`${q.text} ${beforeLadder}`.match(/\d+(?:\.\d+)?/g) ?? []).map(Number));
    const solution = /<div class="solution">([\s\S]*?)<\/div>/.exec(q.block)?.[1] ?? '';
    for (const span of solution.matchAll(/\{m:([^{}]*)\}/g)) {
      for (const part of span[1].split('=').slice(1)) {
        for (const text of part.match(/\d+(?:\.\d+)?/g) ?? []) {
          const value = Number(text);
          if (given.has(value) || (Number.isInteger(value) && value < 10)) continue;
          if (new RegExp(`(?<![\\d.])${text.replace('.', '\\.')}(?![\\d])`).test(ladder)) problems.push(`${q.text.slice(0, 50)}: the ladder prints ${text}`);
        }
      }
    }
  }
  assert.deepEqual(problems, [], problems.join('\n'));
});

// ---- review fixes (Fable, batch 2) ----------------------------------------------------------------------------
test('no two keys in one check set repeat', () => {
  const sets = page.split(/<section class="ckw">/).slice(1).map((chunk) => chunk.split('</section>')[0]);
  for (const set of sets) {
    const keys = [...set.matchAll(/<div class="q" data-answers="([^"]*)"/g)].map((m) => m[1]);
    assert.equal(new Set(keys).size, keys.length, `repeated keys in a check set: ${keys.join(', ')}`);
  }
});

test('a key for a "3 significant figures" question is written with at least 3 significant figures', () => {
  for (const q of typed) {
    if (!/3 significant figures/.test(q.text)) continue;
    const key = q.keys[0];
    if (/^-?\d+$/.test(key)) continue; // a whole number, written in full (5390, 28400)
    const digits = key.replace('-', '').replace('.', '').replace(/^0+/, '');
    assert.ok(digits.length >= 3, `${key} is short of 3 significant figures: ${q.text.slice(0, 60)}`);
  }
});

test('an answer that uses g is never asked for "exactly" (g is a rounded value)', () => {
  for (const q of typed) {
    if (!/exactly/.test(q.text)) continue;
    assert.doesNotMatch(q.solution, /9\.8/, `asked exactly but uses g: ${q.text.slice(0, 60)}`);
  }
});

test('the warm-up has three typed questions outside its recap', () => {
  const warmUp = page.split('<h2>Warm-up: what do you remember?</h2>')[1].split('</section>')[0];
  const outsideRecap = warmUp.split('<details class="recap">')[0];
  assert.equal([...outsideRecap.matchAll(/<div class="q"/g)].length, 3);
});

test('R is the normal reaction and D the resistance: the letter R never stands for a resistance', () => {
  assert.match(fullPage, /\{m:R\} is the normal reaction, \{m:F\} is a friction force and \{m:D\} is a constant resistance to the motion/);
  for (const text of ['{m:D*90=10720}', '{m:D=frac(856, 25)=34.24}', '{m:D=frac(297700, 120)=2481}', '{m:D*120}']) assert.ok(fullPage.includes(text), text);
  assert.doesNotMatch(fullPage, /\{m:R\*\d|\{m:R=frac\(\d+, \d+\)=\d/);
});

test('the particles are called A and B, never P and Q', () => {
  assert.doesNotMatch(page.replace(/<[^>]+>/g, ' '), /\b[PQ]\b/);
});

test('exam question 2 does not give the answer of the lesson 6 worked example, and does not ask for the exact square', () => {
  const exam = page.slice(page.indexOf('<h3>Question 2'), page.indexOf('<h3>Question 3'));
  assert.match(exam, /mass 2 kg and 5 kg/);
  assert.match(exam, /B falls 1\.4 m/);
  assert.doesNotMatch(exam, /exact square/);
  assert.doesNotMatch(exam, /2\.42|2\.45/);
  const worked = page.slice(page.indexOf('<h3>Worked example: two bodies on a rope</h3>'), page.indexOf('<h3>Worked example: a time needs the acceleration</h3>'));
  assert.match(worked, /5\.88/);
});

test('exam question 1 is not the pile-driver question: the drop is 1.6 m and the answers are 5.60 and 5.23', () => {
  const exam = page.slice(page.indexOf('<h3>Question 1'), page.indexOf('<h3>Question 2'));
  assert.match(exam, /1\.6 m above the horizontal section BC/);
  assert.match(exam, /data-answers="5\.60"/);
  assert.match(exam, /data-answers="5\.23"/);
});

test('the roller-coaster wrong message names the 15 metres from O and the 7 metres from A', () => {
  assert.match(page, /That starts from the speed at O but takes off only the 7 metres between A and B\. From O the car rises 15 metres; or start from A, from where it falls 7 metres\./);
});

test('the topic accuracy note gives a negative answer that is not a worked answer on the page', () => {
  const sample = /as in (-[\d.]+)\./.exec(TOPIC_EXTRAS.facts.accuracyNotes)[1];
  assert.equal(page.includes(sample), false, `${sample} is on the page`);
});

test('the pot, the ledge and the three paths are drawn at the heights the page states', () => {
  assert.equal(potentialEnergy(3, HELD_POT.pot).toFixed(2), '58.80');
  assert.equal(potentialEnergy(3, HELD_POT.pot - HELD_POT.deskTop).toFixed(2), '35.28');
  assert.match(FIGURES['conservation-of-energy-pot-levels'](), /data-heights="2,1\.2"/);
  assert.equal(potentialEnergy(0.5, LEDGE_HEIGHT).toFixed(1), '-58.8');
  assert.match(FIGURES['conservation-of-energy-quarry'](), /h = \u221212 m/);
  const falls = /data-falls="([^"]+)"/.exec(FIGURES['conservation-of-energy-same-fall']())[1].split(',').map(Number);
  assert.deepEqual(falls, [falls[0], falls[0], falls[0]], 'every path falls the same height');
});

test('one sack rises as far as the other falls', () => {
  const svg = FIGURES['conservation-of-energy-sacks']();
  assert.deepEqual([...svg.matchAll(/data-metres="([\d.]+)" data-direction="(up|down)"/g)].map(([, metres, direction]) => [metres, direction]), [['1.5', 'down'], ['1.5', 'up']]);
  const riseOnPage = (direction) => { const { from, to } = drawnArrow(svg, 'direction', direction); return from[1] - to[1]; };
  assert.ok(riseOnPage('up') > 0);
  const [heavySackX, lightSackX] = ['3 kg', '2 kg'].map((name) => drawnPolygon(svg, `data-body="${name}"`)[0][0]);
  assert.ok(drawnArrow(svg, 'direction', 'down').from[0] < heavySackX && heavySackX < lightSackX && lightSackX < drawnArrow(svg, 'direction', 'up').from[0], 'the heavier sack is the one beside the arrow down');
  assert.equal(riseOnPage('down'), -riseOnPage('up'), 'the two arrows are as long as each other and opposite');
  for (const text of ['3 kg', '2 kg', '1.5 m down', '1.5 m up']) assert.ok(svg.includes(`>${text}<`), text);
});
