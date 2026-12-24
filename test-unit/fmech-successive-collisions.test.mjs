// The Successive collisions topic page (src/pages/courses/further-mechanics/successive-collisions.html): every answer
// key, every wrong-answer value, every faded blank and the numbers printed in the teaching text are recomputed here from
// the numbers in each question, by running each chain of collisions afresh (momentum and restitution for the pair that
// is touching, a wall reversing a velocity), not read back from the page. Every collision on the page is checked to be
// physically possible (0 <= e <= 1, no kinetic energy gained, no passing through), every "no further collision" claim
// is checked against the velocities, every condition on e is checked by trying values either side of it, and the
// page's figures are read back from their data.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { FIGURES, bounceHeight } from '../src/book/fmech/figures/successive-collisions.mjs';
import { TOPIC_EXTRAS } from '../src/book/fmech/topics/successive-collisions.mjs';
import { GLOSSARY_ENTRIES } from '../src/book/fmech/glossary/successive-collisions.mjs';
import { withoutPushIt } from './support/further-push-it.mjs';

const fullPage = readFileSync(join(import.meta.dirname, '..', 'src', 'pages', 'courses', 'further-mechanics', 'successive-collisions.html'), 'utf8');
const page = withoutPushIt(fullPage); // the optional "Push it!" questions are checked in fmech-push-it.test.mjs

// ---- independent formulae -------------------------------------------------------------------------------------
const G = 9.8;
const exactText = (value) => String(Number(value.toFixed(9)));
const threeSignificantFigures = (value) => value.toPrecision(3);
/** Both velocities after a direct collision, from momentum and v_B - v_A = e(u_A - u_B), solved afresh. */
function collide(mA, uA, mB, uB, e) {
  const momentum = mA * uA + mB * uB;
  const separation = e * (uA - uB);
  const vA = (momentum - mB * separation) / (mA + mB);
  return { vA, vB: vA + separation };
}
const kinetic = (...pairs) => pairs.reduce((sum, [mass, velocity]) => sum + 0.5 * mass * velocity ** 2, 0);
const dropSpeed = (height) => Math.sqrt(2 * G * height);

/** Every collision checked as it is made: the pair approach, 0 <= e <= 1, no passing through, no kinetic energy gained. */
const checkedCollisions = [];
function checkedCollide(name, mA, uA, mB, uB, e) {
  assert.ok(uA - uB > 0, `${name}: the particles approach`);
  assert.ok(e >= 0 && e <= 1, `${name}: e = ${e}`);
  const after = collide(mA, uA, mB, uB, e);
  assert.ok(after.vB - after.vA >= -1e-12, `${name}: no passing through`);
  assert.ok(kinetic([mA, after.vA], [mB, after.vB]) <= kinetic([mA, uA], [mB, uB]) + 1e-9, `${name}: kinetic energy gained`);
  checkedCollisions.push(name);
  return after;
}

/**
 * Runs a chain on a line, left to right, with an optional fixed wall at the right-hand end: masses, start velocities,
 * the coefficient for each neighbouring pair, and the wall's coefficient. At each step the next collision is the
 * pair (or the last particle and the wall) whose gap is closing; the test refuses a chain where two gaps close at once,
 * because the page always says which collision comes first (or it cannot happen). Returns every column of the table.
 */
function runChain(name, masses, start, pairCoefficients, { wall = null, firstPair = null, steps = 20 } = {}) {
  const velocities = [...start];
  const columns = [[...velocities]];
  const events = [];
  for (let step = 0; step < steps; step += 1) {
    const closing = [];
    for (let i = 0; i < masses.length - 1; i += 1) if (velocities[i] > velocities[i + 1] + 1e-12) closing.push(i);
    const wallClosing = wall !== null && velocities.at(-1) > 1e-12;
    let next;
    if (closing.length + (wallClosing ? 1 : 0) === 0) break;
    if (step === 0 && firstPair !== null) next = firstPair;
    else if (closing.length === 1 && !wallClosing) next = closing[0];
    else if (closing.length === 0 && wallClosing) next = 'wall';
    else assert.fail(`${name}: two gaps close at once after ${events.join(', ')}`);
    if (next === 'wall') {
      velocities[velocities.length - 1] *= -wall;
      events.push('wall');
    } else {
      const after = checkedCollide(`${name} ${events.length + 1}`, masses[next], velocities[next], masses[next + 1], velocities[next + 1], pairCoefficients[next]);
      velocities[next] = after.vA;
      velocities[next + 1] = after.vB;
      events.push(`${'ABC'[next]}${'ABC'[next + 1]}`);
    }
    columns.push([...velocities]);
  }
  return { columns, events, last: columns.at(-1) };
}
const near = (a, b) => Math.abs(a - b) < 1e-9;
const sameColumns = (actual, expected, name) => {
  assert.equal(actual.length, expected.length, `${name}: number of stages`);
  actual.forEach((column, i) => column.forEach((value, j) => assert.ok(near(value, expected[i][j]), `${name}: stage ${i}, particle ${'ABC'[j]}: ${value} is not ${expected[i][j]}`)));
};

// ---- the chains in the teaching text ------------------------------------------------------------------------------
test('every chain in the examples runs as the page says, collision by collision, to its end', () => {
  // lesson 1 and lesson 2: the example first, three collisions in all
  const first = runChain('lesson 1 example', [1, 1, 2], [8, 0, 0], [0.5, 0.5]);
  sameColumns(first.columns, [[8, 0, 0], [2, 6, 0], [2, 0, 3], [0.5, 1.5, 3]], 'lesson 1 example');
  assert.deepEqual(first.events, ['AB', 'BC', 'AB']);
  // lesson 1 worked: two coefficients, and no further collision
  const twoCoefficients = runChain('two coefficients', [2, 2, 1], [4, 0, 0], [0.5, 0.6]);
  sameColumns(twoCoefficients.columns, [[4, 0, 0], [1, 3, 0], [1, 1.4, 3.2]], 'two coefficients');
  // lesson 1 faded
  const faded1 = runChain('lesson 1 faded', [3, 1, 1], [4, 0, 0], [0.5, 0.6]);
  sameColumns(faded1.columns.slice(0, 3), [[4, 0, 0], [2.5, 4.5, 0], [2.5, 0.9, 3.6]], 'lesson 1 faded');
  // lesson 2 worked: only two collisions
  const noFurther = runChain('no further', [1, 2, 2], [8, 0, 0], [0.5, 0.5]);
  sameColumns(noFurther.columns, [[8, 0, 0], [0, 4, 0], [0, 1, 3]], 'no further collision');
  // lesson 2 faded: A and B close, B and C open; after A hits B nothing closes
  const faded2 = runChain('lesson 2 faded', [2, 3, 1], [2.4, -0.6, 1.5], [0.5, 0.5]);
  sameColumns(faded2.columns, [[2.4, -0.6, 1.5], [-0.3, 1.2, 1.5]], 'lesson 2 faded');
  // lesson 3 example: four collisions
  const four = runChain('lesson 3 example', [2, 1, 4], [5, 0, 0], [0.5, 0.5]);
  sameColumns(four.columns, [[5, 0, 0], [2.5, 5, 0], [2.5, -1, 1.5], [0.75, 2.5, 1.5], [0.75, 1.3, 1.8]], 'four collisions');
  // lesson 3 worked: C coming the other way, A reaches B first
  const otherWay = runChain('C the other way', [1, 2, 1], [6, 0, -3], [0.5, 0.25], { firstPair: 0 });
  sameColumns(otherWay.columns, [[6, 0, -3], [0, 3, -3], [0, 0.5, 2]], 'C the other way');
  // lesson 3 faded: the first two collisions, then A catches B
  const faded3 = runChain('lesson 3 faded', [4, 1, 2], [3, 0, 0], [0.5, 0.5]);
  sameColumns(faded3.columns.slice(0, 3), [[3, 0, 0], [2.1, 3.6, 0], [2.1, 0, 1.8]], 'lesson 3 faded');
  assert.equal(faded3.events[2], 'AB');
  // lesson 4 example: a wall
  const wall = runChain('lesson 4 example', [1, 2], [9, 0], [0.4], { wall: 0.5 });
  sameColumns(wall.columns, [[9, 0], [0.6, 4.2], [0.6, -2.1], [-1.92, -0.84]], 'wall example');
  assert.deepEqual(wall.events, ['AB', 'wall', 'AB']);
});

// ---- where and when two particles meet after a wall ---------------------------------------------------------------
/** A (behind) and B move towards a wall `distance` from B; returns the time B takes to reach the wall, A's distance from
 * the wall then, the time from B leaving the wall until they meet, and the meeting point's distance from the wall. */
function meetAfterWall(vA, vB, distance, wallCoefficient) {
  const toWall = distance / vB;
  const gap = distance - vA * toWall;
  const back = wallCoefficient * vB;
  const toMeet = gap / (vA + back);
  return { toWall, gap, back, toMeet, fromWall: back * toMeet, total: toWall + toMeet };
}

test('the times and places of meeting after a wall, and the flipped distances, are recomputed', () => {
  const worked = meetAfterWall(collide(0.5, 5, 0.5, 0, 0.6).vA, collide(0.5, 5, 0.5, 0, 0.6).vB, 3, 0.5);
  assert.deepEqual([worked.toWall, worked.gap, worked.toMeet, worked.total, worked.fromWall].map(exactText), ['0.75', '2.25', '0.75', '1.5', '1.5']);
  const faded = meetAfterWall(collide(0.2, 8, 0.2, 0, 0.5).vA, collide(0.2, 8, 0.2, 0, 0.5).vB, 1.2, 0.5);
  assert.deepEqual([faded.toWall, faded.gap, 2 + faded.back, faded.toMeet, faded.fromWall].map(exactText), ['0.2', '0.8', '5', '0.16', '0.48']);
  // the flipped worked example and faded example: the distance that gives the stated total time
  assert.equal(exactText(meetAfterWall(2, 6, 2, 0.5).total), '0.6');
  assert.equal(exactText(meetAfterWall(1, 5, 2.5, 0.6).total), '1');
  // the motionLine figure: A's place and both velocities at the moment B reaches the wall
  assert.equal(exactText(1 * worked.toWall), '0.75');
});

// ---- conditions on e, checked by trying values of e either side --------------------------------------------------
/** A (mass mA) at speed 1 hits B (mass mB) at rest with coefficient e; B then bounces off a wall with coefficient f.
 * True when A and B collide again. */
const meetsAgainAfterWall = (mA, mB, f) => (e) => {
  const { vA, vB } = collide(mA, 1, mB, 0, e);
  return vA > -f * vB + 1e-12;
};
/** Three particles, B and C at rest, the same e for each collision: true when A collides with B a second time. */
const threeMeetAgain = (mA, mB, mC) => (e) => {
  const first = collide(mA, 1, mB, 0, e);
  const second = collide(mB, first.vB, mC, 0, e);
  return first.vA > second.vA + 1e-12;
};
/** The threshold k with "collides again exactly when e < k" (within 0 <= e <= 1), tried at e = k - 0.001 and k + 0.001. */
function assertThreshold(name, meetsAgain, k) {
  assert.ok(meetsAgain(0), `${name}: they meet again at e = 0`);
  assert.ok(meetsAgain(k - 0.001), `${name}: they meet again just below ${k}`);
  assert.ok(!meetsAgain(k + 0.001), `${name}: no further collision just above ${k}`);
  assert.ok(!meetsAgain(1), `${name}: no further collision at e = 1`);
}

test('every condition on e on the page is the boundary between "again" and "no further collision"', () => {
  assertThreshold('lesson 5 example (m, 3m, wall 0.5)', meetsAgainAfterWall(1, 3, 0.5), 0.6);
  assertThreshold('lesson 5 worked (2m, 3m, 2m)', threeMeetAgain(2, 3, 2), 0.25);
  assertThreshold('lesson 5 faded (2m, 7m, wall 0.5)', meetsAgainAfterWall(2, 7, 0.5), 0.5);
  assertThreshold('question (2m, 9m, wall 0.5)', meetsAgainAfterWall(2, 9, 0.5), 0.375);
  assertThreshold('question (m, 8m, wall 0.5)', meetsAgainAfterWall(1, 8, 0.5), 0.2);
  assertThreshold('question (25m, 10m, 4m)', threeMeetAgain(25, 10, 4), 0.4);
  assertThreshold('flip worked (m, 4m, wall 0.25)', meetsAgainAfterWall(1, 4, 0.25), 1 / 3);
  assertThreshold('flip question (m, 6m, wall 0.4)', meetsAgainAfterWall(1, 6, 0.4), 0.25);
  assertThreshold('exam 4 (5m, 9m, wall 0.2)', meetsAgainAfterWall(5, 9, 0.2), 0.75);
  // the check values printed in lesson 5: e = 0.1 gives v_A = 0.34u and w_B = 0.2464u
  const first = collide(2, 1, 3, 0, 0.1);
  assert.deepEqual([exactText(first.vA), exactText(collide(3, first.vB, 2, 0, 0.1).vA)], ['0.34', '0.2464']);
  // with e = 0.6 in the example, A leaves at exactly B's speed back from the wall
  assert.ok(near(collide(1, 1, 3, 0, 0.6).vA, -0.5 * collide(1, 1, 3, 0, 0.6).vB));
  // the wrong values: B's velocity after the wall left positive (2m, 9m, wall 0.5 gives 0.1), and 7/5 with the 1 not taken away
  assertThreshold('B kept positive after the wall', (e) => collide(2, 1, 9, 0, e).vA > 0.5 * collide(2, 1, 9, 0, e).vB + 1e-12, 0.1);
  assertThreshold('the wall at full speed (flip question, m, 6m, wall 1)', meetsAgainAfterWall(1, 6, 1), 0.4);
  assert.ok(near(7 / 5, 1.4));
  assert.ok(near(collide(1, 1, 8, 0, 0.125).vA, 0), 'A stops at e = 0.125');
  assertThreshold('exam 4 with B not turned round', (e) => collide(5, 1, 9, 0, e).vA > 0.2 * collide(5, 1, 9, 0, e).vB + 1e-12, 0.4);
});

// ---- the bouncing ball ----------------------------------------------------------------------------------------------
const bounceDistance = (h, e) => h + (2 * e * e * h) / (1 - e * e);
const bounceTime = (h, e) => Math.sqrt((2 * h) / G) * ((1 + e) / (1 - e));

test('the bouncing-ball numbers in the teaching text are the recomputed ones', () => {
  assert.equal(dropSpeed(3).toFixed(4), '7.6681');
  assert.equal((0.5 * dropSpeed(3)).toFixed(4), '3.8341');
  assert.equal(exactText(0.25 * 3), '0.75');
  assert.equal(exactText(0.25 * 0.75), '0.1875');
  assert.equal(exactText(2 + 2 * 0.72 + 2 * 0.2592 + 2 * 0.093312), '4.145024');
  assert.equal(exactText(bounceDistance(2, 0.6)), '4.25');
  assert.equal(Math.sqrt(5 / G).toFixed(5), '0.71429');
  assert.equal(threeSignificantFigures(bounceTime(2.5, 0.5)), '2.14');
  assert.equal(exactText(bounceDistance(1.2, 0.5)), '2');
  assert.equal(exactText(0.8 / (1 - 0.5)), '1.6');
  // the graph: peaks where the page says, each a quarter of the one before
  const firstFall = Math.sqrt(6 / G);
  assert.ok(near(bounceHeight(3, 0.5, 0), 3));
  assert.ok(near(bounceHeight(3, 0.5, 1.5 * firstFall), 0.75));
  assert.ok(near(bounceHeight(3, 0.5, 2.25 * firstFall), 0.1875));
  assert.ok(near(bounceHeight(3, 0.5, firstFall), 0) && near(bounceHeight(3, 0.5, 2 * firstFall), 0));
});

// ---- every typed question -----------------------------------------------------------------------------------------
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

const q11 = runChain('Q 2, 4, 1 kg', [2, 4, 1], [9, 0, 0], [0.5, 0.5]);
const q13 = runChain('Q 1, 4, 1 kg', [1, 4, 1], [10, 0, 0], [0.25, 0.6]);
const q13Wrong = collide(4, collide(1, 10, 4, 0, 0.25).vB, 1, 0, 0.25).vA;
const q14 = runChain('Q B moving', [4, 1, 6], [5, 2, 0], [0.5, 0.5], { firstPair: 0, steps: 2 });
const q25 = runChain('Q 2, 3, 1 kg', [2, 3, 1], [5, 0, 0], [0.6, 0.5]);
const q31 = runChain('Q 3, 1, 5 kg', [3, 1, 5], [5, 0, 0], [0.6, 0.6]);
const q32 = runChain('Q equal, elastic', [0.5, 0.5, 0.5], [6, 0, 0], [1, 1]);
const q33 = runChain('Q C left', [2, 2, 2], [4, 0, -2], [0.5, 0.6], { firstPair: 0 });
const q42 = runChain('Q wall 0.25', [2, 1], [6, 0], [0.5], { wall: 0.25, steps: 3 });
const q43 = meetAfterWall(1, 3, 2.4, 0.5);
const q44 = meetAfterWall(0.5, 2.5, 1.5, 0.6);
const mixed1 = runChain('mixed equal 0.2', [1, 1, 1], [12, 0, 0], [0.2, 0.2]);
const mixed2 = runChain('mixed wall 0.6', [3, 2], [5, 0], [0.5], { wall: 0.6, steps: 3 });
const mixed4 = runChain('mixed KE', [2, 1], [3, 0], [0.5], { wall: 0.5, steps: 2 });
const exam1 = runChain('exam 1', [1, 1, 1], [1, 0, 0], [0.5, 0.5]);

/** Letter answers: checked by evaluating every key form at several (u, e, m) values against the formula. */
const LETTER_CASES = [
  { q: 'Particle A, of mass 3m', formula: ({ u, e }) => collide(3, u, 1, 0, e).vA, wrongs: [({ u, e }) => collide(3, u, 1, 0, -e).vA] },
  { q: 'Find the velocity of B immediately after A hits it', formula: ({ u }) => u * exam1.columns[1][1], wrongs: [({ u }) => u * exam1.columns[1][0]] },
  { q: 'B then hits C. Find the velocity of B', formula: ({ u }) => u * exam1.columns[2][1], wrongs: [({ u }) => u * exam1.columns[2][2]] },
  { q: 'third collision', formula: ({ u }) => u * exam1.columns[3][1], wrongs: [({ u }) => u * collide(1, 1, 1, exam1.columns[2][1], 0.5).vB] },
  { q: 'Find the velocity of A immediately after it hits B', formula: ({ u, e }) => collide(5, u, 9, 0, e).vA, wrongs: [({ u, e }) => collide(5, u, 9, 0, -e).vA] },
  { q: 'speed of B immediately after it hits the wall', formula: ({ u, e }) => 0.2 * collide(5, u, 9, 0, e).vB, wrongs: [({ u, e }) => collide(5, u, 9, 0, e).vB] },
];

const CASES = [
  // warm-up
  { q: 'Particle A, of mass 5 kilograms, moves right at 3', keys: [collide(5, 3, 1, 0, 0.6).vB], wrongs: [0.6 * 3, collide(5, 3, 1, 0, -0.6).vB] },
  { q: 'fixed wall at right angles at 8', keys: [0.35 * 8], wrongs: [8 - 0.35 * 8] },
  // lesson 1
  { q: 'masses 2 kilograms, 4 kilograms and 1 kilogram', keys: [q11.columns[2][2]], wrongs: [collide(4, 9, 1, 0, 0.5).vB] },
  { q: 'masses 1 kilogram, 4 kilograms and 1 kilogram', keys: [q13.columns[2][1]], wrongs: [q13Wrong] },
  { q: 'is ahead of it, moving right at 2', keys: [q14.columns[2][1]], wrongs: [-q14.columns[2][1]] },
  // lesson 2
  { q: 'A moves right at 2.5 metres per second. B, in front of A', keys: [2.5 - -1.5], wrongs: [2.5 - 1.5] },
  { q: 'masses 2 kilograms, 3 kilograms and 1 kilogram', keys: [q25.columns[2][2]], wrongs: [0.5 * q25.columns[1][1]] },
  // lesson 3
  { q: 'masses 3 kilograms, 1 kilogram and 5 kilograms', keys: [q31.columns[3][1]], wrongs: [collide(3, q31.columns[2][0], 1, 0, 0.6).vB] },
  { q: 'each of mass 0.5 kilograms', keys: [q32.events.length], wrongs: [1] },
  { q: 'of equal mass, 2 kilograms each', keys: [q33.columns[2][1]], wrongs: [collide(2, q33.columns[1][1], 2, 2, 0.6).vA] },
  // lesson 4
  { q: 'Particle B moves right at 5 metres per second and hits a fixed wall', keys: [-0.4 * 5], wrongs: [0.4 * 5, -5 / 0.4] },
  { q: 'Particle A, of mass 2 kilograms, moves right at 6', keys: [q42.columns[3][0]], wrongs: [collide(2, q42.columns[2][0], 1, -q42.columns[2][1], 0.5).vA] },
  { q: 'towards a fixed wall 2.4 metres away', keys: [q43.toMeet], wrongs: [q43.gap / (q43.back - 1)] },
  { q: 'towards a fixed wall 1.5 metres away', keys: [q44.fromWall], wrongs: [q44.back * (q44.gap / (q44.back - 0.5))] },
  // lesson 5
  { q: 'particle B, of mass 9m', keys: [0.375], wrongs: [0.1] },
  { q: 'particle B, of mass 8m', keys: [0.2], wrongs: [0.125] },
  { q: 'masses 25m, 10m and 4m', keys: [0.4], wrongs: [1.4] },
  // lesson 6
  { q: 'height of 10 metres onto', keys: [0.7 ** 2 * 10], wrongs: [0.7 * 10] },
  { q: 'height of 5 metres', keys: [5 * 0.36 ** 2], wrongs: [5 * 0.36] },
  { q: 'height of 7.2 metres', keys: [bounceDistance(7.2, 1 / 3)], wrongs: [7.2 + (7.2 / 9) / (1 - 1 / 9)] },
  { q: 'height of 1.6 metres', keys: [bounceTime(1.6, 0.75)], sig: true, wrongs: [threeSignificantFigures(Math.sqrt(3.2 / G) * (1 + 0.75 ** 2) / (1 - 0.75 ** 2))] },
  // flip it
  { q: 'particle B, of mass 6m', keys: [0.25], wrongs: [0.4] },
  { q: 'collide again 3 seconds after', keys: [4], wrongs: [9] },
  { q: 'height of 3.2 metres', keys: [Math.sqrt(0.8 / 3.2)], wrongs: [0.8 / 3.2] },
  { q: 'total distance of 10 metres', keys: [10 / (bounceDistance(1, 0.5))], wrongs: [10 * (1 - 0.25)] },
  // mixed review
  { q: 'each of mass 1 kilogram', keys: [mixed1.last[2]], wrongs: [0.2 * 7.2] },
  { q: 'masses 3 kilograms and 2 kilograms, lie on a smooth floor', keys: [mixed2.columns[3][0]], wrongs: [-mixed2.columns[3][0]] },
  { q: 'height of 3.6 metres', keys: [bounceTime(3.6, 0.4)], sig: true, wrongs: [threeSignificantFigures(Math.sqrt(7.2 / G))] },
  { q: 'Find the kinetic energy lost when B hits the wall', keys: [kinetic([1, mixed4.columns[1][1]]) - kinetic([1, mixed4.columns[2][1]])], wrongs: [0.5 * (mixed4.columns[1][1] + mixed4.columns[2][1]) ** 2] },
  // exam
  { q: '[2 marks] How many collisions', keys: [exam1.events.length], wrongs: [4] },
  { q: 'immediately after it hits the right wall', keys: [0.5 * 10], wrongs: [10 / 0.5] },
  { q: 'until it hits the left wall again', keys: [5 / 10 + 5 / 5], wrongs: [5 / 10 + 5 / 10] },
  { q: 'third impact with a wall', keys: [5 / 10 + 5 / 5 + 5 / 2.5], wrongs: [5 / 10 + 5 / 5 + 5 / 5] },
  { q: 'kinetic energy lost in the first two impacts', keys: [kinetic([0.4, 10]) - kinetic([0.4, 2.5])], wrongs: [kinetic([0.4, 10]) - kinetic([0.4, 5])] },
  { q: 'as it first hits the floor', keys: [Math.sqrt(2.8 ** 2 + 2 * G * 2.1)], sig: true, wrongs: [threeSignificantFigures(dropSpeed(2.1))] },
  { q: 'reaches after the first bounce', keys: [(0.6 * 7) ** 2 / (2 * G)], sig: true, wrongs: [threeSignificantFigures(49 / (2 * G))] },
  { q: 'hits the floor for the second time', keys: [(7 - 2.8) / G + (2 * 0.6 * 7) / G], sig: true, wrongs: [threeSignificantFigures(Math.sqrt((2 * 2.1) / G) + (2 * 0.6 * dropSpeed(2.1)) / G)] },
  { q: 'reaches after the second bounce', keys: [0.36 * 0.36 * 49 / (2 * G)], sig: true, wrongs: [threeSignificantFigures(0.6 * 0.36 * 49 / (2 * G))] },
  { q: '[3 marks] A and B collide again', keys: [0.75], wrongs: [0.4] },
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

/** Reads a letter answer such as u(5-9e)/14 or 0.75u into a function of u, e and m (implicit products allowed). */
function evaluateLetters(text, values) {
  const js = text.replace(/(\d|\))(?=[a-z(])|([a-z])(?=[a-z(\d])/g, '$1$2*');
  return Function('u', 'e', 'm', `return (${js});`)(values.u, values.e, values.m);
}

for (const testCase of LETTER_CASES) {
  test(`every written form of the letter answer is right, and the wrong one is wrong: ${testCase.q}`, () => {
    const question = typed.find((q) => q.text.includes(testCase.q));
    assert.ok(question.keys.length >= 2, 'several written forms are accepted');
    for (const values of [{ u: 3, e: 0.3, m: 2 }, { u: 7.5, e: 0.8, m: 0.4 }, { u: 2, e: 0.55, m: 5 }]) {
      for (const key of question.keys) assert.ok(Math.abs(evaluateLetters(key, values) - testCase.formula(values)) < 1e-9, `${key} at ${JSON.stringify(values)}`);
      assert.equal(question.wrongs.length, testCase.wrongs.length);
      question.wrongs.forEach((wrong, i) => {
        assert.ok(Math.abs(evaluateLetters(wrong, values) - testCase.wrongs[i](values)) < 1e-9, `wrong ${wrong}`);
        assert.ok(Math.abs(evaluateLetters(wrong, values) - testCase.formula(values)) > 1e-6, `wrong ${wrong} equals the key`);
      });
    }
  });
}

test('the collisions behind the questions are all possible, and the chains end as the solutions say', () => {
  // the solutions' "no further collision" and counts
  assert.deepEqual(q32.events, ['AB', 'BC']);
  assert.deepEqual(exam1.events, ['AB', 'BC', 'AB']);
  assert.deepEqual(mixed1.events, ['AB', 'BC', 'AB']);
  sameColumns([mixed1.last], [[3.648, 4.032, 4.32]], 'mixed 1');
  assert.equal(q31.events.slice(0, 3).join(','), 'AB,BC,AB');
  assert.ok(q25.columns[2][0] < q25.columns[2][1], 'A does not catch B in the 2, 3, 1 kg question');
  // the exam question 1 fractions
  assert.deepEqual(exam1.columns.map((column) => column.map((v) => v * 64)), [[64, 0, 0], [16, 48, 0], [16, 12, 36], [13, 15, 36]]);
  // the other check questions' collisions (each pair once, checked when made)
  checkedCollide('warm-up', 5, 3, 1, 0, 0.6);
  checkedCollide('mixed KE', 2, 3, 1, 0, 0.5);
  assert.ok(checkedCollisions.length > 30);
});

// ---- the faded examples ---------------------------------------------------------------------------------------
test('every faded blank is recomputed', () => {
  const fadedBlanks = [...page.matchAll(/<div class="worked faded">([\s\S]*?)<\/details>/g)].map((m) => [...m[1].matchAll(/<span class="blank" data-answers="([^"]*)"/g)].map((b) => b[1]));
  const faded1 = runChain('faded 1', [3, 1, 1], [4, 0, 0], [0.5, 0.6]).columns;
  const faded2 = runChain('faded 2', [2, 3, 1], [2.4, -0.6, 1.5], [0.5, 0.5]).columns;
  const faded3 = runChain('faded 3', [4, 1, 2], [3, 0, 0], [0.5, 0.5]).columns;
  const first4 = collide(0.2, 8, 0.2, 0, 0.5);
  const meet4 = meetAfterWall(first4.vA, first4.vB, 1.2, 0.5);
  assert.deepEqual(fadedBlanks, [
    [faded1[1][0], faded1[1][1], faded1[2][1], faded1[2][2]].map(exactText),
    [2.4 - -0.6, -0.6 - 1.5, faded2[1][0], faded2[1][1]].map(exactText),
    [faded3[1][0], faded3[1][1], faded3[2][1], faded3[2][2]].map(exactText),
    [first4.vA, first4.vB, meet4.toWall, meet4.gap, first4.vA + meet4.back, meet4.toMeet].map(exactText),
    ['9', '6', exactText(3 / 6)],
    [0.25, 0.25 * 1.2, 0.25 * 0.3, bounceDistance(1.2, 0.5)].map(exactText),
    [exactText(1 + 0.6 * 5), exactText(1 / (2 / 5))],
  ]);
});

// ---- the numbers in the teaching text ----------------------------------------------------------------------------
test('the numbers printed in the examples are the recomputed ones', () => {
  const printed = [
    -0.5 * 4.2, 0.4 * (0.6 + 2.1), 2 * 1.08,
    0.5 * 3.5, 2 * 2.5 - 1, 2.5 + 4 * 1.5, 0.25 * 6,
    0.6 * 4.5, 0.6 * 3, 2 * 1.4 + 3.2,
    3 - 0.75, 2.25 / 3, 0.75 + 0.75,
    0.36 * 2, 0.36 * 0.72, 0.36 * 0.2592, 1.44 / 0.64, 2 + 2.25,
  ];
  for (const value of printed) assert.ok(page.includes(exactText(value)), `${exactText(value)} is printed on the page`);
  // the lesson 1 example first, in its own words
  assert.match(page, /\{m:v_A=2\} and \{m:v_B=6\}/);
  assert.match(page, /\{m:v_B=0\} and \{m:v_C=3\}/);
  assert.match(page, /\{m:v_A=0\.5\} and \{m:v_B=1\.5\}/);
});

// ---- mark schemes, the page's claims, the figures ----------------------------------------------------------------
test('every exam part has one mark-scheme line per mark', () => {
  const marked = questions.filter((q) => /data-marks="\d+"/.test(q.opening));
  assert.equal(marked.length, 15);
  for (const q of marked) assert.equal(q.markscheme.length, Number(/data-marks="(\d+)"/.exec(q.opening)[1]), q.text.slice(0, 50));
  assert.equal(marked.reduce((sum, q) => sum + Number(/data-marks="(\d+)"/.exec(q.opening)[1]), 0), 38);
  for (const [heading, marks] of [['Question 1', 11], ['Question 2', 10], ['Question 3', 9], ['Question 4', 8]]) assert.match(page, new RegExp(`<h3>${heading} \\(${marks} marks\\)</h3>`));
});

test('every multiple-choice question has one right option, a reason on each wrong one, and a ladder', () => {
  const multipleChoice = questions.filter((q) => /data-type="mc"/.test(q.opening));
  assert.equal(multipleChoice.length, 16);
  for (const q of multipleChoice) {
    assert.equal([...q.block.matchAll(/<li data-correct>/g)].length, 1, q.text.slice(0, 50));
    assert.ok([...q.block.matchAll(/<li data-why="/g)].length >= 2, q.text.slice(0, 50));
    assert.match(q.block, /<ol class="ladder">/);
  }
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

test('the figures are drawn from the numbers the page states', () => {
  for (const name of Object.keys(FIGURES)) assert.ok(page.includes(`{fig:${name}}`), `${name} is on the page`);
  const chain = FIGURES['successive-collisions-chain']();
  assert.match(chain, /data-rows="stage-1,stage-2,stage-3"/);
  for (const [of, row, velocity] of [['A', 1, '8'], ['A', 2, '2'], ['B', 2, '6'], ['A', 3, '2'], ['C', 3, '3']]) {
    assert.match(chain, new RegExp(`data-of="${of}" data-row="stage-${row}" data-velocity="${velocity} m s\\^-1" data-direction="right"`), `${of} at stage ${row}`);
  }
  assert.match(chain, /data-at-rest="B" data-row="stage-3"/);
  const three = FIGURES['successive-collisions-three']();
  assert.match(three, /data-of="C" data-row="stage-1" data-velocity="3 m s\^-1" data-direction="left"/);
  assert.match(three, /data-of="B" data-row="stage-3" data-velocity="0.5 m s\^-1" data-direction="right"/);
  const wall = FIGURES['successive-collisions-wall']();
  assert.match(wall, /data-wall="right"/);
  assert.match(wall, /data-of="B" data-row="stage-3" data-velocity="2.1 m s\^-1" data-direction="left"/);
  assert.match(wall, /data-of="A" data-row="stage-4" data-velocity="1.92 m s\^-1" data-direction="left"/);
  const meeting = FIGURES['successive-collisions-meeting']();
  assert.match(meeting, /data-body="A" data-at="0.75"/);
  assert.match(meeting, /data-body="B" data-at="3"/);
  const catchUp = FIGURES['successive-collisions-catch-up']();
  assert.match(catchUp, /data-force="2 m s\^-1" data-direction="right" data-kind="velocity" data-of="A"/);
  assert.doesNotMatch(catchUp, /data-of="B"/, 'B is at rest: no arrow');
  // the chain figure comes before the Key idea, and the table before the figure (step (a): a table, numbers first)
  assert.ok(page.indexOf('<caption>The velocity table for the chain') < page.indexOf('{fig:successive-collisions-chain}'));
});

test('the page carries out the scaffolding plan: numbers before letters, a "no further collision" example, a wall, both faded with a wall', () => {
  const lesson = (n) => fullPage.indexOf(`<h2>${n}. `);
  assert.ok(fullPage.indexOf('{m:frac(u(1-3e), 4)}') > lesson(5), 'letters only from lesson 5');
  assert.ok(!fullPage.slice(0, lesson(5)).includes('{m:e<'), 'no inequality in e before lesson 5');
  assert.match(fullPage, /<h3>Worked example: no further collision<\/h3>/);
  assert.equal([...page.matchAll(/<div class="worked faded">/g)].length, 7);
  assert.match(fullPage.slice(lesson(4), lesson(5)), /<div class="worked faded">[\s\S]*fixed smooth wall/);
  assert.match(fullPage, /<b>Each collision on its own\.<\/b>/);
  assert.match(fullPage, /&ldquo;Why it works&rdquo; \(&ldquo;Each collision on its own&rdquo;\)/);
  assert.equal([...page.matchAll(/class="key just-enough"/g)].length, 1);
  assert.match(fullPage, /<b>Just enough of the sum to infinity\.<\/b>[\s\S]*?href="\.\.\/a-level\/series-geometric\.html"/);
  assert.ok(fullPage.indexOf('class="key just-enough"') > lesson(6), 'the box is in lesson 6, the only lesson that uses it');
});

test('the page keeps the course rules: A, B and C only, a stated positive direction, the typing sample not a key', () => {
  assert.doesNotMatch(page, /particle [PQ]\b|Particle [PQ]\b|\{m:[PQ]\}/);
  assert.doesNotMatch(page.replace(/<[^>]+>/g, ' '), /\bbook\b|centrifugal/i);
  const sample = /as in (-?\d+(?:\.\d+)?), and a letter answer as in ([^.]+)\./.exec(TOPIC_EXTRAS.facts.accuracyNotes);
  assert.ok(sample, 'the accuracy note shows how to type a number and a letter answer');
  assert.ok(!typed.some((q) => q.keys.some((key) => key === sample[1] || key === sample[2])), 'the samples are not answers');
  for (const q of typed) {
    if (/right|left|positive|direction/i.test(q.text) || q.keys.every((key) => !(Number(key) < 0))) continue;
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
