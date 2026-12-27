// The Simple harmonic motion on springs and strings page (src/pages/courses/further-mechanics/oscillating-springs.html):
// every answer key, every wrong-answer value and every faded blank is recomputed here from the numbers in its question,
// by the closed forms the page teaches, and the main ones are checked again by a step-by-step numerical solution of
// Newton's second law with the real forces (the weight and Hooke's law, a string that pulls only while stretched), so a
// slip in a formula here cannot agree with a slip on the page. A key to 3 significant figures must not sit near a
// rounding edge: its fourth significant figure is at least 0.05 away from a 5. The figures are read back from their data.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { FIGURES, TWO_SPRINGS, TABLE_STRINGS, VERTICAL_STRINGS, SLACK_EXAMPLE, TIME_TO_SLACK, SPEED_AT_SLACK, TIME_SLACK, SHM_STAGE, SLACK_STAGE, SLACK_ANGLE, RELEASED_BELOW, SLACK_OR_TAUT } from '../src/book/fmech/figures/oscillating-springs.mjs';
import { TOPIC_EXTRAS } from '../src/book/fmech/topics/oscillating-springs.mjs';
import { GLOSSARY_ENTRIES } from '../src/book/fmech/glossary/oscillating-springs.mjs';
import { withoutPushIt } from './support/further-push-it.mjs';

const fullPage = readFileSync(join(import.meta.dirname, '..', 'src', 'pages', 'courses', 'further-mechanics', 'oscillating-springs.html'), 'utf8');
const page = withoutPushIt(fullPage); // the optional "Push it!" questions are checked in fmech-push-it.test.mjs

const G = 9.8;
const exactText = (value) => String(Number(value.toFixed(9)));
/** a key to 3 significant figures, keeping its zeros (0.0800, 7.00) */
const sf3 = (value) => { const text = value.toPrecision(3); return text.includes('e') ? String(Number(text)) : text; };
const { acos, sin, sqrt, PI } = Math;
const DEGREE = PI / 180;
const period = (omegaSquared) => (2 * PI) / sqrt(omegaSquared);

// ---- a numerical model sharing nothing with the closed forms ------------------------------------------------------
/**
 * A particle of mass m hanging from a fixed point on a spring or string of stiffness k, y metres below the natural-length
 * point (downwards positive), moving under its weight and the tension. A string pulls only while y > 0; a spring pushes
 * when y < 0 too. Runge-Kutta from (y0, v0); stops at `until(state)` or after `maxTime`.
 */
function hang({ m, k, kind = 'string', y0, v0 = 0, until, maxTime = 5, h = 1e-5 }) {
  const acceleration = (y) => G - ((kind === 'spring' || y > 0) ? (k * y) / m : 0);
  let [t, y, v] = [0, y0, v0];
  const f = ([p, q]) => [q, acceleration(p)];
  while (t < maxTime) {
    const k1 = f([y, v]); const k2 = f([y + (h * k1[0]) / 2, v + (h * k1[1]) / 2]);
    const k3 = f([y + (h * k2[0]) / 2, v + (h * k2[1]) / 2]); const k4 = f([y + h * k3[0], v + h * k3[1]]);
    const next = { t: t + h, y: y + (h * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0])) / 6, v: v + (h * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1])) / 6 };
    if (until({ t, y, v }, next)) {
      // refine by linear interpolation on the crossing quantity
      return { t: next.t, y: next.y, v: next.v, previous: { t, y, v } };
    }
    [t, y, v] = [next.t, next.y, next.v];
  }
  throw new Error('no crossing');
}
/** The time and velocity when a hanging string first reaches its natural length on the way up. */
const slackPoint = (m, k, y0) => hang({ m, k, y0, until: (now, next) => now.y > 0 && next.y <= 0 });
/** The time until the particle is back at its lowest point (velocity turns from up to down a second time... first turn). */
const cycleTime = (m, k, y0) => {
  let turns = 0;
  return hang({ m, k, y0, v0: 0, until: (now, next) => { if (now.v > 0 && next.v <= 0) turns += 1; return turns === 1 && now.v > 0 && next.v <= 0; } }).t;
};
/** The greatest speed of a spring-mass motion from rest, found numerically (the speed as it passes equilibrium). */
const speedAtEquilibrium = (m, k, y0, kind = 'spring') => Math.abs(hang({ m, k, kind, y0, until: (now, next) => (now.y - (m * G) / k) * (next.y - (m * G) / k) <= 0 && now.t > 0 }).v);
const near = (a, b, what, tolerance = 1e-6) => assert.ok(Math.abs(a - b) < tolerance * Math.max(1, Math.abs(b)), `${what}: ${a} against ${b}`);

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

// exam question 2: m 0.5, string natural length 0.4, modulus 28 (k 70), released from extension 0.24
const E2 = { m: 0.5, k: 28 / 0.4, release: 0.24 };
E2.e = (E2.m * G) / E2.k; E2.a = E2.release - E2.e; E2.w = sqrt(E2.k / E2.m);
E2.v = E2.w * sqrt(E2.a ** 2 - E2.e ** 2); E2.t = acos(-E2.e / E2.a) / E2.w; E2.cycle = 2 * E2.t + (2 * E2.v) / G;
// lesson 7's check set: m 0.25, k 9, released 0.45 below equilibrium
const L7 = { m: 0.25, k: 9, a: 0.45 };
L7.e = (L7.m * G) / L7.k; L7.w = sqrt(L7.k / L7.m); L7.v = L7.w * sqrt(L7.a ** 2 - L7.e ** 2);

const CASES = [
  // warm-up
  { q: 'natural length 0.8 metres and modulus of elasticity 36', key: (36 * 0.2) / 0.8, wrongs: [36 * 0.2] },
  { q: '-20.25x', key: period(20.25), sig: true, wrongs: [sf3((2 * PI) / 20.25)] },
  { q: 'amplitude 0.24 metres', key: 0.24 * 5, wrongs: [0.24 * 25] },
  { q: 'mass 0.9 kilograms hangs at rest on a spring of stiffness 60', key: (0.9 * G) / 60, sig: true, wrongs: [0.9 / 60] },
  { q: 'amplitude 0.5 metres and omega=2.4', key: 2.4 * sqrt(0.25 - 0.16), wrongs: [2.4 * 0.1] },
  // lesson 1
  { q: 'mass 0.2 kilograms on a smooth horizontal table is attached to a spring of stiffness 45', key: sqrt(45 / 0.2), wrongs: [45 / 0.2] },
  { q: 'mass 2 kilograms', key: period(60 / (2 * 0.5)), sig: true, wrongs: [sf3((2 * PI) / 60)] },
  { q: 'mass 0.3 kilograms on a smooth table', key: (30 * 0.08) / 0.3, wrongs: [30 * 0.08] },
  // lesson 2
  { q: 'mass 0.4 kilograms on a smooth table is attached to a spring of natural length 0.5', key: 18 / 0.5 / 0.4, wrongs: [18 / 0.4, 18 / 0.5] },
  { q: 'mass 0.75 kilograms on a smooth table', key: period(21 / 0.75), sig: true, wrongs: [sf3((2 * PI) / 28)] },
  // lesson 3
  { q: 'mass 0.7 kilograms', key: (0.7 * G) / 50, sig: true, wrongs: [0.7 / 50] },
  { q: 'mass 0.45 kilograms hangs from a fixed point', key: period(40 / (0.45 * 0.8)), sig: true, numeric: 4 * hang({ m: 0.45, k: 50, kind: 'spring', y0: 0.2, until: (now, next) => now.t > 0 && (now.y - 0.45 * G / 50) * (next.y - 0.45 * G / 50) <= 0 }).t, wrongs: [sf3(period(40 / 0.45))] },
  { q: '4.9-35y', key: 4.9 / 35, wrongs: [sf3(35 / 4.9)] },
  { q: 'inclined at 20 degrees', key: sqrt(24 / 0.5), sig: true, wrongs: [sf3(sqrt((24 / 0.5) * sin(20 * DEGREE)))] },
  // lesson 4
  { q: 'mass 0.3 kilograms hangs on a spring of stiffness 70', key: 0.12 - (0.3 * G) / 70, sig: true, wrongs: [0.12] },
  { q: 'mass 1.5 kilograms', key: 0.9 / sqrt(54 / 1.5), wrongs: [0.9 * 6] },
  { q: 'passes the point 0.05 metres', key: sqrt(0.05 ** 2 + 0.72 ** 2 / 36), wrongs: [0.05 + 0.72 / 6] },
  { q: 'mass 0.8 kilograms hangs on a spring of natural length 0.5', key: 0.06 * sqrt(40 / (0.8 * 0.5)), numeric: speedAtEquilibrium(0.8, 80, (0.8 * G) / 80 + 0.06), wrongs: [0.06 * 100] },
  // lesson 5
  { q: 'stiffness 45 and 35', key: sqrt((45 + 35) / 0.2), wrongs: [sf3(sqrt((45 - 35) / 0.2))] },
  { q: 'Find the period of small oscillations along the line of the strings', key: period(40 / 0.25), sig: true, wrongs: [sf3(period(20 / 0.25))] },
  { q: 'What is the greatest amplitude', key: (1.75 - 1.3) / 2, wrongs: [0.65] },
  // lesson 6
  { q: 'mass 0.6 kilograms hangs on an elastic string of stiffness 42', key: 0.25 - (0.6 * G) / 42, sig: true, wrongs: [0.25] },
  { q: 'mass 0.45 kilograms hangs on an elastic string', key: (0.45 * G) / 35, sig: true, wrongs: [sf3((2 * 0.45 * G) / 35)] },
  { q: 'stiffness 245', key: sqrt(245 / 0.8) * ((0.8 * G) / 245), sig: true, wrongs: [(0.8 * G) / 245] },
  // lesson 7
  { q: 'Find the time, in seconds, until the string goes slack', key: acos(-L7.e / L7.a) / L7.w, sig: true, numeric: slackPoint(L7.m, L7.k, L7.e + L7.a).t, wrongs: [sf3(acos(L7.e / L7.a) / L7.w)] },
  { q: 'as the string goes slack', key: L7.v, sig: true, numeric: Math.abs(slackPoint(L7.m, L7.k, L7.e + L7.a).v), wrongs: [L7.w * L7.a] },
  { q: 'how long, in seconds, the string stays slack', key: (2 * L7.v) / G, sig: true, wrongs: [sf3(L7.v / G)] /* the rounded speed 2.15 gives the same 3 s.f. */ },
  // lesson 8
  { q: '1.6 metres long', key: 2 * PI * sqrt(1.6 / G), sig: true, wrongs: [sf3(2 * PI * sqrt(G / 1.6))] },
  { q: 'period of 3 seconds', key: G * (3 / (2 * PI)) ** 2, sig: true, wrongs: [sf3((G * 3) / (2 * PI))] },
  { q: '0.7 metres long', key: (0.5 * G) / 0.7, sig: true, wrongs: [sf3((0.5 * 0.7) / G)] },
  // flip it
  { q: 'period of 0.9 seconds', key: 0.3 * 0.5 * ((2 * PI) / 0.9) ** 2, sig: true, wrongs: [sf3(0.3 * ((2 * PI) / 0.9) ** 2)] },
  { q: 'mass 0.75 kilograms hangs on an elastic string', key: (2 * 0.75 * G) / 30, sig: true, wrongs: [(0.75 * G) / 30] },
  { q: '3 complete oscillations every 2 seconds', key: 0.5 * (3 * PI) ** 2, sig: true, wrongs: [sf3(0.5 * 1.5 ** 2)] },
  { q: '0.7 metres per second', key: (2 * PI) / (G / 0.7), sig: true, wrongs: [G / 0.7] },
  // mixed review
  { q: 'mass 0.9 kilograms hangs on a spring of stiffness 50', key: period(50 / 0.9), sig: true, wrongs: [sf3((2 * PI) / (50 / 0.9))] },
  { q: 'mass 0.625 kilograms', key: 0.15 * (16 / (0.625 * 0.4)), wrongs: [0.15 * 8] },
  { q: 'stiffness 32.4', key: 0.6 / sqrt(32.4 / 0.4), sig: true, wrongs: [0.6 * 9] },
  { q: 'first passes its equilibrium position', key: period(44) / 4, sig: true, numeric: hang({ m: 0.5, kind: 'spring', k: 22, y0: (0.5 * G) / 22 + 0.1, until: (now, next) => (now.y - (0.5 * G) / 22) * (next.y - (0.5 * G) / 22) <= 0 && now.t > 0 }).t, wrongs: [sf3(period(44) / 2)] },
  // exam
  { q: 'Find the extension of the spring in equilibrium', key: (0.4 * G * 0.8) / 39.2, sig: true, wrongs: [(0.4 * G) / 39.2] },
  { q: 'Find the period of the motion, in seconds', key: period(39.2 / (0.4 * 0.8)), sig: true, wrongs: [sf3((2 * PI) / 122.5)] },
  { q: 'Find the greatest speed of the particle', key: 0.05 * sqrt(122.5), sig: true, numeric: speedAtEquilibrium(0.4, 49, 0.08 + 0.05), wrongs: [sf3(0.13 * sqrt(122.5))] },
  { q: 'when the string goes slack, in metres per second', key: E2.v, sig: true, numeric: Math.abs(slackPoint(E2.m, E2.k, E2.release).v), wrongs: [sf3(E2.a * E2.w)] },
  { q: 'from release until the string goes slack', key: E2.t, sig: true, numeric: slackPoint(E2.m, E2.k, E2.release).t, wrongs: [sf3(acos(E2.e / E2.a) / E2.w)] },
  { q: 'one complete cycle', key: E2.cycle, sig: true, numeric: cycleTime(E2.m, E2.k, E2.release), wrongs: [sf3(2 * PI / E2.w)] },
  { q: 'when the particle rests in equilibrium', key: (0.8 * G * 0.28) / 44, sig: true, wrongs: [sf3((0.8 * G) / 44)] },
  { q: 'released from rest 0.12 metres down the slope', key: 0.12 * sqrt(55), sig: true, wrongs: [0.12 * 55] },
  { q: 'distance of the particle from the left-hand point', key: 0.6 + 0.4, wrongs: [2.1 / 2] },
  { q: 'Find the time for one complete oscillation', key: period(150), sig: true, wrongs: [sf3(period(75))] },
  { q: 'stay taut throughout the motion', key: 0.2, wrongs: [0.4] },
];

const findQuestion = (testCase) => typed.find((q) => q.text.includes(testCase.q));

test('every typed-answer question on the page has a recomputed case', () => {
  assert.equal(CASES.length, typed.length, `${typed.length} typed questions on the page`);
  for (const testCase of CASES) {
    assert.equal(typed.filter((q) => q.text.includes(testCase.q)).length, 1, `"${testCase.q}"`);
  }
  assert.equal(new Set(CASES.map(findQuestion)).size, CASES.length, 'each case finds its own question');
});

for (const testCase of CASES) {
  test(`key and wrong answers of: ${testCase.q.slice(0, 70)}`, () => {
    const question = findQuestion(testCase);
    const key = testCase.sig ? sf3(testCase.key) : exactText(testCase.key);
    assert.deepEqual(question.keys, [key], 'the key');
    if (testCase.sig) {
      assert.match(question.text, /to 3 significant figures/, 'a rounded key is asked to 3 significant figures');
      const digits = Math.abs(testCase.key) / 10 ** (Math.floor(Math.log10(Math.abs(testCase.key))) - 2);
      const fraction = digits - Math.floor(digits);
      assert.ok(Math.abs(fraction - 0.5) > 0.05, `not near a rounding edge (${fraction.toFixed(3)})`);
    }
    if (testCase.numeric !== undefined) near(testCase.numeric, testCase.key, 'the numerical route', 2e-4);
    const wrongs = testCase.wrongs.map((w) => (typeof w === 'string' ? w : exactText(w)));
    assert.deepEqual(question.wrongs, wrongs, 'the wrong-answer values');
    for (const wrong of wrongs) assert.ok(!question.keys.includes(wrong), `wrong ${wrong} is also a key`);
    if (question.markscheme.length > 0) assert.ok(question.markscheme.at(-1).includes(key), 'the last mark names the answer');
  });
}

test('exam question 2(d) gives the same answer from the rounded answers of (b) and (c)', () => {
  assert.equal(sf3(2 * Number(sf3(E2.t)) + (2 * Number(sf3(E2.v))) / G), sf3(E2.cycle));
  assert.ok(E2.a > E2.e, 'the string does go slack');
});

test('every faded blank is recomputed', () => {
  const blanks = [...page.matchAll(/<div class="worked faded">([\s\S]*?)<\/details>/g)].map((m) => [...m[1].matchAll(/<span class="blank" data-answers="([^"]*)"/g)].map((b) => b[1]));
  const fadedSlack = { w: 5, e: 0.392, a: 0.5 };
  const fadedSlackSpeedSquared = fadedSlack.w ** 2 * (fadedSlack.a ** 2 - fadedSlack.e ** 2);
  assert.deepEqual(blanks, [
    [exactText(32 / 0.5), exactText(sqrt(32 / 0.5))],
    [exactText(24.3 / 0.9), exactText(27 / 0.6)],
    [sf3((0.32 * G) / 40), exactText(40 / 0.32)],
    [sf3((1 * G * 0.6) / 65), exactText(26 / 0.4 / 1)],
    [sf3((0.25 * G) / 50), sf3(0.15 - (0.25 * G) / 50)],
    [exactText(24 + 36), exactText(sqrt(60 / 2.4))],
    [sf3((0.2 * G) / 28), sf3(0.16 - (0.2 * G) / 28)],
    [sf3(acos(-fadedSlack.e / fadedSlack.a) / fadedSlack.w), sf3(fadedSlackSpeedSquared / (2 * G))],
    [exactText(G / 0.4), sf3(2 * PI * sqrt(0.4 / G))],
    [sf3((2 * PI) / 1.5), sf3(0.6 * ((2 * PI) / 1.5) ** 2)],
  ]);
  near(fadedSlackSpeedSquared, 2.4084, 'the faded v squared', 1e-6);
  // a blank using a rounded earlier blank gives the same answer
  assert.equal(sf3(0.6 * Number(sf3((2 * PI) / 1.5)) ** 2), sf3(0.6 * ((2 * PI) / 1.5) ** 2));
  // the faded slack example is a real string: mass 0.5, stiffness 12.5 gives omega 5 and e 0.392
  near((0.5 * G) / 12.5, 0.392, 'e of the faded slack example');
  near(slackPoint(0.5, 12.5, 0.392 + 0.5).t, acos(-0.784) / 5, 'faded: time to slack, numerically', 2e-4);
});

test('the worked examples are right, and checked numerically where the forces are real', () => {
  // lesson 1
  near(period(25 / 0.4), 0.79477, 'example first', 1e-5);
  near(sqrt(62.5), 7.9057, 'example first omega', 1e-5);
  near(period(15 / 0.6 / 0.25), 0.62832, 'the table', 1e-5);
  // lesson 2
  near(period(48 / 1.2 / 0.8), 0.88858, 'full answer', 1e-5);
  // lesson 3
  near((0.5 * G) / 49, 0.1, 'example first e');
  near((0.4 * G) / (14.7 / 0.6), 0.16, 'below a support e');
  near(period(24.5 / 0.4), 0.80284, 'below a support period', 1e-5);
  near(4 * hang({ m: 0.4, k: 24.5, kind: 'spring', y0: 0.3, until: (now, next) => now.t > 0 && (now.y - 0.16) * (next.y - 0.16) <= 0 }).t, 0.80284, 'below a support, numerically', 2e-4);
  near((0.5 * G * 0.5) / 20, 0.1225, 'slope e');
  near(period(40), 0.99346, 'slope period', 1e-5);
  near((0.6 * G) / 36, 0.16333, 'Zara: the centre', 1e-4);
  // lesson 4
  near((0.25 * G) / 28, 0.0875, 'released: e');
  near((0.25 - 0.0875) * sqrt(112), 1.71974, 'released: greatest speed', 1e-5);
  near(speedAtEquilibrium(0.25, 28, 0.25), 1.71974, 'released: greatest speed, numerically', 2e-4);
  near((0.5 * G) / 72 + 1.2 / 12, 0.168056, 'struck: greatest extension', 1e-5);
  near(sqrt(0.12 ** 2 + 0.8 ** 2 / 25), 0.2, 'neither');
  // lesson 5
  near(period(30 / 0.9), 1.08828, 'two strings', 1e-5);
  near(30 * 0.4425, 20 * 0.3575 + 0.625 * G, 'one above and one below: equilibrium');
  near(0.4425 + 0.3575, 0.8, 'one above and one below: lengths');
  // lesson 6
  near((0.3 * G) / 21, 0.14, 'taut all the time: e');
  near(21 * (0.14 - 0.1), 0.84, 'least tension');
  near(((0.3 * G) / 30) * 10, 0.98, 'greatest speed it can be given');
  // lesson 7, from the figure module's numbers and again numerically from the real string
  const { omega, equilibriumExtension, amplitude } = SLACK_EXAMPLE;
  near((0.3 * G) / (8.82 / 0.6), equilibriumExtension, 'e is 0.2');
  near(sqrt(8.82 / 0.6 / 0.3), omega, 'omega is 7');
  near(0.55 - 0.2, amplitude, 'amplitude 0.35');
  near(TIME_TO_SLACK, 0.311292, 'stage 1', 1e-5);
  near(SPEED_AT_SLACK, 2.010597, 'the speed', 1e-5);
  near(SPEED_AT_SLACK ** 2 / (2 * G), 0.20625, 'how far it rises');
  near(TIME_SLACK, 0.410326, 'stage 2', 1e-5);
  near(2 * TIME_TO_SLACK + TIME_SLACK, 1.03291, 'the cycle', 1e-5);
  near(slackPoint(0.3, 14.7, 0.55).t, TIME_TO_SLACK, 'stage 1, numerically', 2e-4);
  near(cycleTime(0.3, 14.7, 0.55), 1.03291, 'the cycle, numerically', 2e-4);
  // lesson 8
  near(2 * PI * sqrt(0.9 / G), 1.90409, 'pendulum example', 1e-5);
  near(sin(0.1), 0.0998, 'sin 0.1', 1e-3);
  near(2 * PI * sqrt(1.2 / G), 2.19866, 'pendulum 1.2', 1e-5);
  near(G / PI ** 2, 0.992948, 'the 2 second pendulum', 1e-5);
  // flip it
  near(0.5 * 0.6 * ((2 * PI) / 0.8) ** 2, 18.5055, 'modulus from the period', 1e-5);
  near((2 * 0.45 * G) / 49, 0.18, 'only just taut');
  // spot the mistake
  assert.equal(20 + 45, 65, 'Nia: the two stiffnesses add');
  near((0.5 * G) / 40, 0.1225, 'Omar: e');
  // lesson 7 check set: the three rounding routes agree, none near an edge
  assert.equal(sf3((2 * Number(sf3(L7.v))) / G), sf3((2 * L7.v) / G));
  // exam
  near(acos(-7 / 17), 1.99520, 'exam 2(c) angle', 1e-5);
  near(E2.cycle, 0.711336, 'exam 2(d)', 1e-5);
  near(25 * 0.4, 50 * 0.2, 'exam 4: tensions balance');
});

test('the pictures of two springs or strings are drawn from the numbers lesson 5 works out', () => {
  const arrows = (name) => [...FIGURES[name]().matchAll(/data-force="([^"]+)" data-angle="(\d+)"/g)].map((match) => [match[1], Number(match[2])]);
  assert.deepEqual(TWO_SPRINGS.stiffnesses, [30, 50]);
  assert.deepEqual(arrows('oscillating-springs-two-springs'), [['30x', 180], ['50x', 180]], 'both forces point back towards O');
  near(TABLE_STRINGS.stiffness, 12 / 0.8, 'stiffness of each string on the table');
  near(2 * (TABLE_STRINGS.natural + TABLE_STRINGS.extension), 2.4, 'distance between the points on the table');
  assert.ok(TABLE_STRINGS.drawnAt < TABLE_STRINGS.extension, 'both strings are taut where the particle is drawn');
  assert.deepEqual(arrows('oscillating-springs-table-strings'), [['15(0.4 + x)', 180], ['15(0.4 - x)', 0]]);
  const { natural, extensions: [upper, lower], stiffnesses, weight } = VERTICAL_STRINGS;
  near(2 * natural + upper + lower, 2, 'ceiling to floor');
  near(weight, 0.625 * 9.8, 'weight');
  near(stiffnesses[0] * upper, stiffnesses[1] * lower + weight, 'the forces at O balance');
  assert.deepEqual(arrows('oscillating-springs-vertical-strings'), [['30e_1', 90], ['20e_2', 270], ['weight', 270]]);
});

test('the figures are drawn from the motion lesson 7 works out', () => {
  for (const name of Object.keys(FIGURES)) assert.ok(page.includes(`{fig:${name}}`), `${name} is on the page`);
  near(SHM_STAGE(TIME_TO_SLACK), -0.2, 'the taut stage ends at the natural length');
  near(SLACK_STAGE(TIME_TO_SLACK), -0.2, 'the slack stage starts there');
  near(SLACK_STAGE(TIME_TO_SLACK + TIME_SLACK), -0.2, 'and ends there');
  near(SLACK_STAGE(TIME_TO_SLACK + TIME_SLACK / 2), -0.2 - 0.20625, 'its top is 0.20625 above the natural length');
  for (const t of [0.05, 0.2, 0.3]) near(SHM_STAGE(t) + 0.2, hang({ m: 0.3, k: 14.7, y0: 0.55, until: (now) => now.t >= t - 1e-12 }).y, `taut at ${t}`, 1e-3);
  near(Math.cos(SLACK_ANGLE * DEGREE) * 0.35, -0.2, 'the slack point on the reference circle', 1e-3);
  const hanging = FIGURES['oscillating-springs-hanging']();
  assert.match(hanging, /data-extension="e \+ x"/);
  assert.match(hanging, /data-extension="e"/);
  assert.match(FIGURES['oscillating-springs-pendulum'](), /data-figure="forceDiagram"/);
});

test('every exam part has one mark-scheme line per mark, and the four questions total 35 marks', () => {
  const marked = questions.filter((q) => /data-marks="\d+"/.test(q.opening));
  for (const q of marked) assert.equal(q.markscheme.length, Number(/data-marks="(\d+)"/.exec(q.opening)[1]), q.text.slice(0, 50));
  assert.equal(marked.reduce((sum, q) => sum + Number(/data-marks="(\d+)"/.exec(q.opening)[1]), 0), 10 + 9 + 7 + 9);
  assert.equal((page.match(/<h3>Question \d \(\d+ marks\)<\/h3>/g) ?? []).length, 4);
  const exam = page.slice(page.indexOf('<section class="exam-section">'), page.indexOf('<h2>Modelling assumptions</h2>'));
  assert.doesNotMatch(exam, /pendulum/i, 'the MEI-only pendulum lesson feeds no exam question');
});

test('every multiple-choice question has one right option and a reason on each wrong one', () => {
  for (const q of questions.filter((question) => /data-type="mc"/.test(question.opening))) {
    assert.equal([...q.block.matchAll(/<li data-correct>/g)].length, 1, q.text.slice(0, 50));
    assert.ok([...q.block.matchAll(/<li data-why="/g)].length >= 2, q.text.slice(0, 50));
  }
});

test('the scaffolding plan is carried out in order', () => {
  const at = (text) => { const i = page.indexOf(text); assert.ok(i >= 0, text); return i; };
  // (a) horizontal first: the equation with nothing else
  assert.ok(at('<h2>1. A spring on a smooth table: the equation of motion</h2>') < at('{m:m frac(d^2x, dt^2)=-kx}. Nothing else acts'));
  // (b) what must be shown; quoting the formula is not a proof
  assert.ok(at('<h2>2. What &ldquo;show that it is simple harmonic&rdquo; means</h2>') < at('quoting it assumes the very thing'));
  // (c) the equilibrium extension with numbers, (d) the general position with e + x and the weight cancelling, (e) letters
  const lesson3 = page.slice(at('<h2>3. Hanging springs'), at('<h2>Check your knowledge: hanging springs</h2>'));
  assert.ok(lesson3.indexOf('{m:49e=0.5*9.8=4.9}') < lesson3.indexOf('The 4.9 newtons of weight has cancelled'));
  assert.ok(lesson3.indexOf('Worked example: a spring below a support') < lesson3.indexOf('Worked example: the same thing with letters'));
  // the vertical derivation three times (below a support, on a slope, two springs in lesson 5), faded twice, and the wrong origin
  at('Worked example: a spring on a smooth slope');
  at('Worked example: two strings, one above and one below');
  assert.equal((lesson3.match(/<div class="worked faded">/g) ?? []).length, 2, 'two faded');
  at('Worked example: measured from the wrong point');
  // (f) amplitude from the start
  at('<b>Released from rest:</b> the release point is an end');
  at('Worked example: struck at the equilibrium position');
  // (g) compare the amplitude with e; (h) three stages with the reference circle and the graph
  at('Compare the amplitude {m:a} with the equilibrium extension {m:e}');
  const lesson7 = page.slice(at('<h2>7. Motion after the string goes slack</h2>'), at('<h2>Check your knowledge: after the string goes slack</h2>'));
  for (const stage of ['<b>Stage 1.</b>', '<b>Stage 2.</b>', '<b>Stage 3.</b>', '{fig:oscillating-springs-slack-circle}', '{fig:oscillating-springs-slack-graph}']) assert.ok(lesson7.includes(stage), stage);
  // Why this works, pointed to by name
  at('<b>The weight only moves the centre.</b>');
  assert.ok(at('&ldquo;The weight only moves the centre&rdquo; in &ldquo;Why it works&rdquo;') < at('<h2>Why it works</h2>'));
});

test('the pendulum lesson is marked as OCR MEI only, and the board line names exactly the two boards', () => {
  assert.match(fullPage, /<h2>8\. The simple pendulum<\/h2>\s*<p class="muted"><b>Boards\.<\/b> The simple pendulum is named by OCR MEI only\./);
  assert.match(TOPIC_EXTRAS.facts.examBoards, /Edexcel Further Mechanics 2/);
  assert.match(TOPIC_EXTRAS.facts.examBoards, /MEI \(in the Mechanics major only\)/);
  assert.doesNotMatch(TOPIC_EXTRAS.facts.examBoards, /AQA|OCR A\b/);
  const samples = TOPIC_EXTRAS.facts.accuracyNotes.match(/\d+\.\d+/g) ?? [];
  for (const sample of samples) assert.ok(!typed.some((q) => q.keys.includes(sample)), `${sample} is a key`);
});

test('letters keep their course meanings: a is never the acceleration, no p or q, the period in words', () => {
  const maths = [...page.matchAll(/\{m:([^}]*)\}/g)].map((m) => m[1]);
  for (const expression of maths) {
    assert.doesNotMatch(expression.replace(/frac\(d|d\^2|\bd[xtvy]\b|\bdx\b|\bdt\b/g, ' '), /(?<![A-Za-z_])[PDRFI](?![A-Za-z])/, expression);
    assert.doesNotMatch(expression, /(?:^|[^A-Za-z_])a\s*=/, `a is the amplitude: ${expression}`);
  }
  assert.doesNotMatch(fullPage, /\{m:[pq]\b/, 'no p or q');
  assert.doesNotMatch(fullPage, /\b(just|simply|easy|easily|obviously|clearly|centrifugal)\b/i);
  assert.doesNotMatch(fullPage.replace(/<[^>]*>/g, ' '), /\bbook\b/i);
});

test('the university paragraph is 40 to 80 words, names no institution and has no link; the Further Pure links are there', () => {
  const section = /<h2>Where this is used at university<\/h2>\s*<p>([\s\S]*?)<\/p>/.exec(page)[1];
  const words = section.replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length;
  assert.ok(words >= 40 && words <= 80, `${words} words`);
  assert.doesNotMatch(section, /<a |University of|College/);
  assert.match(page, /href="\.\.\/further-pure\/shm-damping\.html"/);
});

test('the page words are the glossary ids, and every term is used on the page', () => {
  assert.deepEqual([...TOPIC_EXTRAS.words].sort(), GLOSSARY_ENTRIES.map((entry) => entry.id).sort());
  for (const id of TOPIC_EXTRAS.words) assert.ok(page.includes(`{term:${id}|`), `${id} is used on the page`);
  near((0.8 * G) / 56, 0.14, 'the glossary example');
  near(2 * PI * sqrt(2.45 / G), PI, 'the pendulum glossary example');
});

test('no question uses a {term:...}, and every ladder prints no evaluated number', () => {
  for (const q of questions) assert.doesNotMatch(q.block.split(/\r?\n    <\/div>\r?\n/)[0], /\{term:/);
  const ladders = [...page.matchAll(/<ol class="ladder">([\s\S]*?)<\/ol>/g)].map((match) => match[1]);
  assert.equal(ladders.length, questions.length);
  for (const ladder of ladders) assert.doesNotMatch(ladder, /\d\s*[*/^+-]\s*\d[^}]*=\s*-?\d/, ladder.slice(0, 90));
});

test('no two typed keys in one check set are the same', () => {
  for (const section of page.split(/<section class="ckw">/).slice(1)) {
    const keys = [...section.split('</section>')[0].matchAll(/<div class="q" data-answers="([^"]*)"/g)].map((m) => m[1]);
    assert.equal(new Set(keys).size, keys.length, keys.join(', '));
  }
});

test('the amplitude picture and the taut-or-slack picture use the extensions of the opening examples', () => {
  assert.ok(Math.abs(49 * RELEASED_BELOW.equilibrium - 0.5 * 9.8) < 1e-9, 'the weight of 0.5 kg on 49 N per metre');
  const [equilibriumDrop, releaseDrop] = /data-levels="([^"]+)"/.exec(FIGURES['oscillating-springs-amplitude']())[1].split(',').map(Number);
  assert.ok(Math.abs(releaseDrop / equilibriumDrop - RELEASED_BELOW.release / RELEASED_BELOW.equilibrium) < 1e-6);
  assert.equal(SLACK_OR_TAUT.equilibrium, RELEASED_BELOW.equilibrium);
  const [small, large] = SLACK_OR_TAUT.amplitudes;
  assert.ok(small < SLACK_OR_TAUT.equilibrium && large > SLACK_OR_TAUT.equilibrium);
});
