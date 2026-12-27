// The Hanging and resting bodies topic page (src/pages/courses/further-mechanics/suspended-bodies.html): every answer
// key, every wrong-answer value, every faded blank and the numbers printed in the teaching text are recomputed here, from
// the geometry of each question, by formula (not read back from the page), and the page's figures are read back from their
// data. The centre of mass of each lamina is found from its pieces here, never taken from the page.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { FIGURES, LEVEL_EDGE, SQUARE_WITH_PARTICLE, centreWithParticle } from '../src/book/fmech/figures/suspended-bodies.mjs';
import { TOPIC_EXTRAS } from '../src/book/fmech/topics/suspended-bodies.mjs';
import { GLOSSARY_ENTRIES } from '../src/book/fmech/glossary/suspended-bodies.mjs';
import { withoutPushIt } from './support/further-push-it.mjs';

const fullPage = readFileSync(join(import.meta.dirname, '..', 'src', 'pages', 'courses', 'further-mechanics', 'suspended-bodies.html'), 'utf8');
const page = withoutPushIt(fullPage); // the optional "Push it!" questions are checked in fmech-push-it.test.mjs

// ---- independent formulae -------------------------------------------------------------------------------------
/** Each piece is [weight, x, y]: weight is area or mass, negative for a piece cut out. */
const total = (pieces) => pieces.reduce((sum, [weight]) => sum + weight, 0);
const centreX = (pieces) => pieces.reduce((sum, [weight, x]) => sum + weight * x, 0) / total(pieces);
const centreY = (pieces) => pieces.reduce((sum, [weight, , y]) => sum + weight * y, 0) / total(pieces);
const rectangle = (x0, y0, x1, y1) => [(x1 - x0) * (y1 - y0), (x0 + x1) / 2, (y0 + y1) / 2];
const triangle = (...points) => {
  const area = Math.abs((points[1][0] - points[0][0]) * (points[2][1] - points[0][1]) - (points[2][0] - points[0][0]) * (points[1][1] - points[0][1])) / 2;
  return [area, points.reduce((sum, [x]) => sum + x, 0) / 3, points.reduce((sum, [, y]) => sum + y, 0) / 3];
};
const toDegrees = (radians) => (radians * 180) / Math.PI;
/** The angle, in degrees, whose tangent is opposite over adjacent. */
const angleOf = (opposite, adjacent) => toDegrees(Math.atan(opposite / adjacent));
const exactText = (value) => String(Number(value.toFixed(9)));
const threeSignificantFigures = (value) => value.toPrecision(3);

// the laminas of the questions, each built from its pieces
const lShape = (width, thickness, armWidth, height) => [rectangle(0, 0, width, thickness), rectangle(0, thickness, armWidth, height)];
const runningL = lShape(12, 3, 3, 9); // G (4.5, 3), the example of lessons 2 to 4
const gOf = (pieces) => [centreX(pieces), centreY(pieces)];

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

// the geometry of the exam parts
const examOneLamina = [rectangle(0, 0, 12, 8), [-16, 9, 4]]; // the 4 by 4 piece cut out, from (7, 2) to (11, 6)
const examTwoCentre = [10, 7]; // a rectangle 20 by 14, hung from A at the origin
const examTwoMass = (70 / 0.8 - 7 * 7) / 14; // 70 / (49 + 14 m) = 0.8
const examThreeCentre = triangle([0, 0], [30, 0], [9, 36]); // along the base from A, and the height
const examFourLamina = [rectangle(0, 0, 9, 2), rectangle(0, 2, 1, 8)];
const mixedLamina = lShape(10, 2, 2, 12);

/** sig: the key is an angle written to 3 significant figures (and so are the wrong values); otherwise all are exact. */
const CASES = [
  // warm-up
  { q: 'vertices at (2, 3), (8, 3) and (5, 12)', keys: [triangle([2, 3], [8, 3], [5, 12])[2]], wrongs: [3 + (12 - 3) / 2] },
  { q: 'the side opposite an angle', keys: [angleOf(7, 24)], sig: true, wrongs: [angleOf(24, 7)] },
  { q: 'between the points (2, 3) and (14, 8)', keys: [Math.hypot(14 - 2, 8 - 3)], wrongs: [(14 - 2) + (8 - 3)] },
  // lesson 1
  { q: 'A B=30 cm and B C=16 cm', keys: [Math.hypot(30, 16) / 2], wrongs: [Math.hypot(30, 16)] },
  { q: 'A B=A C=17 cm', keys: [(2 / 3) * Math.sqrt(17 ** 2 - 8 ** 2)], wrongs: [Math.sqrt(17 ** 2 - 8 ** 2), Math.sqrt(17 ** 2 - 8 ** 2) / 2] },
  { q: 'midpoint of one of its short sides', keys: [24 / 2], wrongs: [24] },
  // lesson 2
  { q: 'centre of mass G at (11, 5)', keys: [Math.hypot(11 - 2, 17 - 5)], wrongs: [(11 - 2) + (17 - 5)] },
  { q: 'vertices at (0, 0), (6, 0) and (0, 9)', keys: [Math.hypot(6 - triangle([0, 0], [6, 0], [0, 9])[1], triangle([0, 0], [6, 0], [0, 9])[2])], wrongs: [(6 - 2) + 3] },
  { q: 'first from (0, 0) to (10, 3)', keys: [Math.hypot(10 - gOf(lShape(10, 3, 2, 8))[0], gOf(lShape(10, 3, 2, 8))[1])], wrongs: [(10 - gOf(lShape(10, 3, 2, 8))[0]) + gOf(lShape(10, 3, 2, 8))[1]] },
  // lesson 3
  { q: 'A B=12 cm and B C=8 cm', keys: [angleOf(8 / 2, 12 / 2)], sig: true, wrongs: [angleOf(12 / 2, 8 / 2)] },
  { q: 'first from (0, 0) to (13, 1)', keys: [gOf(lShape(13, 1, 1, 14))[0] / (14 - gOf(lShape(13, 1, 1, 14))[1])], wrongs: [gOf(lShape(13, 1, 1, 14))[0] / gOf(lShape(13, 1, 1, 14))[1]] },
  { q: 'A B=10 cm and B C=16 cm', keys: [90 - angleOf(16 / 2, 10 / 2)], sig: true, wrongs: [angleOf(16 / 2, 10 / 2)] },
  { q: 'The first runs from (0, 0) to (12, 4)', keys: [angleOf(gOf(lShape(12, 4, 3, 12))[1], 12 - gOf(lShape(12, 4, 3, 12))[0])], sig: true, wrongs: [angleOf(12 - gOf(lShape(12, 4, 3, 12))[0], gOf(lShape(12, 4, 3, 12))[1])] },
  // lesson 4
  { q: 'first from (0, 0) to (9, 3)', keys: [angleOf(gOf(lShape(9, 3, 3, 12))[1], gOf(lShape(9, 3, 3, 12))[0])], sig: true, wrongs: [angleOf(gOf(lShape(9, 3, 3, 12))[0], gOf(lShape(9, 3, 3, 12))[1])] },
  { q: 'vertices at (0, 0), (30, 0) and (0, 18)', keys: [angleOf(triangle([0, 0], [30, 0], [0, 18])[2], 15 - triangle([0, 0], [30, 0], [0, 18])[1])], sig: true, wrongs: [angleOf(15 - triangle([0, 0], [30, 0], [0, 18])[1], triangle([0, 0], [30, 0], [0, 18])[2])] },
  { q: 'centre of mass at (6, 4)', keys: [angleOf(4, 18 - 6)], sig: true, wrongs: [angleOf(18 - 6, 4)] },
  // lesson 5
  { q: 'base 18 cm wide and a height of 32 cm', keys: [angleOf(18 / 2, 32 / 2)], sig: true, wrongs: [angleOf(32 / 2, 18 / 2), angleOf(18, 32 / 2)] },
  { q: 'right-angled triangle A B C, with the right angle at A', keys: [angleOf(triangle([0, 0], [18, 0], [0, 12])[1], triangle([0, 0], [18, 0], [0, 12])[2])], sig: true, wrongs: [angleOf(triangle([0, 0], [18, 0], [0, 12])[2], triangle([0, 0], [18, 0], [0, 12])[1])] },
  { q: 'first from (0, 0) to (6, 3) and the second from (0, 3) to (2, 12)', keys: [angleOf(6 - gOf(lShape(6, 3, 2, 12))[0], gOf(lShape(6, 3, 2, 12))[1])], sig: true, wrongs: [angleOf(gOf(lShape(6, 3, 2, 12))[0], gOf(lShape(6, 3, 2, 12))[1])] },
  // lesson 6
  { q: 'sides of 12 m and a mass of 5 kg', keys: [angleOf(5 * 6 + 1 * 0, 5 * 6 + 1 * 12)], sig: true, wrongs: [angleOf(5 * 6 + 1 * 12, 5 * 6 + 1 * 0)] },
  { q: 'A B=10 cm, A D=8 cm and a mass of 3 kg', keys: [angleOf(3 * 4 + 2 * 0, 3 * 5 + 2 * 10)], sig: true, wrongs: [angleOf(4, 5)] },
  { q: 'attached at D, so that the edge A D makes an angle theta with the vertical, where tan(theta)=0.75', keys: [(12 / 0.75 - 8) / 8], wrongs: [(12 / 0.75) / 8] },
  // flip it
  { q: 'A D=14 cm', keys: [(0.5 * (14 / 2)) * 2], wrongs: [0.5 * (14 / 2)] },
  { q: 'C at (0, 18)', keys: [3 * 0.75 * (18 - 18 / 3)], wrongs: [0.75 * (18 - 18 / 3)] },
  { q: 'A E=8 m', keys: [(8 * 3 - 3 * 5) / (10 - 8)], wrongs: [(8 * 3 - 3 * 5) / 10] },
  // mixed review
  { q: 'first from (0, 0) to (10, 2)', keys: [angleOf(gOf(mixedLamina)[1], 10 - gOf(mixedLamina)[0])], sig: true, wrongs: [angleOf(10 - gOf(mixedLamina)[0], gOf(mixedLamina)[1])] },
  { q: 'base of 24 cm and a height of 45 cm', keys: [angleOf(24 / 2, 45 / 3)], sig: true, wrongs: [angleOf(45 / 3, 24 / 2)] },
  { q: 'A B=15 cm, A D=10 cm and a mass of 4 kg', keys: [(4 * 7.5 / 1.2 - 4 * 5) / 10], wrongs: [(4 * 7.5 * 1.2 - 4 * 5) / 10] },
  { q: 'first from (0, 0) to (8, 3)', keys: [Math.hypot(8 - gOf(lShape(8, 3, 4, 9))[0], gOf(lShape(8, 3, 4, 9))[1])], wrongs: [(8 - gOf(lShape(8, 3, 4, 9))[0]) + gOf(lShape(8, 3, 4, 9))[1]] },
  // exam question 1
  { q: 'x-coordinate of the centre of mass of the lamina that is left', keys: [centreX(examOneLamina)], wrongs: [6] },
  { q: 'The y-coordinate of the centre of mass is 4', keys: [angleOf(8 - centreY(examOneLamina), 12 - centreX(examOneLamina))], sig: true, wrongs: [angleOf(12 - centreX(examOneLamina), 8 - centreY(examOneLamina))] },
  // exam question 2
  { q: '[3 marks] Find the angle that A D makes with the vertical', keys: [angleOf(examTwoCentre[0], examTwoCentre[1])], sig: true, wrongs: [angleOf(examTwoCentre[1], examTwoCentre[0])] },
  { q: 'attached to the lamina at D', keys: [examTwoMass], wrongs: [70 / 0.8 / 14] },
  // exam question 3
  { q: 'Find the distance, in centimetres, along A B', keys: [examThreeCentre[1]], wrongs: [30 / 2] },
  { q: 'The angle of the slope is increased', keys: [angleOf(examThreeCentre[1], examThreeCentre[2])], sig: true, wrongs: [angleOf(examThreeCentre[2], examThreeCentre[1])] },
  // exam question 4
  { q: 'Find the y-coordinate of G, in metres', keys: [centreY(examFourLamina)], wrongs: [(1 + 5) / 2] },
  { q: 'edge from C down to D', keys: [angleOf(centreX(examFourLamina) - 1, 8 - centreY(examFourLamina))], sig: true, wrongs: [angleOf(8 - centreY(examFourLamina), centreX(examFourLamina) - 1)] },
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
    assert.deepEqual(question.keys, [...new Set(testCase.keys.map(written))], 'the keys');
    if (testCase.sig) {
      for (const value of testCase.keys) {
        const magnitude = 10 ** (Math.floor(Math.log10(Math.abs(value))) - 2);
        const scaled = Math.abs(value) / magnitude;
        assert.ok(Math.abs(scaled - Math.floor(scaled) - 0.5) > 0.02, `${value} is too close to a rounding boundary to be clearly rounded`);
      }
      assert.match(question.text, /3 significant figures/);
    }
    const expectedWrongs = testCase.wrongs.map(written);
    assert.deepEqual(question.wrongs, expectedWrongs, 'the wrong-answer values');
    for (const wrong of expectedWrongs) assert.ok(!question.keys.includes(wrong), `wrong ${wrong} is also a key`);
    if (question.markscheme.length > 0) assert.ok(question.keys.some((key) => question.markscheme.at(-1).includes(Number(key) === Math.round(Number(key)) ? String(Number(key)) : key)), 'the last mark names the answer');
  });
}

test('the centres of mass the page states for its laminas are the recomputed ones', () => {
  assert.deepEqual(gOf(runningL), [4.5, 3]);
  assert.deepEqual(gOf(lShape(10, 3, 2, 8)), [4, 2.5]);
  assert.deepEqual(gOf(lShape(13, 1, 1, 14)), [3.5, 4]);
  assert.deepEqual(gOf(lShape(12, 4, 3, 12)), [4.5, 4]);
  assert.deepEqual(gOf(lShape(9, 3, 3, 12)), [3, 4.5]);
  assert.deepEqual(gOf(lShape(6, 3, 2, 12)), [2, 4.5]);
  assert.deepEqual(gOf(mixedLamina), [3, 4]);
  assert.deepEqual(gOf(lShape(8, 3, 4, 9)), [3, 3.75]);
  assert.deepEqual(gOf(examFourLamina), [3.5, 2]);
  assert.deepEqual([centreX(examOneLamina), centreY(examOneLamina)], [5.4, 4]);
  assert.deepEqual(triangle([18, 0], [0, 0], [0, 15]).slice(1), [6, 5]);
  assert.deepEqual(triangle([0, 0], [9, 0], [0, 24]).slice(1), [3, 8]);
  assert.deepEqual(triangle([0, 12], [0, 0], [9, 0]).slice(1), [3, 4]);
  assert.deepEqual(triangle([0, 0], [24, 0], [0, 9]).slice(1), [8, 3]);
  assert.deepEqual(triangle([0, 0], [24, 0], [0, 15]).slice(1), [8, 5]);
  assert.deepEqual(triangle([0, 0], [12, 0], [3, 9]).slice(1), [5, 3]);
  assert.deepEqual(examThreeCentre.slice(1), [13, 12]);
});

test('no two keys in a check set are alike', () => {
  const sections = page.split(/(?=<section)/).filter((section) => /<section class="ckw"/.test(section));
  for (const section of sections) {
    const keys = [...section.matchAll(/<div class="q"[^>]*data-answers="([^"]*)"/g)].map((m) => m[1]);
    assert.equal(new Set(keys).size, keys.length, `${/<h2>([^<]*)/.exec(section)?.[1]}: ${keys.join(', ')}`);
  }
});

// ---- the multiple-choice questions ---------------------------------------------------------------------------------
test('every multiple-choice question has one right option, a reason on each wrong one, and a ladder', () => {
  const multipleChoice = questions.filter((q) => /data-type="mc"/.test(q.opening));
  assert.equal(multipleChoice.length, 17);
  for (const q of multipleChoice) {
    assert.equal([...q.block.matchAll(/<li data-correct>/g)].length, 1, q.text.slice(0, 50));
    assert.ok([...q.block.matchAll(/<li data-why="/g)].length >= 2, q.text.slice(0, 50));
    assert.match(q.block, /<ol class="ladder">/);
  }
});

test('the spot-the-mistake corrections are the recomputed values', () => {
  assert.equal(threeSignificantFigures(angleOf(40, 9)), '77.3');
  assert.equal(threeSignificantFigures(angleOf(9, 40)), '12.7');
  assert.equal(threeSignificantFigures(angleOf(6, 14 - 2)), '26.6');
  assert.equal(threeSignificantFigures(angleOf(6, 2)), '71.6');
  assert.equal(threeSignificantFigures(angleOf(22, 40 / 2)), '47.7');
  assert.equal(threeSignificantFigures(angleOf(22 / 2, 40 / 2)), '28.8');
  assert.equal(centreX([[6, 6], [2, 0]]), 4.5);
  assert.equal(centreY([[6, 0, 4], [2, 0, 8]]), 5);
  assert.equal((6 + 0) / 2 + 0, 3);
  for (const text of ['12.7', '77.3', '26.6', '71.6', '47.7', '28.8', '(4.5, 5)', '(3, 6)']) assert.ok(page.includes(text), text);
});

// ---- the faded examples ---------------------------------------------------------------------------------------
const fadedBlanks = [...page.matchAll(/<div class="worked faded">([\s\S]*?)<\/details>/g)].map((m) => [...m[1].matchAll(/<span class="blank" data-answers="([^"]*)"/g)].map((b) => b[1]));
test('every faded blank is recomputed', () => {
  const lessonOne = Math.hypot(24, 7);
  const lessonTwo = triangle([0, 0], [9, 0], [0, 24]);
  const lessonThree = triangle([0, 0], [24, 0], [0, 9]);
  const lessonFour = triangle([0, 0], [24, 0], [0, 15]);
  const lessonSix = [[4, 5, 3], [2, 10, 0]];
  const lessonSixSums = [lessonSix.reduce((sum, [mass, x]) => sum + mass * x, 0), lessonSix.reduce((sum, [mass, , y]) => sum + mass * y, 0)];
  assert.deepEqual(fadedBlanks, [
    [exactText(lessonOne), exactText(lessonOne / 2)],
    [exactText(lessonTwo[1]), exactText(lessonTwo[2]), exactText(9 - lessonTwo[1]), exactText(Math.hypot(9 - lessonTwo[1], lessonTwo[2]))],
    [exactText(lessonThree[1]), exactText(lessonThree[2]), exactText(24 - lessonThree[1]), exactText(lessonThree[2] / (24 - lessonThree[1])), threeSignificantFigures(angleOf(lessonThree[2], 24 - lessonThree[1]))],
    [exactText(lessonFour[1]), exactText(lessonFour[2]), exactText(12 - lessonFour[1]), exactText(lessonFour[2] / (12 - lessonFour[1])), threeSignificantFigures(angleOf(lessonFour[2], 12 - lessonFour[1]))],
    [exactText(30 / 2), exactText(21 / 2), exactText(21 / 2 / 15), threeSignificantFigures(angleOf(21 / 2, 15))],
    [exactText(lessonSixSums[0]), exactText(lessonSixSums[1]), exactText(lessonSixSums[1] / lessonSixSums[0]), threeSignificantFigures(angleOf(lessonSixSums[1], lessonSixSums[0]))],
    [exactText(18 / 2), exactText(0.75 * (18 / 2)), exactText(2 * 0.75 * (18 / 2))],
  ]);
});

// ---- the numbers in the teaching text ----------------------------------------------------------------------------
test('the numbers printed in the examples, solutions and check-lines are the recomputed ones', () => {
  const notch = [rectangle(0, 0, 12, 9), [-36, 9, 3]];
  const printed = [
    // lesson 1
    Math.hypot(12, 5), Math.hypot(12, 5) / 2, Math.sqrt(13 ** 2 - 5 ** 2), (2 / 3) * 12, 6 / 2, Math.hypot(24, 7), Math.hypot(24, 7) / 2,
    // lesson 2
    ...gOf(runningL), Math.hypot(4.5, 6), Math.hypot(12, 5), centreX(notch), centreY(notch), Math.hypot(centreX(notch), 9 - centreY(notch)),
    // lesson 3
    angleOf(4.5, 6), angleOf(3, 8), angleOf(6, 4.5), 90 - angleOf(6, 4.5), angleOf(3, 16),
    // lesson 4
    angleOf(3, 7.5), angleOf(1.5, 6), angleOf(3, 1.5), angleOf(5, 4),
    // lesson 5
    angleOf(6, 10), angleOf(8, 15), angleOf(5, 3), angleOf(7, 3), angleOf(10.5, 15),
    // lesson 6
    angleOf(24, 48), (12 - 7.5) / 2.5, angleOf(12, 40),
    // flip it and mixed and exam working
    12, 10, examTwoMass, examThreeCentre[1], centreY(examFourLamina),
  ];
  printed.forEach((value, position) => { if (Number.isNaN(value)) assert.fail(`entry ${position} is NaN`); });
  for (const value of printed) {
    const texts = [exactText(value), String(Number(value.toFixed(4))), String(Number(value.toFixed(3))), String(Number(value.toFixed(2))), String(Number(value.toFixed(1)))];
    assert.ok(texts.some((text) => page.includes(text)), `${exactText(value)} (index ${printed.indexOf(value)}) is printed on the page`);
  }
  // the exact values that drive the worked examples
  assert.equal(angleOf(4.5, 6).toFixed(2), '36.87');
  assert.equal(angleOf(1.5, 6).toFixed(2), '14.04');
  assert.equal(angleOf(3, 1.5).toFixed(2), '63.43');
  assert.equal(angleOf(3, 7.5).toFixed(2), '21.80');
  assert.equal(angleOf(6, 10).toFixed(2), '30.96');
  assert.equal((12 - 7.5) / 2.5, 1.8, 'lesson 6: 2.5(3 + m) = 12');
});

test('the lesson 6 examples recompute', () => {
  // the example: a 6 kg square of side 8 at (4, 4) and 3 kg at (0, 8)
  assert.equal(6 * 4 + 3 * 0, 24);
  assert.equal(6 * 4 + 3 * 8, 48);
  assert.equal(angleOf(24, 48).toFixed(2), '26.57');
  // worked 1: A E = 2.5, lamina 3 kg at x = 4, particle at x = 0: 2.5 (3 + m) = 12
  assert.ok(Math.abs((12 - 2.5 * 3) / 2.5 - 1.8) < 1e-12);
  assert.ok(Math.abs(12 / 4.8 - 2.5) < 1e-12);
  // worked 2: AB 12, AD 6, 4 kg at (6, 3), particle at (0, 6): 24 = 12 + 6 m
  assert.equal((24 - 12) / 6, 2);
  assert.equal(angleOf(6, 3).toFixed(1), '63.4');
  // flip it, worked 2: 8 * 7 = 6 * 6 + 2 d
  assert.equal((8 * 7 - 6 * 6) / 2, 10);
  assert.equal((36 + 20) / 8, 7);
  // flip it, worked 1: tan = (BC / 2) / 4 = 1.5
  assert.equal(2 * 1.5 * 4, 12);
});

// ---- mark schemes, the page's claims, the figures ----------------------------------------------------------------
test('every exam part has one mark-scheme line per mark', () => {
  const marked = questions.filter((q) => /data-marks="\d+"/.test(q.opening));
  assert.equal(marked.length, 8);
  for (const q of marked) assert.equal(q.markscheme.length, Number(/data-marks="(\d+)"/.exec(q.opening)[1]), q.text.slice(0, 50));
  assert.equal(marked.reduce((sum, q) => sum + Number(/data-marks="(\d+)"/.exec(q.opening)[1]), 0), 7 + 7 + 7 + 7);
});

test('the page has no board-only lesson, names its board line, and uses no "Just enough" box', () => {
  assert.match(TOPIC_EXTRAS.facts.examBoards, /AS content for Edexcel&rsquo;s AS Further Mechanics 2 and for MEI, and A-level only for AQA and OCR A/);
  assert.match(TOPIC_EXTRAS.facts.examBoards, /All six lessons are on every board/);
  assert.equal([...page.matchAll(/just-enough/g)].length, 0);
  assert.equal([...page.matchAll(/<h2>\d\./g)].length, 6, 'six numbered lessons');
  assert.doesNotMatch(page, /\[(?:AQA|Edexcel|OCR|MEI)[^\]]*\]/, 'no board tag on a lesson heading');
  assert.equal(TOPIC_EXTRAS.facts.usesGravity, false);
});

test('the university paragraph is 40 to 80 words, names no institution, has no link and is hedged', () => {
  const section = /<h2>Where this is used at university<\/h2>\s*<p>([\s\S]*?)<\/p>/.exec(page)[1];
  const words = section.replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length;
  assert.ok(words >= 40 && words <= 80, `${words} words`);
  assert.doesNotMatch(section, /<a |University of|College/);
  assert.match(section, /\b(?:often|may|can|some|could)\b/);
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
  assert.equal(names.length, 12);
  for (const name of names) assert.ok(page.includes(`{fig:${name}}`), `${name} is on the page`);
  const attribute = (svg, name) => [...svg.matchAll(new RegExp(`${name}="([^"]*)"`, 'g'))].map((m) => m[1]);
  const pairs = (list) => list.map((text) => text.split(',').map(Number));

  // the L in its own picture: the pivot, G and the two dashed lines
  const original = FIGURES['suspended-bodies-l-original']();
  assert.deepEqual(attribute(original, 'data-points'), ['0,0 12,0 12,3 0,3', '0,3 3,3 3,9 0,9']);
  assert.match(original, /data-pivot="0,9" data-foot="0,3" data-centre="4.5,3"/);
  assert.match(original, /data-right-angle="true"/);
  const [, from, to] = /data-from="([\d.]+)" data-to="([\d.]+)"/.exec(original);
  assert.ok(Math.abs(Math.tan(((to - from) * Math.PI) / 180) - 0.75) < 1e-3, 'theta is the angle whose tangent is 0.75');

  // each hanging figure has G exactly below the pivot, at the distance the page gives, and the same shape as the picture
  const distanceFromPivotToG = (svg) => {
    const [pivot] = pairs(attribute(svg, 'data-at').filter((at) => at.includes(',') && /data-particle="A" data-at="/.test(svg) && svg.includes(`data-particle="A" data-at="${at}"`)));
    const [centre] = pairs(attribute(svg, 'data-at').filter((at) => svg.includes(`data-mark="G" data-at="${at}"`)));
    return { pivot, centre };
  };
  for (const [name, expectedLength] of [['suspended-bodies-rectangle-hanging', 6.5]]) {
    const svg = FIGURES[name]();
    const { pivot, centre } = distanceFromPivotToG(svg);
    assert.ok(Math.abs(pivot[0] - centre[0]) < 1e-3, `${name}: G is directly below the pivot`);
    assert.ok(Math.abs(pivot[1] - centre[1] - expectedLength) < 1e-3, `${name}: G is ${expectedLength} below the pivot`);
    assert.match(svg, /data-axes="hidden"/);
    assert.doesNotMatch(svg, /lamina-axes/);
  }
  // the hanging L: the same outline turned (edge lengths kept, whatever the scale), at the angle the page states
  const hangingL = FIGURES['suspended-bodies-l-hanging']();
  assert.ok(Math.abs(Number(attribute(hangingL, 'data-angle')[0]) - 36.87) < 0.01);
  const corners = pairs(/data-hung-from="A"[^>]* points="([^"]+)"/.exec(hangingL)[1].split(' '));
  const edge = (from, to) => Math.hypot(corners[to][0] - corners[from][0], corners[to][1] - corners[from][1]);
  const scale = edge(5, 0) / 9;
  assert.ok(Math.abs(edge(0, 1) / scale - 12) < 1e-2 && Math.abs(edge(1, 2) / scale - 3) < 1e-2);

  // the slope figures: the vertical through G passes through the lower corner A, on a slope with the stated tangent
  for (const [name, tangent] of [['suspended-bodies-slope-rectangle', 0.6], ['suspended-bodies-slope-triangle', 5 / 3]]) {
    const svg = FIGURES[name]();
    const { pivot, centre } = distanceFromPivotToG(svg);
    assert.ok(Math.abs(pivot[0] - centre[0]) < 1e-2, `${name}: G is directly above the lower corner`);
    const wedge = pairs(attribute(svg, 'data-points')[0].split(' '));
    assert.ok(Math.abs(wedge[2][1] / wedge[1][0] - tangent) < 1e-3, `${name}: the slope has tangent ${tangent}`);
    assert.match(svg, /data-style="frame"/);
  }
  // hung from A, B, C and N: each angle is the one the page works out
  const drawnAngles = ['two-pivots', 'pivot-c', 'pivot-n'].flatMap((name) => attribute(FIGURES[`suspended-bodies-${name}`](), 'data-angle').map(Number));
  [4.5 / 6, 3 / 7.5, 1.5 / 6, 3 / 1.5].forEach((tangent, i) => assert.ok(Math.abs(drawnAngles[i] - (Math.atan(tangent) * 180) / Math.PI) < 0.01, `panel ${i + 1}: ${drawnAngles[i]}`));
  // a figure on a question carries no centre of mass and no answer
  const questionFigure = FIGURES['suspended-bodies-q-l']();
  assert.doesNotMatch(questionFigure, /data-mark=|lamina-mark/);
  assert.doesNotMatch(questionFigure, />G</);
  assert.deepEqual(attribute(questionFigure, 'data-points'), ['0,0 12,0 12,4 0,4', '0,4 3,4 3,12 0,12']);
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
    const given = new Set((`${q.text} ${q.block.slice(0, q.block.indexOf('<ol class="ladder">'))}`.match(/\d+(?:\.\d+)?/g) ?? []).map(Number));
    for (const span of q.solution.matchAll(/\{m:([^{}]*)\}/g)) {
      const parts = span[1].split('=');
      for (const part of parts.slice(1)) {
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

test('the "type it like" sample in the accuracy notes is not a key', () => {
  const sample = /as in (-?\d+(?:\.\d+)?)/.exec(TOPIC_EXTRAS.facts.accuracyNotes)?.[1];
  assert.ok(sample, 'the notes give a sample');
  for (const q of typed) assert.ok(!q.keys.includes(sample), `${sample} is a key`);
});

test('the page keeps to the house wording: a positive direction, no forbidden words, the letters defined', () => {
  assert.match(fullPage, /<b>Which way is positive\?<\/b>/);
  assert.doesNotMatch(fullPage.replace(/(?:class|data-[a-z-]+)="[^"]*"/g, ''), /\bbook\b|centrifugal/i);
  const letters = /<b>The letters on this page\.<\/b>([\s\S]*?)<\/p>/.exec(fullPage)[1];
  for (const letter of ['A', 'B', 'C', 'D', 'G', 'O', 'theta', 'm', 'M', 'N', 'E', 'K', 'b', 'd']) assert.ok(letters.includes(`{m:${letter}}`), `${letter} is defined`);
  // the letters keep one meaning across the course: no P or Q for a particle, no P for a point
  assert.doesNotMatch(fullPage, /\{m:[^}]*\b[PQ]\b[^}]*\}/);
});

test('the batch 6 review fixes are pinned', () => {
  // the lesson 2 worked example prints the right value, and F is no longer used for the foot of a perpendicular
  assert.equal(Math.sqrt(4.5 ** 2 + 3.75 ** 2).toFixed(4), '5.8577');
  assert.match(page, /AG=sqrt\(34\.3125\)=5\.8577|\{m:A G=sqrt\(4\.5\^2\+3\.75\^2\)=sqrt\(34\.3125\)=5\.8577\}/);
  assert.doesNotMatch(page, /\{m:[^}]*\bF\b[^}]*\}/, 'no F: the foot of a perpendicular is K');
  // exam question 1: a 4 by 4 piece out of a 12 by 8 rectangle, with the greatest-care numbers
  assert.equal(centreX(examOneLamina), 5.4);
  assert.equal(centreY(examOneLamina), 4);
  assert.equal(threeSignificantFigures(angleOf(4, 12 - 5.4)), '31.2');
  assert.equal(threeSignificantFigures(angleOf(12 - 5.4, 4)), '58.8');
  // exam question 2: tan(theta) = 0.8 gives 2.75, and the "moments about A D" wording matches the mark scheme
  assert.equal(examTwoMass, 2.75);
  assert.equal(threeSignificantFigures(angleOf(10, 7)), '55.0');
  assert.equal(threeSignificantFigures(angleOf(7, 10)), '35.0');
  const examTwoSolution = typed.find((q) => q.text.includes('attached to the lamina at D')).solution;
  assert.match(examTwoSolution, /sum of the moments about \{m:A D\} is/);
  assert.doesNotMatch(examTwoSolution, /along/);
  // the mixed-review and flip-it answers are not printed in a worked example or check-line earlier on the page
  const beforeMixed = page.slice(0, page.indexOf('<h2>Check your knowledge: mixed review</h2>'));
  assert.doesNotMatch(beforeMixed, /=\s*6\.25\}|A G=6\.25/);
  assert.ok(page.slice(0, page.indexOf('<h2>Check your knowledge: flip it</h2>')).split('B C=13.5').length - 1 === 1, 'only the faded example check-line prints B C=13.5 before the flip-it check');
  // the worked example of the tipping lesson says what stops the slope sliding
  assert.match(page, /small stop fixed at the lower corner of the base/);
  // the hanging rectangle's corners are named, with A B 12 and B C 5
  const named = FIGURES['suspended-bodies-rectangle-hanging']();
  for (const corner of ['A', 'B', 'C', 'D']) assert.match(named, new RegExp(`data-particle="${corner}" `), `corner ${corner} is named`);
});

test('the square with a particle: G and both hanging angles are the ones the lesson finds', () => {
  const [x, y] = centreWithParticle(SQUARE_WITH_PARTICLE);
  assert.ok(Math.abs(x - 24 / 9) < 1e-9 && Math.abs(y - 48 / 9) < 1e-9);
  const angles = [...FIGURES['suspended-bodies-square-hanging']().matchAll(/data-angle="([\d.]+)"/g)].map((match) => Number(match[1]));
  assert.ok(Math.abs(angles[0] - 45) < 0.01 && Math.abs(angles[1] - 26.57) < 0.01, angles.join(' and '));
});

test('the level edge: the particle drawn puts G below E, and its mass is not given away', () => {
  const { across, fromAToE, laminaMass, particleMass } = LEVEL_EDGE;
  assert.ok(Math.abs((laminaMass * (across / 2)) / (laminaMass + particleMass) - fromAToE) < 1e-9);
  assert.doesNotMatch(FIGURES['suspended-bodies-edge-level']().replace(/<[^>]*>/g, ' '), /1\.8/);
});
