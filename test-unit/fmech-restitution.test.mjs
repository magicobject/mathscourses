// The Newton's law of restitution topic page (src/pages/courses/further-mechanics/restitution.html): every answer key,
// every wrong-answer value, every faded blank and the numbers printed in the teaching text are recomputed here from the
// numbers in each question, by solving momentum and restitution afresh (not read back from the page), every collision on
// the page is checked to be physically possible (0 <= e <= 1, no kinetic energy gained, no passing through), and the
// page's figures are read back from their data.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { FIGURES, DRAWN_E } from '../src/book/fmech/figures/restitution.mjs';
import { TOPIC_EXTRAS } from '../src/book/fmech/topics/restitution.mjs';
import { GLOSSARY_ENTRIES } from '../src/book/fmech/glossary/restitution.mjs';
import { withoutPushIt } from './support/further-push-it.mjs';

const fullPage = readFileSync(join(import.meta.dirname, '..', 'src', 'pages', 'courses', 'further-mechanics', 'restitution.html'), 'utf8');
const page = withoutPushIt(fullPage); // the optional "Push it!" questions are checked in fmech-push-it.test.mjs

// ---- independent formulae -------------------------------------------------------------------------------------
const G = 9.8;
const exactText = (value) => String(Number(value.toFixed(9)));
const threeSignificantFigures = (value) => value.toPrecision(3);
/** Both velocities after a direct collision, from momentum and v_B - v_A = e(u_A - u_B), by Cramer's rule. */
function collide(mA, uA, mB, uB, e) {
  const momentum = mA * uA + mB * uB;
  const separation = e * (uA - uB);
  const vA = (momentum - mB * separation) / (mA + mB);
  return { vA, vB: vA + separation };
}
const kinetic = (...pairs) => pairs.reduce((sum, [mass, velocity]) => sum + 0.5 * mass * velocity ** 2, 0);
/** A collision is possible: 0 <= e <= 1 (from the velocities), B (in front, the positive way) not slower, no KE gained. */
function assertPossible(name, mA, uA, mB, uB, vA, vB) {
  const momentumBefore = mA * uA + mB * uB;
  assert.ok(Math.abs(momentumBefore - (mA * vA + mB * vB)) < 1e-9, `${name}: momentum`);
  assert.ok(uA - uB > 0, `${name}: the particles approach`);
  assert.ok(vB - vA >= -1e-12, `${name}: no passing through`);
  const e = (vB - vA) / (uA - uB);
  assert.ok(e >= 0 && e <= 1 + 1e-12, `${name}: e = ${e}`);
  assert.ok(kinetic([mA, vA], [mB, vB]) <= kinetic([mA, uA], [mB, uB]) + 1e-9, `${name}: kinetic energy gained`);
}
const dropSpeed = (height) => Math.sqrt(2 * G * height);

// ---- every collision on the page is possible -------------------------------------------------------------------
test('every collision on the page, in examples and questions, is physically possible', () => {
  const given = [
    // [name, mA, uA, mB, uB, vA, vB] with right (or A's first direction) positive and B in front
    ['lesson 1 same way', 2, 7, 2, 3, 4.5, 5.5], ['lesson 1 head-on', 1, 5, 2, -3, -3, 1], ['trucks', 5, 6, 5, 2, 3, 5],
    ['trolleys that stop A', 3, 4, 2, -2, 0, 4], ['pucks', 3.5, 9, 4, 4, 5, 7.5], ['discs', 7, 10, 9, 0, 1, 7],
    ['lesson 3 same way', 3, 6, 4, 1, 2, 4], ['lesson 3 head-on', 1.3, 4, 1.4, -5, -3, 1.5], ['faded same way', 2, 8, 3, 2, 3.5, 5],
    ['faded head-on', 5, 3, 4, -6, -2.6, 1], ['equal masses 11 and 6', 1, 11, 1, 6, 7, 10], ['5 and 8 kg', 5, 7, 8, -3, -1, 2],
    ['9 and 4, masses 4 and 3', 4, 9, 3, 4, 6, 8], ['B behind (A and B swapped so the one in front is second)', 1, 6, 1, 2, 3, 5],
    ['cradle', 1, 3, 1, 0, 0, 3], ['A stops, 2 and 5 kg', 2, 7, 5, 0, 0, 2.8], ['lesson 7 example', 4, 5, 1, 0, 3.5, 6],
    ['Q e from speeds', 5, 6, 3, -2, 1.5, 5.5], ['flip worked', 4, 3, 6, -2, -1.5, 1], ['flip question', 2, 6, 3, -4, -3, 2],
    ['warm-up', 5, 4, 2, 0, 2.2, 4.5], ['lesson 5 elastic head-on, equal masses', 1, 7, 1, -4, -4, 7],
  ];
  for (const row of given) assertPossible(...row);
  for (const [name, mA, uA, mB, uB, e] of [
    ['example first', 2, 6, 1, 0, 0.5], ['at rest', 3, 5, 2, 0, 0.4], ['head-on', 2, 4, 3, -2, 0.5], ['checks caught', 1, 6, 2, 0, 0.5],
    ['faded', 4, 3, 2, -3, 0.25], ['Q 6.4', 2, 10, 3, 0, 0.6], ['Q elastic head-on', 1, 7, 1, -4, 1], ['Q -0.2', 2, 7, 3, -1, 0.5], ['Q equal', 0.4, 5, 0.4, 0, 0.8],
    ['Q 4.4', 4, 2, 1, -4, 0.75], ['elastic', 3, 4, 1, 0, 1], ['inelastic', 5, 2, 3, -6, 0], ['faded elastic', 4, 3, 2, 0, 1],
    ['Q coalesce', 6, 4, 2, 0, 0], ['Q elastic', 1, 4, 3, 0, 1], ['Q 1', 2, 6, 4, -1.5, 0], ['Q 24', 3, 6, 1, -2, 0], ['Q 18', 1, 8, 3, 0, 0.5],
    ['Chen', 1, 6, 1, 0, 0.5], ['Dana', 2, 4, 3, -1, 0.5], ['mixed 3.8', 3, 4, 2, -1, 0.6], ['mixed 18', 2, 9, 4, 0, 0.5], ['exam 3', 4, 2.5, 1, 0, 0.6],
  ]) {
    const { vA, vB } = collide(mA, uA, mB, uB, e);
    assertPossible(name, mA, uA, mB, uB, vA, vB);
  }
});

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

const drop16 = 0.75 * dropSpeed(1.6);
const examDrop = dropSpeed(2);
const examRebound = 0.7 * examDrop;
/** Letter answers: checked by evaluating every key form at several (u, e, m) values against the formula. */
const LETTER_CASES = [
  { q: 'Find the speed of B after the collision, in terms of', formula: ({ u, e }) => collide(1, u, 3, 0, e).vB, wrongs: [({ u, e }) => e * u] },
  { q: '[3 marks] Find the velocity of A after the collision, in terms of', formula: ({ u, e }) => collide(1, u, 1, 0, e).vA, wrongs: [({ u, e }) => e * u] },
  { q: '[2 marks] Find the velocity of B after the collision, v_B, in terms of', formula: ({ u, e }) => collide(1, u, 1, 0, e).vB, wrongs: [({ u, e }) => collide(1, u, 1, 0, e).vA] },
  { q: '[4 marks] Find v_A, the velocity of A after the collision', formula: ({ u, e }) => collide(1, u, 2, 0, e).vA, wrongs: [({ u, e }) => u * (1 + 2 * e) / 3] },
  { q: 'Given that e=0.8, find the magnitude of the impulse', formula: ({ u, m }) => 2 * m * collide(m, u, 2 * m, 0, 0.8).vB, wrongs: [({ u, m }) => m * collide(m, u, 2 * m, 0, 0.8).vB] },
];

const CASES = [
  // warm-up
  { q: 'Particle A, of mass 5 kilograms, moves at 4', keys: [(5 * 4 - 5 * 2.2) / 2], wrongs: [(5 * 4) / 2] },
  { q: 'ball of mass 0.4 kilograms moves at 6', keys: [kinetic([0.4, 6])], wrongs: [0.4 * 36, 0.4 * 6 / 2] },
  { q: 'Solve the simultaneous equations', keys: [(9 + 3) / 2], wrongs: [(9 - 3) / 2] },
  // lesson 1
  { q: 'fixed wall at 20 metres per second', keys: [7 / 20], wrongs: [20 - 7] },
  { q: 'moves right at 8 metres per second and catches', keys: [8 - 3], wrongs: [8 + 3] },
  { q: 'moves right at 6 metres per second and particle B moves left at 4', keys: [6 + 4], wrongs: [6 - 4] },
  { q: 'moves left at 2 metres per second and particle B, on its right', keys: [2 + 5], wrongs: [5 - 2] },
  { q: 'Disc A, of mass 7 kilograms', keys: [(7 - 1) / (10 - 0)], wrongs: [1 / 10] },
  // lesson 2
  { q: 'fixed wall at 9 metres per second. The coefficient of restitution is 0.6', keys: [0.6 * 9], wrongs: [9 / 0.6] },
  { q: 'ball of mass 0.3 kilograms hits a fixed wall at 12', keys: [0.3 * (12 + 0.25 * 12)], wrongs: [0.3 * (12 - 0.25 * 12)] },
  { q: 'height of 1.6 metres', keys: [drop16 ** 2 / (2 * G)], sig: true, wrongs: [0.75 * 1.6] },
  { q: 'height of 4.5 metres', keys: [dropSpeed(0.72) / dropSpeed(4.5)], sig: true, wrongs: [0.72 / 4.5] },
  // lesson 3
  { q: 'A, at 11 metres per second, catches B', keys: [7 + 0.6 * (11 - 6)], wrongs: [7 - 0.6 * (11 - 6)] },
  { q: 'Particle A, of mass 5 kilograms, moves right at 7', keys: [2 - 0.3 * (7 + 3)], wrongs: [2 - 0.3 * (7 - 3)] },
  { q: 'moves right at 9 metres per second and catches', keys: [(8 - 6) / (9 - 4)], wrongs: [(6 - 8) / (9 - 4)] },
  { q: 'B, behind, moves at 6 metres per second', keys: [5 + 0.5 * (2 - 6)], wrongs: [5 + 0.5 * (6 - 2)] },
  // lesson 4
  { q: 'Particle A, of mass 2 kilograms, moves right at 10 metres per second and hits particle B, of mass 3', keys: [collide(2, 10, 3, 0, 0.6).vB], wrongs: [0.6 * 10, collide(2, 10, 3, 0, -0.6).vB] },
  { q: 'Particle A, of mass 2 kilograms, moves right at 7', keys: [collide(2, 7, 3, -1, 0.5).vA], wrongs: [-collide(2, 7, 3, -1, 0.5).vA] },
  { q: 'each of mass 0.4 kilograms', keys: [collide(0.4, 5, 0.4, 0, 0.8).vA], wrongs: [0.8 * 5] },
  { q: 'Particle A, of mass 4 kilograms, moves right at 2', keys: [collide(4, 2, 1, -4, 0.75).vB], wrongs: [(4 * 2 + 1 * 4 + 4 * 0.75 * (2 - 4)) / (4 + 1)] },
  // lesson 5
  { q: 'Particle A, of mass 6 kilograms, moves at 4', keys: [collide(6, 4, 2, 0, 0).vB], wrongs: [6 * 4 / 2] },
  { q: 'A moves right at 7 metres per second and B moves left at 4', keys: [collide(1, 7, 1, -4, 1).vA], wrongs: [(7 - 4) / 2, -collide(1, 7, 1, -4, 1).vA] },
  { q: 'Particle A, of mass 1 kilogram, moves right at 4', keys: [collide(1, 4, 3, 0, 1).vA], wrongs: [-collide(1, 4, 3, 0, 1).vA] },
  { q: 'Particle B, of mass 4 kilograms, moves left at 1.5', keys: [collide(2, 6, 4, -1.5, 0).vA], wrongs: [(12 + 6) / 6] },
  // lesson 6
  { q: 'Afterwards A is at rest and B moves at 2.8', keys: [kinetic([2, 7]) - kinetic([5, 2.8])], wrongs: [kinetic([2, 7])] },
  { q: 'ball of mass 0.6 kilograms', keys: [kinetic([0.6, 7]) - kinetic([0.6, 3])], wrongs: [0.5 * 0.6 * (7 - 3) ** 2] },
  { q: 'They collide and coalesce', keys: [kinetic([3, 6], [1, -2]) - kinetic([4, collide(3, 6, 1, -2, 0).vA])], wrongs: [kinetic([4, collide(3, 6, 1, -2, 0).vA])] },
  { q: 'Particle A, of mass 1 kilogram, moves right at 8', keys: [kinetic([1, 8]) - kinetic([1, collide(1, 8, 3, 0, 0.5).vA], [3, collide(1, 8, 3, 0, 0.5).vB])], wrongs: [kinetic([1, collide(1, 8, 3, 0, 0.5).vA], [3, collide(1, 8, 3, 0, 0.5).vB])] },
  // lesson 7
  { q: 'After the collision A moves right at 1.5', keys: [((5 * 6 + 3 * -2 - 5 * 1.5) / 3 - 1.5) / (6 + 2)], wrongs: [((5 * 6 + 3 * -2 - 5 * 1.5) / 3 - 1.5) / (6 - 2)] },
  { q: 'of mass 8 kilograms, which is at rest. A is brought to rest', keys: [2 / 8], wrongs: [8 / 2] },
  { q: 'of mass 5m, which is at rest', keys: [1 / 5], wrongs: [5] },
  // flip it
  { q: 'After the collision A moves left at 3', keys: [((2 * 6 + 3 * -4 - 2 * -3) / 3 + 3) / (6 + 4)], wrongs: [((2 * 6 + 3 * -4 - 2 * -3) / 3 + 3) / (6 - 4)] },
  { q: 'The coefficient of restitution is 0.7, and A is brought to rest', keys: [4.2 / 0.7], wrongs: [4.2 * 0.7] },
  { q: 'of mass 3 kilograms, which is at rest. A is brought to rest', keys: [2.4 / 3], wrongs: [3 / 2.4] },
  { q: 'fixed wall at 7.5', keys: [4.5 / 7.5], wrongs: [7.5 - 4.5] },
  { q: 'rebounds from a fixed wall at 3.6', keys: [3.6 / 0.45], wrongs: [3.6 * 0.45] },
  // mixed review
  { q: 'Particle A, of mass 3 kilograms, moves right at 4', keys: [collide(3, 4, 2, -1, 0.6).vB], wrongs: [(3 * 4 + 2 * -1 + 3 * 0.6 * (4 - 1)) / (3 + 2)] },
  { q: 'ball of mass 0.2 kilograms hits a fixed wall at 10', keys: [kinetic([0.2, 10]) - kinetic([0.2, 7])], wrongs: [0.5 * 0.2 * 3 ** 2] },
  { q: 'moves at 9 metres per second and hits particle B, of mass 4', keys: [4 * collide(2, 9, 4, 0, 0.5).vB], wrongs: [collide(2, 9, 4, 0, 0.5).vB] },
  { q: 'height of 1.8 metres', keys: [0.5 * dropSpeed(1.8)], sig: true, wrongs: [threeSignificantFigures(dropSpeed(1.8))] },
  // exam
  { q: 'Given that e=0.6, find the fraction', keys: [1 - kinetic([1, collide(1, 1, 1, 0, 0.6).vA], [1, collide(1, 1, 1, 0, 0.6).vB]) / kinetic([1, 1])], wrongs: [kinetic([1, collide(1, 1, 1, 0, 0.6).vA], [1, collide(1, 1, 1, 0, 0.6).vB]) / kinetic([1, 1])] },
  { q: '[2 marks] A turns round. Find the least value', keys: [0.5], wrongs: [2] },
  { q: 'speed of B immediately after it is hit by A', keys: [collide(4, 2.5, 1, 0, 0.6).vB], wrongs: [0.6 * 2.5] },
  { q: 'immediately after it rebounds from the wall', keys: [0.5 * collide(4, 2.5, 1, 0, 0.6).vB], wrongs: [0.6 * collide(4, 2.5, 1, 0, 0.6).vB] },
  { q: 'kinetic energy lost by B in its impact with the wall', keys: [kinetic([1, 3.2]) - kinetic([1, 1.6])], wrongs: [0.5 * 1 * (3.2 - 1.6) ** 2] },
  { q: 'speed of the ball as it hits the floor', keys: [examDrop], sig: true, wrongs: [2 * G * 2] },
  { q: 'height the ball rises to after the bounce', keys: [examRebound ** 2 / (2 * G)], sig: true, wrongs: [0.7 * 2] },
  { q: 'impulse of the floor on the ball', keys: [0.2 * (examDrop + examRebound)], sig: true, wrongs: [threeSignificantFigures(0.2 * (examDrop - examRebound))] },
  { q: 'kinetic energy lost in the bounce', keys: [kinetic([0.2, examDrop]) - kinetic([0.2, examRebound])], sig: true, wrongs: [threeSignificantFigures(0.5 * 0.2 * (examDrop - examRebound) ** 2)] },
];

test('every typed-answer question on the page has a recomputed case, and every case is on the page', () => {
  assert.equal(CASES.length + LETTER_CASES.length, typed.length, `${typed.length} typed questions on the page`);
  for (const testCase of [...CASES, ...LETTER_CASES]) {
    const matches = typed.filter((q) => q.text.includes(testCase.q));
    assert.equal(matches.length, 1, `"${testCase.q}" should match exactly one typed question, matched ${matches.length}`);
  }
});

for (const testCase of CASES) {
  test(`key, wrong answers and mark scheme of: ${testCase.q}`, () => {
    const question = typed.find((q) => q.text.includes(testCase.q));
    const written = (value) => (testCase.sig ? threeSignificantFigures(value) : exactText(value));
    assert.deepEqual(question.keys, [...new Set(testCase.keys.map(written))], 'the keys');
    if (testCase.sig) {
      for (const value of testCase.keys) {
        const magnitude = 10 ** (Math.floor(Math.log10(Math.abs(value))) - 2);
        const scaled = Math.abs(value) / magnitude;
        assert.ok(Math.abs(scaled - Math.floor(scaled) - 0.5) > 0.02, `${value} is close to a rounding boundary`);
      }
      assert.match(question.text, /3 significant figures/);
    } else {
      assert.doesNotMatch(question.text, /significant figures/);
    }
    const expectedWrongs = testCase.wrongs.map((value) => (typeof value === 'string' ? value : exactText(value)));
    assert.deepEqual(question.wrongs, expectedWrongs, 'the wrong-answer values');
    for (const wrong of expectedWrongs) assert.ok(!question.keys.includes(wrong), `wrong ${wrong} is also a key`);
    if (question.markscheme.length > 0) assert.ok(question.keys.some((key) => question.markscheme.at(-1).includes(key)), 'the last mark names the answer');
  });
}

/** Reads a letter answer such as u(1-e)/2 or 1.2mu into a function of u, e and m (implicit products allowed). */
function evaluateLetters(text, values) {
  const js = text.replace(/(\d|\))(?=[a-z(])|([a-z])(?=[a-z(\d])/g, '$1$2*');
  return Function('u', 'e', 'm', `return (${js});`)(values.u, values.e, values.m);
}

for (const testCase of LETTER_CASES) {
  test(`every written form of the letter answer is right, and the wrong one is wrong: ${testCase.q}`, () => {
    const question = typed.find((q) => q.text.includes(testCase.q));
    assert.ok(question.keys.length >= 2, 'several written forms are accepted');
    for (const values of [{ u: 3, e: 0.3, m: 2 }, { u: 7.5, e: 0.8, m: 0.4 }, { u: 2, e: 1, m: 5 }]) {
      for (const key of question.keys) assert.ok(Math.abs(evaluateLetters(key, values) - testCase.formula(values)) < 1e-9, `${key} at ${JSON.stringify(values)}`);
      assert.equal(question.wrongs.length, testCase.wrongs.length);
      question.wrongs.forEach((wrong, i) => {
        assert.ok(Math.abs(evaluateLetters(wrong, values) - testCase.wrongs[i](values)) < 1e-9, `wrong ${wrong}`);
        assert.ok(Math.abs(evaluateLetters(wrong, values) - testCase.formula(values)) > 1e-6 || values.e === 1, `wrong ${wrong} equals the key`);
      });
    }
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
test('every faded blank is recomputed', () => {
  const fadedBlanks = [...page.matchAll(/<div class="worked faded">([\s\S]*?)<\/details>/g)].map((m) => [...m[1].matchAll(/<span class="blank" data-answers="([^"]*)"/g)].map((b) => b[1]));
  const sameWay = collide(2, 8, 3, 2, 0.25);
  const headOn = collide(5, 3, 4, -6, 0.4);
  const twoUnknowns = collide(4, 3, 2, -3, 0.25);
  const elastic = collide(4, 3, 2, 0, 1);
  assert.deepEqual(fadedBlanks, [
    [exactText(9 - 4), exactText(7.5 - 5), exactText((7.5 - 5) / (9 - 4))],
    [exactText(0.5 * 14), exactText(0.15 * 7 + 0.15 * 14)],
    [exactText(8 - 2), exactText(0.25 * 6), exactText(sameWay.vB)],
    [exactText(3 + 6), exactText(0.4 * 9), exactText(headOn.vA)],
    [exactText(4 * 3 + 2 * -3), exactText(0.25 * 6), exactText(twoUnknowns.vA), exactText(twoUnknowns.vB)],
    [exactText(elastic.vA), exactText(elastic.vB), exactText(kinetic([4, elastic.vA], [2, elastic.vB]))],
    [exactText(kinetic([4, 3], [2, -3])), exactText(kinetic([4, twoUnknowns.vA], [2, twoUnknowns.vB])), exactText(kinetic([4, 3], [2, -3]) - kinetic([4, twoUnknowns.vA], [2, twoUnknowns.vB]))],
    ['7', exactText(3 / 4)],
    [exactText(0.75 * 4), exactText(1.5 * 4 / (0.75 * 4))],
  ]);
  // the faded example in lesson 2 and the "A stops" faded example also match the physics they describe
  assert.ok(Math.abs(headOn.vB - 1) < 1e-9);
  assert.ok(Math.abs(sameWay.vA - 3.5) < 1e-9);
  assert.equal(exactText(1.5 / 2), '0.75');
});

// ---- the numbers in the teaching text ----------------------------------------------------------------------------
test('the numbers printed in the examples are the recomputed ones', () => {
  const atRest = collide(3, 5, 2, 0, 0.4);
  const headOn = collide(2, 4, 3, -2, 0.5);
  const exampleFirst = collide(2, 6, 1, 0, 0.5);
  const caught = collide(1, 6, 2, 0, 0.5);
  const elastic = collide(3, 4, 1, 0, 1);
  const printed = [
    9 / 12, 4 / 10, 0.25, 0.5, 0.75 * 8, 0.25 * 6 + 0.25 * 8, 0.5 * 12, 0.45 * 6 + 0.45 * 12, dropSpeed(0.9) ** 2, dropSpeed(0.9), 0.5 * dropSpeed(0.9), (0.5 * dropSpeed(0.9)) ** 2 / (2 * G),
    collide(3, 6, 4, 1, 0.4).vB, collide(1.3, 4, 1.4, -5, 0.5).vA, exampleFirst.vA, exampleFirst.vB, kinetic([2, 6]), kinetic([2, 3], [1, 6]),
    atRest.vA, atRest.vB, headOn.vA, headOn.vB, caught.vB, kinetic([1, 6]), kinetic([1, caught.vA], [2, caught.vB]),
    elastic.vA, elastic.vB, kinetic([3, 4]), collide(5, 2, 3, -6, 0).vA, kinetic([5, 2], [3, -6]), kinetic([8, -1]),
    kinetic([3, 5]), kinetic([3, atRest.vA], [2, atRest.vB]), kinetic([3, 5]) - kinetic([3, atRest.vA], [2, atRest.vB]),
    kinetic([2, 4], [3, -2]), kinetic([2, headOn.vA], [3, headOn.vB]), kinetic([2, 4], [3, -2]) - kinetic([2, headOn.vA], [3, headOn.vB]),
    0.5 * 0.45 * (144 - 36), 0.5 * 0.45 * 36,
    (4 * 5 - 4 * 3.5), (6 - 3.5) / 5, 3 * 4 / 5, 2.4 / 4, 2 / 0.4, 0.4 * 10, 1.5 * 4 / 3,
    collide(1, 6, 1, 0, 0.5).vA, collide(1, 6, 1, 0, 0.5).vB, kinetic([0.2, 10]) - kinetic([0.2, 4]), 0.5 * 0.2 * 36,
  ];
  for (const value of printed) assert.ok(page.includes(exactText(value)), `${exactText(value)} is printed on the page`);
  // the impossible answer of the worked example is what the wrong order gives
  const wrongOrder = collide(1, 6, 2, 0, -0.5);
  assert.deepEqual([wrongOrder.vA, wrongOrder.vB], [4, 1]);
  assert.match(page, /\{m:v_A=4\} and \{m:v_B=1\}/);
});

// ---- mark schemes, the page's claims, the figures ----------------------------------------------------------------
test('every exam part has one mark-scheme line per mark', () => {
  const marked = questions.filter((q) => /data-marks="\d+"/.test(q.opening));
  assert.equal(marked.length, 13);
  for (const q of marked) assert.equal(q.markscheme.length, Number(/data-marks="(\d+)"/.exec(q.opening)[1]), q.text.slice(0, 50));
  assert.equal(marked.reduce((sum, q) => sum + Number(/data-marks="(\d+)"/.exec(q.opening)[1]), 0), 32);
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
  for (const q of questions) assert.doesNotMatch(q.block.split(/\r?\n {4}<\/div>\r?\n/)[0], /\{term:/);
});

test('the figures are drawn from the numbers the page states, with the relative speeds named', () => {
  const names = Object.keys(FIGURES);
  for (const name of names) assert.ok(page.includes(`{fig:${name}}`), `${name} is on the page`);
  const sameWay = FIGURES['restitution-same-way']();
  assert.match(sameWay, /data-relative="approach" data-speed="4 m s\^-1"/);
  assert.match(sameWay, /data-relative="separation" data-speed="1 m s\^-1"/);
  assert.equal(exactText(7 - 3), '4');
  assert.equal(exactText(5.5 - 4.5), '1');
  const headOn = FIGURES['restitution-head-on']();
  assert.match(headOn, /data-relative="approach" data-speed="8 m s\^-1"/);
  assert.match(headOn, /data-relative="separation" data-speed="4 m s\^-1"/);
  assert.match(FIGURES['restitution-wall-bounce'](), /data-wall="right"[\s\S]*data-relative="approach" data-speed="12 m s\^-1"[\s\S]*data-relative="separation" data-speed="9 m s\^-1"/);
  assert.match(FIGURES['restitution-signed'](), /data-speed="u_A - u_B"[\s\S]*data-speed="v_B - v_A"/);
  // the named-relative-speed figures come before the signed equation on the page (the scaffolding plan's order)
  assert.ok(page.indexOf('{fig:restitution-head-on}') < page.indexOf('{md:v_B-v_A=e(u_A-u_B)}'));
  // unknowns after are letters drawn in the positive direction
  for (const name of ['restitution-at-rest', 'restitution-reverse']) assert.match(FIGURES[name](), /data-velocity="v_A" data-direction="right"/, name);
  // the question figure carries only given values
  const question = FIGURES['restitution-q-wall-after']();
  for (const answer of ['3.2', '1.6', '1.7', '3.84']) assert.doesNotMatch(question.match(/<desc[^>]*>[\s\S]*?<\/desc>|<title>[\s\S]*?<\/title>/g).join(' '), new RegExp(`\\b${answer.replace('.', '\\.')}\\b`), answer);
});

test('the page keeps the course rules: A and B only, a stated positive direction, the typing sample not a key', () => {
  assert.doesNotMatch(page, /particle [PQ]\b|Particle [PQ]\b|\{m:[PQ]\}/);
  assert.doesNotMatch(page.replace(/<[^>]+>/g, ' '), /\bbook\b|centrifugal/i);
  const sample = /as in (-?\d+(?:\.\d+)?), and a letter answer as in ([^.]+)\./.exec(TOPIC_EXTRAS.facts.accuracyNotes);
  assert.ok(sample, 'the accuracy note shows how to type a number and a letter answer');
  assert.ok(!typed.some((q) => q.keys.some((key) => key === sample[1] || key === sample[2])), 'the samples are not answers');
  for (const q of typed) {
    if (/right|left|positive/i.test(q.text) || q.keys.every((key) => !(Number(key) < 0))) continue;
    assert.fail(`a question with a negative key states no positive direction: ${q.text.slice(0, 60)}`);
  }
});

test('every ladder says what to do and prints no evaluated number', () => {
  const ladders = [...page.matchAll(/<ol class="ladder">([\s\S]*?)<\/ol>/g)].map((match) => match[1]);
  assert.equal(ladders.length, questions.length);
  for (const ladder of ladders) assert.doesNotMatch(ladder, /\d\s*[*/^+-]\s*\d[^}]*=\s*-?\d/, `a ladder prints a sum worked out: ${ladder.slice(0, 90)}`);
  for (const q of typed) {
    const ladder = /<ol class="ladder">([\s\S]*?)<\/ol>/.exec(q.block)[1].replace(/<[^>]+>/g, ' ');
    for (const key of q.keys) if (/^-?\d/.test(key) && Number(key) !== 0) assert.doesNotMatch(ladder, new RegExp(`(?<![\\d.])${key.replace('.', '\\.')}(?![\\d])`), `the ladder of "${q.text.slice(0, 40)}" prints its key`);
  }
});

// ---- the review fixes, each pinned -----------------------------------------------------------------------------------
test('review fixes: Ali, the lesson 7 letter question, the lesson 5 head-on swap and the exam wrong message', () => {
  // Ali: A at 8 hits B at rest with e = 0.25; the slip is the order, and the right line gives +2
  assert.match(fullPage, /moves right at 8 m s<sup>&minus;1<\/sup> and hits B, at rest, with \{m:e=0\.25\}\. Right is positive\. He writes \{m:v_B-v_A=0\.25\(0-8\)=-2\}/);
  assert.match(fullPage, /\{m:v_B-v_A=0\.25\(8-0\)=2\}/);
  assert.equal(collide(1, 8, 1, 0, 0.25).vB - collide(1, 8, 1, 0, 0.25).vA, 2);
  // lesson 7: B has mass 3m, so its speed is u(1 + e)/4 (the equal-mass form, u(1 + e)/2, is the exam question's own key)
  const letterQuestion = typed.find((q) => q.text.includes('Find the speed of B after the collision, in terms of'));
  assert.match(letterQuestion.text, /of mass 3m/);
  assert.ok(letterQuestion.keys.includes('u(1+e)/4') && !letterQuestion.keys.some((key) => key.endsWith('/2')));
  const examB = typed.find((q) => q.text.includes('[2 marks] Find the velocity of B after the collision'));
  assert.deepEqual(letterQuestion.keys.filter((key) => examB.keys.includes(key)), [], 'no key repeats the exam question');
  assert.match(letterQuestion.block, /add the two equations and divide by 4/i);
  // lesson 5: equal masses, perfectly elastic, head-on: the velocities swap, so A goes back at 4
  assert.deepEqual([collide(1, 7, 1, -4, 1).vA, collide(1, 7, 1, -4, 1).vB], [-4, 7]);
  // exam 2(c): the wrong 0.6mu uses the mass m, not B's mass 2m
  assert.match(fullPage, /That uses the mass \{m:m\}\. B&rsquo;s mass is \{m:2m\}\./);
  // the 0.5 answers are varied: the find-e question and the flip question 2 now have their own values
  assert.equal(exactText(2 / 5), '0.4');
  assert.equal(exactText(4.2 / 0.7), '6');
});

test('the bounce on a floor is to scale: the rebound height is e squared times the drop', () => {
  const [drop, rebound] = /data-heights="([^"]+)"/.exec(FIGURES['restitution-floor-bounce']())[1].split(',').map(Number);
  assert.ok(Math.abs(rebound / drop - DRAWN_E ** 2) < 1e-6);
  assert.ok(page.includes(`{m:e=${DRAWN_E}}`), 'the caption names the value of e that is drawn');
});
