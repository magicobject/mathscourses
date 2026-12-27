// The Rigid bodies in equilibrium topic page (src/pages/courses/further-mechanics/rigid-body-equilibrium.html): every
// answer key, every wrong-answer value, every faded blank and the numbers printed in the teaching text are recomputed here
// from the three equations of equilibrium (two resolving, one moments), by formula, not read back from the page. The
// page's figures are read back from their data, and the board rules are pinned: hinges and couples (lessons 6 to 8) are
// not on every board, so no exam question uses them.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { FIGURES, COUPLE_POINTS, HINGE_PARTS } from '../src/book/fmech/figures/rigid-body-equilibrium.mjs';
import { drawnArrow, drawnArrows } from '../test/support/fmech-drawn-marks.mjs';
import { TOPIC_EXTRAS } from '../src/book/fmech/topics/rigid-body-equilibrium.mjs';
import { GLOSSARY_ENTRIES } from '../src/book/fmech/glossary/rigid-body-equilibrium.mjs';
import { withoutPushIt } from './support/further-push-it.mjs';

const fullPage = readFileSync(join(import.meta.dirname, '..', 'src', 'pages', 'courses', 'further-mechanics', 'rigid-body-equilibrium.html'), 'utf8');
const page = withoutPushIt(fullPage); // the optional "Push it!" questions are checked in fmech-push-it.test.mjs

// ---- independent formulae -------------------------------------------------------------------------------------
const radians = (degrees) => (degrees * Math.PI) / 180;
const degrees = (angle) => (angle * 180) / Math.PI;
const sin = (d) => Math.sin(radians(d));
const cos = (d) => Math.cos(radians(d));
const tan = (d) => Math.tan(radians(d));
const exactText = (value) => String(Number(value.toFixed(9)));
const threeSignificantFigures = (value) => value.toPrecision(3);

/**
 * A uniform ladder of weight `weight` on rough ground against a smooth wall, its foot `foot` from the wall and its top
 * `height` up. `loads`: [[force, horizontal distance from the foot]]. Moments about the foot give the wall's push, which
 * the friction equals; the ground's push holds up every weight.
 */
function smoothWallLadder({ weight, foot, height, loads = [] }) {
  const wallPush = (weight * (foot / 2) + loads.reduce((sum, [force, arm]) => sum + force * arm, 0)) / height;
  const normal = weight + loads.reduce((sum, [force]) => sum + force, 0);
  return { wallPush, friction: wallPush, normal, leastMu: wallPush / normal };
}
/** The least coefficient of friction for a uniform ladder against a smooth wall at `angle` degrees to the ground. */
const leastMuAt = (angle) => 1 / (2 * tan(angle));
/** The smallest angle, in degrees, for a uniform ladder against a smooth wall on ground with coefficient `mu`. */
const smallestAngle = (mu) => degrees(Math.atan(1 / (2 * mu)));
/** How far up a ladder of length `length` a person of weight `person` can climb, on ground with coefficient `mu`. */
function climbDistance({ weight, foot, height, length, mu, person }) {
  const wallPush = mu * (weight + person); // limiting: F = mu R, and F = R_w
  return (wallPush * height - weight * (foot / 2)) / (person * (foot / length));
}
/** Both contacts limiting, with the ladder's angle given by its tangent: moments about the foot give the wall's push. */
function bothRoughAtTangent({ weight, tangent, muWall }) {
  const wallPush = weight / 2 / (tangent + muWall);
  const wallFriction = muWall * wallPush;
  const normal = weight - wallFriction;
  return { wallPush, wallFriction, normal, mu: wallPush / normal };
}
/** Both contacts rough and limiting: the ground's push from resolving, and the angle with the ground from moments. */
function bothRough({ weight, mu, muWall }) {
  const normal = weight / (1 + mu * muWall);
  const wallPush = mu * normal;
  const wallFriction = muWall * wallPush;
  const angle = degrees(Math.atan((weight / 2 - wallFriction) / wallPush));
  return { normal, wallPush, wallFriction, angle };
}
/**
 * A uniform rod of weight `weight` and length `length`, hinged at A and held horizontal by a string from B at `angle` to the
 * rod; `loads`: [[force, distance from A]]. Moments about A give the tension; resolving gives the hinge's parts X and Y.
 */
function hingedRod({ weight, length, angle, sine = sin(angle), cosine = cos(angle), loads = [] }) {
  const moment = weight * (length / 2) + loads.reduce((sum, [force, at]) => sum + force * at, 0);
  const tension = moment / (sine * length);
  const x = tension * cosine;
  const y = weight + loads.reduce((sum, [force]) => sum + force, 0) - tension * sine;
  return { tension, x, y, size: Math.hypot(x, y), angle: degrees(Math.atan2(y, x)) };
}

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

// the exam situations
const examOne = bothRoughAtTangent({ weight: 420, tangent: 1.1, muWall: 0.3 });
const examTwoPeg = (75 * 2 * 0.8) / 3.2; // moments about A: 3.2 R_C = 75 * 2 cos(theta), cos(theta) = 0.8
const examTwoMu = (examTwoPeg * 0.6) / (75 - examTwoPeg * 0.8);
const examThreeCos = 2.7 / 4.5;
const examFourTensionB = 68 / (Math.sqrt(3) * sin(60) + sin(30)); // T_A = sqrt(3) T_B from resolving horizontally
const examFourCentre = (examFourTensionB * sin(30) * 2.8) / 68;

/** sig: the key is written to 3 significant figures (so are numeric wrong values); a wrong value given as text is used as written. */
const CASES = [
  // warm-up
  { q: 'A force of 15 N acts on a rod', keys: [15 * 0.4], wrongs: [15 / 0.4] },
  { q: 'tension of 50 N, at 30', keys: [50 * sin(30)], wrongs: [threeSignificantFigures(50 * cos(30))] },
  { q: 'the hypotenuse is 3.5 m', keys: [2.1 / 3.5], wrongs: [Math.sqrt(3.5 ** 2 - 2.1 ** 2) / 3.5] },
  // lesson 1
  { q: 'Two forces of 8 N act at right angles', keys: [8 * 3], wrongs: [0, 8 * 3 * 2] },
  { q: 'weight 150 N. It hangs horizontally', keys: [150 - (150 * 3) / 4.5], wrongs: [(150 * 3) / 4.5] },
  // lesson 2
  { q: 'A vertical force of 30 N acts at', keys: [30 * 4 * 0.6], wrongs: [30 * 4, 30 * 4 * 0.8] },
  { q: 'A horizontal force of 35 N acts at', keys: [35 * 2 * 0.6], wrongs: [35 * 2, 35 * 2 * 0.8] },
  { q: '3.4 m long, of weight 119 N', keys: [(119 * 1.7 * (8 / 17)) / 3.4], wrongs: [(119 * 1.7) / 3.4, (119 * 1.7 * (15 / 17)) / 3.4] },
  // lesson 3
  { q: '2.6 m long and of weight 168 N', keys: [smoothWallLadder({ weight: 168, foot: 1, height: 2.4 }).friction], wrongs: [(168 * 1) / 2.4] },
  { q: 'weight 300 N and length 4 m', sig: true, keys: [(300 * 2 * cos(70)) / (4 * sin(70))], wrongs: [(300 * 2 * sin(70)) / (4 * cos(70))] },
  { q: '3.9 m long and of weight 156 N', keys: [smoothWallLadder({ weight: 156, foot: 1.5, height: 3.6 }).wallPush], wrongs: [(156 * 0.75) / 3.9] },
  // lesson 4
  { q: 'at 60&deg; to the ground. Find the least', sig: true, keys: [leastMuAt(60)], wrongs: [0.5 * tan(60), 1 / tan(60)] },
  { q: '2.5 m long and of weight 96 N', keys: [smoothWallLadder({ weight: 96, foot: 0.7, height: 2.4 }).friction], wrongs: [0.5 * 96] },
  { q: 'tan(theta)=1.6', keys: [1 / (2 * 1.6)], wrongs: [1 / 1.6, 1.6 / 2] },
  // lesson 5
  { q: '4 m long and of weight 120 N', keys: [climbDistance({ weight: 120, foot: 2.4, height: 3.2, length: 4, mu: 0.4, person: 600 })], wrongs: [(0.4 * 720 * 3.2 - 120 * 1.2) / 600] },
  { q: '5.3 m long and of weight 106 N', sig: true, keys: [smoothWallLadder({ weight: 106, foot: 2.8, height: 4.5, loads: [[636, 2.8]] }).leastMu], wrongs: [smoothWallLadder({ weight: 106, foot: 2.8, height: 4.5, loads: [[636, 2.8]] }).wallPush / 106] },
  // lesson 6
  { q: '1.6 m long and of weight 50 N', sig: true, keys: [hingedRod({ weight: 50, length: 1.6, angle: 40 }).tension], wrongs: [(50 * 0.8) / (cos(40) * 1.6)] },
  { q: 'at 35&deg; to the rod', keys: [hingedRod({ weight: 40, length: 2, angle: 35, loads: [[30, 1.5]] }).y], wrongs: [(40 * 1 + 30 * 1.5) / 2, 70] },
  { q: '1.8 m long and of weight 100 N', keys: [hingedRod({ weight: 100, length: 1.8, sine: 5 / 13, cosine: 12 / 13 }).x], wrongs: [hingedRod({ weight: 100, length: 1.8, sine: 5 / 13, cosine: 12 / 13 }).tension] },
  // lesson 7
  { q: 'horizontal part of 15 N', keys: [Math.hypot(15, 8)], wrongs: [15 + 8] },
  { q: 'horizontal part of 20 N', sig: true, keys: [degrees(Math.atan(9 / 20))], wrongs: [degrees(Math.atan(20 / 9))] },
  { q: '1.5 m long and of weight 40 N', sig: true, keys: [hingedRod({ weight: 40, length: 1.5, angle: 45, loads: [[20, 1.5]] }).size], wrongs: ['60'] },
  // lesson 8
  { q: 'Two forces of 12 N form a couple', keys: [12 * 0.35], wrongs: [2 * 12 * 0.35] },
  { q: '1.8 m long and of weight 50 N', keys: [50 * 0.9], wrongs: [50 * 1.8] },
  // flip it
  { q: 'coefficient of friction 0.35', sig: true, keys: [smallestAngle(0.35)], wrongs: [degrees(Math.atan(2 * 0.35))] },
  { q: 'acts at 20&deg; above the horizontal', sig: true, keys: [Math.hypot(30 / tan(20), 60 - 30)], wrongs: [30 / tan(20)] },
  { q: 'pushes on it with a force of 39 N', sig: true, keys: [degrees(Math.atan(150 / (2 * 39)))], wrongs: [degrees(Math.atan((2 * 39) / 150))] },
  // mixed review
  { q: 'at 75&deg; to the ground', sig: true, keys: [leastMuAt(75)], wrongs: [0.5 * tan(75)] },
  { q: '2.5 m long and of weight 64 N', keys: [(64 * 1.25 * 0.6) / 2.5], wrongs: [(64 * 1.25 * 0.8) / 2.5, (64 * 1.25) / 2.5] },
  { q: '0.3 at the ground and 0.5 at the wall', sig: true, keys: [bothRough({ weight: 1, mu: 0.3, muWall: 0.5 }).angle], wrongs: [smallestAngle(0.3)] },
  // exam question 1
  { q: 'Find the normal reaction of the ground', keys: [examOne.normal], wrongs: [420] },
  { q: '[3 marks] Find the coefficient of friction between the ladder', keys: [examOne.mu], wrongs: [Number((examOne.wallPush / 420).toFixed(3))] },
  // exam question 2
  { q: 'Find the force from the peg', keys: [examTwoPeg], wrongs: [(75 * 2) / 3.2] },
  { q: 'coefficient of friction between the rod and the ground', keys: [examTwoMu], wrongs: [(examTwoPeg * 0.6) / 75] },
  // exam question 3
  { q: 'stands 1 m up the ladder', keys: [smoothWallLadder({ weight: 90, foot: 2.7, height: 3.6, loads: [[450, 1 * examThreeCos]] }).wallPush], wrongs: [smoothWallLadder({ weight: 90, foot: 2.7, height: 3.6, loads: [[450, 1]] }).wallPush] },
  { q: 'Find how far up the ladder, along it', keys: [climbDistance({ weight: 90, foot: 2.7, height: 3.6, length: 4.5, mu: 0.45, person: 450 })], wrongs: [(0.45 * 90 * 3.6 - 90 * 1.35) / (450 * examThreeCos)] },
  // exam question 4
  { q: 'tension in the string at', keys: [examFourTensionB], wrongs: [68, 136, Number((examFourTensionB * Math.sqrt(3)).toFixed(1))] },
  { q: 'distance of the centre of mass of the rod from', keys: [examFourCentre], wrongs: [2.8 / 2] },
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
    const written = (value) => (typeof value === 'string' ? value : testCase.sig ? threeSignificantFigures(value) : exactText(value));
    assert.deepEqual(question.keys, [...new Set(testCase.keys.map(written))], 'the keys');
    if (testCase.sig) {
      for (const value of testCase.keys) {
        const magnitude = 10 ** (Math.floor(Math.log10(Math.abs(value))) - 2);
        const scaled = Math.abs(value) / magnitude;
        assert.ok(Math.abs(scaled - Math.floor(scaled) - 0.5) > 0.05, `${value} is too close to a rounding boundary to be clearly rounded`);
      }
      assert.match(question.text, /3 significant figures/);
    } else {
      assert.match(question.text, /exactly/);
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

test('no typed key is printed as a worked result before its question is asked', () => {
  for (const q of typed) {
    const before = page.slice(0, page.indexOf(q.block));
    for (const key of q.keys) {
      if (Number(key) < 10 && Number.isInteger(Number(key))) continue;
      assert.doesNotMatch(before, new RegExp(`=${key.replace('.', '\\.')}\\}`), `${key} (${q.text.slice(0, 40)}) is printed as a result earlier`);
    }
  }
});

// ---- the multiple-choice questions ---------------------------------------------------------------------------------
test('every multiple-choice question has one right option, a reason on each wrong one, and a ladder', () => {
  const multipleChoice = questions.filter((q) => /data-type="mc"/.test(q.opening));
  assert.equal(multipleChoice.length, 22);
  for (const q of multipleChoice) {
    assert.equal([...q.block.matchAll(/<li data-correct>/g)].length, 1, q.text.slice(0, 50));
    assert.ok([...q.block.matchAll(/<li data-why="/g)].length >= 2, q.text.slice(0, 50));
    assert.match(q.block, /<ol class="ladder">/);
  }
});

test('the spot-the-mistake corrections are the recomputed values', () => {
  assert.equal(threeSignificantFigures(120 * 2 * cos(50)), '154');
  assert.equal((120 * 2 * cos(50)).toFixed(2), '154.27');
  assert.equal((2 * cos(50)).toFixed(4), '1.2856');
  assert.equal(0.6 * 250, 150);
  assert.ok(70 < 0.6 * 250, 'the ladder in Chen\u2019s question does not slip');
  for (const text of ['154 N m', '1.2856', '154.27', '150', '70 N']) assert.ok(page.includes(text), text);
});

// ---- the faded examples ---------------------------------------------------------------------------------------
const fadedBlanks = [...page.matchAll(/<div class="worked faded">([\s\S]*?)<\/details>/g)].map((m) => [...m[1].matchAll(/<span class="blank" data-answers="([^"]*)"/g)].map((b) => b[1]));
test('every faded blank is recomputed', () => {
  const lessonThree = smoothWallLadder({ weight: 160, foot: 4.5, height: 6 });
  const lessonFour = smoothWallLadder({ weight: 110, foot: 1.8, height: 2.4 });
  const lessonSix = hingedRod({ weight: 72, length: 4, sine: 0.6, cosine: 0.8 });
  assert.deepEqual(fadedBlanks, [
    [exactText(5 - 1), exactText((96 * 2.5) / 4), exactText(96 - (96 * 2.5) / 4)],
    [exactText(2.6 * (12 / 13)), exactText(26 * 2.6 * (12 / 13))],
    [exactText(4.5 / 2), exactText(160 * 2.25), exactText(lessonThree.wallPush)],
    [exactText(1.8 / 2), exactText(lessonFour.wallPush), exactText(lessonFour.leastMu)],
    [exactText(340 + 680), exactText(0.4 * 1020), exactText(climbDistance({ weight: 340, foot: 3.2, height: 6, length: 6.8, mu: 0.4, person: 680 }))],
    [exactText(lessonSix.tension), exactText(lessonSix.x), exactText(lessonSix.y)],
    [exactText(Math.hypot(24, 7)), threeSignificantFigures(degrees(Math.atan(7 / 24)))],
    [exactText(1.2 * 0.6), exactText(25 * 1.2 * 0.6)],
    [exactText(1 / (2 * 0.4)), threeSignificantFigures(smallestAngle(0.4))],
  ]);
});

// ---- the numbers in the teaching text ----------------------------------------------------------------------------
test('the numbers printed in the examples are the recomputed ones', () => {
  const exampleLadder = smoothWallLadder({ weight: 192, foot: 2.5, height: 6 });
  const shelf = hingedRod({ weight: 36, length: 1.2, angle: 60 });
  const loadAtEnd = hingedRod({ weight: 50, length: 2, angle: 30, loads: [[70, 2]] });
  const exampleRod = hingedRod({ weight: 60, length: 2, sine: 0.6, cosine: 0.8 });
  const roughWorked = bothRough({ weight: 300, mu: 0.5, muWall: 0.4 });
  const peg = (90 * 1.5 * cos(30)) / 2;
  const printed = [
    // lesson 2: the smooth peg in the key idea
    (42 * 1.5) / 2.5,
    // lesson 1
    (90 * 1.5) / 2, 90 - (90 * 1.5) / 2, 7 * 0.75 * 2,
    // lesson 2: the rod with a string at right angles, both ways
    (40 * 1 * 0.8) / 2, 16 * 0.6, 40 - 16 * 0.8, 0.8 * 27.2, 0.6 * 9.6, 20 * 3 * 0.8, 15 * 3 * 0.6,
    // lesson 3 and 4
    exampleLadder.wallPush, smoothWallLadder({ weight: 180, foot: 4, height: 7.5 }).wallPush, 0.3 * 192, leastMuAt(68), 0.4 * 180,
    roughWorked.normal, roughWorked.wallPush, roughWorked.wallFriction, roughWorked.angle,
    // lesson 5
    climbDistance({ weight: 160, foot: 6, height: 8, length: 10, mu: 0.4, person: 800 }),
    climbDistance({ weight: 192, foot: 2.5, height: 6, length: 6.5, mu: 0.25, person: 624 }),
    smoothWallLadder({ weight: 180, foot: 4, height: 7.5, loads: [[720, 4]] }).wallPush, 0.5 * 900,
    // lessons 6 and 7
    exampleRod.tension, exampleRod.x, exampleRod.y, exampleRod.size, exampleRod.angle,
    shelf.tension, shelf.x, shelf.y, peg, peg * sin(30), 90 - peg * cos(30),
    loadAtEnd.tension, loadAtEnd.x, loadAtEnd.y, loadAtEnd.size, loadAtEnd.angle,
    // lesson 8 and flip it
    30 * cos(40), 9 / 1.2, smallestAngle(0.25), 20 / tan(30), Math.hypot(20 / tan(30), 20),
  ];
  printed.forEach((value, position) => { if (Number.isNaN(value)) assert.fail(`entry ${position} is NaN`); });
  for (const value of printed) {
    const texts = [exactText(value), String(Number(value.toFixed(4))), String(Number(value.toFixed(3))), String(Number(value.toFixed(2))), String(Number(value.toFixed(1)))];
    assert.ok(texts.some((text) => page.includes(text)), `${exactText(value)} (index ${printed.indexOf(value)}) is printed on the page`);
  }
  // the moments about the middle in lesson 2 agree with the moments about A
  assert.ok(Math.abs(0.8 * 27.2 - (0.6 * 9.6 + 16)) < 1e-9);
  // moments about the top of the lesson 3 ladder give the same friction
  assert.equal((192 * 2.5 - 192 * 1.25) / 6, exampleLadder.friction);
  // the couple example: the same moment about three points
  assert.ok([6 * 0.5, 6 * 0.25 * 2, 6 * 0.7 - 6 * 0.2].every((moment) => Math.abs(moment - 3) < 1e-12));
  // every person can reach the place found, and each ladder stands with nobody on it
  assert.ok(smoothWallLadder({ weight: 160, foot: 6, height: 8 }).leastMu <= 0.4);
  assert.ok(smoothWallLadder({ weight: 192, foot: 2.5, height: 6 }).leastMu <= 0.25);
  assert.ok(smoothWallLadder({ weight: 340, foot: 3.2, height: 6 }).leastMu <= 0.4);
  assert.ok(smoothWallLadder({ weight: 120, foot: 2.4, height: 3.2 }).leastMu <= 0.4);
  assert.ok(smoothWallLadder({ weight: 90, foot: 2.7, height: 3.6 }).leastMu <= 0.45);
  assert.ok(climbDistance({ weight: 90, foot: 2.7, height: 3.6, length: 4.5, mu: 0.45, person: 450 }) > 1, 'the person of exam question 3 can stand 1 m up');
});

test('the exam numbers do not sit on a rounding edge when a later part uses an earlier one', () => {
  // question 1 (b) from the exact 150 N and 375 N of part (a); question 3 (b) does not use (a); question 4 (b) from the exact 34 N
  assert.ok(Math.abs(examOne.normal - 375) < 1e-9);
  assert.ok(Math.abs(examOne.wallPush - 150) < 1e-9);
  assert.ok(Math.abs(examOne.wallFriction - 45) < 1e-9);
  assert.ok(Math.abs(examOne.mu - 0.4) < 1e-12);
  assert.ok(Math.abs(examFourTensionB - 34) < 1e-12);
  assert.ok(Math.abs(examFourCentre - 0.7) < 1e-12);
  assert.ok(Math.abs(examTwoPeg - 37.5) < 1e-12 && Math.abs(examTwoMu - 0.5) < 1e-12);
});

// ---- mark schemes, the boards, the page's claims, the figures --------------------------------------------------------
test('every exam part has one mark-scheme line per mark', () => {
  const marked = questions.filter((q) => /data-marks="\d+"/.test(q.opening));
  assert.equal(marked.length, 8);
  for (const q of marked) assert.equal(q.markscheme.length, Number(/data-marks="(\d+)"/.exec(q.opening)[1]), q.text.slice(0, 50));
  assert.equal(marked.reduce((sum, q) => sum + Number(/data-marks="(\d+)"/.exec(q.opening)[1]), 0), 7 * 4);
});

test('the board line and the board notes: hinges and couples do not feed the exam questions or the mixed review', () => {
  const line = TOPIC_EXTRAS.facts.examBoards;
  assert.match(line, /Lessons 1 to 5 are on all three boards/);
  assert.match(line, /Lessons 6 and 7 \(hinges\) are named by AQA and OCR MEI/);
  assert.match(line, /Lesson 8 \(couples\) is named by AQA and OCR MEI, so OCR A students can skip it/);
  assert.equal([...page.matchAll(/<h2>\d\./g)].length, 8, 'eight numbered lessons');
  assert.equal([...page.matchAll(/<p class="muted"><b>Boards\.<\/b>/g)].length, 3, 'lessons 6, 7 and 8 say who they are for');
  const exam = page.slice(page.indexOf('<h2>Exam style</h2>'), page.indexOf('<h2>Modelling assumptions</h2>'));
  const mixed = page.slice(page.indexOf('<h2>Check your knowledge: mixed review</h2>'), page.indexOf('<h2>Exam style</h2>'));
  for (const [name, text] of [['exam', exam], ['mixed review', mixed]]) {
    assert.doesNotMatch(text, /[Hh]inge|[Cc]ouple|\{m:[XY]\}/, `the ${name} uses no board-specific lesson`);
  }
  assert.equal([...page.matchAll(/just-enough/g)].length, 0);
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

test('the scaffolding plan is carried out: the misconceptions are met, and the extra examples are there', () => {
  assert.match(page, /Two equations from resolving are not enough for a body with a size/, '(a) force balance is not enough');
  assert.match(page, /The same problem with moments about the middle of the rod/, '(c) one problem two ways');
  assert.match(page, /Using the length of the rod, 3 m, as the arm would give 60 and 45/, '(d) the moment arm with numbers');
  assert.match(page, /the same ladder, moments about the top/, 'the ladder about the foot and again about the top');
  assert.match(page, /Worked example: friction that is not limiting/, '(f) friction not limiting');
  assert.match(page, /its force is not along the rod/, '(g) the reaction is not along the rod');
  assert.equal([...page.matchAll(/<div class="worked faded">/g)].length, 9);
  const hingeLesson = page.slice(page.indexOf('<h2>6.'), page.indexOf('<h2>Check your knowledge: hinged rods'));
  assert.equal([...hingeLesson.matchAll(/<div class="worked">/g)].length, 2, 'two worked hinge problems, and one faded');
  assert.match(page, /<h2>Why it works<\/h2>[\s\S]*Why any point will do for moments/);
});

test('the figures are drawn from the numbers the page states', () => {
  const names = Object.keys(FIGURES);
  assert.equal(names.length, 12);
  for (const name of names) assert.ok(page.includes(`{fig:${name}}`), `${name} is on the page`);
  const ladder = FIGURES['rigid-body-equilibrium-ladder']();
  assert.match(ladder, /data-figure="ladder" data-foot-to-wall="2.5" data-height="6" data-wall="smooth"/);
  assert.equal(Math.hypot(2.5, 6), 6.5);
  for (const force of ['192 N', 'R_w', 'R', 'F']) assert.match(ladder, new RegExp(`data-force="${force}"`));
  assert.doesNotMatch(ladder, /data-force="F_w"/);
  for (const length of ['1.25 m', '2.5 m', '6 m']) assert.match(ladder, new RegExp(`data-label="${length}"`));
  const rough = FIGURES['rigid-body-equilibrium-rough-wall']();
  assert.match(rough, /data-wall="rough"/);
  assert.match(rough, /data-force="F_w" data-angle="90"/, 'the wall\u2019s friction acts up the wall');
  assert.notEqual(3 / 4, 0.8, 'the rough-wall figure is not drawn at the angle the worked example finds (tan = 0.8), so it gives nothing away');
  assert.match(rough, /data-foot-to-wall="3" data-height="4"/);
  const hinge = FIGURES['rigid-body-equilibrium-hinge']();
  assert.match(hinge, /data-figure="rod" data-length="2" data-rise="1.5"/);
  assert.match(hinge, /data-force="X" data-angle="0"/);
  assert.match(hinge, /data-force="Y" data-angle="90"/);
  assert.match(hinge, new RegExp(`data-force="T" data-angle="${Math.round((180 - degrees(Math.atan(0.75))) * 100) / 100}"`));
  const couple = FIGURES['rigid-body-equilibrium-couple']();
  assert.deepEqual([...couple.matchAll(/data-force="([^"]*)" data-angle="([^"]*)"/g)].map((m) => `${m[1]} ${m[2]}`), ['5 N 90', '5 N 270']);
  for (const svg of [ladder, rough, hinge, couple]) assert.match(svg, /<title id="[^"]+-t">[^<]+<\/title><desc id="[^"]+-d">[^<]+<\/desc>/);
});

/** The forces drawn on a figure made with figure-parts.mjs: name to direction, in degrees. */
const forcesOn = (svg) => Object.fromEntries([...svg.matchAll(/data-force="([^"]*)" data-angle="([^"]*)"/g)].map((m) => [m[1], Number(m[2])]));
const near = (a, b) => assert.ok(Math.abs(a - b) < 0.01, `${a} is not ${b}`);

test('the sloping rods, the climber and the peg are drawn with the forces and arms the page states', () => {
  const rodAngle = degrees(Math.atan2(0.6, 0.8));
  const held = forcesOn(FIGURES['rigid-body-equilibrium-held-rod']());
  assert.deepEqual(Object.keys(held).sort(), ['40 N', 'F', 'R', 'T']);
  near(held.T, rodAngle + 90); // at a right angle to the rod
  assert.deepEqual([held.R, held.F, held['40 N']], [90, 0, 270]);
  near(Number(FIGURES['rigid-body-equilibrium-held-rod']().match(/data-slope="([^"]+)"/)[1]), rodAngle);
  assert.equal(forcesOn(FIGURES['rigid-body-equilibrium-arm-vertical']())['20 N'], 270);
  assert.equal(forcesOn(FIGURES['rigid-body-equilibrium-arm-horizontal']())['15 N'], 180);
  near(3 * Math.cos(Math.atan2(0.6, 0.8)), 2.4);
  near(3 * Math.sin(Math.atan2(0.6, 0.8)), 1.8);

  const climber = FIGURES['rigid-body-equilibrium-climber']();
  assert.match(climber, /data-foot-to-wall="6" data-height="8" data-wall="smooth"/);
  assert.deepEqual(forcesOn(climber), { '160 N': 270, '800 N': 270, R_w: 180, R: 90, F: 0 });
  assert.ok(Number(climber.match(/data-person-at="([^"]+)"/)[1]) < 5.4, 'the person is drawn where the ladder does not slip, and not at the answer');
  for (const arm of ['3 m', '0.6 d', '6 m', 'd']) assert.ok(climber.includes(`data-label="${arm}"`), arm);

  const pegged = FIGURES['rigid-body-equilibrium-peg']();
  assert.deepEqual(forcesOn(pegged), { R_C: 120, '90 N': 270, Y: 90, X: 0 });
  assert.doesNotMatch(pegged, /58\.5 N|29\.2 N|39\.4 N/, 'no answer on the picture');
});

test('every ladder says what to do and prints no evaluated number', () => {
  const ladders = [...page.matchAll(/<ol class="ladder">([\s\S]*?)<\/ol>/g)].map((match) => match[1]);
  assert.equal(ladders.length, questions.length);
  for (const ladder of ladders) {
    assert.doesNotMatch(ladder, /\d\s*[*/^+-]\s*\d[^}]*=\s*-?\d/, `a ladder prints a sum worked out: ${ladder.slice(0, 90)}`);
    assert.doesNotMatch(ladder, /=\s*-?\d/, `a ladder prints a value: ${ladder.slice(0, 90)}`);
  }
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
  for (const letter of ['A B', 'A', 'B', 'C', 'R', 'F', 'R_w', 'F_w', 'mu', 'mu_w', 'T', 'T_A', 'T_B', 'T_C', 'X', 'Y', 'theta', 'alpha', 'd', 'L', 'x', 'R_C', 'm', 'g', 'm g']) {
    assert.ok(letters.includes(`{m:${letter}}`), `${letter} is defined`);
  }
  // the letters keep one meaning across the course: no P or Q for a particle or a point, no W for a weight
  assert.doesNotMatch(fullPage, /\{m:[^}]*\b[PQW]\b[^}]*\}/);
  assert.doesNotMatch(fullPage, /\{m:[^}]*\bw\b[^}]*\}/, 'a weight left as a letter is m g');
});

test('the couple has a moment of 3 N m about each of the three points drawn', () => {
  const { force, apart, points } = COUPLE_POINTS;
  for (const point of points) assert.ok(Math.abs(force * (apart - point) - force * (0 - point) - 3) < 1e-9);
  const arms = [...FIGURES['rigid-body-equilibrium-couple-points']().matchAll(/class="dimension" data-label="([\d.]+) m"/g)].map((match) => match[1]);
  assert.deepEqual(arms, ['0.5', '0.25', '0.25', '0.2', '0.7']);
});

test('the plank figure shows the three distances, which add to the length, and no tension', () => {
  const svg = FIGURES['rigid-body-equilibrium-plank']();
  assert.match(svg, /data-length="3" data-weight-at="1.5" data-string-at="2"/);
  const distances = [...svg.matchAll(/class="dimension" data-label="([\d.]+) m"/g)].map(([, metres]) => Number(metres));
  assert.deepEqual(distances, [1.5, 0.5, 1]);
  for (const answer of ['67.5', '22.5']) assert.ok(!svg.includes(answer));
  const alongPlank = (name) => drawnArrow(svg, 'force', name).from[0];
  const [, plankWidth] = svg.match(/class="beam-bar"[^>]* width="([^"]+)"/);
  assert.equal((alongPlank('90 N') - alongPlank('T_A')) / plankWidth, 1.5 / 3, 'the weight is at the middle');
  assert.ok(Math.abs((alongPlank('T_C') - alongPlank('T_A')) / plankWidth - 2 / 3) < 1e-9, 'C is 2 m from A');
});

test('the hinge force and its two parts make a right-angled triangle', () => {
  const svg = FIGURES['rigid-body-equilibrium-hinge-force']();
  const { across, up } = HINGE_PARTS;
  assert.match(svg, /data-across="40" data-up="30" data-size="50"/);
  assert.equal(Math.hypot(across, up), 50);
  assert.equal(degrees(Math.atan2(up, across)).toFixed(1), '36.9');
  assert.equal([...svg.matchAll(/data-label="36.9°"/g)].length, 2);
  const [atHinge, acrossSide, upSide, longSide] = drawnArrows(svg);
  assert.deepEqual(acrossSide.from, longSide.from);
  assert.deepEqual(upSide.from, acrossSide.to, 'the parts are end to end');
  assert.ok(Math.hypot(upSide.to[0] - longSide.to[0], upSide.to[1] - longSide.to[1]) < 0.1, 'and end where the force ends');
  const stepOf = ({ from, to }) => [to[0] - from[0], to[1] - from[1]];
  stepOf(atHinge).forEach((step, index) => assert.ok(Math.abs(step - stepOf(longSide)[index]) < 0.1, 'the same force on the rod'));
});
