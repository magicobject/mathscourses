// The Oblique impact with a smooth surface topic page (src/pages/courses/further-mechanics/oblique-impact-surface.html):
// every answer key, every wrong-answer value, every faded blank and the numbers printed in the teaching text are
// recomputed here, from the numbers in each question, by the two facts of a smooth impact (the component along the
// surface unchanged, the component at right angles reversed and multiplied by e), not read back from the page, every
// impact on the page is checked to be possible, and the page's figures are read back from their data.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { FIGURES, DIAGONAL_BARRIER, FROM_NORMAL, RUNNING } from '../src/book/fmech/figures/oblique-impact-surface.mjs';
import { TOPIC_EXTRAS } from '../src/book/fmech/topics/oblique-impact-surface.mjs';
import { GLOSSARY_ENTRIES } from '../src/book/fmech/glossary/oblique-impact-surface.mjs';
import { withoutPushIt } from './support/further-push-it.mjs';

const fullPage = readFileSync(join(import.meta.dirname, '..', 'src', 'pages', 'courses', 'further-mechanics', 'oblique-impact-surface.html'), 'utf8');
const page = withoutPushIt(fullPage); // the optional "Push it!" questions are checked in fmech-push-it.test.mjs

// ---- independent arithmetic of a smooth impact -------------------------------------------------------------------
const exactText = (value) => String(Number(value.toFixed(9)));
const threeSignificantFigures = (value) => value.toPrecision(3);
const radians = (degrees) => (degrees * Math.PI) / 180;
const degrees = (angle) => (angle * 180) / Math.PI;
const sin = (angle) => Math.sin(radians(angle));
const cos = (angle) => Math.cos(radians(angle));
const tan = (angle) => Math.tan(radians(angle));
const atan = (ratio) => degrees(Math.atan(ratio));
/** A smooth impact, from the speed before, the angle with the surface and e: every quantity the page asks for. */
function impact(speed, angle, e, mass = 1) {
  const along = speed * cos(angle);
  const into = speed * sin(angle);
  const away = e * into;
  return {
    along, into, away,
    speedAfter: Math.hypot(along, away),
    angleAfter: atan(away / along),
    impulse: mass * (into + away),
    energyLost: 0.5 * mass * (into ** 2 - away ** 2),
  };
}
/** The angle with the surface after the impact, by the angle rule (used only to check it agrees with the components). */
const angleRule = (angle, e) => atan(e * tan(angle));
/** A velocity [i, j] after hitting a smooth wall along i (j-component reversed and multiplied by e). */
const offWallAlongI = ([x, y], e) => [x, -e * y];
const offWallAlongJ = ([x, y], e) => [-e * x, y];
/** A velocity after a smooth barrier along i + j: split into a(i + j) + b(i - j), keep a, multiply b by -e. */
function offBarrierAlongIPlusJ([x, y], e) {
  const [a, b] = [(x + y) / 2, (x - y) / 2];
  return [a - e * b, a + e * b];
}
const magnitude = ([x, y]) => Math.hypot(x, y);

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
const sf = threeSignificantFigures;

// the exam questions' impacts, named so a number is read from one place
const EXAM_COURT = impact(18, 24, 0.65, 0.12);
const EXAM_SLOPE = impact(7, 90 - 20, 0.45);
const EXAM_HALF_E = Math.sqrt(1 / 3); // sin^2(60) (1 - e^2) = 1/2
const EXAM_HALF = impact(6, 60, EXAM_HALF_E, 0.2);
const EXAM_TABLE_AFTER = offWallAlongI([2.5, -8], 0.25);

/** sig: the key is rounded to 3 significant figures; otherwise it is exact. wrongs are written as the page writes them. */
const CASES = [
  // warm-up
  { q: 'square on at 15 metres per second', keys: [0.4 * 15], wrongs: [15 / 0.4, 15 - 0.4 * 15] },
  { q: 'thrown at 10 metres per second', keys: [10 * cos(30)], sig: true, wrongs: [10 * sin(30)] },
  { q: 'puck of mass 0.5 kilograms changes its velocity', keys: [0.5 * magnitude([0, -6 - 3])], wrongs: [0.5 * (6 - 3)] },
  { q: 'An acute angle', keys: [3 / 5], wrongs: [4 / 5] },
  // lesson 1
  { q: 'at 9 metres per second, with its path at 20 degrees', keys: [impact(9, 20, 1).along], sig: true, wrongs: [sf(impact(9, 20, 1).into)] },
  { q: 'at 14 metres per second, with its path at 35', keys: [impact(14, 35, 1).into], sig: true, wrongs: [sf(impact(14, 35, 1).along)] },
  { q: 'puck moves at 1.5 metres per second', keys: [Math.hypot(1.5, 2)], wrongs: [1.5 + 2] },
  // lesson 2
  { q: 'at 10 metres per second, with its path at 28 degrees', keys: [impact(10, 28, 0.6).along], sig: true, wrongs: [sf(0.6 * impact(10, 28, 0.6).along)] },
  { q: 'Immediately after bouncing off a smooth wall, a ball moves at 5 metres', keys: [5 * cos(30)], sig: true, wrongs: [sf(5 * sin(30))] },
  // lesson 3
  { q: 'at 12 metres per second, with its path at 30 degrees', keys: [impact(12, 30, 0.4).away], wrongs: [0.4 * 12, sf(0.4 * 12 * cos(30))] },
  { q: 'component of 5 metres per second towards the wall', keys: [3.5 / 5], wrongs: [sf(5 / 3.5)] },
  { q: 'at 8 metres per second, with its path at 62 degrees', keys: [impact(8, 62, 0.25).away], sig: true, wrongs: [sf(0.25 * 8 * cos(62))] },
  // lesson 4
  { q: 'puck moves at 1.2 metres per second', keys: [Math.hypot(1.2, 0.2 * 3.5)], sig: true, wrongs: [0.2 * Math.hypot(1.2, 3.5)] },
  { q: 'at 13 metres per second', keys: [impact(13, 40, 0.55).angleAfter], sig: true, wrongs: [40] },
  { q: 'at 7 metres per second, with its path at 55 degrees', keys: [impact(7, 55, 0.8).speedAfter], sig: true, wrongs: [0.8 * 7] },
  // lesson 5
  { q: 'path at 48 degrees to the floor', keys: [angleRule(48, 0.35)], sig: true, wrongs: [48, 0.35 * 48] },
  { q: 'path at 70 degrees to the wall and leaves', keys: [tan(45) / tan(70)], sig: true, wrongs: [sf(tan(70) / tan(45)), sf(45 / 70)] },
  { q: '20 degrees to the normal', keys: [angleRule(90 - 20, 0.6)], sig: true, wrongs: [sf(angleRule(20, 0.6))] },
  // lesson 6
  { q: 'mass 0.5 kilograms hits a smooth wall at 8 metres', keys: [impact(8, 40, 0.3, 0.5).impulse], sig: true, wrongs: [0.5 * 1.3 * 8, sf(0.5 * (impact(8, 40, 0.3).into - impact(8, 40, 0.3).away))] },
  { q: 'puck of mass 0.2 kilograms hits a smooth cushion', keys: [0.5 * 0.2 * (2 ** 2 - 1 ** 2)], wrongs: [0.5 * 0.2 * (6 ** 2 + 2 ** 2) * (1 - 0.5 ** 2)] },
  { q: 'What fraction of its kinetic energy does the ball lose', keys: [impact(1, 45, 0.5, 2).energyLost], wrongs: [1 - 0.5 ** 2] },
  // lesson 7
  { q: 'velocity (4<b>i</b> &minus; 5<b>j</b>)', keys: [offWallAlongI([4, -5], 0.3)[1]], wrongs: [-offWallAlongI([4, -5], 0.3)[1]] },
  { q: 'mass 0.4 kilograms moving with velocity', keys: [0.4 * magnitude([0, offWallAlongI([2, -6], 0.5)[1] - -6])], wrongs: [0.4 * (6 - 3)] },
  { q: 'velocity (3<b>i</b> &minus; 7<b>j</b>)', keys: [offBarrierAlongIPlusJ([3, -7], 0.6)[0]], wrongs: [-2 + 0.6 * 5] },
  { q: 'inclined at 40 degrees', keys: [impact(6, 90 - 40, 0.7).speedAfter], sig: true, wrongs: [0.7 * 6] },
  // lesson 8
  { q: 'velocity (2<b>i</b> &minus; 5<b>j</b>)', keys: [magnitude(offWallAlongJ(offWallAlongI([2, -5], 0.6), 0.6))], sig: true, wrongs: [sf(magnitude([2, -5]))] },
  { q: 'velocity (6<b>i</b> &minus; 4<b>j</b>)', keys: [offWallAlongJ(offWallAlongI([6, -4], 0.5), 0.75)[0]], wrongs: [0.75 * 6, -0.5 * 6] },
  { q: 'What fraction of its kinetic energy before the two impacts', keys: [0.7 ** 2], wrongs: [0.7] },
  // flip it
  { q: 'The coefficient of restitution is 0.64', keys: [atan(1 / Math.sqrt(0.64))], sig: true, wrongs: [sf(atan(1 / 0.64))] },
  { q: 'moves at 6 metres per second with its path at 35 degrees', keys: [Math.hypot(6 * cos(35), (6 * sin(35)) / 0.4)], sig: true, wrongs: [6 / 0.4] },
  { q: 'leaves a smooth floor with its path at 24 degrees', keys: [atan(tan(24) / 0.5)], sig: true, wrongs: [24] },
  // mixed review
  { q: 'mass 0.3 kilograms hits a smooth floor at 12 metres', keys: [impact(12, 38, 0.45, 0.3).impulse], sig: true, wrongs: [sf(0.3 * 1.45 * 12)] },
  { q: 'path at 57 degrees', keys: [angleRule(57, 0.6)], sig: true, wrongs: [57] },
  { q: 'velocity (&minus;3<b>i</b> &minus; 7<b>j</b>)', keys: [magnitude(offWallAlongI([-3, -7], 0.4))], sig: true, wrongs: [sf(0.4 * magnitude([-3, -7]))] },
  { q: 'Immediately after the impact its speed is 12.4 metres per second', keys: [Math.sqrt(12.4 ** 2 - (14 * cos(30)) ** 2) / (14 * sin(30))], sig: true, wrongs: [sf(12.4 / 14)] },
  // exam question 1
  { q: '<b>(a)</b> [3 marks] Find the speed', keys: [EXAM_COURT.speedAfter], sig: true, wrongs: [sf(0.65 * 18)] },
  { q: 'path of the ball and the court', keys: [EXAM_COURT.angleAfter], sig: true, wrongs: [24] },
  { q: 'impulse of the court on the ball', keys: [EXAM_COURT.impulse], sig: true, wrongs: [sf(0.12 * 1.65 * 18)] },
  // exam question 2
  { q: 'perpendicular to the plane immediately before', keys: [EXAM_SLOPE.into], sig: true, wrongs: [sf(EXAM_SLOPE.along)] },
  { q: '<b>(b)</b> [3 marks] Find the speed', keys: [EXAM_SLOPE.speedAfter], sig: true, wrongs: [sf(0.45 * 7)] },
  { q: 'path of the ball and the plane', keys: [EXAM_SLOPE.angleAfter], sig: true, wrongs: [sf(angleRule(20, 0.45))] },
  // exam question 3
  { q: 'Find the coefficient of restitution between the ball and the wall', keys: [EXAM_HALF_E], sig: true, wrongs: [sf(Math.sqrt(0.5))] },
  { q: 'path of the ball and the wall immediately after the impact, in degrees. Type', keys: [EXAM_HALF.angleAfter], sig: true, wrongs: [60] },
  { q: 'impulse of the wall on the ball, in newton seconds. Type the answer to 3', keys: [EXAM_HALF.impulse], sig: true, wrongs: [sf(0.2 * 6 * sin(60) * (1 - EXAM_HALF_E))] },
  // exam question 4
  { q: 'component of the velocity of the ball immediately after', keys: [EXAM_TABLE_AFTER[1]], wrongs: [-EXAM_TABLE_AFTER[1]] },
  { q: 'impulse of the wall on the ball, in newton seconds. Type the answer exactly', keys: [0.3 * (EXAM_TABLE_AFTER[1] - -8)], wrongs: [0.3 * (8 - 2)] },
  { q: 'kinetic energy lost in the impact, in joules. Type', keys: [0.5 * 0.3 * (magnitude([2.5, -8]) ** 2 - magnitude(EXAM_TABLE_AFTER) ** 2)], wrongs: [-9] },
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

test('the angle rule and the components agree on every angle the page asks for', () => {
  for (const [speed, angle, e] of [[13, 40, 0.55], [18, 24, 0.65], [7, 70, 0.45], [6, 50, 0.5], [10, 45, 0.6], [6, 65, 0.5]]) {
    assert.ok(Math.abs(impact(speed, angle, e).angleAfter - angleRule(angle, e)) < 1e-9);
  }
  // exam question 3: the rounded e from part (a) gives the same 3 s.f. answers in (b) and (c)
  const rounded = Number(sf(EXAM_HALF_E));
  assert.equal(sf(angleRule(60, rounded)), sf(EXAM_HALF.angleAfter));
  assert.equal(sf(impact(6, 60, rounded, 0.2).impulse), sf(EXAM_HALF.impulse));
  // and half the energy really is lost
  assert.ok(Math.abs(EXAM_HALF.energyLost - 0.5 * 0.5 * 0.2 * 36) < 1e-9);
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

// ---- the faded examples ---------------------------------------------------------------------------------------
const fadedBlanks = [...page.matchAll(/<div class="worked faded">([\s\S]*?)<\/details>/g)].map((m) => [...m[1].matchAll(/<span class="blank" data-answers="([^"]*)"/g)].map((b) => b[1]));
test('every faded blank is recomputed', () => {
  const lesson4 = impact(10, 45, 0.6);
  const lesson6 = impact(10, 30, 0.5, 0.6);
  const lesson7 = offWallAlongJ([-6, 2.5], 0.4);
  assert.deepEqual(fadedBlanks, [
    [sf(12 * cos(50)), sf(12 * sin(50))],
    [sf(11 * cos(15))],
    [sf(15 * sin(22)), sf(impact(15, 22, 0.45).away)],
    [sf(lesson4.speedAfter), sf(lesson4.angleAfter)],
    [sf(tan(41) / tan(62))],
    [exactText(lesson6.into), exactText(lesson6.impulse), exactText(lesson6.energyLost)],
    [exactText(lesson7[0]), sf(magnitude(lesson7))],
    [exactText(offWallAlongI([3, -2], 0.5)[1]), exactText(offWallAlongJ(offWallAlongI([3, -2], 0.5), 0.8)[0])],
    [exactText(Math.sqrt(0.36)), sf(atan(1 / Math.sqrt(0.36)))],
  ]);
});

// ---- the numbers in the teaching text ----------------------------------------------------------------------------
test('the numbers printed in the examples, solutions and check-lines are the recomputed ones', () => {
  const four = (value) => value.toFixed(4);
  const running = impact(5, atan(4 / 3), 0.5, 0.2);
  const printed = [
    // the resolving box and the running example (3 along, 4 into, e = 0.5, mass 0.2 kg)
    (6 * cos(40)).toFixed(3), (6 * sin(40)).toFixed(3), exactText(running.away), four(running.speedAfter), running.angleAfter.toFixed(2), atan(4 / 3).toFixed(2),
    exactText(running.impulse), exactText(0.5 * 0.2 * 25), exactText(0.5 * 0.2 * 13), exactText(running.energyLost),
    // lesson 1
    four(8 * cos(25)), four(8 * sin(25)), atan(1.8 / 2.4).toFixed(2),
    // lessons 2 and 3
    four(7 * cos(40)), four(11 * cos(15)).slice(0, 6), four(9 * sin(40)), four(impact(9, 40, 0.7).away),
    // lesson 4
    four(6 * cos(50)), four(6 * sin(50)), four(impact(6, 50, 0.5).away), four(impact(6, 50, 0.5).speedAfter), impact(6, 50, 0.5).angleAfter.toFixed(2),
    four(10 * cos(45)), four(impact(10, 45, 0.6).away),
    // lesson 5
    (tan(30) / tan(50)).toFixed(5), (tan(30) / tan(55)).toFixed(5), (tan(41) / tan(62)).toFixed(5),
    // lesson 6
    four(9 * sin(35)), four(impact(9, 35, 0.6).away), four(impact(9, 35, 0.6, 0.4).impulse), four(impact(9, 35, 0.6, 0.4).energyLost),
    // lesson 7: the barrier along i + j and the slope
    ...offBarrierAlongIPlusJ([6, -2], 0.5).map(exactText), four(6 * cos(65)), four(6 * sin(65)), four(impact(6, 65, 0.5).away), four(impact(6, 65, 0.5).speedAfter),
    // lesson 8
    ...offWallAlongJ(offWallAlongI([1, -3], 0.5), 0.5).map(exactText), four(2 * cos(30)), four(0.8 * 2 * cos(30)), exactText(0.8 * 2),
    // flip it
    four(4 * cos(20)), four(4 * sin(20)), four(4 * sin(20) / 0.5), four(Math.hypot(4 * cos(20), 8 * sin(20))), atan(2).toFixed(3),
    // spot the mistake
    four(10 * cos(40)), four(5 * sin(40)), four(impact(10, 40, 0.5).speedAfter), four(0.5 * tan(65)).slice(0, 6), atan(0.5 * tan(65)).toFixed(3),
  ];
  for (const text of printed) assert.ok(page.includes(text.replace(/^-/, '')), `${text} is printed on the page`);
  // the lesson 8 snooker ball leaves parallel to its first path, at e times its speed
  const first = [2 * cos(30), -2 * sin(30)];
  const last = offWallAlongJ(offWallAlongI(first, 0.8), 0.8);
  assert.ok(Math.abs(last[0] / first[0] - last[1] / first[1]) < 1e-12 && Math.abs(magnitude(last) - 1.6) < 1e-12);
});

// ---- the physics: every impact is possible -------------------------------------------------------------------------
test('every impact on the page has 0 <= e <= 1, gains no kinetic energy and leaves the surface', () => {
  const impacts = [[15, 90, 0.4], [6, 50, 0.5], [10, 45, 0.6], [9, 40, 0.7], [15, 22, 0.45], [12, 30, 0.4], [8, 62, 0.25], [13, 40, 0.55], [7, 55, 0.8], [8, 40, 0.3], [9, 35, 0.6], [10, 30, 0.5], [6, 50, 0.7], [6, 65, 0.5], [12, 38, 0.45], [18, 24, 0.65], [7, 70, 0.45], [6, 60, EXAM_HALF_E]];
  for (const [speed, angle, e] of impacts) {
    assert.ok(e >= 0 && e <= 1);
    const result = impact(speed, angle, e);
    assert.ok(result.energyLost >= 0 && result.away >= 0 && result.speedAfter <= speed + 1e-12);
  }
  // every e found from the angles or the speeds is between 0 and 1
  for (const e of [tan(30) / tan(50), tan(30) / tan(55), tan(41) / tan(62), tan(45) / tan(70), 3.5 / 5, EXAM_HALF_E, Math.sqrt(12.4 ** 2 - 147) / 7]) assert.ok(e > 0 && e < 1, String(e));
  // the vector impacts move the ball away from the wall afterwards
  assert.ok(offWallAlongI([4, -5], 0.3)[1] > 0 && offWallAlongI([-3, -7], 0.4)[1] > 0 && EXAM_TABLE_AFTER[1] > 0 && offWallAlongJ([-6, 2.5], 0.4)[0] > 0);
  // the barriers along i + j: the part at right angles to the barrier is reversed and no kinetic energy is gained
  for (const [velocity, e] of [[[6, -2], 0.5], [[3, -7], 0.6]]) assert.ok(magnitude(offBarrierAlongIPlusJ(velocity, e)) < magnitude(velocity));
});

// ---- mark schemes, the page's claims, the figures ----------------------------------------------------------------
test('every exam part has one mark-scheme line per mark, and the exam uses no Edexcel-only lesson', () => {
  const marked = questions.filter((q) => /data-marks="\d+"/.test(q.opening));
  assert.equal(marked.length, 12);
  for (const q of marked) assert.equal(q.markscheme.length, Number(/data-marks="(\d+)"/.exec(q.opening)[1]), q.text.slice(0, 50));
  assert.deepEqual([...page.matchAll(/<h3>Question \d \((\d+) marks\)<\/h3>/g)].map((m) => Number(m[1])), [7, 7, 7, 7]);
  const exam = page.slice(page.indexOf('<section class="exam-section">'), page.indexOf('<h2>Modelling assumptions</h2>'));
  assert.doesNotMatch(exam, /cushion|two walls|corner/i);
  const mixed = page.slice(page.indexOf('<h2>Check your knowledge: mixed review</h2>'), page.indexOf('<section class="exam-section">'));
  assert.doesNotMatch(mixed, /cushion along|two walls|corner|both impacts/i);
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

test('the figures are drawn from the angles the page states, and the exam figure gives nothing away', () => {
  const names = Object.keys(FIGURES);
  assert.equal(names.length, 10);
  for (const name of names) assert.ok(page.includes(`{fig:${name}}`), `${name} is on the page`);
  const angleOf = (svg, which) => Number(new RegExp(`data-${which}-angle="([^"]+)"`).exec(svg)[1]);
  const bounce = FIGURES['oblique-impact-surface-bounce']();
  assert.ok(Math.abs(angleOf(bounce, 'approach') - atan(4 / 3)) < 1e-9 && Math.abs(angleOf(bounce, 'rebound') - angleRule(atan(4 / 3), 0.5)) < 1e-9);
  assert.match(bounce, /data-label-of="approach-along"[^>]*>3</);
  assert.match(bounce, /data-label-of="rebound-perpendicular"[^>]*>2</);
  const slope = FIGURES['oblique-impact-surface-slope']();
  assert.match(slope, /data-slope="25" data-approach-angle="65"/);
  assert.ok(Math.abs(angleOf(slope, 'rebound') - angleRule(65, 0.5)) < 1e-9);
  assert.match(FIGURES['oblique-impact-surface-corner'](), /data-kind="corner" data-approach-angle="30" data-restitution="0.8,0.8"/);
  const question = FIGURES['oblique-impact-surface-q-slope']();
  assert.match(question, /data-slope="20" data-approach-angle="70"/);
  assert.doesNotMatch(question, /data-path="rebound"|data-angle-mark/);
  const words = question.match(/<desc[^>]*>[\s\S]*?<\/desc>|<title>[\s\S]*?<\/title>/g).join(' ');
  for (const answer of ['6.58', '3.81', '51.0', '70']) assert.doesNotMatch(words, new RegExp(`\\b${answer.replace('.', '\\.')}\\b`), `q-slope: ${answer}`);
});

test('the notation and wording rules of this page', () => {
  assert.doesNotMatch(fullPage, /particle [PQ]\b|Particle [PQ]\b|\{m:[PQ]\}/);
  assert.doesNotMatch(fullPage.replace(/<[^>]+>/g, ' '), /\bbook\b|centrifugal/i);
  // one angle convention: alpha and beta are from the surface, and the rule is stated with both from it
  assert.match(fullPage, /Every angle on this page is measured from the surface/);
  assert.match(fullPage, /\{md:tan\(beta\)=e tan\(alpha\)\}/);
  // the rule comes after the component method (lesson 5), never before lesson 4's worked examples
  assert.ok(fullPage.indexOf('{md:tan(beta)=e tan(alpha)}') > fullPage.indexOf('<h3>Worked example: numbers all the way</h3>'));
  assert.ok(fullPage.indexOf('e tan(alpha)') > fullPage.indexOf('<h2>5. The angle rule'), 'the shortcut is not written before lesson 5 derives it');
  // the board line: every board, A-level only, lesson 8 for Edexcel only
  assert.match(TOPIC_EXTRAS.facts.examBoards, /A-level content for all four/);
  assert.match(TOPIC_EXTRAS.facts.examBoards, /Lesson 8[^.]*Edexcel only/);
  assert.match(fullPage, /<h2>8\. Two walls: a ball in a corner \[Edexcel\]<\/h2>/);
  assert.equal(TOPIC_EXTRAS.facts.usesGravity, false);
  // the typing sample in the accuracy notes is not an answer to any question
  const sample = /as in (-?\d+(?:\.\d+)?)\./.exec(TOPIC_EXTRAS.facts.accuracyNotes)[1];
  assert.ok(!typed.some((q) => q.keys.some((key) => Number(key) === Number(sample))), 'the sample is not an answer');
  assert.doesNotMatch(fullPage, /(?<![\d.])9\.8(?!\d)/);
  // every e on the page is between 0 and 1
  for (const match of fullPage.matchAll(/(?:coefficient of restitution (?:is|of) |e=)(\d+(?:\.\d+)?)/g)) assert.ok(Number(match[1]) <= 1, match[0]);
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

test('the running example keeps its part along the wall and half of its part into it', () => {
  assert.deepEqual([RUNNING.along, RUNNING.into, RUNNING.away], [3, 4, 0.5 * 4]);
  assert.deepEqual([...FIGURES['oblique-impact-surface-along']().matchAll(/data-size="(\d)"/g)].map((match) => match[1]), ['3', '3']);
  assert.deepEqual([...FIGURES['oblique-impact-surface-into']().matchAll(/data-size="(\d)"/g)].map((match) => match[1]), ['4', '2']);
  for (const name of ['along', 'impulse']) assert.match(FIGURES[`oblique-impact-surface-${name}`](), /data-force="impulse" data-angle="90"/, 'the impulse is at a right angle to the wall');
  assert.ok(Math.abs(0.2 * (RUNNING.into + RUNNING.away) - 1.2) < 1e-9);
});

test('the paths measured from the normal are drawn at the angles the page works with', () => {
  const svg = FIGURES['oblique-impact-surface-normal']();
  assert.match(svg, new RegExp(`data-path="before" data-direction="${90 + FROM_NORMAL.before}"`));
  assert.match(svg, new RegExp(`data-path="after" data-direction="${90 - FROM_NORMAL.after}"`));
  for (const angle of ['35\u00b0', '55\u00b0', '60\u00b0', '30\u00b0']) assert.ok(svg.includes(`data-label="${angle}"`), angle);
});

test('the barrier along i + j turns 6i - 2j into 4j', () => {
  const { before, along, across } = DIAGONAL_BARRIER;
  assert.deepEqual([along + across, along - across], before);
  assert.match(FIGURES['oblique-impact-surface-diagonal'](), /data-vector="after" data-x="0" data-y="4"/);
});
