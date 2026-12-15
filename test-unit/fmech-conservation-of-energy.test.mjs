// The Potential energy and conservation of energy topic page (src/pages/courses/further-mechanics/conservation-of-energy.html):
// every answer key, every wrong-answer value, every faded blank and the numbers printed in the teaching text are
// recomputed here, from the numbers in each question, by formula (not read back from the page's own generator), and the
// page's figures are read back from their data.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { FIGURES } from '../src/book/fmech/figures/conservation-of-energy.mjs';
import { TOPIC_EXTRAS } from '../src/book/fmech/topics/conservation-of-energy.mjs';
import { GLOSSARY_ENTRIES } from '../src/book/fmech/glossary/conservation-of-energy.mjs';

const page = readFileSync(join(import.meta.dirname, '..', 'src', 'pages', 'courses', 'further-mechanics', 'conservation-of-energy.html'), 'utf8');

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
  { q: 'Find the weight of a body of mass 4 kilograms', keys: [4 * G], wrongs: [4] },
  { q: 'kinetic energy of a body of mass 3 kilograms moving at 4', keys: [kineticEnergy(3, 4)], wrongs: [0.5 * 3 * 4, 3 * 4 ** 2] },
  { q: 'coefficient of friction between a crate and the floor is 0.3', keys: [0.3 * 50], wrongs: ['166.7', '166.67'] },
  { q: 'at rest on a smooth horizontal surface. A horizontal force of 5 newtons', keys: [speedFromEnergy(2, 5 * 4)], sig: true, wrongs: [5 * 4] },
  { q: 'Work out 12 sin(30deg)', keys: [12 * sine(30)], wrongs: ['10.4', '10.39'] },
  // lesson 1
  { q: 'A tray of mass 0.8 kilograms', keys: [potentialEnergy(0.8, 1.5)], wrongs: [0.8 * 1.5] },
  { q: 'diver of mass 55 kilograms stands on a platform', keys: [potentialEnergy(55, 10)], sig: true, wrongs: [55 * 10] },
  { q: 'window cleaner', keys: [potentialEnergy(4, 11 - 3)], sig: true, wrongs: [sig(potentialEnergy(4, 11))] },
  { q: 'parachutist of mass 70 kilograms', keys: [potentialEnergy(70, 500 - 800)], sig: true, wrongs: [sig(potentialEnergy(70, 800 - 500))] },
  // lesson 2
  { q: 'pot of paint of mass 2.5 kilograms', keys: [potentialEnergy(2.5, 6 - 4)], sig: true, wrongs: [sig(potentialEnergy(2.5, 6))] },
  { q: 'ski lift cabin', keys: [potentialEnergy(800, -150)], sig: true, wrongs: [sig(potentialEnergy(800, 150))] },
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
  { q: 'child on a swing', keys: [speedAfterFall(0, 0.9)], wrongs: [sig(Math.sqrt(G * 0.9))] },
  { q: 'A cart is moving at 1.5 metres per second', keys: [speedAfterFall(1.5, 12 * sine(15))], sig: true, wrongs: [sig(speedAfterFall(1.5, 12))] },
  // lesson 5
  { q: 'crate of mass 8 kilograms starts from rest', keys: [speedFromEnergy(8, potentialEnergy(8, 5 * sine(30)) - 22 * 5)], sig: true, wrongs: ['7', sig(speedFromEnergy(8, potentialEnergy(8, 5 * sine(30)) - 22 * 5 * sine(30)))] },
  { q: 'go-kart and driver have a total mass of 80', keys: [potentialEnergy(80, 40) - (kineticEnergy(80, 11) - kineticEnergy(80, 3))], sig: true, wrongs: [sig(potentialEnergy(80, 40)), sig(potentialEnergy(80, 40) + kineticEnergy(80, 11) - kineticEnergy(80, 3))] },
  { q: 'ball of mass 0.2 kilograms is dropped from rest from a window', keys: [potentialEnergy(0.2, 12) - kineticEnergy(0.2, 14)], sig: true, wrongs: [sig(potentialEnergy(0.2, 12)), sig(kineticEnergy(0.2, 14))] },
  { q: 'block of mass 2 kilograms is released from rest on a rough slope', keys: [speedFromEnergy(2, potentialEnergy(2, 4 * sine(35)) - 0.3 * 2 * G * cosine(35) * 4)], sig: true, wrongs: [sig(speedFromEnergy(2, potentialEnergy(2, 4 * sine(35)) - 0.3 * 2 * G * 4))] },
  // lesson 6
  { q: 'builder', keys: [speedFromEnergy(4 + 1, (4 - 1) * G * 2)], sig: true, wrongs: [sig(speedFromEnergy(4, (4 - 1) * G * 2))] },
  { q: 'toy car is released from rest on a smooth straight track', keys: [speedAfterFall(0, 4.5 * sine(35)) / (G * sine(35))], sig: true, wrongs: [sig(speedAfterFall(0, 4.5 * sine(35)) / G)] },
  // flip it
  { q: 'marble is released from rest at the top of a smooth curved ramp', keys: [5.5 ** 2 / (2 * G)], sig: true, wrongs: [sig(5.5 ** 2 / G)] },
  { q: 'volleyball', keys: [Math.sqrt(2 * G * 4.9)], wrongs: [2 * G * 4.9] },
  { q: 'loaded barrow', keys: [(potentialEnergy(40, 3) - kineticEnergy(40, 4)) / 25], sig: true, wrongs: [sig(potentialEnergy(40, 3) / 25), sig((potentialEnergy(40, 3) - kineticEnergy(40, 4)) / 3)] },
  { q: 'puck is released from rest on a smooth ramp', keys: [(4.2 ** 2 / (2 * G)) / sine(20)], sig: true, wrongs: [sig(4.2 ** 2 / (2 * G))] },
  // mixed review
  { q: 'stack of bricks', keys: [potentialEnergy(3.5, 9)], sig: true, wrongs: [3.5 * 9] },
  { q: 'toy train is released from rest', keys: [speedAfterFall(0, 0.45)], sig: true, wrongs: [2 * G * 0.45] },
  { q: 'basketball of mass 0.2 kilograms', keys: [(kineticEnergy(0.2, 16) - kineticEnergy(0.2, 10)) / (0.2 * G)], sig: true, wrongs: [sig(16 ** 2 / (2 * G))] },
  { q: 'girl of mass 40 kilograms slides', keys: [potentialEnergy(40, 2.5) - kineticEnergy(40, 4.5)], sig: true, wrongs: [sig(potentialEnergy(40, 2.5)), sig(kineticEnergy(40, 4.5))] },
  { q: 'lift of mass 600 kilograms descends', keys: [potentialEnergy(600, -24)], sig: true, wrongs: [sig(potentialEnergy(600, 24))] },
  // exam question 1: the smooth track with a rough section
  { q: 'Find the speed of P at B', keys: [speedAfterFall(0, 2.5)], sig: true, wrongs: [2 * G * 2.5] },
  { q: 'Find the length of BC', keys: [kineticEnergy(0.6, speedAfterFall(0, 2.5)) / 1.8], sig: true, wrongs: [kineticEnergy(0.6, 7)] },
  // exam question 2: two particles over a pulley
  { q: 'speed of the particles when B hits the floor', keys: [speedFromEnergy(3 + 5, (5 - 3) * G * 1.2)], sig: true, wrongs: [sig(speedFromEnergy(5, (5 - 3) * G * 1.2))] },
  { q: 'by finding the acceleration of the particles from Newton', keys: [((5 - 3) * G) / (3 + 5)], sig: true, wrongs: [sig(((5 - 3) * G) / 5)] },
  { q: 'Find the further height A rises', keys: [(2 * (5 - 3) * G * 1.2 / (3 + 5)) / (2 * G)], sig: true, wrongs: [sig((2 * (5 - 3) * G * 1.2 / (3 + 5)) / G)] },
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
    const written = (value) => (testCase.sig ? threeSignificantFigures(value) : exactText(value));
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
  ].map((value) => exactText(value));
  for (const text of printed) assert.ok(page.includes(text), `${text} is printed on the page`);
  const fourFigures = [
    speedAfterFall(0, 4 * sine(30)),  12 ** 2 / (2 * G) + 1, speedAfterFall(0, 6.5),
    20 * sine(25), speedAfterFall(3, 20 * sine(25)), 8 * sine(20), 3 * G * 8 * sine(20) * 1, 3 * G * cosine(20),
    150 * sine(12), potentialEnergy(72, 150 * sine(12)),
    speedFromEnergy(72, kineticEnergy(72, 4) + potentialEnergy(72, 150 * sine(12)) - 45 * 150),
    speedFromEnergy(5, (3 - 2) * G * 1.5), speedAfterFall(0, 6 * sine(20)), G * sine(20), speedAfterFall(0, 6 * sine(20)) / (G * sine(20)),
    120 * sine(4), potentialEnergy(5000, 120 * sine(4)), 90 * sine(12), potentialEnergy(75, 90 * sine(12)), 12 ** 2 / (2 * G),
    speedAfterFall(3, 22) , 22 + 9 / (2 * G),
  ].map(fourSignificant);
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
  for (const q of questions) assert.doesNotMatch(q.block.split(/\n    <\/div>\n/)[0], /\{term:/);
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
  const accelerationInExam = ((5 - 3) * G) / (3 + 5);
  assert.ok(Math.abs(speedFromEnergy(3 + 5, (5 - 3) * G * 1.2) ** 2 - 2 * accelerationInExam * 1.2) < 1e-9);
  assert.ok(Math.abs(5.88 / (2 * G) - 0.3) < 1e-12);
  // lesson 3 example: the ball reaches 2.5 m, which is also what u^2 / 2g gives
  assert.ok(Math.abs(7 ** 2 / (2 * G) - 2.5) < 1e-12);
  // exam question 1: the speed at B is exactly 7, so the kinetic energy at B is the potential energy lost
  assert.ok(Math.abs(speedAfterFall(0, 2.5) - 7) < 1e-12);
  assert.ok(Math.abs(kineticEnergy(0.6, 7) - potentialEnergy(0.6, 2.5)) < 1e-9);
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
