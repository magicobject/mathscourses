// The Momentum and impulse in two dimensions topic page (src/pages/courses/further-mechanics/momentum-vectors.html):
// every answer key, every wrong-answer value, every faded blank and the numbers printed in the teaching text are
// recomputed here, from the numbers in each question, by vector arithmetic (not read back from the page's own generator),
// and the page's figures are read back from their data.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { FIGURES, COALESCING, PUSHED_SLEDGE } from '../src/book/fmech/figures/momentum-vectors.mjs';
import { TOPIC_EXTRAS } from '../src/book/fmech/topics/momentum-vectors.mjs';
import { GLOSSARY_ENTRIES } from '../src/book/fmech/glossary/momentum-vectors.mjs';
import { withoutPushIt } from './support/further-push-it.mjs';

const fullPage = readFileSync(join(import.meta.dirname, '..', 'src', 'pages', 'courses', 'further-mechanics', 'momentum-vectors.html'), 'utf8');
const page = withoutPushIt(fullPage); // the optional "Push it!" questions are checked in fmech-push-it.test.mjs

// ---- independent vector arithmetic ---------------------------------------------------------------------------------
/** An exact value written as the page writes it (no floating point dust). */
const exactText = (value) => String(Number(value.toFixed(9)));
const threeSignificantFigures = (value) => value.toPrecision(3);
const degrees = (radians) => (radians * 180) / Math.PI;
const scale = (factor, [x, y]) => [factor * x, factor * y];
const plus = ([ax, ay], [bx, by]) => [ax + bx, ay + by];
const minus = ([ax, ay], [bx, by]) => [ax - bx, ay - by];
const magnitude = ([x, y]) => Math.hypot(x, y);
const momentum = (mass, velocity) => scale(mass, velocity);
const impulse = (mass, before, after) => scale(mass, minus(after, before));
const velocityAfter = (mass, before, impulseVector) => plus(before, scale(1 / mass, impulseVector));
const direction = ([x, y]) => degrees(Math.atan2(y, x));
/** The angle between two directions, never more than 180 degrees. */
const turnedThrough = (before, after) => {
  const difference = Math.abs(direction(after) - direction(before));
  return difference > 180 ? 360 - difference : difference;
};
const acuteAngleWithIAxis = ([x, y]) => degrees(Math.atan(Math.abs(y) / Math.abs(x)));
const acuteAngleWithJAxis = ([x, y]) => degrees(Math.atan(Math.abs(x) / Math.abs(y)));
const kineticEnergy = (mass, velocity) => 0.5 * mass * magnitude(velocity) ** 2;
/** The velocity of two particles that coalesce. */
const coalesced = (massA, velocityA, massB, velocityB) => scale(1 / (massA + massB), plus(momentum(massA, velocityA), momentum(massB, velocityB)));
/** B's velocity after, from conservation of momentum when A's velocity after is known. */
const secondAfter = (massA, velocityA, massB, velocityB, velocityAAfter) => scale(1 / massB, minus(plus(momentum(massA, velocityA), momentum(massB, velocityB)), momentum(massA, velocityAAfter)));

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
  cartBefore: [3, 2], cartAfter: [-1, 5],
  coalesceA: { mass: 2, velocity: [4, 3] }, coalesceB: { mass: 3, velocity: [-1, 2] },
  pucksA: { mass: 0.6, velocity: [5, -2] }, pucksB: { mass: 0.9, velocity: [-2, 3] },
  separateA: { mass: 2, velocity: [6, 1] }, separateB: { mass: 4, velocity: [-2, 3] }, separateAAfter: [-1, 5],
  checkSeparateA: { mass: 3, velocity: [2, 5] }, checkSeparateB: { mass: 2, velocity: [-3, 0] }, checkSeparateAAfter: [-1, 4],
  mixedA: { mass: 2, velocity: [5, 1] }, mixedB: { mass: 6, velocity: [0, 0] }, mixedAAfter: [-1, 1],
  examA: { mass: 3, velocity: [7, 3] }, examB: { mass: 4, velocity: [0, 0] }, examAAfter: [1, 3],
  examJoinA: { mass: 2.5, velocity: [6, 4] }, examJoinB: { mass: 1.5, velocity: [-2, 4] },
};

/** sig: the key is rounded to 3 significant figures; otherwise it is exact. wrongs are written as the page writes them. */
const CASES = [
  // warm-up
  { q: 'trolley of mass 2 kilograms', keys: [(2 * 5 - 14) / 2], wrongs: [(2 * 5 + 14) / 2, 2] },
  { q: 'Work out 3(2', keys: [3 * -5 - -1], wrongs: [3 * -5 - 1, 14] },
  { q: 'Find the magnitude of the vector 8', keys: [magnitude([8, -15])], wrongs: [15 - 8, 8 + 15] },
  { q: 'two shorter sides of 5 centimetres', keys: [degrees(Math.atan(5 / 12))], sig: true, wrongs: [threeSignificantFigures(degrees(Math.atan(12 / 5))), threeSignificantFigures(5 / 12)] },
  // lesson 1
  { q: 'skater of mass 60 kilograms', keys: [momentum(60, [2, 1.5])[1]], wrongs: [1.5, momentum(60, [2, 1.5])[0]] },
  { q: 'Particle A, of mass 0.4 kilograms', keys: [plus(momentum(0.4, [7, 2]), momentum(0.6, [-2, 4]))[0]], wrongs: [momentum(0.4, [7, 2])[0], 0.4 * 7 + 0.6 * 2] },
  { q: 'A particle of mass 4 kilograms has momentum', keys: [magnitude(scale(1 / 4, [6, -8]))], wrongs: [magnitude([6, -8])] },
  // lesson 2
  { q: 'A block of mass 2 kilograms', keys: [impulse(2, [3, 1], [7, -4])[1]], wrongs: [-impulse(2, [3, 1], [7, -4])[1], -4 - 1] },
  { q: 'A particle of mass 0.5 kilograms changes its velocity from (&minus;6', keys: [impulse(0.5, [-6, 2], [2, 2])[0]], wrongs: [0.5 * (2 - 6), 0.5 * 2] },
  { q: 'impulse on it is 18 newton seconds', keys: [18 / (8 - 2)], wrongs: [18 / 2, 18 / 8] },
  // lesson 3
  { q: 'An impulse is (9<b>i</b>', keys: [magnitude([9, -12])], wrongs: [12 - 9, 9 + 12] },
  { q: 'A particle of mass 0.5 kilograms changes its velocity from (7', keys: [magnitude(impulse(0.5, [7, 1], [-5, 6]))], wrongs: [0.5 * (12 - 5), 0.5 * (12 + 5)] },
  { q: 'An impulse is (5<b>i</b> + 8<b>j</b>)', keys: [acuteAngleWithJAxis([5, 8])], sig: true, wrongs: [threeSignificantFigures(acuteAngleWithIAxis([5, 8]))] },
  // lesson 4
  { q: 'A particle of mass 5 kilograms has velocity (1.5', keys: [velocityAfter(5, [1.5, 4], [-20, 10])[1]], wrongs: [10 / 5, 4 + 10] },
  { q: 'A particle of mass 2 kilograms has velocity (&minus;2', keys: [magnitude(velocityAfter(2, [-2, 1], [16, 14]))], wrongs: [6 + 8] },
  { q: 'impulse on it has magnitude 45', keys: [45 / magnitude(minus([7, -5], [1, 3]))], wrongs: [45 / 6, 45 * 10] },
  // lesson 5
  { q: 'particle A of mass 1.2 kilograms', keys: [coalesced(1.2, [5, 2], 0.8, [-3, 4])[0]], wrongs: [momentum(1.2, [5, 2])[0] + momentum(0.8, [-3, 4])[0], (5 - 3) / 2] },
  { q: 'particle A of mass 3 kilograms has velocity (2', keys: [secondAfter(3, [2, 5], 2, [-3, 0], [-1, 4])[1]], wrongs: [3 * 5 - 3 * 4] },
  { q: 'particle A of mass 2 kilograms moves with velocity 9', keys: [magnitude(coalesced(2, [9, 0], 3, [0, 8]))], wrongs: [18 / 5 + 24 / 5] },
  // lesson 6
  { q: 'A puck moves with velocity 6', keys: [turnedThrough([6, 0], [6, 5])], sig: true, wrongs: [threeSignificantFigures(90 - turnedThrough([6, 0], [6, 5]))] },
  { q: 'A puck has velocity (4<b>i</b> + <b>j</b>)', keys: [turnedThrough([4, 1], [3, 6])], sig: true, wrongs: [threeSignificantFigures(degrees(Math.atan(3 / 6)) - degrees(Math.atan(1 / 4)))] },
  { q: 'A puck of mass 2 kilograms slides with velocity 3', keys: [turnedThrough([3, 0], velocityAfter(2, [3, 0], [0, 10]))], sig: true, wrongs: [90, threeSignificantFigures(acuteAngleWithJAxis(velocityAfter(2, [3, 0], [0, 10])))] },
  // flip it
  { q: 'A particle of mass 0.5 kilograms has velocity (2<b>i</b>', keys: [2 - -3 / 0.5], wrongs: [2 + -3 / 0.5] },
  { q: 'A particle of mass 2.5 kilograms has velocity (4<b>i</b>', keys: [1 - -20 / 2.5], wrongs: [1 + -20 / 2.5] },
  { q: 'particle A of mass 2 kilograms and particle B', keys: [(5 * 4 - 3 * 2) / 2], wrongs: [5 * 4 - 3 * 2] },
  { q: 'Find the mass of B, in kilograms', keys: [(2 * 6 - 1.2 * 2) / (2 * 1 + 1.2)], wrongs: [(2 * 6 - 1.2 * 2) / 2] },
  // mixed review
  { q: 'A sledge of mass 20 kilograms', keys: [magnitude(scale(1 / 20, plus([90, -120], [-30, 40])))], wrongs: [magnitude(scale(1 / 20, [90, -120])), magnitude(plus([90, -120], [-30, 40]))] },
  { q: 'A particle of mass 0.6 kilograms changes its velocity from (4', keys: [magnitude(impulse(0.6, [4, 5], [-2, -3]))], wrongs: [0.6 * (6 + 8)] },
  { q: 'particle A of mass 2 kilograms moves with velocity (5', keys: [magnitude(scale(6, secondAfter(2, [5, 1], 6, [0, 0], [-1, 1])))], wrongs: [magnitude(secondAfter(2, [5, 1], 6, [0, 0], [-1, 1]))] },
  { q: 'before it hits a bat', keys: [turnedThrough([-4, 3], [4, 3])], sig: true, wrongs: [threeSignificantFigures(degrees(Math.atan(3 / 4)))] },
  // exam question 1
  { q: 'impulse of the stick on the puck', keys: [impulse(0.17, [24, 0], [0, 7])[0]], wrongs: [-impulse(0.17, [24, 0], [0, 7])[0]] },
  { q: 'Find the magnitude of the impulse, in newton seconds', keys: [magnitude(impulse(0.17, [24, 0], [0, 7]))], wrongs: [0.17 * (24 - 7)] },
  { q: 'angle between the impulse and the original direction', keys: [direction(impulse(0.17, [24, 0], [0, 7]))], sig: true, wrongs: [threeSignificantFigures(acuteAngleWithIAxis(impulse(0.17, [24, 0], [0, 7])))] },
  // exam question 2
  { q: 'component of the common velocity', keys: [coalesced(2.5, [6, 4], 1.5, [-2, 4])[0]], wrongs: [momentum(2.5, [6, 4])[0] + momentum(1.5, [-2, 4])[0]] },
  { q: 'speed of the combined particle', keys: [magnitude(coalesced(2.5, [6, 4], 1.5, [-2, 4]))], wrongs: [3 + 4] },
  { q: 'kinetic energy lost', keys: [kineticEnergy(2.5, [6, 4]) + kineticEnergy(1.5, [-2, 4]) - kineticEnergy(4, coalesced(2.5, [6, 4], 1.5, [-2, 4]))], wrongs: [-30] },
  // exam question 3
  { q: 'component of the impulse, in newton seconds', keys: [250 * 3 / magnitude([3, 4])], wrongs: [250 * 3] },
  { q: 'speed of the probe after the impulse', keys: [magnitude(velocityAfter(50, [-3, 2], scale(250 / magnitude([3, 4]), [3, 4])))], wrongs: [magnitude([3, 4])] },
  { q: 'angle the path of the probe turns through', keys: [turnedThrough([-3, 2], velocityAfter(50, [-3, 2], scale(250 / magnitude([3, 4]), [3, 4])))], sig: true, wrongs: [threeSignificantFigures(acuteAngleWithIAxis([-3, 2]))] },
  // exam question 4
  { q: 'speed of B after the collision', keys: [magnitude(secondAfter(3, [7, 3], 4, [0, 0], [1, 3]))], wrongs: [4 * 4.5] },
  { q: 'magnitude of the impulse of A on B, in newton seconds. Type', keys: [magnitude(scale(4, secondAfter(3, [7, 3], 4, [0, 0], [1, 3])))], wrongs: [4.5] },
  { q: 'angle the path of A turns through', keys: [turnedThrough([7, 3], [1, 3])], sig: true, wrongs: [threeSignificantFigures(degrees(Math.atan(3 / 7)) - degrees(Math.atan(1 / 3)))] },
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
        const magnitudeOfStep = 10 ** (Math.floor(Math.log10(Math.abs(value))) - 2);
        const scaled = Math.abs(value) / magnitudeOfStep;
        // relative to the step, so a key below 10 can pass too (an absolute 0.005 was half a step for keys below 10)
        assert.ok(Math.abs(scaled - Math.floor(scaled) - 0.5) > 0.05, `${value} is too close to a rounding boundary`);
      }
      assert.match(question.text, /3 significant figures/);
    }
    const expectedWrongs = testCase.wrongs.map((value) => (typeof value === 'string' ? value : exactText(value)));
    assert.deepEqual(question.wrongs, expectedWrongs, 'the wrong-answer values');
    for (const wrong of expectedWrongs) assert.ok(!question.keys.includes(wrong), `wrong ${wrong} is also a key`);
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
  const lesson2 = impulse(0.02, [10, -5], [-2, 3]);
  const lesson4 = velocityAfter(0.4, [-3, 2], [2.4, -1.6]);
  const lesson5 = plus(momentum(1.5, [6, -2]), momentum(0.5, [-2, 8]));
  const lesson7 = minus([6, -2], scale(1 / 0.6, [2.4, 1.8]));
  assert.deepEqual(fadedBlanks, [
    [exactText(momentum(0.3, [10, -4])[0]), exactText(momentum(0.3, [10, -4])[1])],
    [exactText(lesson2[0]), exactText(lesson2[1])],
    [exactText(magnitude([-7.5, 10])), acuteAngleWithIAxis([-7.5, 10]).toFixed(1)],
    [exactText(2.4 / 0.4), exactText(-1.6 / 0.4), exactText(lesson4[0]), exactText(lesson4[1])],
    [exactText(lesson5[0]), exactText(lesson5[1]), exactText(lesson5[0] / 2), exactText(lesson5[1] / 2)],
    [exactText(direction([2, 2])), degrees(Math.atan(2 / 3)).toFixed(1), turnedThrough([2, 2], [3, -2]).toFixed(1)],
    [exactText(2.4 / 0.6), exactText(1.8 / 0.6), exactText(lesson7[0]), exactText(lesson7[1])],
  ]);
});

// ---- the numbers in the teaching text ----------------------------------------------------------------------------
test('the numbers printed in the examples, solutions and check-lines are the recomputed ones', () => {
  const cartImpulse = impulse(2, SCENARIOS.cartBefore, SCENARIOS.cartAfter);
  const puckCoalesced = coalesced(SCENARIOS.pucksA.mass, SCENARIOS.pucksA.velocity, SCENARIOS.pucksB.mass, SCENARIOS.pucksB.velocity);
  const separateB = secondAfter(SCENARIOS.separateA.mass, SCENARIOS.separateA.velocity, SCENARIOS.separateB.mass, SCENARIOS.separateB.velocity, SCENARIOS.separateAAfter);
  const printed = [
    // lesson 1
    ...momentum(0.16, [5, 2]), ...momentum(19, [0.8, -0.6]), magnitude(momentum(19, [0.8, -0.6])),
    ...plus(momentum(2, [3, 4]), momentum(5, [-2, 1])),
    // lesson 2: the cart, the puck, the probe
    ...cartImpulse, ...momentum(2, SCENARIOS.cartBefore), ...momentum(2, SCENARIOS.cartAfter),
    ...impulse(0.15, [8, 2], [-4, 6]), ...impulse(500, [30, -10], [24, 2]),
    // lesson 3: the cart's impulse, the shot, the puck
    magnitude(cartImpulse), acuteAngleWithIAxis(cartImpulse).toFixed(2), magnitude([-5, -12]), acuteAngleWithIAxis([-5, -12]).toFixed(2), acuteAngleWithJAxis([-5, -12]).toFixed(1),
    ...impulse(0.4, [1, -4], [9, 11]), magnitude(impulse(0.4, [1, -4], [9, 11])), acuteAngleWithIAxis(impulse(0.4, [1, -4], [9, 11])).toFixed(2),
    // lesson 4: the probe, the air-hockey puck, the sledge
    ...velocityAfter(40, [6, 3], [80, -40]), ...velocityAfter(0.25, [2, -2], [1.5, 2]), magnitude(velocityAfter(0.25, [2, -2], [1.5, 2])),
    ...scale(15 / magnitude([-4, 3]), [-4, 3]), ...velocityAfter(3, [2, 0], scale(15 / magnitude([-4, 3]), [-4, 3])),
    // lesson 5: the coalescing example, the pucks, the separating particles
    ...momentum(2, [4, 3]), ...plus(momentum(2, [4, 3]), momentum(3, [-1, 2])), ...scale(1 / 5, plus(momentum(2, [4, 3]), momentum(3, [-1, 2]))),
    ...plus(momentum(0.6, [5, -2]), momentum(0.9, [-2, 3])), ...puckCoalesced, ...impulse(0.9, SCENARIOS.pucksB.velocity, puckCoalesced), ...impulse(0.6, SCENARIOS.pucksA.velocity, puckCoalesced),
    ...plus(momentum(2, [6, 1]), momentum(4, [-2, 3])), ...momentum(2, SCENARIOS.separateAAfter), ...momentum(4, separateB), ...separateB, ...impulse(4, SCENARIOS.separateB.velocity, separateB),
    // lesson 6: the angles
    direction([5, 2]).toFixed(2), turnedThrough([5, 2], [4, 4]).toFixed(2), Math.abs(direction([6, -2])).toFixed(2), turnedThrough([6, -2], [4, 4]).toFixed(2),
    direction([7, 1]).toFixed(2), acuteAngleWithIAxis([-3, -4]).toFixed(2), turnedThrough([7, 1], [-3, -4]),
    // flip it
    ...minus([4, 5], scale(1 / 0.3, [0.9, -1.2])), ...scale(6, [3, 1]), ...minus(scale(6, [3, 1]), momentum(2, [-4, 5])),
    ...scale(1 / 4, minus(scale(6, [3, 1]), momentum(2, [-4, 5]))),
    // spot the mistake
    ...impulse(0.5, [3, 4], [-4, 3]), ...impulse(0.4, [4, 2], [-3, 6]), acuteAngleWithIAxis([6, 8]).toFixed(2),
  ];
  for (const value of printed) {
    const text = typeof value === 'string' ? value : exactText(value);
    assert.ok(page.includes(text.replace(/^-/, '')), `${text} is printed on the page`);
  }
});

// ---- the physics: every collision is possible -------------------------------------------------------------------------
test('every collision on the page conserves momentum in both directions and gains no kinetic energy', () => {
  const separations = [
    { a: SCENARIOS.separateA, b: SCENARIOS.separateB, aAfter: SCENARIOS.separateAAfter },
    { a: SCENARIOS.checkSeparateA, b: SCENARIOS.checkSeparateB, aAfter: SCENARIOS.checkSeparateAAfter },
    { a: SCENARIOS.mixedA, b: SCENARIOS.mixedB, aAfter: SCENARIOS.mixedAAfter },
    { a: SCENARIOS.examA, b: SCENARIOS.examB, aAfter: SCENARIOS.examAAfter },
  ];
  for (const { a, b, aAfter } of separations) {
    const bAfter = secondAfter(a.mass, a.velocity, b.mass, b.velocity, aAfter);
    const [beforeI, beforeJ] = plus(momentum(a.mass, a.velocity), momentum(b.mass, b.velocity));
    const [afterI, afterJ] = plus(momentum(a.mass, aAfter), momentum(b.mass, bAfter));
    assert.ok(Math.abs(beforeI - afterI) < 1e-9 && Math.abs(beforeJ - afterJ) < 1e-9);
    const before = kineticEnergy(a.mass, a.velocity) + kineticEnergy(b.mass, b.velocity);
    const after = kineticEnergy(a.mass, aAfter) + kineticEnergy(b.mass, bAfter);
    assert.ok(after <= before + 1e-9, `kinetic energy goes from ${before} to ${after}`);
    // A is to the left of B: they approach along the line of the impulse and separate afterwards
    assert.ok(a.velocity[0] - b.velocity[0] > 0 && aAfter[0] - bAfter[0] < 0, 'the particles approach, then separate along i');
  }
  // a pair that coalesces always loses kinetic energy
  const joins = [
    [SCENARIOS.coalesceA, SCENARIOS.coalesceB], [SCENARIOS.pucksA, SCENARIOS.pucksB], [SCENARIOS.examJoinA, SCENARIOS.examJoinB],
    [{ mass: 1.5, velocity: [6, -2] }, { mass: 0.5, velocity: [-2, 8] }], [{ mass: 1.2, velocity: [5, 2] }, { mass: 0.8, velocity: [-3, 4] }],
  ];
  for (const [a, b] of joins) {
    const common = coalesced(a.mass, a.velocity, b.mass, b.velocity);
    assert.ok(kineticEnergy(a.mass + b.mass, common) < kineticEnergy(a.mass, a.velocity) + kineticEnergy(b.mass, b.velocity));
  }
  assert.equal(exactText(kineticEnergy(2.5, [6, 4]) + kineticEnergy(1.5, [-2, 4]) - kineticEnergy(4, [3, 4])), '30');
  // the impulse in the last separation is along the line of centres only (i), as a smooth sphere gives
  assert.deepEqual(scale(4, secondAfter(3, [7, 3], 4, [0, 0], [1, 3])), [18, 0]);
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
  assert.equal(names.length, 7);
  for (const name of names) assert.ok(page.includes(`{fig:${name}}`), `${name} is on the page`);
  const triangle = FIGURES['momentum-vectors-triangle']();
  const cartImpulse = impulse(2, SCENARIOS.cartBefore, SCENARIOS.cartAfter);
  assert.match(triangle, new RegExp(`data-kind="momentum" data-of="before" data-label="mu" data-x="${momentum(2, SCENARIOS.cartBefore)[0]}" data-y="${momentum(2, SCENARIOS.cartBefore)[1]}"`));
  assert.match(triangle, new RegExp(`data-kind="momentum" data-of="after" data-label="mv" data-x="${momentum(2, SCENARIOS.cartAfter)[0]}" data-y="${momentum(2, SCENARIOS.cartAfter)[1]}"`));
  assert.match(triangle, new RegExp(`data-kind="impulse" data-label="I" data-x="${cartImpulse[0]}" data-y="${cartImpulse[1]}"`));
  const components = FIGURES['momentum-vectors-components']();
  assert.match(components, new RegExp(`data-vector="${cartImpulse[0]},${cartImpulse[1]}"`));
  assert.ok(components.includes(`${acuteAngleWithIAxis(cartImpulse).toFixed(1)}°`), 'the angle on the components figure');
  const turn = FIGURES['momentum-vectors-turn']();
  assert.match(turn, /data-before="5,2" data-after="4,4"/);
  assert.ok(turn.includes(`${turnedThrough([5, 2], [4, 4]).toFixed(1)}°`), 'the angle on the turn figure');
  // the exam figure carries only the given values and never an answer
  const puck = FIGURES['momentum-vectors-q-puck']();
  assert.match(puck, /data-before="24,0" data-after="0,7"/);
  assert.match(puck, /data-hide-tick-labels|data-step="3"/);
  const words = puck.match(/<desc[^>]*>[\s\S]*?<\/desc>|<title>[\s\S]*?<\/title>/g)?.join(' ') ?? '';
  for (const answer of ['4.08', '1.19', '4.25', '164', '16.3']) assert.doesNotMatch(words, new RegExp(`\\b${answer.replace('.', '\\.')}\\b`), `puck: ${answer}`);
});

test('the notation and wording rules of this page', () => {
  // particles are A and B throughout (no P and Q); no "book"; no "centrifugal"; unit vectors are bold HTML, never an arrow
  assert.doesNotMatch(fullPage, /particle [PQ]\b|Particle [PQ]\b|\{m:[PQ]\}/);
  assert.doesNotMatch(fullPage.replace(/<[^>]+>/g, ' '), /\bbook\b|centrifugal/i);
  assert.doesNotMatch(fullPage, /vec\(i\)|vec\(j\)/);
  assert.ok(fullPage.includes('<b>i</b>') && fullPage.includes('<b>j</b>'));
  // the board line follows the syllabus: every board, AS for AQA and MEI, A-level only for Edexcel and OCR A
  assert.match(TOPIC_EXTRAS.facts.examBoards, /AQA, Edexcel Further Mechanics 1, OCR A and OCR MEI/);
  assert.match(TOPIC_EXTRAS.facts.examBoards, /AS content for AQA[^.]*vectors are given[^.]*and for OCR MEI/);
  assert.match(TOPIC_EXTRAS.facts.examBoards, /A-level only for Edexcel and OCR A/);
  assert.equal(TOPIC_EXTRAS.facts.usesGravity, false);
  // the typing sample in the accuracy notes is not an answer to any question
  const sample = /as in (-?\d+(?:\.\d+)?)\./.exec(TOPIC_EXTRAS.facts.accuracyNotes)[1];
  assert.equal(sample, '-4.6');
  assert.ok(!typed.some((q) => q.keys.some((key) => Number(key) === Number(sample))), 'the sample is not an answer');
  // a magnitude is a number, an angle is to 3 significant figures, and no answer uses g
  assert.doesNotMatch(fullPage, /(?<![\d.])9\.8(?!\d)/);
  const angleQuestions = typed.filter((q) => /\bangle\b/.test(q.text) && /degrees/.test(q.text));
  assert.ok(angleQuestions.length >= 8);
  for (const q of angleQuestions) assert.match(q.text, /3 significant figures/, q.text.slice(0, 60));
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

/** The vectors a figure carries, by name: { name: [x, y] }. */
const vectorsOf = (name) => Object.fromEntries([...FIGURES[name]().matchAll(/data-vector="([^"]+)" data-x="([-\d.]+)" data-y="([-\d.]+)"/g)].map(([, vector, x, y]) => [vector, [Number(x), Number(y)]]));

test('the sledge triangle closes: the velocity before plus the impulse over the mass is the velocity after', () => {
  const { before, change, after } = vectorsOf('momentum-vectors-known-direction');
  assert.deepEqual([before, change, after], [[2, 0], [-4, 3], [-2, 3]]);
  assert.deepEqual(change, PUSHED_SLEDGE.change);
  assert.equal(Math.hypot(...change) * 3, 15, 'an impulse of 15 N s on 3 kg');
});

test('the momentum of A and of B add to the total, which the body they make carries away', () => {
  const { A, B, total } = vectorsOf('momentum-vectors-total');
  assert.deepEqual([A, B, total], [[8, 6], [-3, 6], [5, 12]]);
  const { together } = vectorsOf('momentum-vectors-coalesce');
  const totalMass = COALESCING.massA + COALESCING.massB;
  assert.deepEqual(together.map((part) => Math.round(part * totalMass * 1e6) / 1e6), total);
});
