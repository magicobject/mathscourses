// The Work and power with vectors topic page (src/pages/courses/further-mechanics/work-power-vectors.html):
// every answer key, every wrong-answer value, every faded blank and the numbers printed in the teaching text are
// recomputed here, from the numbers in each question, by vector arithmetic (not read back from the page), and the
// page's figures are read back from their data.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { FIGURES, SLEDGE } from '../src/book/fmech/figures/work-power-vectors.mjs';
import { TOPIC_EXTRAS } from '../src/book/fmech/topics/work-power-vectors.mjs';
import { GLOSSARY_ENTRIES } from '../src/book/fmech/glossary/work-power-vectors.mjs';
import { withoutPushIt } from './support/further-push-it.mjs';

const fullPage = readFileSync(join(import.meta.dirname, '..', 'src', 'pages', 'courses', 'further-mechanics', 'work-power-vectors.html'), 'utf8');
const page = withoutPushIt(fullPage); // the optional "Push it!" questions are checked in fmech-push-it.test.mjs

// ---- independent vector arithmetic ---------------------------------------------------------------------------------
/** An exact value written as the page writes it (no floating point dust). */
const exactText = (value) => String(Number(value.toFixed(9)));
const threeSignificantFigures = (value) => value.toPrecision(3);
const degrees = (radians) => (radians * 180) / Math.PI;
const plus = ([ax, ay], [bx, by]) => [ax + bx, ay + by];
const minus = ([ax, ay], [bx, by]) => [ax - bx, ay - by];
const dot = ([ax, ay], [bx, by]) => ax * bx + ay * by;
const magnitude = (vector) => Math.sqrt(dot(vector, vector));
const sumOf = (vectors) => vectors.reduce(plus, [0, 0]);
const kineticEnergy = (mass, velocity) => 0.5 * mass * dot(velocity, velocity);
/** The speed after, from the work-energy principle, for a particle that has `velocity` and is given `work` joules. */
const speedAfter = (mass, velocity, work) => Math.sqrt((2 * (kineticEnergy(mass, velocity) + work)) / mass);
const angleBetween = (a, b) => degrees(Math.acos(dot(a, b) / (magnitude(a) * magnitude(b))));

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
  };
});
const typed = questions.filter((q) => q.keys !== null);

// the data of the page's scenarios, named so a number is read from one place
const SCENARIOS = {
  lesson3Check3: { mass: 1.5, velocity: [2, 2], force: [12, 3], displacement: [6, 3] },
  lesson3Check2: { mass: 2, velocity: [8, 15], work: 35 },
  mixedStart: { mass: 2, force: [10, 5], displacement: [4, 2] },
  examOne: { mass: 3, velocity: [2, 2], start: [2, 1], end: [10, 7], force: [6, 3] },
  examTwo: { mass: 2, force: [4, 4], velocityAt: (t) => [2 * t, 2 * t - 9] },
  examThree: { mass: 1.5, velocity: [2, -1], forces: [[4, 5], [-1, -2]], displacement: [8, 2], seconds: 2 },
  examFour: { start: [1, 2], end: [5, 5], work: 8 },
};

/** sig: the key is rounded to 3 significant figures; otherwise it is exact. wrongs are written as the page writes them. */
const CASES = [
  // warm-up
  { q: 'trolley of mass 6 kilograms', keys: [kineticEnergy(6, [5, 0])], wrongs: [6 * 25, 0.5 * 6 * 5] },
  { q: 'constant force of 36 newtons', keys: [36 * 4], wrongs: [36 / 4, 36 + 4] },
  { q: 'Work out (6<b>i</b> + 2<b>j</b>)', keys: [minus([6, 2], [3, -5])[1]], wrongs: [2 - 5, -minus([6, 2], [3, -5])[1]] },
  { q: 'acute angle whose cosine is 0.6', keys: [degrees(Math.acos(0.6))], sig: true, wrongs: [threeSignificantFigures(Math.acos(0.6)), threeSignificantFigures(degrees(Math.asin(0.6)))] },
  // lesson 1
  { q: 'moves a trolley through a displacement (5<b>i</b> + 12<b>j</b>)', keys: [dot([6, 8], [5, 12])], wrongs: [magnitude([6, 8]) * magnitude([5, 12])] },
  { q: 'from the point with position vector (2<b>i</b> + 7<b>j</b>)', keys: [dot([4, -3], minus([6, 1], [2, 7]))], wrongs: [dot([4, -3], [6, 1]), dot([4, -3], minus([2, 7], [6, 1]))] },
  { q: 'A constant force (&minus;8<b>i</b>', keys: [dot([-8, 5], [3, 2])], wrongs: [8 * 3 + 5 * 2, -dot([-8, 5], [3, 2])] },
  { q: 'A constant force (7<b>i</b> + 24<b>j</b>)', keys: [angleBetween([7, 24], [9, 12])], sig: true, wrongs: [threeSignificantFigures(dot([7, 24], [9, 12]) / 375), threeSignificantFigures(90 - angleBetween([7, 24], [9, 12]))] },
  // lesson 2
  { q: 'Two forces, (8<b>i</b> + <b>j</b>)', keys: [dot(plus([8, 1], [-2, 3]), [2, 5])], wrongs: [dot([8, 1], [2, 5])] },
  { q: 'Three forces act on a particle', keys: [dot(sumOf([[4, -2], [-7, 1], [5, 6]]), [-2, 3])], wrongs: [dot([4, -2], [-2, 3])] },
  { q: 'One of them does 36 joules', keys: [-20 - 36], wrongs: [20 - 36, 20 + 36] },
  // lesson 3
  { q: 'A particle of mass 10 kilograms has velocity', keys: [kineticEnergy(10, [5, -12])], wrongs: [10 * 169, kineticEnergy(10, [5, 0])] },
  { q: 'The total work done on it is 35 joules', keys: [speedAfter(2, [8, 15], 35)], wrongs: [threeSignificantFigures(Math.sqrt(35)), magnitude([8, 15])] },
  { q: 'A particle of mass 1.5 kilograms has velocity (2', keys: [speedAfter(1.5, [2, 2], dot([12, 3], [6, 3]))], sig: true, wrongs: [threeSignificantFigures(Math.sqrt((2 * 81) / 1.5)), threeSignificantFigures(magnitude([2, 2]))] },
  { q: 'of mass 6 kilograms changes from', keys: [kineticEnergy(6, [3, 4]) - kineticEnergy(6, [2, 1])], wrongs: [kineticEnergy(6, [3, 0]) - kineticEnergy(6, [2, 0])] },
  // lesson 4
  { q: 'acts on a body moving with velocity (2<b>i</b> &minus; 3<b>j</b>)', keys: [dot([9, 4], [2, -3])], wrongs: [9 * 2, 9 * 2 + 4 * 3] },
  { q: 'A resistance force', keys: [dot([-6, -8], [3, 4])], wrongs: [-dot([-6, -8], [3, 4])] },
  { q: 'when t = 2, in watts', keys: [dot([3, 2], [4 * 2, 10 - 2])], wrongs: [3 * 8 + 2 * 10] },
  { q: 'moves a particle through a displacement (10<b>i</b> + 5<b>j</b>)', keys: [dot([4, 3], [10, 5]) / 5], wrongs: [dot([4, 3], [10, 5]), dot([4, 3], [10, 5]) * 5] },
  // lesson 5
  { q: 'is pulled by a string with force', keys: [dot(plus([-4, 10], [2, 3]), [5, 2])], wrongs: [magnitude([-4, 10]) * magnitude([5, 2]) + dot([2, 3], [5, 2])] },
  { q: 'Two forces, (3<b>i</b> &minus; <b>j</b>)', keys: [dot(plus([3, -1], [4, 1]), [2, 6])], wrongs: [3 * 2 + dot([4, 1], [2, 6])] },
  // flip it
  { q: 'A force (k<b>i</b> &minus; 7<b>j</b>)', keys: [(10 + 7 * 2) / 2], wrongs: [10 / 2, (10 - 7 * 2) / 2] },
  { q: 'A force (4<b>i</b> + 5<b>j</b>) newtons does 6 joules', keys: [(6 - 5 * 2) / 4], wrongs: [6 / 4, (6 + 5 * 2) / 4] },
  { q: 'A force (4<b>i</b> + 6<b>j</b>) newtons has no power', keys: [(0 - 6 * 2) / 4], wrongs: [(6 * 2) / 4] },
  { q: 'has power 24 watts', keys: [(24 + 2 * 3) / 6], wrongs: [24 / 6, (24 - 2 * 3) / 6] },
  { q: 'The kinetic energy of a particle rises by 36 joules', keys: [(36 - 2 * 5) / 2], wrongs: [36 / 2, (36 + 2 * 5) / 2] },
  // mixed review
  { q: 'rest. A constant force (10<b>i</b>', keys: [speedAfter(2, [0, 0], dot(SCENARIOS.mixedStart.force, SCENARIOS.mixedStart.displacement))], sig: true, wrongs: ['50.0'] },
  { q: 'Two forces, (5<b>i</b> + <b>j</b>)', keys: [dot(plus([5, 1], [-2, 3]), [4, 2])], wrongs: [dot([5, 1], [4, 2])] },
  { q: 'A force (k<b>i</b> + 2<b>j</b>) newtons moves a particle', keys: [(29 - 2 * 4) / 3], wrongs: [(29 - 2 * 3) / 5] },
  { q: 'of mass 0.5 kilograms changes from', keys: [kineticEnergy(0.5, [6, 3]) - kineticEnergy(0.5, [2, 4])], wrongs: [kineticEnergy(0.5, [6, 0]) - kineticEnergy(0.5, [2, 0])] },
  // exam question 1
  { q: 'Find the work done by the force, in joules. Type', keys: [dot(SCENARIOS.examOne.force, minus(SCENARIOS.examOne.end, SCENARIOS.examOne.start))], wrongs: [dot(SCENARIOS.examOne.force, SCENARIOS.examOne.end)] },
  { q: 'Find the angle between the force and the displacement, in degrees. Type', keys: [angleBetween(SCENARIOS.examOne.force, minus(SCENARIOS.examOne.end, SCENARIOS.examOne.start))], sig: true, wrongs: [threeSignificantFigures(Math.cos((angleBetween(SCENARIOS.examOne.force, [8, 6]) * Math.PI) / 180))] },
  { q: 'speed of the particle when it reaches the second point', keys: [speedAfter(3, SCENARIOS.examOne.velocity, 66)], sig: true, wrongs: ['6.63', '52.0'] },
  // exam question 2
  { q: 'power of the force when t = 4', keys: [dot(SCENARIOS.examTwo.force, SCENARIOS.examTwo.velocityAt(4))], wrongs: [dot(SCENARIOS.examTwo.force, [8, -9])] },
  { q: 'time at which the force has no power', keys: [36 / 16], wrongs: [9 / 2] },
  { q: 'power of the force when t = 1', keys: [dot(SCENARIOS.examTwo.force, SCENARIOS.examTwo.velocityAt(1))], wrongs: [-dot(SCENARIOS.examTwo.force, SCENARIOS.examTwo.velocityAt(1))] },
  // exam question 3
  { q: 'by the two forces, in joules. Type', keys: [dot(sumOf(SCENARIOS.examThree.forces), SCENARIOS.examThree.displacement)], wrongs: [dot(SCENARIOS.examThree.forces[0], SCENARIOS.examThree.displacement)] },
  { q: 'speed of the particle at the end of the displacement', keys: [speedAfter(1.5, SCENARIOS.examThree.velocity, 30)], sig: true, wrongs: [threeSignificantFigures(Math.sqrt((2 * 30) / 1.5))] },
  { q: 'average power of the two forces over the 2 seconds', keys: [30 / SCENARIOS.examThree.seconds], wrongs: [30 * SCENARIOS.examThree.seconds] },
  // exam question 4
  { q: 'Find the value of k. Type', keys: [(SCENARIOS.examFour.work + 4 * 3) / 4], wrongs: [(SCENARIOS.examFour.work + 4 * 5) / 5] },
  { q: 'Using your value of k', keys: [dot([5, -4], [3, 2])], wrongs: [5 * 3] },
  { q: 'At a later instant', keys: [(4 * 5) / 5], wrongs: [-((4 * 5) / 5)] },
];

test('every typed-answer question on the page has a recomputed case, and every case is on the page', () => {
  assert.equal(CASES.length, typed.length, `${typed.length} typed questions on the page`);
  for (const testCase of CASES) {
    const matches = typed.filter((q) => q.text.includes(testCase.q));
    assert.equal(matches.length, 1, `"${testCase.q}" should match exactly one typed question, matched ${matches.length}`);
  }
});

for (const testCase of CASES) {
  test(`key and wrong answers of: ${testCase.q}`, () => {
    const question = typed.find((q) => q.text.includes(testCase.q));
    const written = (value) => (testCase.sig ? threeSignificantFigures(value) : exactText(value));
    const expectedKeys = [...new Set(testCase.keys.map(written))];
    assert.deepEqual(question.keys, expectedKeys, 'the keys');
    if (testCase.sig) {
      for (const value of testCase.keys) {
        // a key must not sit on a rounding edge: the value is clearly inside one 3 s.f. step
        const stepSize = 10 ** (Math.floor(Math.log10(Math.abs(value))) - 2);
        const fraction = Math.abs(value) / stepSize;
        assert.ok(Math.abs(fraction - Math.floor(fraction) - 0.5) > 0.05, `${value} is too close to a rounding boundary`);
      }
      assert.match(question.text, /3 significant figures/);
    }
    const expectedWrongs = testCase.wrongs.map((value) => (typeof value === 'string' ? value : exactText(value)));
    assert.deepEqual(question.wrongs, expectedWrongs, 'the wrong-answer values');
    for (const wrong of expectedWrongs) assert.ok(!question.keys.some((key) => Number(key) === Number(wrong)), `wrong ${wrong} is also a key`);
    if (question.markscheme.length > 0) assert.ok(question.keys.some((key) => question.markscheme.at(-1).replaceAll('&minus;', '-').includes(key)), 'the last mark names the answer');
  });
}

// ---- the multiple-choice questions ---------------------------------------------------------------------------------
test('every multiple-choice question has one right option, a reason on each wrong one, and a ladder', () => {
  const multipleChoice = questions.filter((q) => /data-type="mc"/.test(q.opening));
  assert.equal(multipleChoice.length, 10);
  for (const q of multipleChoice) {
    assert.equal([...q.block.matchAll(/<li data-correct>/g)].length, 1, q.text.slice(0, 50));
    assert.ok([...q.block.matchAll(/<li data-why="/g)].length >= 2, q.text.slice(0, 50));
    assert.match(q.block, /<ol class="ladder">/);
  }
});

// ---- the faded examples ---------------------------------------------------------------------------------------
const fadedBlanks = [...page.matchAll(/<div class="worked faded">([\s\S]*?)<\/details>/g)].map((m) => [...m[1].matchAll(/<span class="blank" data-answers="([^"]*)"/g)].map((b) => b[1]));
test('every faded blank is recomputed', () => {
  const lesson1 = [10 * 3, -4 * 6, dot([10, -4], [3, 6])];
  const lesson2 = dot(plus([5, -3], [2, 8]), [6, 1]);
  const lesson3Work = dot([3, 3], [6, -2]);
  const lesson3Before = kineticEnergy(3, [2, -2]);
  const lesson4 = [7 * 3, -2 * 5, dot([7, -2], [3, 5])];
  const lesson5 = [8 * 3, -6 * 4, dot([8, -6], [3, 4])];
  const flip = [24 + 2 * 3, (24 + 2 * 3) / 5];
  assert.deepEqual(fadedBlanks, [
    lesson1.map(exactText),
    [exactText(5 + 2), exactText(-3 + 8), exactText(lesson2)],
    [exactText(lesson3Work), exactText(lesson3Before), exactText(lesson3Before + lesson3Work), exactText(speedAfter(3, [2, -2], lesson3Work))],
    lesson4.map(exactText),
    lesson5.map(exactText),
    flip.map(exactText),
  ]);
});

// ---- the numbers in the teaching text ----------------------------------------------------------------------------
test('the numbers printed in the examples, solutions and check-lines are the recomputed ones', () => {
  const printed = [
    // lesson 1: the example, the crate, the bead, the cart
    dot([3, 4], [8, 6]), magnitude([3, 4]), magnitude([8, 6]), dot([3, 4], [8, 6]) / 50, angleBetween([3, 4], [8, 6]).toFixed(1),
    ...minus([4, 6], [1, 2]), dot([12, 5], [3, 4]), dot([-6, 9], [5, 2]),
    // lesson 2: the sledge, three forces, wind and water, the trolley
    dot([10, 4], [5, 2]), dot([-3, 6], [5, 2]), dot(plus([10, 4], [-3, 6]), [5, 2]), ...plus([10, 4], [-3, 6]),
    ...sumOf([[6, 2], [-1, 7], [-2, -4]]), dot(sumOf([[6, 2], [-1, 7], [-2, -4]]), [4, 2]), dot([6, 2], [4, 2]), dot([-1, 7], [4, 2]), dot([-2, -4], [4, 2]),
    ...plus([9, 4], [-5, 2]), dot(plus([9, 4], [-5, 2]), [7, 3]), dot([9, 4], [7, 3]), dot(plus([9, 4], [-5, 2]), [7, 3]) - dot([9, 4], [7, 3]),
    dot(plus([5, -3], [2, 8]), [6, 1]),
    // lesson 3: the puck, the sledge, the trolley, the particle
    magnitude([6, 8]), kineticEnergy(0.5, [6, 8]), kineticEnergy(12, [-2, 5]), dot([-2, 5], [-2, 5]),
    dot([6, 2], [5, 5]), kineticEnergy(4, [1, 2]), kineticEnergy(4, [1, 2]) + dot([6, 2], [5, 5]), speedAfter(4, [1, 2], dot([6, 2], [5, 5])),
    speedAfter(3, [2, -2], dot([3, 3], [6, -2])),
    // lesson 4: the example, the cable car, average power, the body
    dot([2, 6], [3, 1]), dot([14, -5], [2, 4]), dot([5, 3], [12, 8]), dot([5, 3], [12, 8]) / 4, dot([7, -2], [3, 5]),
    // lesson 5: the string, two forces, the force with no power
    dot([-3, 4], [4, 3]), dot([6, -4], [2, 3]), dot([12, -5], [5, 12]), dot([3, 2], [5, 12]), dot([8, -6], [3, 4]),
    // flip it
    dot([4, 3], [4, 5]), (31 - 15) / 4, (24 + 6) / 5,
    // spot the mistake
    dot([4, 3], [2, 6]), ...minus([5, 8], [1, 2]), dot([3, -1], minus([5, 8], [1, 2])), kineticEnergy(2, [12, 16]),
  ];
  for (const value of printed) {
    const text = typeof value === 'string' ? value : exactText(value);
    assert.ok(page.includes(text.replace(/^-/, '')), `${text} is printed on the page`);
  }
  // the work of a force at right angles is zero in each example that says so
  assert.equal(dot([-3, 4], [4, 3]), 0);
  assert.equal(dot([6, -4], [2, 3]), 0);
  assert.equal(dot([12, -5], [5, 12]), 0);
  assert.equal(dot([8, -6], [3, 4]), 0);
  assert.equal(dot([-6, 8], [4, 3]), 0);
  assert.equal(dot([-4, 3], [6, 8]), 0);
  assert.equal(dot([-4, 10], [5, 2]), 0);
  assert.equal(dot([-3, 4], [8, 6]), 0);
  assert.equal(dot([3, -1], [4, 1]) , 11);
  // the scalar product spreads over a sum, which both routes in lesson 2 rely on
  assert.equal(dot([8, 1], [2, 5]) + dot([-2, 3], [2, 5]), dot(plus([8, 1], [-2, 3]), [2, 5]));
});

test('the physics is possible: kinetic energy never goes negative, and the speed squared is never negative', () => {
  for (const [mass, velocity, work] of [[4, [1, 2], 40], [3, [2, -2], 12], [2, [8, 15], 35], [1.5, [2, 2], 81], [1.5, [2, -1], 30], [3, [2, 2], 66], [2, [0, 0], 50], [6, [2, 1], 60]]) {
    assert.ok(kineticEnergy(mass, velocity) + work > 0);
  }
  // F = ma: each set-up that gives a force, a start velocity and a displacement is one the force can really produce.
  // The displacement is u t + half a t squared with a = F / m, for one time t that fits both components.
  const displacementAfter = (mass, velocity, force, seconds) => [0, 1].map((axis) => velocity[axis] * seconds + 0.5 * (force[axis] / mass) * seconds ** 2);
  const setUps = [
    { name: 'worked example, lesson 3', mass: 4, velocity: [1, 2], force: [6, 2], seconds: 2, displacement: [5, 5] },
    { name: 'faded example, lesson 3', mass: 3, velocity: [2, -2], force: [3, 3], seconds: 2, displacement: [6, -2] },
    { name: 'check question, lesson 3', mass: 1.5, velocity: [2, 2], force: [12, 3], seconds: 1, displacement: [6, 3] },
    { name: 'exam question 1', mass: 3, velocity: SCENARIOS.examOne.velocity, force: SCENARIOS.examOne.force, seconds: 2, displacement: minus(SCENARIOS.examOne.end, SCENARIOS.examOne.start) },
    { name: 'exam question 3', mass: 1.5, velocity: SCENARIOS.examThree.velocity, force: sumOf(SCENARIOS.examThree.forces), seconds: SCENARIOS.examThree.seconds, displacement: SCENARIOS.examThree.displacement },
  ];
  for (const setUp of setUps) {
    const reached = displacementAfter(setUp.mass, setUp.velocity, setUp.force, setUp.seconds);
    assert.ok(reached.every((value, axis) => Math.abs(value - setUp.displacement[axis]) < 1e-9), `${setUp.name}: F = ma gives ${reached}`);
    // the work done is the rise in kinetic energy, so the final speed squared is consistent with v = u + a t
    const finalVelocity = [0, 1].map((axis) => setUp.velocity[axis] + (setUp.force[axis] / setUp.mass) * setUp.seconds);
    assert.ok(Math.abs(kineticEnergy(setUp.mass, finalVelocity) - kineticEnergy(setUp.mass, setUp.velocity) - dot(setUp.force, setUp.displacement)) < 1e-9, `${setUp.name}: work-energy`);
  }
  // from rest the displacement lies along the force (mixed review question 1)
  const { force: restForce, displacement: restDisplacement } = SCENARIOS.mixedStart;
  assert.equal(restForce[0] * restDisplacement[1], restForce[1] * restDisplacement[0]);
  // exam question 2: the velocity changes by F / m each second, so the one force on the particle is (4, 4) N
  const { mass: examTwoMass, force: examTwoForce, velocityAt } = SCENARIOS.examTwo;
  assert.deepEqual(minus(velocityAt(1), velocityAt(0)).map((value) => value * examTwoMass), examTwoForce);
  // the power of the three exam moments follows the expression 16 t - 36 on the page
  for (const t of [1, 2.25, 4]) assert.ok(Math.abs(dot(SCENARIOS.examTwo.force, SCENARIOS.examTwo.velocityAt(t)) - (16 * t - 36)) < 1e-9);
  assert.equal(SCENARIOS.lesson3Check3.mass, 1.5);
  assert.equal(SCENARIOS.lesson3Check2.work, 35);
});

// ---- mark schemes, the page's claims, the figures ----------------------------------------------------------------
test('every exam part has one mark-scheme line per mark', () => {
  const marked = questions.filter((q) => /data-marks="\d+"/.test(q.opening));
  assert.equal(marked.length, 12);
  for (const q of marked) assert.equal(q.markscheme.length, Number(/data-marks="(\d+)"/.exec(q.opening)[1]), q.text.slice(0, 50));
  assert.equal(marked.reduce((sum, q) => sum + Number(/data-marks="(\d+)"/.exec(q.opening)[1]), 0), 28);
  const headings = [...page.matchAll(/<h3>Question \d \((\d+) marks\)<\/h3>/g)].map((m) => Number(m[1]));
  assert.deepEqual(headings, [7, 7, 7, 7]);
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
  assert.equal(names.length, 4);
  for (const name of names) assert.ok(page.includes(`{fig:${name}}`), `${name} is on the page`);
  const angle = FIGURES['work-power-vectors-angle']();
  assert.match(angle, /data-before="3,4" data-after="8,6"/);
  assert.ok(angle.includes(`${angleBetween([3, 4], [8, 6]).toFixed(1)}°`), 'the angle on the first figure');
  assert.match(angle, /data-key="force and displacement"/);
  assert.match(angle, />force and displacement<\/text>/);
  assert.doesNotMatch(angle, /data-key="velocity"|>velocity<\/text>/);
  const power = FIGURES['work-power-vectors-power']();
  assert.match(power, /data-before="2,6" data-after="3,1"/);
  assert.ok(power.includes(`${angleBetween([2, 6], [3, 1]).toFixed(1)}°`), 'the angle on the power figure');
  assert.match(power, /data-key="force and velocity"/);
  const perpendicular = FIGURES['work-power-vectors-perpendicular']();
  assert.match(perpendicular, /data-before="-3,4" data-after="4,3"/);
  assert.equal(dot([-3, 4], [4, 3]), 0);
  assert.ok(perpendicular.includes('90°'));
  assert.match(perpendicular, /data-key="tension and velocity"/);
});

test('the notation and wording rules of this page', () => {
  // particles are A and B throughout (no P and Q as particles); no "book"; no "centrifugal"; unit vectors are bold HTML
  assert.doesNotMatch(fullPage, /particle [PQ]\b|Particle [PQ]\b/);
  assert.doesNotMatch(fullPage.replace(/<[^>]+>/g, ' '), /\bbook\b|centrifugal/i);
  assert.doesNotMatch(fullPage, /vec\(i\)|vec\(j\)/);
  assert.ok(fullPage.includes('<b>i</b>') && fullPage.includes('<b>j</b>'));
  // the board line follows the syllabus: OCR A only, A-level only, and no other board is named
  assert.match(TOPIC_EXTRAS.facts.examBoards, /^OCR A only/);
  assert.match(TOPIC_EXTRAS.facts.examBoards, /not part of the AS course/);
  assert.doesNotMatch(TOPIC_EXTRAS.facts.examBoards, /AQA|Edexcel|MEI/);
  assert.equal(TOPIC_EXTRAS.facts.usesGravity, false);
  // the typing sample in the accuracy notes is not an answer to any question
  const sample = /as in (-?\d+(?:\.\d+)?)\./.exec(TOPIC_EXTRAS.facts.accuracyNotes)[1];
  assert.equal(sample, '-4.6');
  assert.ok(!typed.some((q) => q.keys.some((key) => Number(key) === Number(sample))), 'the sample is not an answer');
  // no answer uses g, and every angle answer is to 3 significant figures
  assert.doesNotMatch(fullPage, /(?<![\d.])9\.8(?!\d)/);
  const angleQuestions = typed.filter((q) => /\bangle\b/.test(q.text) && /degrees/.test(q.text));
  assert.equal(angleQuestions.length, 3);
  for (const q of angleQuestions) assert.match(q.text, /3 significant figures/, q.text.slice(0, 60));
  // work is a number in joules: the page never writes it as a vector answer
  assert.doesNotMatch(fullPage, /work (?:done )?is \(\d/);
  // letters: P is power, T is tension, W is never work
  assert.doesNotMatch(fullPage, /\{m:W\s*=/);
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

test('the sledge figure draws the two forces end to end and their resultant from the start', () => {
  const svg = FIGURES['work-power-vectors-sledge']();
  const vectors = Object.fromEntries([...svg.matchAll(/data-vector="(\w+)" data-from="([^"]+)" data-to="([^"]+)"/g)].map(([, name, from, to]) => [name, [from, to]]));
  assert.deepEqual(vectors, { skater: ['0,0', '-3,6'], rope: ['-3,6', '7,10'], resultant: ['0,0', '7,10'], displacement: ['0,0', '5,2'] });
  assert.equal(dot([7, 10], SLEDGE.displacement), dot(SLEDGE.rope, SLEDGE.displacement) + dot(SLEDGE.skater, SLEDGE.displacement));
});
