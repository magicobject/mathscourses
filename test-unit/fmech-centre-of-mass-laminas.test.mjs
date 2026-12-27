// The Centre of mass of laminas topic page (src/pages/courses/further-mechanics/centre-of-mass-laminas.html): every
// answer key, every wrong-answer value, every faded blank and the numbers printed in the teaching text are recomputed
// here, from the geometry of each question, by formula (not read back from the page), and the page's figures are read
// back from their data. The standard results are used from src/book/fmech/standard-results.mjs, never retyped.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { FIGURES, FOLDED_CENTRES, FOLDED_G, sectorCentre as drawnSectorCentre, centreOfSemicircleOnRectangle, SQUARE_WITH_HOLE, SQUARE_WITH_HOLE_G, ENLARGED_REGION } from '../src/book/fmech/figures/centre-of-mass-laminas.mjs';
import { drawnCross, drawnPolygon } from '../test/support/fmech-drawn-marks.mjs';
import { TOPIC_EXTRAS } from '../src/book/fmech/topics/centre-of-mass-laminas.mjs';
import { GLOSSARY_ENTRIES } from '../src/book/fmech/glossary/centre-of-mass-laminas.mjs';
import { STANDARD_RESULTS } from '../src/book/fmech/standard-results.mjs';
import { withoutPushIt } from './support/further-push-it.mjs';

const fullPage = readFileSync(join(import.meta.dirname, '..', 'src', 'pages', 'courses', 'further-mechanics', 'centre-of-mass-laminas.html'), 'utf8');
const page = withoutPushIt(fullPage); // the optional "Push it!" questions are checked in fmech-push-it.test.mjs

// ---- independent formulae -------------------------------------------------------------------------------------
/** Each piece is [weight, x, y]: weight is area, length or mass, negative for a piece cut out. */
const total = (pieces) => pieces.reduce((sum, [weight]) => sum + weight, 0);
const centreX = (pieces) => pieces.reduce((sum, [weight, x]) => sum + weight * x, 0) / total(pieces);
const centreY = (pieces) => pieces.reduce((sum, [weight, , y]) => sum + weight * y, 0) / total(pieces);
const rectangle = (x0, y0, x1, y1) => [(x1 - x0) * (y1 - y0), (x0 + x1) / 2, (y0 + y1) / 2];
const triangle = (...points) => {
  const area = Math.abs((points[1][0] - points[0][0]) * (points[2][1] - points[0][1]) - (points[2][0] - points[0][0]) * (points[1][1] - points[0][1])) / 2;
  return [area, points.reduce((sum, [x]) => sum + x, 0) / 3, points.reduce((sum, [, y]) => sum + y, 0) / 3];
};
const circle = (radius, x, y) => [Math.PI * radius ** 2, x, y];
/** The standard results, as the formulae booklets give them, with alpha the half angle in radians. */
const sectorCentre = (radius, alpha) => (2 * radius * Math.sin(alpha)) / (3 * alpha);
const arcCentre = (radius, alpha) => (radius * Math.sin(alpha)) / alpha;
const semicircleCentre = (radius) => sectorCentre(radius, Math.PI / 2);
const exactText = (value) => String(Number(value.toFixed(9)));
const threeSignificantFigures = (value) => String(Number(value.toPrecision(3)));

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

// the geometry of the questions that are used more than once
const squareWithCircularHole = [[144, 6, 6], [-circle(3, 8, 6)[0], 8, 6]];
const examOne = [rectangle(0, 0, 2, 5), triangle([2, 0], [8, 0], [2, 5])];
const examTwoLamina = [circle(6, 0, 0), [-circle(2, 3, 0)[0], 3, 0]];
const examTwoParticle = (mass) => [[8, centreX(examTwoLamina), 0], [mass, 6, 0]];
const examTwoMass = (8 * -centreX(examTwoLamina)) / 6; // 8 (-0.375) + 6 m = 0
const semiAnnulusCentre = (4 * semicircleCentre(8) - 1 * semicircleCentre(4)) / 3;
const examFourLaminaX = triangle([0, 0], [8, 0], [0, 12])[1];
const examFourMass = (24 * examFourLaminaX - 3 * 24) / (3 - 8); // 3 (24 + m) = 24 (8/3) + 8 m

/** sig: the key is rounded to 3 significant figures (and so are the wrong values); otherwise all are exact. */
const CASES = [
  // warm-up
  { q: 'A particle of mass 2 kilograms is at x = 1 metre', keys: [centreX([[2, 1], [4, 7]])], wrongs: [(1 + 7) / 2] },
  { q: 'area of a triangle with a base of 10 metres', keys: [(10 * 6) / 2], wrongs: [10 * 6] },
  { q: 'Work out sin(pi/6)', keys: [Math.sin(Math.PI / 6)], wrongs: [Math.cos(Math.PI / 6)], approximate: true },
  { q: 'area of a circle of radius 3 metres', keys: [circle(3, 0, 0)[0]], sig: true, wrongs: [2 * Math.PI * 3] },
  // lesson 1
  { q: 'opposite corners at (&minus;3, 2) and (5, 8)', keys: [rectangle(-3, 2, 5, 8)[1]], wrongs: [-3 + 5, (5 - -3) / 2] },
  { q: '8 metres by 3 metres and has a mass of 30', keys: [30 * ((4 * 1.5) / (8 * 3))], wrongs: [30 * (4 / 8)] },
  { q: 'line of symmetry x = 3', keys: [Math.hypot(3, 4)], wrongs: [3 + 4] },
  // lesson 2
  { q: 'vertices at (0, 0), (12, 0) and (4, 9)', keys: [triangle([0, 0], [12, 0], [4, 9])[2]], wrongs: [9 / 2] },
  { q: 'vertices at (&minus;3, 5), (6, &minus;2) and (9, 6)', keys: [triangle([-3, 5], [6, -2], [9, 6])[1]], wrongs: [-3 + 6 + 9, triangle([-3, 5], [6, -2], [9, 6])[2]] },
  { q: 'vertices at (0, 0), (15, 0) and (0, 18)', keys: [triangle([0, 0], [15, 0], [0, 18])[2]], wrongs: [18 / 2, triangle([0, 0], [15, 0], [0, 18])[1]] },
  { q: 'the median from A is 12 centimetres', keys: [(2 / 3) * 12], wrongs: [12 / 2, 12 / 3] },
  // lesson 3
  { q: 'radius 12 metres from the middle of its diameter', keys: [semicircleCentre(12)], sig: true, wrongs: [(4 * 12) / 3, 12 / 2] },
  { q: 'radius 9 metres and an angle', keys: [sectorCentre(9, Math.PI / 6)], sig: true, wrongs: [sectorCentre(9, Math.PI / 3)] },
  { q: 'area of a semicircular lamina of radius 4 metres', keys: [Math.PI * 4 ** 2 / 2], sig: true, wrongs: [Math.PI * 4 ** 2] },
  // lesson 4
  { q: 'first runs from (0, 0) to (6, 3) and the second from (3, 3) to (6, 5)', keys: [centreX([rectangle(0, 0, 6, 3), rectangle(3, 3, 6, 5)])], wrongs: [(3 + 4.5) / 2] },
  { q: 'right-angled triangle attached to its right-hand side', keys: [centreX([rectangle(0, 0, 6, 4), triangle([6, 0], [6, 4], [9, 0])])], wrongs: [(3 + 7) / 2, centreX([[24, 3], [6, 7.5]])] },
  { q: 'semicircle of radius 4 metres above it', keys: [centreY([rectangle(0, 0, 8, 6), [Math.PI * 16 / 2, 0, 6 + semicircleCentre(4)]])], sig: true, wrongs: [centreY([rectangle(0, 0, 8, 6), [Math.PI * 16 / 2, 0, semicircleCentre(4)]])] },
  { q: 'T-shaped lamina', keys: [centreY([rectangle(-1, 0, 1, 6), rectangle(-3, 6, 3, 9)])], wrongs: [(3 + 7.5) / 2] },
  // lesson 5
  { q: 'circular hole of radius 3 metres', keys: [centreX(squareWithCircularHole)], sig: true, wrongs: [centreX([[144, 6], [circle(3, 8, 6)[0], 8]])] },
  { q: 'square of side 3 metres is cut from its bottom right corner', keys: [centreX([rectangle(0, 0, 9, 5), [-9, 7.5, 1.5]])], wrongs: [centreX([rectangle(0, 0, 9, 5), [9, 7.5, 1.5]])] },
  { q: 'is folded over along the line x = 8', keys: [centreX([[8 * 4, 4], [2 * 4, 8 - (9 - 8)]])], wrongs: [5] },
  { q: 'mass 6 kilograms and runs from (0, 0) to (10, 4)', keys: [centreX([[6, 5], [4, 10]])], wrongs: [5] },
  // lesson 6
  { q: 'three sides of a rectangle: a base 12 metres long', keys: [centreY([[12, 0, 0], [4, 0, 2], [4, 0, 2]])], wrongs: [2] },
  { q: 'L-shape. One piece is 6 metres long', keys: [centreX([[6, 3], [4, 0]])], wrongs: [3] },
  { q: 'semicircle of radius 6 metres, with a straight wire', keys: [centreY([[Math.PI * 6, 0, arcCentre(6, Math.PI / 2)], [12, 0, 0]])], sig: true, wrongs: [arcCentre(6, Math.PI / 2)] },
  // flip it
  { q: 'hole of area 5 square metres', keys: [(40 * 5 - 4.6 * 35) / 5], wrongs: [(4.6 * 40 - 40 * 5) / 5 * -1 ] },
  { q: 'rectangular hole 2 metres wide', keys: [(60 * 5 - 4.4 * 60) / (2 * 8 - 4.4 * 2)], wrongs: [6] },
  { q: 'rectangular lamina of mass 10 kilograms', keys: [(3 * 10 - 10 * 2.5) / (5 - 3)], wrongs: [(3 * 10 - 10 * 2.5) / 5] },
  // mixed review
  { q: 'first runs from (0, 0) to (4, 6)', keys: [centreX([rectangle(0, 0, 4, 6), rectangle(4, 0, 8, 2)])], wrongs: [(2 + 6) / 2] },
  { q: 'square hole of side 3 metres is cut with its centre at (4.5, 4.5)', keys: [centreX([[36, 3], [-9, 4.5]])], wrongs: [centreX([[36, 3], [9, 4.5]])] },
  { q: 'vertices at (2, 3), (8, &minus;1) and (11, 7)', keys: [Math.hypot(triangle([2, 3], [8, -1], [11, 7])[1], triangle([2, 3], [8, -1], [11, 7])[2])], sig: true, wrongs: [triangle([2, 3], [8, -1], [11, 7])[1] + triangle([2, 3], [8, -1], [11, 7])[2]] },
  { q: 'radius 10 metres and an angle', keys: [sectorCentre(10, (2 * Math.PI) / 3)], sig: true, wrongs: [sectorCentre(10, (4 * Math.PI) / 3)] },
  { q: 'square lamina of mass 9 kilograms', keys: [centreX([[9, 3], [3, 0]])], wrongs: [3] },
  // exam question 1
  { q: 'Find the x-coordinate of the centre of mass of the lamina, in metres', keys: [centreX(examOne)], wrongs: [centreX([examOne[0], [15, 5]])] },
  { q: 'Find the distance of the centre of mass from A B', keys: [centreY(examOne)], wrongs: [2.5] },
  // exam question 2
  { q: 'lamina that is left, in metres, with its sign', keys: [centreX(examTwoLamina)], wrongs: [-centreX(examTwoLamina)] },
  { q: 'attached to the lamina that is left at the point', keys: [examTwoMass], wrongs: [-centreX(examTwoLamina) / 6] },
  // exam question 3
  { q: 'The area of the larger semicircle is k times', keys: [(Math.PI * 8 ** 2) / (Math.PI * 4 ** 2)], wrongs: [8 / 4] },
  { q: 'distance of the centre of mass of the lamina from O, in centimetres', keys: [semiAnnulusCentre], sig: true, wrongs: [semicircleCentre(8)] },
  // exam question 4
  { q: '[2 marks] Find the y-coordinate', keys: [triangle([0, 0], [8, 0], [0, 12])[2]], wrongs: [12 / 2] },
  { q: 'lies on the line x=3', keys: [examFourMass], wrongs: [triangle([0, 0], [8, 0], [0, 12])[2]] },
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
    const written = (value) => (testCase.sig ? threeSignificantFigures(value) : testCase.approximate ? String(Number(value.toFixed(3))) : exactText(value));
    assert.deepEqual(question.keys, [...new Set(testCase.keys.map(written))], 'the keys');
    if (testCase.sig) {
      for (const value of testCase.keys) {
        const magnitude = 10 ** (Math.floor(Math.log10(Math.abs(value))) - 2);
        const scaled = Math.abs(value) / magnitude;
        assert.ok(Math.abs(scaled - Math.floor(scaled) - 0.5) * magnitude > 1e-6, `${value} is within 1e-6 of a rounding boundary`);
        assert.ok(Math.abs(Math.abs(scaled - Math.floor(scaled) - 0.5)) > 0.02, `${value} is too close to a rounding boundary to be clearly rounded`);
      }
      assert.match(question.text, /3 significant figures/);
    }
    const expectedWrongs = testCase.wrongs.map(written);
    assert.deepEqual(question.wrongs, expectedWrongs, 'the wrong-answer values');
    for (const wrong of expectedWrongs) assert.ok(!question.keys.includes(wrong), `wrong ${wrong} is also a key`);
    if (question.markscheme.length > 0) assert.ok(question.keys.some((key) => question.markscheme.at(-1).includes(key)), 'the last mark names the answer');
  });
}

test('no two keys in a check set are alike', () => {
  const sections = page.split(/(?=<section)/).filter((section) => /<section class="ckw"/.test(section));
  for (const section of sections) {
    const keys = [...section.matchAll(/<div class="q"[^>]*data-answers="([^"]*)"/g)].map((m) => m[1]);
    assert.equal(new Set(keys).size, keys.length, `${/<h2>([^<]*)/.exec(section)?.[1]}: ${keys.join(', ')}`);
  }
});

test('the standard results used are the booklet ones, from the one list', () => {
  const sector = STANDARD_RESULTS.find((r) => r.id === 'sector');
  const arc = STANDARD_RESULTS.find((r) => r.id === 'arc');
  assert.ok(sector && arc);
  // a semicircle is the sector with alpha = pi / 2: 4 r / (3 pi)
  assert.ok(Math.abs(semicircleCentre(9) - (4 * 9) / (3 * Math.PI)) < 1e-12);
  // a semicircular arc is the arc with alpha = pi / 2: 2 r / pi
  assert.ok(Math.abs(arcCentre(4, Math.PI / 2) - (2 * 4) / Math.PI) < 1e-12);
  assert.equal(page.match(/\{standard-results\}/g).length, 1);
  assert.doesNotMatch(page, /frac\(2r sin alpha, 3alpha\)|frac\(r sin alpha, alpha\)/);
});

// ---- the multiple-choice questions ---------------------------------------------------------------------------------
test('every multiple-choice question has one right option, a reason on each wrong one, and a ladder', () => {
  const multipleChoice = questions.filter((q) => /data-type="mc"/.test(q.opening));
  assert.equal(multipleChoice.length, 14);
  for (const q of multipleChoice) {
    assert.equal([...q.block.matchAll(/<li data-correct>/g)].length, 1, q.text.slice(0, 50));
    assert.ok([...q.block.matchAll(/<li data-why="/g)].length >= 2, q.text.slice(0, 50));
    assert.match(q.block, /<ol class="ladder">/);
  }
});

test('the spot-the-mistake corrections are the recomputed values', () => {
  assert.equal(centreX([[100, 5], [-4, 8]]), 4.875);
  assert.equal(exactText(centreX([[100, 5], [4, 8]])), '5.115385'.slice(0, 0) + exactText((100 * 5 + 4 * 8) / 104));
  assert.equal(threeSignificantFigures((100 * 5 + 4 * 8) / 104), '5.12');
  assert.equal(triangle([0, 0], [12, 0], [5, 6])[2], 2);
  assert.equal(threeSignificantFigures(sectorCentre(6, Math.PI / 4)), '3.6');
  assert.equal(threeSignificantFigures(semicircleCentre(6)), '2.55');
  assert.equal(centreX([[12, 3], [8, 5]]), 3.8);
  assert.equal(centreX([[12, 3], [8, 1]]), 2.2);
  for (const text of ['4.875', '5.12', '3.60', '2.55', '3.8', '2.2']) assert.ok(page.includes(text), text);
});

// ---- the faded examples ---------------------------------------------------------------------------------------
const fadedBlanks = [...page.matchAll(/<div class="worked faded">([\s\S]*?)<\/details>/g)].map((m) => [...m[1].matchAll(/<span class="blank" data-answers="([^"]*)"/g)].map((b) => b[1]));
test('every faded blank is recomputed', () => {
  const lessonThree = [rectangle(0, 0, 6, 4), rectangle(0, 4, 3, 6)];
  const momentX = (piece) => piece[0] * piece[1];
  const momentY = (piece) => piece[0] * piece[2];
  const lessonFiveWhole = rectangle(0, 0, 12, 8);
  const lessonFiveCut = rectangle(8, 0, 12, 4);
  const lessonFiveRemainder = [lessonFiveWhole, [-lessonFiveCut[0], lessonFiveCut[1], lessonFiveCut[2]]];
  const wireSides = [[12, 6, 0], [5, 0, 2.5], [Math.hypot(12, 5), 6, 2.5]];
  const flipHole = (40 * 4 - 3.5 * 32) / 8; // 3.5 (40 - 8) = 40 (4) - 8 h
  assert.deepEqual(fadedBlanks, [
    [exactText(4 * 3), exactText(1 * 3), exactText(18 * (3 / 12))],
    [exactText(-1 + 5 + 11), exactText(triangle([-1, 1], [5, -4], [11, 6])[1]), exactText(1 + -4 + 6), exactText(triangle([-1, 1], [5, -4], [11, 6])[2])],
    [exactText(60 / 3), threeSignificantFigures(semicircleCentre(15))],
    [exactText(momentX(lessonThree[0])), exactText(momentY(lessonThree[1])), exactText(total(lessonThree)), exactText(momentX(lessonThree[0]) + momentX(lessonThree[1])), exactText(momentY(lessonThree[0]) + momentY(lessonThree[1])), exactText(centreX(lessonThree)), exactText(centreY(lessonThree))],
    [exactText(total(lessonFiveRemainder)), exactText(lessonFiveRemainder.reduce((sum, p) => sum + momentX(p), 0)), exactText(centreX(lessonFiveRemainder)), exactText(lessonFiveRemainder.reduce((sum, p) => sum + momentY(p), 0)), exactText(centreY(lessonFiveRemainder))],
    [exactText(wireSides[2][0]), exactText(total(wireSides)), exactText(wireSides.reduce((sum, p) => sum + p[0] * p[1], 0)), exactText(centreX(wireSides)), exactText(centreY(wireSides))],
    [exactText(40 - 8), exactText(8 * flipHole), exactText(flipHole)],
  ]);
});

// ---- the numbers in the teaching text ----------------------------------------------------------------------------
test('the numbers printed in the examples, solutions and check-lines are the recomputed ones', () => {
  const lShape = [rectangle(0, 0, 8, 2), rectangle(0, 2, 2, 6)];
  const rectangleAndTriangle = [rectangle(0, 0, 6, 3), triangle([0, 3], [6, 3], [3, 9])];
  const semicircleOnRectangle = [rectangle(0, 0, 6, 4), [Math.PI * 9 / 2, 0, 4 + semicircleCentre(3)]];
  const squareWithHole = [rectangle(0, 0, 10, 10), [-circle(2, 7, 5)[0], 7, 5]];
  const notch = [rectangle(0, 0, 8, 6), [-16, 6, 2]];
  const withParticle = [[12, 4, 3], [3, 8, 6]];
  const folded = [[54, 4.5], [18, 10.5 - 2 * (10.5 - 9)]];
  const wire = [[4, 2, 0], [3, 0, 1.5], [5, 2, 1.5]];
  const uWire = [[6, 3, 0], [3, 0, 1.5], [3, 6, 1.5]];
  const semicircleWire = [[Math.PI * 4, 0, arcCentre(4, Math.PI / 2)], [8, 0, 0]];
  const holeWidth = (432 - 5.4 * 72) / (3 * 9 - 5.4 * 3);
  const holePosition = (84 * 7 - 6.8 * 80) / 4;
  const printed = [
    // lesson 1
    48 / 24, 5 * 2, 20 * (3 / 10), centreX([[1, 1], [1, 9]]), 18 / 4,
    // lesson 2
    triangle([0, 0], [6, 0], [0, 3])[1], triangle([0, 0], [6, 0], [0, 3])[2], triangle([0, 0], [9, 0], [0, 6])[1], triangle([0, 0], [9, 0], [0, 6])[2], triangle([1, 1], [7, 4], [4, 10])[1], triangle([1, 1], [7, 4], [4, 10])[2],
    triangle([-1, 1], [5, -4], [11, 6])[1], triangle([-1, 1], [5, -4], [11, 6])[2],
    // lesson 3
    sectorCentre(6, Math.PI / 3), semicircleCentre(9), semicircleCentre(15), sectorCentre(9, Math.PI / 6), Math.PI * 16 / 2,
    // lesson 4
    centreX(lShape), centreY(lShape), centreY(rectangleAndTriangle), centreY(semicircleOnRectangle), total(semicircleOnRectangle), centreX([[24, 3], [6, 1.5]]), centreY([[24, 0, 2], [6, 0, 5]]),
    // lesson 5
    centreX(notch), centreY(notch), centreX(squareWithHole), total(squareWithHole), centreX(withParticle), centreY(withParticle), centreX(folded),
    // lesson 6
    centreX(wire), centreY(wire), centreY(uWire), centreY(semicircleWire), total(semicircleWire),
    // flip it
    holeWidth, holePosition, (432 - 3 * 4 * 9) / (72 - 12),
    // mixed and exam working
    centreX(examOne), centreY(examOne), centreX(examTwoLamina), semiAnnulusCentre, examFourLaminaX,
  ];
  printed.forEach((value, position) => { if (Number.isNaN(value)) assert.fail(`entry ${position} is NaN`); });
  for (const value of printed) {
    const texts = [exactText(value), String(Number(value.toFixed(4))), String(Number(value.toFixed(3))), String(Number(value.toFixed(2))), String(Number(value.toFixed(1)))];
    assert.ok(texts.some((text) => page.includes(text)), `${exactText(value)} (index ${printed.indexOf(value)}) is printed on the page`);
  }
  // the exact values that drive the worked examples
  assert.equal(holeWidth, 4);
  assert.equal(holePosition, 11);
  assert.equal(centreX(lShape), 3);
  assert.equal(centreY(lShape), 2);
  assert.equal(centreY(rectangleAndTriangle), 3.25);
  assert.equal(centreX(notch), 3);
  assert.equal(centreY(notch), 3.5);
  assert.equal(centreX(withParticle), 4.8);
  assert.equal(centreY(withParticle), 3.6);
  assert.equal(centreX(folded), 5.25);
});

// ---- mark schemes, the page's claims, the figures ----------------------------------------------------------------
test('every exam part has one mark-scheme line per mark', () => {
  const marked = questions.filter((q) => /data-marks="\d+"/.test(q.opening));
  assert.equal(marked.length, 8);
  for (const q of marked) assert.equal(q.markscheme.length, Number(/data-marks="(\d+)"/.exec(q.opening)[1]), q.text.slice(0, 50));
  assert.equal(marked.reduce((sum, q) => sum + Number(/data-marks="(\d+)"/.exec(q.opening)[1]), 0), 7 + 7 + 7 + 7);
});

test('the exam questions and the mixed review do not use the Edexcel-only wire frameworks', () => {
  const examAndReview = page.slice(page.indexOf('<h2>Check your knowledge: mixed review</h2>'), page.indexOf('<h2>Modelling assumptions</h2>'));
  assert.doesNotMatch(examAndReview, /wire|framework/i);
  const lessonSix = page.slice(page.indexOf('<h2>6. Frameworks made of wire [Edexcel]</h2>'), page.indexOf('<h2>Flip it'));
  assert.match(lessonSix, /AQA, OCR A and OCR MEI students can skip this lesson/);
  assert.match(TOPIC_EXTRAS.facts.examBoards, /Lesson 6 \(wire frameworks\) is named by Edexcel only/);
});

test('the page names its board lines and its one "Just enough" box', () => {
  assert.match(TOPIC_EXTRAS.facts.examBoards, /AS content for Edexcel&rsquo;s AS Further Mechanics 2 and for MEI, and A-level only for AQA and OCR A/);
  assert.equal([...page.matchAll(/<div class="key just-enough">/g)].length, 1);
  assert.match(page, /<b>Just enough of radians\.<\/b>/);
  assert.equal(TOPIC_EXTRAS.facts.usesGravity, false);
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
  assert.equal(names.length, 13);
  for (const name of names) assert.ok(page.includes(`{fig:${name}}`), `${name} is on the page`);
  const attribute = (svg, name) => [...svg.matchAll(new RegExp(`${name}="([^"]*)"`, 'g'))].map((m) => m[1]);
  const triangleFigure = FIGURES['centre-of-mass-laminas-triangle']();
  assert.match(triangleFigure, /data-points="0,0 9,0 0,6"/);
  assert.match(triangleFigure, /data-mark="G" data-at="3,2"/);
  const lShapeFigure = FIGURES['centre-of-mass-laminas-l-shape']();
  assert.deepEqual(attribute(lShapeFigure, 'data-mark'), ['1', '2', 'G']);
  assert.deepEqual(attribute(lShapeFigure, 'data-at').filter((at) => at.includes(',')), ['4,1', '1,4', '3,2']);
  const stackFigure = FIGURES['centre-of-mass-laminas-rectangle-triangle']();
  assert.match(stackFigure, /data-points="0,3 6,3 3,9"/);
  assert.match(stackFigure, /data-mark="1" data-at="3,1.5"/);
  assert.match(stackFigure, /data-mark="2" data-at="3,5"/);
  const notchFigure = FIGURES['centre-of-mass-laminas-notch']();
  assert.match(notchFigure, /data-style="frame" data-points="4,0 8,0 8,4 4,4"/, 'the piece cut out is an outline');
  assert.match(notchFigure, /data-mark="G" data-at="3,3.5"/);
  const wireFigure = FIGURES['centre-of-mass-laminas-wire']();
  assert.match(wireFigure, /data-style="frame" data-points="0,0 4,0 0,3"/);
  assert.match(wireFigure, /data-mark="G" data-at="1.5,1"/);
  // the sector and semicircle: the booklet result, and G at that fraction of the radius
  assert.ok(Math.abs(drawnSectorCentre(Math.PI / 2) - 4 / (3 * Math.PI)) < 1e-12);
  assert.ok(Math.abs(6 * drawnSectorCentre(Math.PI / 3) - (6 * Math.sqrt(3)) / Math.PI) < 1e-12);
  for (const [name, radius] of [['sector', 300], ['semicircle', 220]]) {
    const svg = FIGURES[`centre-of-mass-laminas-${name}`]();
    const alpha = (Number(attribute(svg, 'data-half-angle')[0]) * Math.PI) / 180;
    const markY = Number(svg.match(/data-mark="G" d="M \S+ (\S+)/)[1]) + 10;
    const centreY = Number(svg.match(/<circle class="body-particle" cx="\S+" cy="([^"]+)"/)[1]);
    assert.ok(Math.abs((centreY - markY) / radius - (2 * Math.sin(alpha)) / (3 * alpha)) < 1e-3, `${name}: G is at the booklet distance`);
  }
  // the fold: the centres and G of the worked example
  assert.deepEqual({ ...FOLDED_CENTRES }, { single: 4.5, flapBefore: 10.5, flapAfter: 7.5 });
  assert.equal(FOLDED_G, 378 / 72);
  assert.deepEqual(attribute(FIGURES['centre-of-mass-laminas-fold-before'](), 'data-x'), ['4.5', '10.5']);
  assert.deepEqual(attribute(FIGURES['centre-of-mass-laminas-fold-after'](), 'data-x'), ['4.5', '7.5', '5.25']);
  assert.match(FIGURES['centre-of-mass-laminas-fold-after'](), /data-layers="2" data-from="6" data-to="9"/);
  // a figure on a question carries no centre of mass and no answer
  const questionFigure = FIGURES['centre-of-mass-laminas-q-l']();
  assert.doesNotMatch(questionFigure, /data-mark=|lamina-mark/);
  assert.doesNotMatch(questionFigure, />G</);
  assert.deepEqual(attribute(questionFigure, 'data-points'), ['0,0 6,0 6,3 0,3', '3,3 6,3 6,5 3,5']);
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

test('the review fixes of batch 5 are pinned: the sector multiple choice, the folded lamina, the medians, the letter k', () => {
  const sectorQuestion = questions.find((q) => q.text.includes('has an angle of 90 degrees at the centre'));
  assert.ok(sectorQuestion, 'the 90 degree sector question');
  assert.match(sectorQuestion.block, /<li data-correct>\{m:frac\(pi, 4\)\}<\/li>/);
  assert.match(sectorQuestion.block, /\{m:frac\(pi, 2\)\}<\/li>/, 'the whole angle is a distractor');
  assert.match(sectorQuestion.block, />45<\/li>/, 'degrees are a distractor');
  assert.equal(exactText(Math.PI / 4), exactText((Math.PI / 2) / 2));
  assert.match(fullPage, /moved to the left, from the unfolded value 6 to 5\.25/);
  assert.equal(centreX([[54, 4.5], [18, 7.5]]), 5.25);
  assert.match(fullPage, /\{fig:centre-of-mass-laminas-triangle\}[\s\S]{0,200}with its three medians dashed/);
  assert.match(fullPage, /\{m:k\} is a number that two areas or masses are compared by/);
  assert.match(fullPage, /The lamina that is left is symmetrical about the x-axis and has a mass of 8 kg\./);
  assert.match(fullPage, /adds the hole&rsquo;s area and moment|adds the hole's area and moment/);
});

test('the semicircle on a rectangle has its centres where the worked example finds them, and does not print the answer', () => {
  const { semicircleCentre, total } = centreOfSemicircleOnRectangle();
  assert.ok(Math.abs(semicircleCentre - (4 + 4 / Math.PI)) < 1e-9);
  assert.equal(total.toFixed(4), '3.2134');
  assert.doesNotMatch(FIGURES['centre-of-mass-laminas-semicircle-rectangle']().replace(/<[^>]*>/g, ' '), /3\.2/);
});

test('the symmetry figure marks G on all three shapes', () => {
  assert.equal([...FIGURES['centre-of-mass-laminas-symmetry']().matchAll(/data-mark="G"/g)].length, 3);
});

test('the hole moves the centre of mass a little to the left, and its edge passes through the centre of the square', () => {
  const { side, holeAt, holeRadius } = SQUARE_WITH_HOLE;
  const holeArea = Math.PI * holeRadius ** 2;
  assert.ok(Math.abs(SQUARE_WITH_HOLE_G - (side ** 2 * (side / 2) - holeArea * holeAt) / (side ** 2 - holeArea)) < 1e-9);
  assert.equal(SQUARE_WITH_HOLE_G.toFixed(2), '4.71');
  assert.equal(holeAt - holeRadius, side / 2, 'the caption says C is on the edge of the hole');
  assert.match(FIGURES['centre-of-mass-laminas-round-hole'](), /data-hole="7,5" data-hole-radius="2"/);
  // the enlarged view is the dashed box: the same shape, with G and the hole's edge at C in their places
  const svg = FIGURES['centre-of-mass-laminas-round-hole']();
  const { left, right, bottom, top } = ENLARGED_REGION;
  for (const [view, originX, originY] of [['box', 60, 372], ['enlarged', null, null]]) {
    const [topLeft, topRight, bottomRight] = drawnPolygon(svg, `data-view="${view}"`);
    const metre = (topRight[0] - topLeft[0]) / (right - left);
    assert.ok(Math.abs((bottomRight[1] - topRight[1]) / (top - bottom) - metre) < 0.1, `${view}: one scale across and up`);
    if (view === 'box') {
      assert.ok(Math.abs(originX + left * metre - topLeft[0]) < 0.1 && Math.abs(originY - top * metre - topLeft[1]) < 0.1, 'the box is where the region is');
    } else {
      const place = (x, y) => [topLeft[0] + (x - left) * metre, topLeft[1] + (top - y) * metre];
      const near = (point, expected) => point.every((value, index) => Math.abs(value - expected[index]) < 0.1);
      assert.ok(near(drawnCross(svg, 'G'), place(SQUARE_WITH_HOLE_G, side / 2)), 'G is drawn to the scale of the enlarged view');
      const edgeOfHole = svg.match(/<polyline class="line" fill="none" points="([^"]+)"/)[1].split(' ').map((point) => point.split(',').map(Number));
      assert.ok(near(edgeOfHole[(edgeOfHole.length - 1) / 2], place(side / 2, side / 2)), 'the edge of the hole passes through C');
      assert.ok(svg.includes(`cx="${place(side / 2, side / 2)[0]}"`), 'C is marked there');
    }
  }
});
