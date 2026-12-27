// The Oblique impact of two smooth spheres topic page (src/pages/courses/further-mechanics/oblique-impact-spheres.html):
// every answer key, every wrong-answer value, every faded blank and the numbers printed in the teaching text are
// recomputed here, from the numbers in each question, by the two facts of a smooth oblique impact (each sphere's
// component across the line of centres unchanged; the components along it a direct collision, momentum and
// restitution), not read back from the page. Every impact on the page is checked to be possible (0 <= e <= 1, the
// spheres approach along the line of centres, no kinetic energy gained), and the page's figures are read back from
// their data.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { FIGURES, UNEQUAL } from '../src/book/fmech/figures/oblique-impact-spheres.mjs';
import { TOPIC_EXTRAS } from '../src/book/fmech/topics/oblique-impact-spheres.mjs';
import { GLOSSARY_ENTRIES } from '../src/book/fmech/glossary/oblique-impact-spheres.mjs';
import { withoutPushIt } from './support/further-push-it.mjs';

const fullPage = readFileSync(join(import.meta.dirname, '..', 'src', 'pages', 'courses', 'further-mechanics', 'oblique-impact-spheres.html'), 'utf8');
const page = withoutPushIt(fullPage); // the optional "Push it!" questions are checked in fmech-push-it.test.mjs

// ---- independent arithmetic of an oblique impact of two smooth spheres ----------------------------------------------
const exactText = (value) => String(Number(value.toFixed(9)));
const threeSignificantFigures = (value) => value.toPrecision(3);
const sf = threeSignificantFigures;
const radians = (degrees) => (degrees * Math.PI) / 180;
const degrees = (angle) => (angle * 180) / Math.PI;
const sin = (angle) => Math.sin(radians(angle));
const cos = (angle) => Math.cos(radians(angle));
const tan = (angle) => Math.tan(radians(angle));
const atan = (ratio) => degrees(Math.atan(ratio));
const asin = (ratio) => degrees(Math.asin(ratio));
const acos = (ratio) => degrees(Math.acos(ratio));

/**
 * A direct collision along the line of centres (positive from A to B), solved from momentum and Newton's law of
 * restitution by elimination: the components along the line after the impact, [A, B].
 */
function alongLine(massA, massB, alongA, alongB, e) {
  const momentum = massA * alongA + massB * alongB;
  const separation = e * (alongA - alongB);
  const afterA = (momentum - massB * separation) / (massA + massB);
  return [afterA, afterA + separation];
}
/** A whole impact from the components [along, across] of each sphere: the components after, and the energy lost. */
function impact(massA, massB, [alongA, acrossA], [alongB, acrossB], e) {
  const [afterAlongA, afterAlongB] = alongLine(massA, massB, alongA, alongB, e);
  const energy = (mass, [x, y]) => 0.5 * mass * (x * x + y * y);
  const before = energy(massA, [alongA, acrossA]) + energy(massB, [alongB, acrossB]);
  const afterA = [afterAlongA, acrossA];
  const afterB = [afterAlongB, acrossB];
  return { afterA, afterB, energyLost: before - energy(massA, afterA) - energy(massB, afterB), approaching: alongA > alongB };
}
/** The direction of a velocity [along, across], in degrees from the positive direction of the line of centres (0 to 180). */
const directionOf = ([along, across]) => degrees(Math.atan2(Math.abs(across), along));
const speedOf = ([x, y]) => Math.hypot(x, y);
const tanOfDifference = (tanA, tanB) => (tanA - tanB) / (1 + tanA * tanB);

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

// ---- the impacts the questions ask about, named so a number is read from one place ----------------------------------
const atRest = [0, 0];
const resolved = (speed, angle) => [speed * cos(angle), speed * sin(angle)];
const Q_BOTH_B = impact(1, 1, [5, 2], [-1, 3], 0.5);
const Q_BOTH_A = impact(2, 1, [3, 2.5], [-3, 0], 0.25);
const Q_ENERGY = impact(0.5, 0.5, [6, 2], atRest, 0.5);
/** Equal masses, B at rest, A at angle alpha: the angle of A's path after with the line of centres. */
const equalMassAngleAfter = (alpha, e) => directionOf(impact(1, 1, resolved(1, alpha), atRest, e).afterA);
const Q_VECTOR_I = impact(1, 1, [8, -3], atRest, 0.75);
const Q_VECTOR_J = impact(2, 2, [4, 1], [-2, 2], 0.5); // the line of centres along j: [j, i] components
const Q_IMPULSE = impact(0.5, 1, [6, 2], atRest, 0.4);
const MIXED_UNEQUAL = impact(3, 2, resolved(5, 20), atRest, 0.4);
const MIXED_VECTOR = impact(1, 2, [6, -2], [-3, 1], 0.6); // the line of centres along j
// the exam
const EXAM_1_ANGLE = directionOf(impact(1, 2, resolved(1, 35), atRest, 0.25).afterA);
const EXAM_2_E = 1 - (2 * tan(20)) / tan(60);
const EXAM_2_FRACTION = (e) => impact(1, 1, resolved(1, 20), atRest, e).energyLost / 0.5;
const EXAM_3 = impact(5, 3, [10, 1], [-2, 3], 0.5);
/** The slip of leaving the across parts out of the energy after the impact but not before. */
const EXAM_3_ENERGY_SLIP = 0.5 * 5 * (10 ** 2 + 1 ** 2) + 0.5 * 3 * (2 ** 2 + 3 ** 2) - (0.5 * 5 * EXAM_3.afterA[0] ** 2 + 0.5 * 3 * EXAM_3.afterB[0] ** 2);
const EXAM_4 = impact(0.5, 0.5, resolved(6, 60), [-2, 0], 0.5);

/** sig: the key is rounded to 3 significant figures; otherwise it is exact. wrongs are written as the page writes them. */
const CASES = [
  // warm-up
  { q: 'mass 2 kilograms moving at 5 metres per second hits', keys: [alongLine(2, 3, 5, 0, 0.6)[1]], wrongs: [10 / 5, 0.6 * 5] },
  { q: 'smooth wall at 10 metres per second, with its path at 35', keys: [10 * cos(35)], sig: true, wrongs: [sf(10 * sin(35))] },
  { q: 'tangents 3 and 0.4', keys: [tanOfDifference(3, 0.4)], sig: true, wrongs: [3 - 0.4] },
  { q: '6 metres per second along the wall and 5', keys: [Math.hypot(6, 0.6 * 5)], sig: true, wrongs: [sf(0.6 * Math.hypot(6, 5))] },
  // lesson 1
  { q: 'radius 5 centimetres', keys: [asin(7 / 10)], sig: true, wrongs: [sf(acos(7 / 10))] },
  { q: 'radius 6 centimetres', keys: [2 * 6 * sin(25)], sig: true, wrongs: [sf(6 * sin(25))] },
  // lesson 2
  { q: 'moving at 9 metres per second hits', keys: [impact(1, 1, resolved(9, 25), atRest, 0.5).afterA[1]], sig: true, wrongs: [sf(9 * cos(25))] },
  { q: 'moving at 6 metres per second, with its path at 40', keys: [impact(1, 1, resolved(6, 40), atRest, 0.5).afterB[1]], wrongs: [sf(6 * sin(40))] },
  // lesson 3
  { q: 'component of 10 metres per second along', keys: [alongLine(1, 1, 10, 0, 0.4)[1]], wrongs: [0.4 * 10, 10 / 2] },
  { q: 'cos(alpha)=0.8', keys: [alongLine(3, 1, 5 * 0.8, 0, 0.8)[0]], wrongs: [alongLine(3, 1, 5, 0, 0.8)[0]] },
  { q: 'each of mass 2 kilograms collide. Immediately', keys: [alongLine(2, 2, 5, -3, 0.75)[1]], wrongs: [alongLine(2, 2, 5, 3, 0.75)[1]] },
  // lesson 4
  { q: 'hits it at 12 metres per second', keys: [alongLine(1, 1, 12 * cos(36), 0, 0.7)[1]], sig: true, wrongs: [alongLine(1, 1, 12, 0, 0.7)[1]] },
  { q: 'which is at rest, at 9 metres per second', keys: [alongLine(2, 1, 9 * cos(50), 0, 0.5)[0]], sig: true, wrongs: [alongLine(2, 1, 9, 0, 0.5)[0]] },
  { q: 'hits it at 7 metres per second', keys: [7 * sin(28)], sig: true, wrongs: [sf(0.9 * 7 * sin(28))] },
  // lesson 5
  { q: 'each of mass 1 kilogram collide', keys: [Q_BOTH_B.afterB[0]], wrongs: [impact(1, 1, [5, 2], [1, 3], 0.5).afterB[0]] },
  { q: 'and 2.5 across it', keys: [speedOf(Q_BOTH_A.afterA)], sig: true, wrongs: [sf(speedOf([3, 2.5]))] },
  // lesson 6
  { q: '2 metres per second along the line of centres and 3.5', keys: [Math.hypot(2, 3.5)], sig: true, wrongs: [2 + 3.5] },
  { q: '1.2 metres per second along', keys: [atan(4 / 1.2)], sig: true, wrongs: [sf(atan(1.2 / 4))] },
  { q: 'mass 0.6 kilograms is at rest', keys: [0.6 * (2.5 - 0)], wrongs: [sf(2.5 / 0.6)] },
  { q: 'each of mass 0.5 kilograms collide. B is at rest', keys: [Q_ENERGY.energyLost], wrongs: [0.5 * 0.5 * 40 - 0.5 * 0.5 * (Q_ENERGY.afterA[0] ** 2 + Q_ENERGY.afterB[0] ** 2)] },
  // lesson 7
  { q: 'path at 25 degrees to the line of centres. The coefficient of restitution is 0.5', keys: [equalMassAngleAfter(25, 0.5) - 25], sig: true, wrongs: [sf(equalMassAngleAfter(25, 0.5))] },
  { q: 'makes 20 degrees with the line of centres. After the impact, A has 2', keys: [directionOf([2, 5]) - 20], sig: true, wrongs: [sf(directionOf([2, 5]))] },
  { q: 'tangent of 0.4', keys: [atan(tanOfDifference(2.4, 0.4))], sig: true, wrongs: [sf(atan(2.4 - 0.4))] },
  // lesson 8
  { q: '(8<b>i</b> &minus; 3<b>j</b>)', keys: [speedOf(Q_VECTOR_I.afterA)], sig: true, wrongs: [sf(speedOf([8, -3]))] },
  { q: '(<b>i</b> + 4<b>j</b>)', keys: [Q_VECTOR_J.afterB[0]], wrongs: [impact(2, 2, [4, 1], [2, 2], 0.5).afterB[0]] },
  { q: '(6<b>i</b> + 2<b>j</b>)', keys: [1 * Q_IMPULSE.afterB[0]], wrongs: [sf(alongLine(0.5, 1, Math.hypot(6, 2), 0, 0.4)[1])] },
  // flip it
  { q: 'after it 55 degrees', keys: [1 - (2 * tan(20)) / tan(55)], sig: true, wrongs: [sf((2 * tan(20)) / tan(55))] },
  { q: 'mass 3 kilograms hits a smooth sphere B, which is at rest, obliquely', keys: [3 / 0.75], wrongs: [3 * 0.75] },
  { q: 'mass 0.8 kilograms', keys: [0.8 / 2], wrongs: [2 / 0.8] },
  // mixed review
  { q: 'hits it at 8 metres per second with its path at 50', keys: [alongLine(1, 1, 8 * cos(50), 0, 0.6)[1]], sig: true, wrongs: [alongLine(1, 1, 8, 0, 0.6)[1]] },
  { q: 'mass 3 kilograms hits a smooth sphere B of mass 2 kilograms', keys: [speedOf(MIXED_UNEQUAL.afterA)], sig: true, wrongs: [sf(Math.hypot(MIXED_UNEQUAL.afterA[0], 0.4 * 5 * sin(20)))] },
  { q: 'path at 65 degrees to the line of centres. The coefficient of restitution is 0.35', keys: [equalMassAngleAfter(65, 0.35) - 65], sig: true, wrongs: [sf(equalMassAngleAfter(65, 0.35))] },
  { q: '(&minus;2<b>i</b> + 6<b>j</b>)', keys: [speedOf(MIXED_VECTOR.afterA)], sig: true, wrongs: [sf(0.6 * Math.hypot(2, 6))] },
  // exam question 1 (A of mass m, B of mass 2m at rest)
  { q: 'Given that alpha=35 degrees and e=0.25', keys: [EXAM_1_ANGLE], sig: true, wrongs: [sf(EXAM_1_ANGLE - 35)] },
  { q: 'State the value of e', keys: [0.5], wrongs: [1] },
  // exam question 2
  { q: 'Find the coefficient of restitution between the spheres', keys: [EXAM_2_E], sig: true, wrongs: [sf(1 - EXAM_2_E), sf(1 - (2 * tan(20)) / tan(40))] },
  { q: 'fraction of the kinetic energy of A', keys: [EXAM_2_FRACTION(EXAM_2_E)], sig: true, wrongs: [sf(1 - EXAM_2_E ** 2)] },
  // exam question 3
  { q: 'Find the <b>i</b>-component of the velocity of B', keys: [EXAM_3.afterB[0]], wrongs: [impact(5, 3, [10, 1], [2, 3], 0.5).afterB[0]] },
  { q: 'magnitude of the impulse on B in the impact', keys: [3 * (EXAM_3.afterB[0] - -2)], wrongs: [3 * (EXAM_3.afterB[0] - 2)] },
  { q: 'kinetic energy lost in the impact, in joules. Type', keys: [EXAM_3.energyLost], wrongs: [EXAM_3_ENERGY_SLIP] },
  // exam question 4
  { q: 'Find the speed of B immediately after the impact, in metres per second. Type', keys: [speedOf(EXAM_4.afterB)], wrongs: [impact(0.5, 0.5, resolved(6, 60), [2, 0], 0.5).afterB[0]] },
  { q: 'Find the speed of A immediately after the impact, in metres per second. Type', keys: [speedOf(EXAM_4.afterA)], wrongs: [6] },
  { q: 'direction of motion of A is deflected', keys: [directionOf(EXAM_4.afterA) - 60], sig: true, wrongs: [sf(directionOf(EXAM_4.afterA)), sf(atan(Math.abs(EXAM_4.afterA[1] / EXAM_4.afterA[0])) - 60)] },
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
    assert.deepEqual(question.keys, [...new Set(testCase.keys.map(written))], 'the keys');
    if (testCase.sig) {
      for (const value of testCase.keys) {
        // not on a rounding edge: at least a twentieth of a 3 s.f. step from the half-way point
        const step = 10 ** (Math.floor(Math.log10(Math.abs(value))) - 2);
        const fraction = Math.abs(value) / step - Math.floor(Math.abs(value) / step);
        assert.ok(Math.abs(fraction - 0.5) > 0.05, `${value} is too close to a rounding boundary`);
      }
      assert.match(question.text, /3 significant figures/);
    } else {
      assert.match(question.text, /exactly/);
    }
    const expectedWrongs = testCase.wrongs.map((value) => (typeof value === 'string' ? value : exactText(value)));
    assert.deepEqual(question.wrongs, expectedWrongs, 'the wrong-answer values');
    for (const wrong of expectedWrongs) assert.ok(!question.keys.includes(wrong), `wrong ${wrong} is also a key`);
    if (question.markscheme.length > 0) assert.ok(question.keys.some((key) => question.markscheme.at(-1).includes(key)), 'the last mark names the answer');
  });
}

test('no two keys are alike within one check set', () => {
  for (const section of page.split(/(?=<h2)/)) {
    if (!/^<h2>Check your knowledge/.test(section)) continue;
    const keys = [...section.matchAll(/<div class="q" data-answers="([^"]*)"/g)].map((m) => Number(m[1]));
    assert.equal(new Set(keys).size, keys.length, section.slice(0, 60));
  }
});

test('the exam answers that use a rounded earlier answer agree to 3 significant figures', () => {
  assert.equal(sf(EXAM_2_FRACTION(Number(sf(EXAM_2_E)))), sf(EXAM_2_FRACTION(EXAM_2_E)));
  // the result shown in exam question 1 (a) agrees with the component working
  for (const [alpha, e] of [[35, 0.25], [20, 0.1], [50, 0.4]]) {
    assert.ok(Math.abs(tan(directionOf(impact(1, 2, resolved(1, alpha), atRest, e).afterA)) - (3 * tan(alpha)) / (1 - 2 * e)) < 1e-9);
  }
  // and the equal-mass rule of the Flip it lesson
  for (const [alpha, e] of [[30, 0.8], [25, 0.5], [45, 0.6]]) assert.ok(Math.abs(tan(equalMassAngleAfter(alpha, e)) - (2 * tan(alpha)) / (1 - e)) < 1e-9);
  // paths at right angles: A has nothing left along the line exactly when m_A = e m_B
  for (const [massA, massB] of [[1.5, 2.5], [3, 4], [0.8, 2], [1, 2]]) assert.ok(Math.abs(alongLine(massA, massB, 5, 0, massA / massB)[0]) < 1e-12);
});

// ---- the multiple-choice questions ---------------------------------------------------------------------------------
test('every multiple-choice question has one right option, a reason on each wrong one, and a ladder', () => {
  const multipleChoice = questions.filter((q) => /data-type="mc"/.test(q.opening));
  assert.equal(multipleChoice.length, 16);
  for (const q of multipleChoice) {
    assert.equal([...q.block.matchAll(/<li data-correct>/g)].length, 1, q.text.slice(0, 50));
    assert.ok([...q.block.matchAll(/<li data-why="/g)].length >= 2, q.text.slice(0, 50));
    assert.match(q.block, /<ol class="ladder">/);
  }
});

// ---- the faded examples ---------------------------------------------------------------------------------------
const fadedBlanks = [...page.matchAll(/<div class="worked faded">([\s\S]*?)<\/details>/g)].map((m) => [...m[1].matchAll(/<span class="blank" data-answers="([^"]*)"/g)].map((b) => b[1]));
test('every faded blank is recomputed', () => {
  const lesson4 = impact(1, 1, resolved(4, 45), atRest, 0.6);
  const lesson5 = impact(3, 1, [4, 2], [-2, 1], 0.25);
  const lesson8 = impact(1, 4, [5, 2], atRest, 0.25); // the line of centres along j: [j, i]
  assert.deepEqual(fadedBlanks, [
    [sf(asin(2.4 / 6))],
    [sf(10 * cos(52)), sf(10 * sin(52))],
    alongLine(0.5, 0.5, 8, 0, 0.25).map(exactText),
    // the faded examples of lessons 4, 5 and 8 are tables: the four "after" cells in reading order
    [sf(lesson4.afterA[0]), sf(lesson4.afterB[0]), sf(lesson4.afterA[1]), exactText(lesson4.afterB[1])],
    [exactText(lesson5.afterA[0]), exactText(lesson5.afterB[0]), exactText(lesson5.afterA[1]), exactText(lesson5.afterB[1])],
    [sf(Math.hypot(1.5, 3.6)), sf(atan(3.6 / 1.5))],
    [sf(directionOf(lesson4.afterA)), sf(directionOf(lesson4.afterA) - 45)],
    [exactText(lesson8.afterA[1]), exactText(lesson8.afterB[1]), exactText(lesson8.afterA[0]), exactText(lesson8.afterB[0])], // the i row (across) then the j row (along)
    [sf(1 - (2 * tan(40)) / tan(80))],
  ]);
});

// ---- the numbers in the teaching text ----------------------------------------------------------------------------
test('the numbers printed in the examples, solutions and check-lines are the recomputed ones', () => {
  const four = (value) => value.toFixed(4);
  const running = impact(0.3, 0.3, [12, 5], atRest, 0.5);
  const equal = impact(0.4, 0.4, resolved(6, 30), atRest, 0.8);
  const unequal = impact(1, 3, resolved(10, 60), atRest, 0.5);
  const both = impact(1, 2, [6, 8], [-1.5, -2], 0.5);
  const vector = impact(2, 1, [5, 2], [-1, 3], 0.5);
  const printed = [
    // the running example: 12 along and 5 across, equal masses of 0.3 kg, e = 0.5
    ...running.afterA.map(exactText), exactText(running.afterB[0]), four(speedOf(running.afterA)), directionOf(running.afterA).toFixed(2), atan(5 / 12).toFixed(2),
    exactText(0.3 * running.afterB[0]), exactText(0.5 * 0.3 * 169), exactText(0.5 * 0.3 * 115), exactText(running.energyLost), (directionOf(running.afterA) - atan(5 / 12)).toFixed(2),
    // lesson 1
    asin(0.75).toFixed(3), asin(0.4).toFixed(3),
    // lesson 2
    four(8 * cos(35)), four(8 * sin(35)), four(10 * cos(52)), four(10 * sin(52)),
    // lesson 3
    ...alongLine(1, 2, 6, 0, 0.5).map(exactText),
    // lesson 4 (equal and unequal masses)
    four(6 * cos(30)), four(0.8 * 6 * cos(30)), four(equal.afterB[0]), equal.afterA[0].toFixed(5), ...unequal.afterA.slice(0, 1).map(exactText), exactText(unequal.afterB[0]), four(10 * sin(60)),
    // lesson 5
    ...both.afterA.map(exactText), exactText(both.afterB[0]), exactText(both.energyLost), exactText(56.25 - both.energyLost),
    // lesson 6
    four(speedOf(equal.afterA)), directionOf(equal.afterA).toFixed(2), four(0.4 * equal.afterB[0]), exactText(equal.energyLost),
    // lesson 7
    (directionOf(equal.afterA) - 30).toFixed(2), four(tanOfDifference(tan(directionOf(equal.afterA)), tan(30))), (180 - directionOf(unequal.afterA)).toFixed(3), directionOf(unequal.afterA).toFixed(3),
    // lesson 8
    ...vector.afterA.map(exactText), ...vector.afterB.map(exactText), exactText(vector.afterB[0] - -1),
    // flip it
    (1 - (2 * tan(30)) / tan(75)).toFixed(5), exactText(1.5 / 0.6), ((2 * tan(40)) / tan(80)).toFixed(5),
    // spot the mistake
    four(10 * cos(30)), four(alongLine(1, 1, 10 * cos(30), 0, 0.5)[1]),
  ];
  for (const text of printed) assert.ok(page.includes(text.replace(/^-/, '')), `${text} is printed on the page`);
  // the tangent of the running example's deflection is 45/61
  assert.ok(Math.abs(tanOfDifference(5 / 3, 5 / 12) - 45 / 61) < 1e-12);
});

// ---- the physics: every impact is possible -------------------------------------------------------------------------
test('every impact on the page has 0 <= e <= 1, the spheres approaching, and no kinetic energy gained', () => {
  const impacts = [
    [0.3, 0.3, [12, 5], atRest, 0.5], [0.4, 0.4, resolved(6, 30), atRest, 0.8], [1, 3, resolved(10, 60), atRest, 0.5],
    [1, 1, resolved(4, 45), atRest, 0.6], [1, 2, [6, 8], [-1.5, -2], 0.5], [3, 1, [4, 2], [-2, 1], 0.25], [2, 1, [5, 2], [-1, 3], 0.5],
    [1, 4, [5, 2], atRest, 0.25], [1, 2, [6, 0], atRest, 0.5], [0.5, 0.5, [8, 0], atRest, 0.25], [2, 3, [5, 0], atRest, 0.6],
    [1, 1, [5, 2], [-1, 3], 0.5], [2, 1, [3, 2.5], [-3, 0], 0.25], [0.5, 0.5, [6, 2], atRest, 0.5], [1, 1, [8, -3], atRest, 0.75],
    [2, 2, [4, 1], [-2, 2], 0.5], [0.5, 1, [6, 2], atRest, 0.4], [3, 2, resolved(5, 20), atRest, 0.4], [1, 2, [6, -2], [-3, 1], 0.6],
    [5, 3, [10, 1], [-2, 3], 0.5], [0.5, 0.5, resolved(6, 60), [-2, 0], 0.5], [3, 1, [4, 0], atRest, 0.8], [2, 2, [5, 0], [-3, 0], 0.75],
    [1, 1, resolved(12, 36), atRest, 0.7], [2, 1, resolved(9, 50), atRest, 0.5], [1, 1, resolved(8, 50), atRest, 0.6],
  ];
  for (const [massA, massB, before, beforeB, e] of impacts) {
    assert.ok(e >= 0 && e <= 1);
    const result = impact(massA, massB, before, beforeB, e);
    assert.ok(result.approaching, `${before} meets ${beforeB}`);
    assert.ok(result.energyLost >= -1e-12, `${before}: no energy gained`);
    // after the impact they separate along the line of centres (no passing through)
    assert.ok(result.afterB[0] >= result.afterA[0] - 1e-12);
  }
  // every e found from the angles or the masses is between 0 and 1
  for (const e of [1 - (2 * tan(30)) / tan(75), 1 - (2 * tan(40)) / tan(80), 1 - (2 * tan(20)) / tan(55), EXAM_2_E, 0.75, 0.6, 0.4, 0.5]) assert.ok(e > 0 && e <= 1, String(e));
  // every e on the page is between 0 and 1
  for (const match of page.matchAll(/(?:coefficient of restitution (?:is|of) |e=)(\d+(?:\.\d+)?)/g)) assert.ok(Number(match[1]) <= 1, match[0]);
});

// ---- mark schemes, the page's claims, the figures ----------------------------------------------------------------
test('every exam part has one mark-scheme line per mark', () => {
  const marked = questions.filter((q) => /data-marks="\d+"/.test(q.opening));
  assert.equal(marked.length, 11);
  for (const q of marked) assert.equal(q.markscheme.length, Number(/data-marks="(\d+)"/.exec(q.opening)[1]), q.text.slice(0, 50));
  assert.deepEqual([...page.matchAll(/<h3>Question \d \((\d+) marks\)<\/h3>/g)].map((m) => Number(m[1])), [7, 7, 8, 7]);
  for (const match of page.matchAll(/<h3>Question \d \((\d+) marks\)<\/h3>([\s\S]*?)(?=<h3>Question|<\/section>)/g)) {
    const total = [...match[2].matchAll(/data-marks="(\d+)"/g)].reduce((sum, m) => sum + Number(m[1]), 0);
    assert.equal(total, Number(match[1]));
  }
});

test('the university paragraph is 40 to 80 words, names no institution and has no link', () => {
  const section = /<h2>Where this is used at university<\/h2>\s*<p>([\s\S]*?)<\/p>/.exec(page)[1];
  const words = section.replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length;
  assert.ok(words >= 40 && words <= 80, `${words} words`);
  assert.doesNotMatch(section, /<a |University of|College/);
  assert.match(section, /may|can|often/);
});

test('the page words are the glossary ids, in order, and every term is used', () => {
  assert.deepEqual(TOPIC_EXTRAS.words, GLOSSARY_ENTRIES.map((entry) => entry.id));
  for (const id of TOPIC_EXTRAS.words) assert.ok(page.includes(`{term:${id}|`), `${id} is used on the page`);
});

test('no question or option uses a {term:...} (terms are for teaching text only)', () => {
  for (const q of questions) assert.doesNotMatch(q.block.split(/\r?\n    <\/div>\r?\n/)[0], /\{term:/);
});

test('the contact, parts and deflection figures are drawn from the numbers in the worked examples', () => {
  const read = (svg, name) => Number(new RegExp(`${name}="([^"]+)"`).exec(svg)[1]);
  const near = (value, expected, message) => assert.ok(Math.abs(value - expected) < 0.02, `${message}: ${value}, not ${expected}`);
  const contact = FIGURES['oblique-impact-spheres-contact']();
  near(read(contact, 'data-alpha'), degrees(Math.asin(3.9 / 5.2)), 'alpha at contact');
  const [ballA, ballB] = ['A', 'B'].map((name) => {
    const [, x, y, r] = new RegExp(`data-ball="${name}" cx="([^"]+)" cy="([^"]+)" r="([^"]+)"`).exec(contact).map(Number);
    return { x, y, r };
  });
  near(Math.hypot(ballB.x - ballA.x, ballB.y - ballA.y) / (ballA.r + ballB.r), 1, 'the balls just touch');
  near((ballB.y - ballA.y) / (ballA.r + ballB.r), 0.75, 'd as a fraction of 2r');

  const { afterA, afterB } = impact(0.3, 0.3, [12, 5], atRest, 0.5);
  const parts = (svg) => [...svg.matchAll(/data-part="(\w+)" data-size="([\d.]+)" data-of="(\w)" data-row="(\w+)"/g)].map((match) => match.slice(1).join(' ')).sort();
  const before = ['along 12 A before', 'across 5 A before'];
  assert.deepEqual(parts(FIGURES['oblique-impact-spheres-across']()), [...before, `across ${afterA[1]} A after`].sort());
  assert.deepEqual(parts(FIGURES['oblique-impact-spheres-parts']()), [...before, `along ${afterA[0]} A after`, `across ${afterA[1]} A after`, `along ${afterB[0]} B after`].sort());
  assert.doesNotMatch(FIGURES['oblique-impact-spheres-along'](), /\b[39] (?:m|metres)/, 'lesson 3 draws x and y, not their values');

  const turned = FIGURES['oblique-impact-spheres-deflection']();
  near(read(turned, 'data-alpha'), atan(5 / 12), 'alpha before');
  near(read(turned, 'data-theta'), directionOf(afterA), 'theta after');
});

test('the figures are drawn from the components the page states, and the exam figure gives nothing away', () => {
  const names = Object.keys(FIGURES);
  assert.equal(names.length, 10);
  for (const name of names) assert.equal(page.split(`{fig:${name}}`).length, 2, `${name} is on the page once`);
  const angles = (svg, row) => new RegExp(`data-${row}="([^"]+)"`).exec(svg)[1].split(',');
  const close = (text, value) => Math.abs(Number(text) - value) < 1e-6;
  const line = FIGURES['oblique-impact-spheres-line']();
  assert.ok(close(angles(line, 'before')[0], atan(5 / 12)) && angles(line, 'before')[1] === 'rest');
  assert.doesNotMatch(line, /data-after=/);
  const running = FIGURES['oblique-impact-spheres-running']();
  const runningAfter = impact(0.3, 0.3, [12, 5], atRest, 0.5);
  assert.ok(close(angles(running, 'after')[0], directionOf(runningAfter.afterA)) && close(angles(running, 'after')[1], 0));
  const both = FIGURES['oblique-impact-spheres-both']();
  const bothAfter = impact(1, 2, [6, 8], [-1.5, -2], 0.5);
  const signed = ([x, y]) => degrees(Math.atan2(y, x));
  assert.ok(close(angles(both, 'before')[0], signed([6, 8])) && close(angles(both, 'before')[1], signed([-1.5, -2])));
  assert.ok(close(angles(both, 'after')[0], signed(bothAfter.afterA)) && close(angles(both, 'after')[1], signed(bothAfter.afterB)));
  const question = FIGURES['oblique-impact-spheres-q-both']();
  assert.match(question, /data-before="60,180"/);
  assert.doesNotMatch(question, /data-after=|data-path="after"/);
  const words = question.match(/<desc[^>]*>[\s\S]*?<\/desc>|<title>[\s\S]*?<\/title>/g).join(' ');
  for (const answer of ['1.75', '5.25', '38.2']) assert.doesNotMatch(words, new RegExp(`\\b${answer.replace('.', '\\.')}\\b`), `q-both: ${answer}`);
});

test('the notation and wording rules of this page', () => {
  assert.doesNotMatch(fullPage, /particle [PQ]\b|Particle [PQ]\b|sphere [PQ]\b|\{m:[PQ]\}/);
  assert.doesNotMatch(fullPage.replace(/<[^>]+>/g, ' '), /\bbook\b|centrifugal/i);
  assert.match(fullPage, /the positive direction is from the centre of A towards the centre of B/);
  // the table of components is used in the worked examples (at rest equal, at rest unequal, both moving, vectors)
  assert.ok((fullPage.match(/<table class="data-table">/g) ?? []).length >= 9);
  // and the faded examples of lessons 4, 5 and 8 each hold a table of blanks to fill in
  assert.equal([...page.matchAll(/<div class="worked faded">[\s\S]*?<\/details>/g)].filter((m) => /<table class="data-table">[\s\S]*class="blank"/.test(m[0])).length, 3);
  // the board line: Edexcel, OCR A and OCR MEI (major), A-level only, spheres of the same radius
  assert.match(TOPIC_EXTRAS.facts.examBoards, /A-level content/);
  assert.match(TOPIC_EXTRAS.facts.examBoards, /same radius/);
  assert.equal(TOPIC_EXTRAS.facts.usesGravity, false);
  // the typing sample in the accuracy notes is not an answer to any question
  const sample = /as in (-?\d+(?:\.\d+)?)\./.exec(TOPIC_EXTRAS.facts.accuracyNotes)[1];
  assert.ok(!typed.some((q) => q.keys.some((key) => Number(key) === Number(sample))), 'the sample is not an answer');
  assert.doesNotMatch(fullPage, /(?<![\d.])9\.8(?!\d)/);
  // the why-it-works paragraph says why the push is along the line of centres
  assert.match(fullPage, /<b>Why the push is along the line of centres\.<\/b>/);
});

test('every ladder says what to do and prints no evaluated number', () => {
  const ladders = [...page.matchAll(/<ol class="ladder">([\s\S]*?)<\/ol>/g)].map((match) => match[1]);
  assert.equal(ladders.length, questions.length);
  for (const ladder of ladders) assert.doesNotMatch(ladder, /\d\s*[*/^+-]\s*\d[^}]*=\s*-?\d/, `a ladder prints a sum worked out: ${ladder.slice(0, 90)}`);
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

test('the unequal masses are drawn with the parts the worked example finds', () => {
  const { before, after } = UNEQUAL;
  assert.ok(Math.abs(1 * before.along - (1 * after.along + 3 * after.along_B)) < 1e-9, 'momentum along the line of centres');
  assert.ok(Math.abs(after.along_B - after.along - 0.5 * before.along) < 1e-9, 'restitution');
  assert.equal(after.across, before.across);
  assert.match(FIGURES['oblique-impact-spheres-bounces-back'](), /data-along="-0\.625" data-across="8\.66"/);
});
