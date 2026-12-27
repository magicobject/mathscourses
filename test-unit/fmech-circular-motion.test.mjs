// The Circular motion at constant speed topic page (src/pages/courses/further-mechanics/circular-motion.html):
// every answer key, every wrong-answer value, every faded blank and the numbers printed in the teaching text are
// recomputed here, from the numbers in each question, by formula (not read back from the page's own generator), and the
// page's figures are read back from their data.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { FIGURES } from '../src/book/fmech/figures/circular-motion.mjs';
import { TOPIC_EXTRAS } from '../src/book/fmech/topics/circular-motion.mjs';
import { GLOSSARY_ENTRIES } from '../src/book/fmech/glossary/circular-motion.mjs';
import { withoutPushIt } from './support/further-push-it.mjs';

const fullPage = readFileSync(join(import.meta.dirname, '..', 'src', 'pages', 'courses', 'further-mechanics', 'circular-motion.html'), 'utf8');
const page = withoutPushIt(fullPage); // the optional "Push it!" questions are checked in fmech-push-it.test.mjs

// ---- independent formulae -------------------------------------------------------------------------------------
const G = 9.8;
/** An exact value written as the page writes it (no floating point dust). */
const exactText = (value) => String(Number(value.toFixed(9)));
const threeSignificantFigures = (value) => String(Number(value.toPrecision(3)));
const TAU = 2 * Math.PI;
/** revolutions per minute as radians per second */
const fromRpm = (rpm) => (rpm / 60) * TAU;
const speedOf = (radius, angularSpeed) => radius * angularSpeed;
const accelerationFromSpeed = (speed, radius) => speed ** 2 / radius;
const accelerationFromAngularSpeed = (radius, angularSpeed) => radius * angularSpeed ** 2;
const resultantForce = (mass, radius, angularSpeed) => mass * radius * angularSpeed ** 2;
/** the angular speed at which friction is at its limit */
const slipAngularSpeed = (mu, radius) => Math.sqrt((mu * G) / radius);
/** a number as a string to a given number of decimal places, as the page prints a working figure */
const fixed = (value, places) => value.toFixed(places);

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
  { q: 'sector of a circle has radius 4 centimetres', keys: [4 * 1.5], wrongs: [4 + 1.5] },
  { q: 'A force of 24 newtons acts on a mass of 3 kilograms', keys: [24 / 3], wrongs: [24 * 3] },
  { q: 'Change 45 kilometres per hour', keys: [45 / 3.6], wrongs: [45 * 3.6] },
  { q: 'Solve x^2=2.25', keys: [Math.sqrt(2.25)], wrongs: [2.25 / 2] },
  // lesson 1
  { q: 'pedal crank of a bicycle', keys: [fromRpm(80)], sig: true, wrongs: [80, threeSignificantFigures(80 * TAU), threeSignificantFigures(80 / 60)] },
  { q: 'sail of a windmill', keys: [0.4 * TAU], sig: true, wrongs: [threeSignificantFigures(0.4 * Math.PI)] },
  { q: 'Ferris wheel takes 90 seconds', keys: [TAU / 90], sig: true, wrongs: [threeSignificantFigures(90 / TAU), threeSignificantFigures(90 * TAU)] },
  { q: 'lighthouse lamp', keys: [TAU / 0.6], sig: true, wrongs: [threeSignificantFigures(0.6 / TAU)] },
  { q: 'spinning bike flywheel', keys: [(8 * 3) / TAU], sig: true, wrongs: [8 * 3, threeSignificantFigures(8 * 3 * TAU)] },
  // lesson 2
  { q: 'horse on a carousel', keys: [speedOf(4, 0.6)], wrongs: [threeSignificantFigures(4 / 0.6), String(Number((4 / 0.6).toPrecision(2)))] },
  { q: 'seat on a swing ride', keys: [5.4 / 4.5], wrongs: [String(Number((4.5 / 5.4).toPrecision(2))), threeSignificantFigures(4.5 / 5.4), 5.4 * 4.5] },
  { q: 'hammer thrower', keys: [24 / 15], wrongs: [24 * 15, 15 / 24] },
  { q: 'potter', keys: [speedOf(0.2, fromRpm(90))], sig: true, wrongs: [0.2 * 90] },
  { q: 'Points A and B on a turning disc', keys: [0.9 / 0.3], wrongs: [0.9 - 0.3] },
  // lesson 3
  { q: 'ball on a string is whirled round at a steady 12', keys: [12 + 12], wrongs: [0] },
  { q: 'motorcycle takes a bend', keys: [Math.hypot(15, 15)], sig: true, wrongs: [15 + 15, 15] },
  { q: 'toy train goes round a circular track', keys: [1.2 / 2], wrongs: [1.2 * 2] },
  // lesson 4
  { q: 'train takes a curve of radius 500', keys: [accelerationFromSpeed(25, 500)], wrongs: [25 / 500] },
  { q: 'ice skater spins', keys: [accelerationFromAngularSpeed(0.8, 5)], wrongs: [speedOf(0.8, 5), speedOf(0.8, 5) ** 2] },
  { q: 'salad spinner', keys: [accelerationFromAngularSpeed(0.1, 30)], wrongs: [speedOf(0.1, 30), speedOf(0.1, 30) ** 2] },
  { q: 'bobsleigh goes round a curve', keys: [30 ** 2 / 40], wrongs: [threeSignificantFigures(40 / 30 ** 2), 30 ** 2 * 40] },
  { q: 'cyclist takes a track bend', keys: [Math.sqrt(9 * 25)], wrongs: [9 * 25, 9 / 25] },
  // lesson 5
  { q: 'skater of mass 60 kilograms', keys: [60 * accelerationFromSpeed(2.5, 3)], wrongs: [60 * 2.5 ** 2, (60 * 2.5) / 3] },
  { q: 'puck of mass 0.2 kilograms', keys: [resultantForce(0.2, 0.5, 8)], wrongs: [0.2 * 0.5 * 8, (0.2 * 8 ** 2) / 0.5] },
  { q: 'motorcycle and rider of total mass 250', keys: [250 * accelerationFromSpeed(16, 40)], wrongs: [(250 * 16) / 40, 250 * 16 ** 2] },
  { q: 'toy of unknown mass', keys: [(4.5 * 1.5) / 3 ** 2], wrongs: [(4.5 * 3 ** 2) / 1.5] },
  { q: 'bead of mass 0.2 kilograms', keys: [resultantForce(0.2, 0.75, fromRpm(120))], sig: true, wrongs: [0.2 * 0.75 * 120 ** 2, threeSignificantFigures(0.2 * 0.75 * fromRpm(120))] },
  // lesson 6
  { q: 'mug of mass 0.3 kilograms', keys: [slipAngularSpeed(0.6, 0.2)], sig: true, wrongs: [(0.6 * G) / 0.2] },
  { q: 'person of mass 55 kilograms stands against', keys: [resultantForce(55, 2.8, 4)], wrongs: [55 * 2.8 * 4] },
  { q: 'cup rests on a rotating tray', keys: [(0.14 * 6 ** 2) / G], sig: true, wrongs: [threeSignificantFigures((0.14 * 6) / G)] },
  { q: 'suitcase rests on the turning platform', keys: [(0.45 * G) / 1.2 ** 2], sig: true, wrongs: [threeSignificantFigures(1.2 ** 2 / (0.45 * G))] },
  // flip it
  { q: 'model hovercraft', keys: [Math.sqrt((20 * 0.4) / 0.5)], wrongs: [(20 * 0.4) / 0.5] },
  { q: 'cyclist and bicycle of total mass 75', keys: [8 ** 2 / (480 / 75)], wrongs: [480 / 75 / 8 ** 2] },
  { q: 'toy boat of mass 0.15', keys: [Math.sqrt(5.4 / (0.15 * 0.6))], sig: true, wrongs: [5.4 / (0.15 * 0.6)] },
  { q: 'level bend of radius 60 metres', keys: [15 ** 2 / (G * 60)], sig: true, wrongs: [threeSignificantFigures((G * 60) / 15 ** 2)] },
  { q: 'parcel is on a turning disc', keys: [1.6 / (0.8 * 2 ** 2)], wrongs: [1.6 / (0.8 * 2)] },
  // mixed review
  { q: 'reflector on the rim', keys: [accelerationFromAngularSpeed(0.33, fromRpm(150))], sig: true, wrongs: [threeSignificantFigures(speedOf(0.33, fromRpm(150)))] },
  { q: 'The Earth turns once in 24 hours', keys: [speedOf(6370e3, TAU / (24 * 3600))], sig: true, wrongs: [threeSignificantFigures(speedOf(6370e3, TAU / (24 * 3600)) * 3.6)] },
  { q: 'laboratory centrifuge', keys: [Math.sqrt(5000 / 0.1)], sig: true, wrongs: [5000 / 0.1] },
  { q: 'man of mass 70 kilograms', keys: [resultantForce(70, 2.5, 1.2)], wrongs: [70 * 2.5 * 1.2] },
  { q: 'horse is exercised', keys: [(TAU * 6) / 4], sig: true, wrongs: [6 / 4] },
  // exam question 1
  { q: 'Find the angular speed of the platter', keys: [fromRpm(7200)], sig: true, wrongs: [7200] },
  { q: 'speed of a point on the edge of the platter', keys: [speedOf(0.05, fromRpm(7200))], sig: true, wrongs: [0.05] },
  { q: 'acceleration of a speck of dust', keys: [accelerationFromAngularSpeed(0.05, fromRpm(7200))], sig: true, wrongs: [threeSignificantFigures(speedOf(0.05, fromRpm(7200)) ** 2)] },
  // exam question 2
  { q: 'Find the speed of B, in metres per second', keys: [speedOf(1.6, 4)], wrongs: [1.6 / 4] },
  { q: 'size of the acceleration of A', keys: [accelerationFromAngularSpeed(0.8, 4)], wrongs: [speedOf(0.8, 4)] },
  { q: 'force of the rod on it', keys: [resultantForce(0.3, 1.6, 4)], wrongs: [speedOf(1.6, 4)] },
  // exam question 3
  { q: 'period of the satellite', keys: [(TAU * 6.8e6) / 7.7e3], sig: true, wrongs: [threeSignificantFigures(7.7e3 / 6.8e6)] },
  { q: 'size of the acceleration of the satellite', keys: [accelerationFromSpeed(7.7e3, 6.8e6)], sig: true, wrongs: [7.7e3 ** 2] },
  { q: 'force of the Earth', keys: [1200 * accelerationFromSpeed(7.7e3, 6.8e6)], sig: true, wrongs: [1200] },
  // exam question 4
  { q: 'greatest speed at which the particle', keys: [Math.sqrt((40 * 0.5) / 0.8)], wrongs: [(40 * 0.5) / 0.8] },
  { q: 'angular speed of the particle when it moves', keys: [5 / 0.5], wrongs: [5 * 0.5] },
  { q: 'make 25 revolutions', keys: [(25 * TAU) / (5 / 0.5)], sig: true, wrongs: [threeSignificantFigures(TAU / (5 / 0.5))] },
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
    [exactText(1200 / 60), threeSignificantFigures(fromRpm(1200))],
    [exactText(3000 / 60), threeSignificantFigures(fromRpm(3000)), threeSignificantFigures(speedOf(0.15, fromRpm(3000)))],
    [exactText(7 ** 2 + 7 ** 2), threeSignificantFigures(Math.hypot(7, 7))],
    [exactText(12 ** 2), exactText(accelerationFromSpeed(12, 40))],
    [exactText(18 ** 2), exactText(1.5 * accelerationFromSpeed(18, 12))],
    [exactText(0.3 * G), exactText((0.3 * G) / 1.5), exactText(slipAngularSpeed(0.3, 1.5))],
    [exactText(2400 / 800), exactText(12 ** 2 / (2400 / 800))],
  ]);
});

// ---- the numbers in the teaching text ----------------------------------------------------------------------------
test('the numbers printed in the examples, solutions and check-lines are the recomputed ones', () => {
  const decimals = [
    // lesson 1
    [TAU / 8, 3], [0.75 * TAU, 3], [TAU / 0.4, 2], [(1200 / 60) * TAU, 1], [(80 / 60) * TAU, 3], [0.4 * TAU, 3], [TAU / 90, 5], [(8 * 3) / TAU, 3], [TAU / 0.6, 3],
    // lesson 2
    [speedOf(0.15, 3), 2], [speedOf(0.35, 12), 1], [2.1 / 3, 1], [fromRpm(90), 4], [speedOf(0.2, fromRpm(90)), 4], [speedOf(0.15, fromRpm(3000)), 2],
    // lesson 3
    [Math.hypot(6, 6), 3], [Math.hypot(15, 15), 2], [Math.hypot(7, 7), 3],
    // lesson 4
    [accelerationFromSpeed(4, 2), 0], [27 / 3.6, 1], [accelerationFromSpeed(7.5, 15), 2], [accelerationFromAngularSpeed(0.06, 50), 0], [accelerationFromSpeed(12, 40), 1],
    // lesson 5
    [0.4 * accelerationFromSpeed(3, 0.5), 1], [(0.25 * 4 ** 2) / 0.8, 0], [resultantForce(0.6, 0.9, 5), 1], [(1.5 * 18 ** 2) / 12, 1], [fromRpm(120), 3], [resultantForce(0.2, 0.75, fromRpm(120)), 2],
    // lesson 6
    [resultantForce(8, 2, 0.9), 2], [resultantForce(0.01, 0.12, 5), 2], [0.4 * 0.01 * G, 4], [(0.35 * G) / 0.2, 2], [slipAngularSpeed(0.35, 0.2), 3], [slipAngularSpeed(0.6, 0.2), 3], [(0.14 * 6 ** 2) / G, 4], [(0.45 * G) / 1.2 ** 2, 4], [resultantForce(55, 2.8, 4), 0],
    // flip it
    [Math.sqrt((45 * 0.9) / 0.5), 0], [18 ** 2 / 4.5, 0], [Math.sqrt(12 / (0.3 * 0.5)), 3], [15 ** 2 / (G * 60), 4], [5.4 / 0.09, 0],
    // mixed review and the exam
    [accelerationFromAngularSpeed(0.33, fromRpm(150)), 2], [TAU / (24 * 3600) * 1e5, 3], [speedOf(6370e3, TAU / (24 * 3600)), 1], [Math.sqrt(50000), 1], [30 ** 2 / 40, 1], [Math.sqrt(9 * 25), 0], [1.6 / (0.8 * 2 ** 2), 1], [1.2 / 2, 1], [(20 * 0.4) / 0.5, 0], [70 * 2.5 * 1.2 ** 2, 0], [(TAU * 6) / 4, 4],
    [fromRpm(7200), 2], [speedOf(0.05, fromRpm(7200)), 2], [accelerationFromAngularSpeed(0.05, fromRpm(7200)), 0], [resultantForce(0.3, 1.6, 4), 2], [(TAU * 6.8e6) / 7.7e3, 0], [accelerationFromSpeed(7.7e3, 6.8e6), 3], [1200 * accelerationFromSpeed(7.7e3, 6.8e6), 0], [TAU / 10, 4], [(25 * TAU) / 10, 2],
  ];
  for (const [value, places] of decimals) assert.ok(page.includes(fixed(value, places)), `${fixed(value, places)} is printed on the page`);
});

// ---- mark schemes, the page's claims, the figures ----------------------------------------------------------------
test('every exam part has one mark-scheme line per mark', () => {
  const marked = questions.filter((q) => /data-marks="\d+"/.test(q.opening));
  assert.equal(marked.length, 12);
  for (const q of marked) assert.equal(q.markscheme.length, Number(/data-marks="(\d+)"/.exec(q.opening)[1]), q.text.slice(0, 50));
  assert.equal(marked.reduce((sum, q) => sum + Number(/data-marks="(\d+)"/.exec(q.opening)[1]), 0), 28);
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

test('the figures are drawn from the numbers the page states', () => {
  const names = Object.keys(FIGURES);
  assert.ok(names.length >= 3);
  for (const name of names) assert.ok(page.includes(`{fig:${name}}`), `${name} is on the page`);
  const record = FIGURES['circular-motion-record']();
  assert.ok(record.includes('0.15 m'), 'record: the radius');
  const change = FIGURES['circular-motion-change']();
  assert.match(change, /data-angle-swept="40"/);
  assert.match(change, /data-change="v_2 - v_1"/);
  const acceleration = FIGURES['circular-motion-acceleration']();
  assert.match(acceleration, /data-direction="centre"/);
  const string = FIGURES['circular-motion-string']();
  for (const text of ['0.5 m', '3 m s']) assert.ok(string.includes(text), `string: ${text}`);
  assert.match(string, /data-force="T"/);
  // every figure is drawn anticlockwise, and every arrow to the centre says so (no outward arrow)
  for (const name of names) assert.doesNotMatch(FIGURES[name](), /data-direction="outward"/, name);
  // a figure on a question never states the answer
  for (const name of names.filter((n) => n.includes('-q-'))) {
    const svg = FIGURES[name]();
    const words = svg.match(/<desc[^>]*>[\s\S]*?<\/desc>|<title>[\s\S]*?<\/title>/g)?.join(' ') ?? '';
    for (const answer of ['125', '375']) assert.doesNotMatch(words, new RegExp(`\\b${answer}\\b`), `${name}: ${answer}`);
    assert.doesNotMatch(svg, /data-acceleration=/, `${name}: a question figure draws no acceleration`);
  }
});

test('the page keeps its two words apart: the period is never written with the letter T, and no outward force is named', () => {
  const text = fullPage.replace(/\{md?:[^}]*\}/g, ' ').replace(/<[^>]+>/g, ' ');
  assert.doesNotMatch(fullPage, /\{m:T\s*=\s*frac\(2 pi/);
  assert.doesNotMatch(text, /centrifugal/i);
});

test('the just-enough box is the one place the page uses the word "just"', () => {
  assert.equal([...page.matchAll(/class="key just-enough"/g)].length, 2);
  assert.match(fullPage, /<b>Just enough of radians\.<\/b>/);
  assert.match(fullPage, /<b>Just enough of limiting friction\.<\/b>/);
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
  // every typed question between two section headings is one check set; keys must be distinct within it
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
    if (/^\d+$/.test(key)) continue; // a whole number, written in full (28400, 5550)
    const digits = key.replace('.', '').replace(/^0+/, '');
    assert.ok(digits.length >= 3, `${key} is short of 3 significant figures: ${q.text.slice(0, 60)}`);
  }
});

test('the acceleration of a body moving round a bend is described as pointing to the centre, not between the velocities', () => {
  assert.doesNotMatch(page, /between the two original directions/);
  assert.match(page, /It points from the middle of the bend towards the centre of the circle\./);
});

test('the lesson 4 key idea points to the reason in Why it works', () => {
  assert.match(page, /The reason is under &ldquo;Why the size is[^\n]*in &ldquo;Why it works&rdquo;\./);
});

test('the letter F is used only for friction, and exam question 2 gives only the masses it uses', () => {
  const exam = fullPage.slice(fullPage.indexOf('<h3>Question 2'), fullPage.indexOf('<h3>Question 3'));
  assert.doesNotMatch(exam, /\{m:F=/);
  assert.doesNotMatch(exam, /mass 0\.5 kg/);
  assert.match(exam, /Particle B, of mass 0\.3 kg/);
  const satellite = fullPage.slice(fullPage.indexOf('<h3>Question 3'), fullPage.indexOf('<h3>Question 4'));
  assert.doesNotMatch(satellite, /\{m:F=/);
});

test('the exam platter: the rounded and the unrounded routes to part (c) give the same 3 significant figures', () => {
  const unrounded = accelerationFromAngularSpeed(0.05, fromRpm(7200));
  const fromRoundedAngularSpeed = accelerationFromAngularSpeed(0.05, 754);
  const fromRoundedSpeed = 37.7 ** 2 / 0.05;
  for (const value of [unrounded, fromRoundedAngularSpeed, fromRoundedSpeed]) {
    assert.equal(threeSignificantFigures(value), '28400');
    assert.ok(Math.abs(value - 28450) > 10 && Math.abs(value - 28350) > 10, `${value} is near a rounding boundary`);
  }
});

test('the velocities before and after a quarter of a turn are equal in size and at a right angle, and the change is not given', () => {
  const svg = FIGURES['circular-motion-quarter-turn']();
  assert.deepEqual([...svg.matchAll(/data-velocity="(?:before|after)" data-speed="(\d+)"/g)].map((match) => match[1]), ['6', '6']);
  assert.match(svg, /data-right-angle="true"/);
  assert.doesNotMatch(svg.replace(/<[^>]*>/g, ' '), /8\.4|72/);
});
