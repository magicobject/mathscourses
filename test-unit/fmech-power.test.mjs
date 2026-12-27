// The Power topic page (src/pages/courses/further-mechanics/power.html): every answer key, every wrong-answer value, every
// faded blank and the numbers printed in the teaching text are recomputed here, from the numbers in each question, by
// formula (not read back from the page's own generator), and the page's figures are read back from their data.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { FIGURES } from '../src/book/fmech/figures/power.mjs';
import { TOPIC_EXTRAS } from '../src/book/fmech/topics/power.mjs';
import { GLOSSARY_ENTRIES } from '../src/book/fmech/glossary/power.mjs';
import { withoutPushIt } from './support/further-push-it.mjs';

const fullPage = readFileSync(join(import.meta.dirname, '..', 'src', 'pages', 'courses', 'further-mechanics', 'power.html'), 'utf8');
const page = withoutPushIt(fullPage); // the optional "Push it!" questions are checked in fmech-push-it.test.mjs

// ---- independent formulae -------------------------------------------------------------------------------------
const G = 9.8;
/** An exact value written as the page writes it (no floating point dust). */
const exactText = (value) => String(Number(value.toFixed(9)));
const threeSignificantFigures = (value) => String(Number(value.toPrecision(3)));
const sig = threeSignificantFigures;
/** a key to 3 significant figures, written the way the page must write it: 49.0 and 9.80 keep their zeros, 5390 and 28400 are whole numbers */
const threeSignificantKey = (value) => { const text = value.toPrecision(3); return text.includes('e') ? String(Number(text)) : text; };
const fourSignificant = (value) => String(Number(value.toPrecision(4)));
const sineOfDegrees = (degrees) => Math.sin((degrees * Math.PI) / 180);
/** the driving force of an engine of power (watts) at a speed */
const drivingForce = (powerWatts, speed) => powerWatts / speed;
/** the part of the weight along a slope, with the sine of its angle given */
const weightAlongSlope = (mass, sineOfAngle) => mass * G * sineOfAngle;
const kineticEnergy = (mass, speed) => 0.5 * mass * speed ** 2;
const potentialEnergy = (mass, height) => mass * G * height;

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
  { q: 'moves a body 12 metres along the line of the force', keys: [50 * 12], wrongs: [50 + 12] },
  { q: 'kinetic energy of a body of mass 6 kilograms', keys: [kineticEnergy(6, 3)], wrongs: [0.5 * 6 * 3, 6 * 3 ** 2] },
  { q: 'lifted at a steady speed by a vertical cable', keys: [35 * G], sig: true, wrongs: [35] },
  { q: 'resultant force of 1200 newtons acts on a car of mass 800', keys: [1200 / 800], wrongs: ['0.667', '0.6667'] },
  { q: 'part of its weight that acts down the slope', keys: [weightAlongSlope(20, sineOfDegrees(30))], sig: true, wrongs: [sig(20 * G * Math.cos((30 * Math.PI) / 180))] },
  // lesson 1
  { q: 'A motor does 7500 joules of work in 25 seconds', keys: [7500 / 25], wrongs: [7500 * 25] },
  { q: 'A pump has a power of 2.5 kilowatts', keys: [2500 * 12], wrongs: [2.5 * 12] },
  { q: 'lifting machine raises a crate of mass 120', keys: [(120 * G * 6) / 20], sig: true, wrongs: [sig(120 * G * 6), 120 * 6 / 20] },
  { q: 'engine of power 4.5 kilowatts does 63 kilojoules', keys: [63000 / 4500], wrongs: [4.5 * 63] },
  // lesson 2
  { q: 'engine works at 30 kilowatts while the van moves', keys: [drivingForce(30000, 25)], wrongs: [30 / 25, 30 * 25] },
  { q: 'motorbike moves at a constant 32 metres per second', keys: [(450 * 32) / 1000], wrongs: [450 * 32] },
  { q: 'works at 96 kilowatts and gives a driving force of 4800', keys: [96000 / 4800], wrongs: [4800 / 96000, 96 / 4800] },
  { q: 'winch lifts a load of mass 240', keys: [240 * G * 0.5], sig: true, wrongs: [240 * 0.5] },
  // lesson 3
  { q: 'coach has a greatest power of 110 kilowatts', keys: [110000 / 2750], wrongs: [110 / 2750] },
  { q: 'resistance to the motion of a barge', keys: [Math.sqrt(7500 / 30)], sig: true, wrongs: [7500 / 30] },
  { q: 'cyclist can produce a power of 250 watts', keys: [250 / 20], wrongs: [250 * 20] },
  { q: 'greatest speed of 32 metres per second on a level road', keys: [(1350 * 32) / 1000], wrongs: [1350 * 32] },
  // lesson 4
  { q: 'The hill is inclined at 15 degrees to the horizontal and the resistance is 500 newtons', keys: [((500 + weightAlongSlope(1100, sineOfDegrees(15))) * 10) / 1000], sig: true, wrongs: [(500 * 10) / 1000, sig(((500 + 1100 * G) * 10) / 1000)] },
  { q: 'total mass of 80 kilograms. She rides down a hill', keys: [(60 - weightAlongSlope(80, 1 / 25)) * 8], sig: true, wrongs: [sig((60 + weightAlongSlope(80, 1 / 25)) * 8)] },
  { q: 'greatest power of 45 kilowatts. The resistance is 600', keys: [45000 / (600 + weightAlongSlope(1000, 0.08))], sig: true, wrongs: [45000 / 600] },
  { q: 'lorry of mass 5000 kilograms climbs a hill', keys: [24000 / 9 - weightAlongSlope(5000, 0.03)], sig: true, wrongs: [sig(24000 / 9)] },
  // lesson 5
  { q: 'truck of mass 3000 kilograms', keys: [(drivingForce(54000, 12) - 1650) / 3000], sig: true, wrongs: ['1.50'] },
  { q: 'car of mass 900 kilograms is moving at 30', keys: [(drivingForce(18000, 30) - 900) / 900], sig: true, wrongs: [sig((900 - drivingForce(18000, 30)) / 900)] },
  { q: 'coach of mass 5000 kilograms is climbing', keys: [(drivingForce(80000, 16) - 1600 - weightAlongSlope(5000, 0.04)) / 5000], sig: true, wrongs: ['0.680'] },
  { q: 'speeding up at 0.9 metres per second squared', keys: [((500 + 1000 * 0.9) * 20) / 1000], sig: true, wrongs: ['10.0'] },
  // lesson 6
  { q: 'crane lifts a block of mass 2000', keys: [potentialEnergy(2000, 15) / 50], sig: true, wrongs: [sig(potentialEnergy(2000, 15))] },
  { q: 'sprinter of mass 70 kilograms', keys: [kineticEnergy(70, 9) / 3], wrongs: [kineticEnergy(70, 9), (0.5 * 70 * 9) / 3] },
  { q: 'pump raises 55 kilograms of water every second', keys: [potentialEnergy(55, 6) + kineticEnergy(55, 3)], sig: true, wrongs: [sig(potentialEnergy(55, 6)), kineticEnergy(55, 3)] },
  { q: 'constant 25 kilowatts for 12 seconds', keys: [Math.sqrt((2 * (25000 * 12 - 120000)) / 1000)], sig: true, wrongs: [sig(Math.sqrt((2 * 25000 * 12) / 1000))] },
  // flip it
  { q: 'greatest speed of 45 metres per second on a level road when its engine works at 72 kilowatts', keys: [drivingForce(72000, 45)], wrongs: [72 / 45, 72000 * 45] },
  { q: 'total mass of 70 kilograms. She produces a power of 300 watts', keys: [drivingForce(300, 4) - weightAlongSlope(70, 0.06)], sig: true, wrongs: [sig(drivingForce(300, 4)), sig(drivingForce(300, 4) + weightAlongSlope(70, 0.06))] },
  { q: 'lorry of mass 3000 kilograms has the same engine power', keys: [(2 * weightAlongSlope(3000, 0.02)) / (1 / 10 - 1 / 25) / 1000], sig: true, wrongs: [sig((2 * weightAlongSlope(3000, 0.02)) / (1 / 10 - 1 / 25))] },
  { q: 'van of mass 1200 kilograms has the same engine power', keys: [(2 * weightAlongSlope(1200, 0.04)) / (1 / 12 - 1 / 30) / 30 + weightAlongSlope(1200, 0.04)], sig: true, wrongs: [sig((2 * weightAlongSlope(1200, 0.04)) / (1 / 12 - 1 / 30) / 30)] },
  { q: 'greatest speed of 26 metres per second on a level road, against a constant resistance of 1250', keys: [(1250 * 26) / 1000], wrongs: [1250 * 26, '48.1', '48.08'] },
  // mixed review
  { q: 'A machine does 21600 joules of work in 2 minutes', keys: [21600 / 120], wrongs: [21600 / 2] },
  { q: 'travels at a constant 22 metres per second on a level road', keys: [(780 * 22) / 1000], sig: true, wrongs: [780 * 22] },
  { q: 'greatest power of 160 kilowatts', keys: [160000 / 3200], wrongs: [160 / 3200] },
  { q: 'lorry of mass 7500 kilograms moves up a hill', keys: [((2400 + weightAlongSlope(7500, 0.02)) * 14) / 1000], sig: true, wrongs: [sig((2400 * 14) / 1000)] },
  { q: 'car of mass 950 kilograms', keys: [(drivingForce(20000, 16) - 650) / 950], sig: true, wrongs: [sig(drivingForce(20000, 16) / 950)] },
  // exam question 1: resistance proportional to the speed
  { q: 'Find the value of k', keys: [drivingForce(32000, 40) / 40], wrongs: [drivingForce(32000, 40), 32000] },
  { q: 'Find the acceleration of the car when its speed is 25', keys: [(drivingForce(32000, 25) - 20 * 25) / 1300], sig: true, wrongs: [sig(drivingForce(32000, 25) / 1300), sig((drivingForce(32000, 25) - 800) / 1300)] },
  // exam question 2: a car towing a trailer
  { q: 'acceleration of the car and trailer when their speed', keys: [(drivingForce(18000, 12) - 400 - 200) / (900 + 300)], sig: true, wrongs: [sig(drivingForce(18000, 12) / (900 + 300)), sig((drivingForce(18000, 12) - 400) / (900 + 300))] },
  { q: 'tension in the tow bar', keys: [200 + 300 * ((drivingForce(18000, 12) - 600) / 1200)], wrongs: [300 * 0.75, -200 + 300 * 0.75] },
  { q: 'travel at a constant speed on the same level road', keys: [18000 / 600], wrongs: [18000 / 400] },
  // exam question 3: the lorry on a hill
  { q: 'greatest speed of the lorry up the hill', keys: [90000 / (2400 + weightAlongSlope(6000, 0.04))], sig: true, wrongs: [sig(90000 / 2400)] },
  { q: 'when it is climbing the hill at 10', keys: [(drivingForce(90000, 10) - 2400 - weightAlongSlope(6000, 0.04)) / 6000], sig: true, wrongs: ['1.10'] },
  // exam question 4: the pump
  { q: 'Find the power of the pump, in watts. Type the answer', keys: [potentialEnergy(60, 9) + kineticEnergy(60, 5)], sig: true, wrongs: [sig(potentialEnergy(60, 9)), kineticEnergy(60, 5)] },
  { q: 'mass of water it raises each second', keys: [7500 / (G * 9 + 0.5 * 5 ** 2)], sig: true, wrongs: ['85.0'] },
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
  assert.equal(multipleChoice.length, 11);
  for (const q of multipleChoice) {
    assert.equal([...q.block.matchAll(/<li data-correct>/g)].length, 1, q.text.slice(0, 50));
    assert.ok([...q.block.matchAll(/<li data-why="/g)].length >= 2, q.text.slice(0, 50));
    assert.match(q.block, /<ol class="ladder">/);
  }
});

test('the multiple-choice questions are marked right by working, from the numbers on the page', () => {
  // machine A does 600 J in 5 s, machine B 900 J in 10 s: A has the greater power
  assert.ok(600 / 5 > 900 / 10);
  // the cyclist's speed doubles with the same force: the power doubles
  assert.equal((8 * 100) / (4 * 100), 2);
  // Ali: 18 kW at 20 m/s is 900 N
  assert.equal(drivingForce(18000, 20), 900);
  // Beth: 500 N plus the part of the weight of an 800 kg car on a 0.05 hill, then 24 kW divided by it
  assert.ok(Math.abs(500 + weightAlongSlope(800, 0.05) - 892) < 1e-9);
  assert.ok(Math.abs(24000 / 892 - 26.91) < 0.005);
  // Chen: down the hill the weight helps, so 900 - 588
  assert.ok(Math.abs(weightAlongSlope(1500, 0.04) - 588) < 1e-9);
  assert.ok(Math.abs(900 - 588 - 312) < 1e-9);
  // Dana: the average power is 16 kW and the power at the end is 32 kW
  assert.equal(kineticEnergy(800, 20) / 10, 16000);
  assert.equal(800 * (20 / 10) * 20, 32000);
});

// ---- the faded examples ---------------------------------------------------------------------------------------
const fadedBlanks = [...page.matchAll(/<div class="worked faded">([\s\S]*?)<\/details>/g)].map((m) => [...m[1].matchAll(/<span class="blank" data-answers="([^"]*)"/g)].map((b) => b[1]));
test('every faded blank is recomputed', () => {
  const flipPower = (1470 * 70) / 3;
  assert.deepEqual(fadedBlanks, [
    [2.4 * 1000, 2400 * 25].map(exactText),
    [36 * 1000, drivingForce(36000, 4)].map(exactText),
    [84 * 1000, 3000].map(exactText).concat(exactText(84000 / 3000)),
    [weightAlongSlope(2500, 0.06), 1100 + weightAlongSlope(2500, 0.06)].map(exactText).concat(threeSignificantFigures(60000 / (1100 + weightAlongSlope(2500, 0.06)))),
    [drivingForce(26000, 8), drivingForce(26000, 8) - 450].map(exactText).concat(threeSignificantFigures((drivingForce(26000, 8) - 450) / 1300)),
    [potentialEnergy(150, 12), potentialEnergy(150, 12) / 30].map(exactText),
    [weightAlongSlope(1500, 0.05), flipPower, flipPower / 35 + weightAlongSlope(1500, 0.05)].map(exactText),
  ]);
});

// ---- the numbers in the teaching text ----------------------------------------------------------------------------
test('the numbers printed in the examples, solutions and check-lines are the recomputed ones', () => {
  const printed = [
    1800 / 6, 1800 / 3, 800 * 15, 25 * G, 25 * G * 8, (25 * G * 8) / 10, 54000 / 60, 54000 / 60 / 1000,
    520 * G, 520 * G * 0.75, 650 * 18, 650 * 18 / 1000, drivingForce(45000, 1) / 1500, 50000 / 2000, 10000 / 25, 25 * 20, 10000 / 20,
    1000 * G, 1000 * G * 0.1, 400 + 980, 1380 * 15,
    weightAlongSlope(8000, 0.04), 2100 + weightAlongSlope(8000, 0.04), (2100 + weightAlongSlope(8000, 0.04)) * 12,
    weightAlongSlope(900, 0.05), 700 - weightAlongSlope(900, 0.05), (700 - weightAlongSlope(900, 0.05)) * 20,
    drivingForce(30000, 15), 2000 - 800, drivingForce(280, 5), 56 - 25, drivingForce(36000, 10), weightAlongSlope(1800, 0.05), 3600 - 700 - weightAlongSlope(1800, 0.05),
    potentialEnergy(600, 20), potentialEnergy(600, 20) / 25, potentialEnergy(85, 7.5), kineticEnergy(85, 4), potentialEnergy(85, 7.5) + kineticEnergy(85, 4),
    kineticEnergy(300, 20), kineticEnergy(300, 20) / 8, 20 / 8, 300 * 2.5, 750 * 20,
    330 / 11, weightAlongSlope(1000, 0.05), 980 * 60, 58800 / 40 + 490, 58800 / 24, 1960 + 490,
    34300 / 14, 1715 + 735,
  ].map((value) => exactText(value));
  for (const text of printed) assert.ok(page.includes(text), `${text} is printed on the page`);
  const fourFigures = [
    75000 / (2100 + weightAlongSlope(8000, 0.04)), (280 / 5 - 25) / 84, (3600 - 700 - weightAlongSlope(1800, 0.05)) / 1800,
    (drivingForce(26000, 8) - 450) / 1300,
  ].map(fourSignificant);
  for (const text of fourFigures) assert.ok(page.includes(text), `${text} is printed on the page`);
  // lesson 4: the faded van's speed is shown to 5 significant figures, as the review asked
  assert.ok(page.includes(String(Number((60000 / (1100 + weightAlongSlope(2500, 0.06))).toPrecision(5)))));
  // the pump's total each second, shown with its half
  assert.ok(page.includes('6927.5'));
});

// ---- mark schemes, the page's claims, the figures ----------------------------------------------------------------
test('every exam part has one mark-scheme line per mark', () => {
  const marked = questions.filter((q) => /data-marks="\d+"/.test(q.opening));
  assert.equal(marked.length, 12);
  for (const q of marked) assert.equal(q.markscheme.length, Number(/data-marks="(\d+)"/.exec(q.opening)[1]), q.text.slice(0, 50));
  assert.equal(marked.reduce((sum, q) => sum + Number(/data-marks="(\d+)"/.exec(q.opening)[1]), 0), 32);
  const headings = [...page.matchAll(/<h3>Question \d \((\d+) marks\)/g)].map((m) => Number(m[1]));
  assert.deepEqual(headings, [8, 8, 8, 8]);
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
  assert.equal(names.length, 7);
  for (const name of names) assert.ok(page.includes(`{fig:${name}}`), `${name} is on the page`);
  const crane = FIGURES['power-crane']();
  assert.match(crane, /data-figure="forceDiagram"/);
  for (const text of ['mg', 'T']) assert.ok(crane.includes(`>${text}<`), `the crane figure shows ${text}`);
  const car = FIGURES['power-car-level']();
  for (const text of ['F', 'D', 'v', 'mg', 'R']) assert.ok(car.includes(`>${text}<`), `the car figure shows ${text}`);
  const hill = FIGURES['power-lorry-hill']();
  assert.match(hill, /data-figure="inclinedPlane"/);
  for (const text of ['F', 'D', 'v', 'mg', 'R']) assert.ok(hill.includes(`>${text}<`), `the hill figure shows ${text}`);
  // lesson 3: the driving force P / v falls until it meets the resistance, at the greatest speed of the example above it
  const forceAgainstSpeed = FIGURES['power-force-speed']();
  assert.match(forceAgainstSpeed, /data-figure="forceGraph" data-kind="force-speed"/);
  assert.ok(forceAgainstSpeed.includes('data-line-label="F"') && forceAgainstSpeed.includes('data-line-label="D"'));
  assert.deepEqual([...forceAgainstSpeed.matchAll(/data-points="([^"]*)"/g)].map((m) => m[1]), ['', '0,1500 60,1500'], 'the driving force is a curve and the resistance is the constant 1500 N');
  assert.equal(45000 / 30, 1500, 'the curve meets the line at the greatest speed of the worked example, 30 m/s');
  assert.match(forceAgainstSpeed, /data-t="30" data-y="1500"/);
  assert.ok(page.includes('{fig:power-force-speed}') && /power of 45 kW and a constant resistance D of 1500 N/.test(page));
  // the figure on the hill question shows only what the question gives, and never the answer
  const questionFigure = FIGURES['power-q-car-hill']();
  for (const text of ['500 N', '15°']) assert.ok(questionFigure.includes(text), `the question figure shows ${text}`);
  const words = questionFigure.match(/<desc[^>]*>[\s\S]*?<\/desc>|<title>[\s\S]*?<\/title>/g)?.join(' ') ?? '';
  for (const answer of ['32.9', '3290', '2790']) assert.doesNotMatch(words, new RegExp(`\\b${answer}\\b`), `the question figure's words give ${answer}`);
});

test('the worked examples agree with each other', () => {
  // the example-first car: 30 kW at 15 m/s gives a driving force of 2000 N and an acceleration of 1
  assert.equal((drivingForce(30000, 15) - 800) / 1200, 1);
  // the boat: at 20 m/s the driving force and the resistance are both 500 N
  assert.equal(drivingForce(10000, 20), 25 * 20);
  // the two-speed worked example balances in both directions
  assert.equal(58800 / 24, 1960 + 490);
  assert.equal(58800 / 40, 1960 - 490);
  // the two-speed faded example balances in both directions
  assert.equal(34300 / 14, 1715 + 735);
  assert.equal(34300 / 35, 1715 - 735);
  // the flip check examples balance in both directions
  const lorryPower = (2 * weightAlongSlope(3000, 0.02)) / (1 / 10 - 1 / 25);
  const lorryResistance = lorryPower / 25 + weightAlongSlope(3000, 0.02);
  assert.ok(Math.abs(lorryPower / 10 - (lorryResistance + weightAlongSlope(3000, 0.02))) < 1e-9);
  const vanPower = (2 * weightAlongSlope(1200, 0.04)) / (1 / 12 - 1 / 30);
  const vanResistance = vanPower / 30 + weightAlongSlope(1200, 0.04);
  assert.ok(Math.abs(vanPower / 12 - (vanResistance + weightAlongSlope(1200, 0.04))) < 1e-9);
  // exam question 1: at 40 m/s the resistance 40k equals the driving force, so k = 20, and the check at 25 and 30 m/s
  assert.equal(20 * 40, drivingForce(32000, 40));
  assert.ok(drivingForce(32000, 30) < drivingForce(32000, 25) && 20 * 30 > 20 * 25);
  // exam question 2: the two routes to the tension agree (car side and trailer side)
  const acceleration = (drivingForce(18000, 12) - 600) / 1200;
  assert.equal(drivingForce(18000, 12) - 400 - 425, 900 * acceleration);
  assert.equal(425 - 200, 300 * acceleration);
  // exam question 3: the greatest speed on the level is greater than up the hill
  assert.ok(90000 / 2400 > 90000 / (2400 + weightAlongSlope(6000, 0.04)));
  // exam question 4: the energy per kilogram is 100.7 J
  assert.ok(Math.abs(G * 9 + 0.5 * 25 - 100.7) < 1e-9);
});

test('the positive direction is stated, g is 9.8, and the page never writes the work done as W', () => {
  assert.match(page, /<b>Which way is positive\?<\/b> The positive direction is the way the vehicle or load is moving/);
  assert.doesNotMatch(page, /\{md?:W\s*=/);
  assert.match(page, /\{m:g\} is 9\.8 metres per second squared/);
  assert.match(page, /The work done is written in words, never as \{m:W\}/);
});

test('letters keep one meaning: P power, F driving force, D resistance, T tension, R reaction; no friction letter, no P or Q for particles', () => {
  assert.match(fullPage, /\{m:P\} is power in watts \(W\)/);
  assert.match(fullPage, /\{m:F\} is the driving force/);
  assert.match(fullPage, /\{m:D\} is the resistance to the motion/);
  assert.match(fullPage, /\{m:T\} is a tension and \{m:R\} is the normal reaction/);
  // the old meaning of F as friction, and the words for them, never appear
  assert.doesNotMatch(fullPage, /friction force|F is a friction/i);
  assert.doesNotMatch(fullPage.replace(/<[^>]+>/g, ' ').replace(/\{md?:[^}]*\}/g, ' '), /\b[PQ]\b(?!\s*=)/, 'a bare P or Q in the words');
  // the weight is written m g, and the resistance never has the letter R
  assert.doesNotMatch(fullPage, /\{m:R\*\d|\{m:R=frac\(\d+, \d+\)=\d/);
});

test('the board line says AS for all four boards, and AQA AS can leave out lesson 4 and the questions marked "on a hill"', () => {
  assert.match(TOPIC_EXTRAS.facts.examBoards, /AS content for all four/);
  assert.match(TOPIC_EXTRAS.facts.examBoards, /AQA&rsquo;s AS course \(MC7\) has no resolving/);
  assert.match(TOPIC_EXTRAS.facts.examBoards, /every question marked &ldquo;on a hill&rdquo;/);
  assert.match(page, /AQA&rsquo;s AS course \(MC7\) has no resolving, so AQA AS students can leave out this lesson and every question marked &ldquo;on a hill&rdquo;/);
});

test('every question that needs the part of the weight along a slope is marked "on a hill"', () => {
  const examThree = page.indexOf('<h3>Question 3 (8 marks): on a hill</h3>');
  const examFour = page.indexOf('<h3>Question 4');
  for (const q of questions) {
    if (!/\bhill\b|\bslope\b/i.test(q.text)) continue;
    const position = page.indexOf(q.block);
    const inHillExam = position > examThree && position < examFour;
    assert.ok(inHillExam || /on a hill|For the lesson on hills/i.test(q.text), `not marked: ${q.text.slice(0, 70)}`);
  }
  const marked = questions.filter((q) => /On a hill\.|\(on a hill\)/.test(q.text));
  assert.ok(marked.length >= 12, `${marked.length} questions marked`);
  // the hill examples and the hill faded examples are marked in their headings
  assert.equal([...page.matchAll(/<h3>[^<]*\(on a hill\)<\/h3>/g)].length, 7);
});

test('lesson 4 gives the weight along the slope, the link to Inclined planes and one "Just enough" box', () => {
  assert.match(page, /<a href="\.\.\/a-level-mechanics\/inclined-planes\.html">Inclined planes<\/a>/);
  assert.equal([...page.matchAll(/just-enough/g)].length, 1);
  assert.ok(Math.abs(weightAlongSlope(20, sineOfDegrees(30)) - 98) < 1e-9);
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

test('kilowatts are changed to watts in every solution that starts from a power in kilowatts', () => {
  // the slip is on the page as wrong answers, and the page says so in its trap list
  assert.match(page, /Using a power in kilowatts as if it were in watts\. Multiply by 1000 first\./);
  assert.ok(typed.filter((q) => /kilowatts?/.test(q.text) && q.wrongs.length > 0).length >= 8);
});

test('the topic accuracy note gives a negative answer that is not a worked answer on the page', () => {
  const sample = /as in (-[\d.]+)\./.exec(TOPIC_EXTRAS.facts.accuracyNotes)[1];
  assert.equal(page.includes(sample), false, `${sample} is on the page`);
  const key = (value) => typed.some((q) => q.keys.includes(value));
  assert.equal(key(sample), false);
});

test('the page never uses the words book or centrifugal, and the glossary entries are complete', () => {
  assert.doesNotMatch(fullPage.replace(/<[^>]+>/g, ' '), /\b(book|centrifugal)\b/i);
  for (const entry of GLOSSARY_ENTRIES) {
    for (const field of ['id', 'term', 'strand', 'def', 'example', 'watch']) assert.ok(entry[field], `${entry.id} has ${field}`);
    assert.equal(entry.strand, 'fm-energy');
  }
});

test('review fixes: the hills lesson opens with its "Just enough" box, the pump says what h is, and a flip question is on a level road', () => {
  assert.match(page, /<div class="key just-enough">\s*<p><b>Just enough of weight down a slope and friction\.<\/b>[^]*?\{m:50\*9\.8\*0\.1=49\} newtons[^]*?inclined-planes\.html/);
  assert.ok(Math.abs(50 * G * 0.1 - 49) < 1e-9);
  assert.ok(page.indexOf('Just enough of weight down a slope') < page.indexOf('<b>An example first.</b> A car of mass 1000 kg climbs'), 'the box comes before the lesson uses it');
  assert.match(page, /raises \{m:m\} kilograms of water each second through a height \{m:h\} metres/);
  assert.match(page, /That multiplies the 800 newtons by the speed\. The resistance is \{m:k v\}, so divide it by the speed\./);
  const flipSet = page.slice(page.indexOf('Check your knowledge: flip it'), page.indexOf('Spot the mistake'));
  assert.equal([...flipSet.matchAll(/<div class="q"/g)].length, 5);
  assert.equal([...flipSet.matchAll(/<b>On a hill\.<\/b>/g)].length, 3, 'two of the five are on a level road, so AQA AS students get two');
});

test('the forces along the slope balance, going up and going down, and gravity points down both times', () => {
  const svg = FIGURES['power-up-and-down']();
  const forces = [...svg.matchAll(/data-force="([^"]+)" data-size="([\d.]+)" data-direction="(up|down)"/g)].map(([, name, size, direction]) => ({ name, size: Number(size), direction }));
  assert.equal(forces.length, 6);
  for (const [panel, drivingForceDirection] of [[forces.slice(0, 3), 'up'], [forces.slice(3), 'down']]) {
    assert.equal(panel.reduce((sum, { size, direction }) => sum + (direction === 'up' ? size : -size), 0), 0, 'a steady speed');
    const directionOf = (name) => panel.find((force) => force.name === name).direction;
    assert.equal(directionOf('F'), drivingForceDirection);
    assert.notEqual(directionOf('D'), drivingForceDirection, 'the resistance is against the motion');
    assert.equal(directionOf('mg sin \u03b8'), 'down');
  }
});

test('the boat figure marks the crossing with a letter and does not number it', () => {
  const svg = FIGURES['power-growing-resistance']();
  const [, markX, markY] = svg.match(/<circle class="pt"[^>]* cx="([^"]+)" cy="([^"]+)"/).map(Number);
  const heightAtMark = (points) => {
    const after = points.findIndex(([x]) => x >= markX);
    const [[x1, y1], [x2, y2]] = [points[after - 1], points[after]];
    return y1 + ((y2 - y1) * (markX - x1)) / (x2 - x1);
  };
  const lines = [...svg.matchAll(/<polyline class="curve[^"]*"[^>]* points="([^"]+)"/g)].map(([, points]) => points.split(' ').map((point) => point.split(',').map(Number)));
  assert.equal(lines.length, 2);
  for (const line of lines) assert.ok(Math.abs(heightAtMark(line) - markY) < 0.5, 'A is on the curve and on the line');
  assert.ok(svg.includes('>A<') && svg.includes('>D<'));
  for (const answer of ['20', '500']) assert.doesNotMatch(svg, new RegExp(`>${answer}<`));
  assert.doesNotMatch(svg.match(/<title[^]*<\/desc>/)[0], /\b(20|500)\b/);
});
