// The Simple harmonic motion page (src/pages/courses/further-mechanics/simple-harmonic-motion.html): every answer key,
// every wrong-answer value and every faded blank is recomputed here from the numbers in its question, by the closed
// forms of simple harmonic motion, and the closed forms are checked against a step-by-step numerical solution of
// d2x/dt2 = -omega^2 x (so a slip in a formula here cannot agree with a slip on the page). A key to 3 significant
// figures must not sit near a rounding edge: its fourth significant figure is at least 0.05 away from a 5. The figures
// are read back from their data.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { FIGURES, SINE_START, COSINE_START, SPEED_AT, lowerAngle, FROM_THE_WALL, LESSON_SEVEN } from '../src/book/fmech/figures/simple-harmonic-motion.mjs';
import { TOPIC_EXTRAS } from '../src/book/fmech/topics/simple-harmonic-motion.mjs';
import { GLOSSARY_ENTRIES } from '../src/book/fmech/glossary/simple-harmonic-motion.mjs';
import { withoutPushIt } from './support/further-push-it.mjs';

const fullPage = readFileSync(join(import.meta.dirname, '..', 'src', 'pages', 'courses', 'further-mechanics', 'simple-harmonic-motion.html'), 'utf8');
const page = withoutPushIt(fullPage); // the optional "Push it!" questions are checked in fmech-push-it.test.mjs

const exactText = (value) => String(Number(value.toFixed(9)));
/** a key to 3 significant figures, keeping its zeros (0.800, 1.00) */
const sf3 = (value) => { const text = value.toPrecision(3); return text.includes('e') ? String(Number(text)) : text; };
const { asin, acos, sin, cos, sqrt, PI } = Math;
const DEGREE = PI / 180;

// ---- a numerical solver sharing nothing with the closed forms -------------------------------------------------------
/** Runge-Kutta for x'' = -w2 x from (x0, v0): the displacement and velocity after a time. */
function shm(w2, x0, v0, time, steps = 20000) {
  let [x, v] = [x0, v0];
  const h = time / steps;
  const f = ([p, q]) => [q, -w2 * p];
  for (let i = 0; i < steps; i += 1) {
    const k1 = f([x, v]); const k2 = f([x + (h * k1[0]) / 2, v + (h * k1[1]) / 2]);
    const k3 = f([x + (h * k2[0]) / 2, v + (h * k2[1]) / 2]); const k4 = f([x + h * k3[0], v + h * k3[1]]);
    x += (h * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0])) / 6;
    v += (h * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1])) / 6;
  }
  return { x, v };
}
/** The first time the numerical motion from (x0, v0) reaches the displacement target, by stepping then bisecting. */
function firstTimeAt(w2, x0, v0, target) {
  const sign = Math.sign(target - x0);
  let [low, high] = [0, 0.001];
  while (Math.sign(target - shm(w2, x0, v0, high, 400).x) === sign) { low = high; high += 0.001; }
  for (let i = 0; i < 50; i += 1) { const mid = (low + high) / 2; if (Math.sign(target - shm(w2, x0, v0, mid, 2000).x) === sign) low = mid; else high = mid; }
  return (low + high) / 2;
}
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

// exam question 4's motion
const EXAM4_W2 = (9 - 4) / (4 - 1);
const EXAM4_AMPLITUDE = sqrt(1 + 9 / EXAM4_W2);
const exam4Time = (amplitude) => asin(1 / amplitude) / sqrt(EXAM4_W2);
const TIDE_ONE_SIDE = (6 / PI) * acos(1.2 / 2.8);

// Each case: the key by a closed form, the same key by the numerical route where there is one, and the slips' values.
const CASES = [
  // warm-up
  { q: 'frac(d, dt)(3 sin 2t)', key: 3 * 2 * cos(0), wrongs: [3] },
  { q: 'radius 0.5 metres at a constant angular speed of 4', key: 0.5 * 16, wrongs: [0.5 * 4] },
  { q: 'v frac(dv, dx)=-2x', key: 16 - 2, wrongs: [15] },
  { q: 'sin theta=0.7', key: asin(0.7), sig: true, wrongs: [sf3(asin(0.7) / DEGREE)] },
  { q: 'y=sin 6t', key: (2 * PI) / 6, sig: true, wrongs: [sf3(2 * PI * 6)] },
  // lesson 1
  { q: '1.8 metres apart', key: 1.8 / 2, wrongs: [1.8] },
  { q: '1.5 metres and 3.1 metres', key: (1.5 + 3.1) / 2, wrongs: [(3.1 - 1.5) / 2] },
  // lesson 2
  { q: '-64x', key: sqrt(64), wrongs: [64] },
  { q: '-12x', key: -12 * -0.35, wrongs: [-4.2] },
  { q: '7.2 metres per second squared towards', key: sqrt(7.2 / 0.8), wrongs: [7.2 / 0.8] },
  // lesson 3
  { q: 'radius 0.7 metres at 4', key: 16 * 0.35, wrongs: [0.7 * 16] },
  { q: 'radius 0.8 metres at 2', key: 0.8 * cos(1), sig: true, numeric: shm(4, 0.8, 0, 0.5).x, wrongs: [sf3(0.8 * cos(DEGREE))] },
  { q: 'circle at 2.5 radians per second', key: 2.5 ** 2, wrongs: [2.5] },
  // lesson 4
  { q: 'amplitude 0.35 metres', key: 0.35 * sin(1.2), sig: true, numeric: shm(4, 0, 0.7, 0.6).x, wrongs: [sf3(0.35 * cos(1.2)), sf3(0.35 * sin(1.2 * DEGREE))] },
  { q: 'released from rest 0.15 metres', key: 0.15 * cos(1.5), sig: true, numeric: shm(36, 0.15, 0, 0.25).x, wrongs: [sf3(0.15 * sin(1.5))] },
  { q: 'x=0.2 sin 5t', key: cos(0.5), sig: true, numeric: shm(25, 0, 1, 0.1).v, wrongs: [sf3(cos(0.5 * DEGREE))] },
  // lesson 5
  { q: '-49x', key: (2 * PI) / 7, sig: true, wrongs: [sf3((2 * PI) / 49)] },
  { q: 'takes 1.6 seconds', key: 2 * 1.6, wrongs: [1.6, 4 * 1.6] },
  { q: 'period of 0.5 seconds', key: (2 * PI) / 0.5, sig: true, wrongs: [sf3(2 * PI * 0.5)] },
  { q: '2.5 complete oscillations', key: 2 * PI * 2.5, sig: true, wrongs: [2.5] },
  // lesson 6
  { q: 'amplitude 0.65 metres', key: sqrt(4 * (0.65 ** 2 - 0.6 ** 2)), numeric: Math.abs(shm(4, 0.65, 0, acos(0.6 / 0.65) / 2).v), wrongs: [sf3(sqrt(2 * (0.65 ** 2 - 0.6 ** 2)))] },
  { q: 'amplitude 0.5 metres and omega=4', key: sqrt(16 * (0.25 - 0.14 ** 2)), wrongs: [4 * (0.5 - 0.14)] },
  { q: 'Its speed is 0.6 metres per second when it is 0.15', key: sqrt(0.15 ** 2 + 0.36 / 9), wrongs: [0.15 + 0.6 / 3, 0.15 ** 2 + 0.36 / 9] },
  { q: 'amplitude 0.8 metres and omega=2.5', key: sqrt(0.64 - 1.5 ** 2 / 2.5 ** 2), sig: true, wrongs: [0.64 - 1.5 ** 2 / 2.5 ** 2] },
  // lesson 7
  { q: 'amplitude 0.45 metres', key: 0.45 * 4, wrongs: [0.45 * 16] },
  { q: 'amplitude 0.3 metres and a period of 2 seconds', key: 0.3 * PI ** 2, sig: true, wrongs: [sf3(0.3 * PI)] },
  { q: 'greatest speed is 2 metres per second', key: (2 * PI) / (2 / 0.5), sig: true, wrongs: [sf3(2 * PI * 0.5 * 2), sf3((2 * PI) / (0.5 / 2)), sf3((2 * PI) / 2)] },
  { q: 'buoy', key: 0.8 * ((2 * PI) / 8), sig: true, wrongs: [sf3(1.6 * ((2 * PI) / 8))] },
  // lesson 8
  { q: 'amplitude 0.9 metres', key: asin(0.5) / 4, sig: true, numeric: firstTimeAt(16, 0, 3.6, 0.45), wrongs: [sf3(((2 * PI) / 4 / 4) / 2)] },
  { q: 'released from rest at x=0.25', key: acos(0.4) / 6, sig: true, numeric: firstTimeAt(36, 0.25, 0, 0.1), wrongs: [sf3(acos(0.4) / DEGREE / 6)] },
  { q: 'amplitude 1.2 metres', key: (asin(1 / 1.2) - asin(0.25)) / (PI / 3), sig: true, numeric: firstTimeAt((PI / 3) ** 2, 0, 1.2 * (PI / 3), 1) - firstTimeAt((PI / 3) ** 2, 0, 1.2 * (PI / 3), 0.3), wrongs: [sf3((asin(1 / 1.2) + asin(0.25)) / (PI / 3))] },
  { q: 'straight from x=-0.35', key: (asin(0.7) + asin(0.3)) / 2.5, sig: true, numeric: firstTimeAt(6.25, -0.35, 2.5 * sqrt(0.25 - 0.35 ** 2), 0.15), wrongs: [sf3((asin(0.7) - asin(0.3)) / 2.5)] },
  // lesson 9
  { q: 'speed 3.6 metres per second when 0.5', key: sqrt((3.6 ** 2 - 1.5 ** 2) / (1.2 ** 2 - 0.5 ** 2)), wrongs: [9] },
  { q: 'speed 3 metres per second when 0.8', key: sqrt(0.64 + 9 / ((9 - 1.6 ** 2) / (1.5 ** 2 - 0.8 ** 2))), wrongs: [0.64 + 9 / ((9 - 1.6 ** 2) / (1.5 ** 2 - 0.8 ** 2))] },
  { q: 'greatest speed 1.5 metres per second', key: (2 * PI) / sqrt((1.5 ** 2 - 1.2 ** 2) / 0.36), sig: true, wrongs: [sf3((2 * PI) / ((1.5 ** 2 - 1.2 ** 2) / 0.36))] },
  // flip it
  { q: 'greatest speed 0.8', key: 0.8 / (3.2 / 0.8), wrongs: [3.2 / 0.8] },
  { q: 'greatest speed 2.1', key: (2 * PI) / (6.3 / 2.1), sig: true, wrongs: [sf3(1 / 3)] },
  { q: 'takes 0.8 seconds to go from an end', key: 0.8 / (acos(0.5) / (2 * PI)), wrongs: [0.8 * 8] },
  { q: 'takes 1.5 seconds to go straight', key: 1.5 / ((2 * asin(0.5)) / (2 * PI)), wrongs: [1.5 * 4] },
  // mixed review
  { q: '-2.25x', key: 0.6 * 1.5, wrongs: [0.6 * 2.25] },
  { q: 'period of 4 seconds', key: (PI / 2) * sqrt(0.26 ** 2 - 0.1 ** 2), sig: true, wrongs: [4 * sqrt(0.26 ** 2 - 0.1 ** 2)] },
  { q: 'released from rest 0.3 metres from', key: PI / 4, sig: true, numeric: firstTimeAt(4, 0.3, 0, 0), wrongs: [sf3(PI / 2)] },
  { q: 'from x=0.2 to x=-0.2', key: (2 * asin(0.5)) / 2.5, sig: true, numeric: firstTimeAt(6.25, 0.2, -2.5 * sqrt(0.16 - 0.04), -0.2), wrongs: [sf3(asin(0.5) / 2.5), sf3(PI / 2 / 2.5)] },
  // exam
  { q: 'greatest rate at which the depth', key: 2.8 * (PI / 6), sig: true, wrongs: [sf3(5.6 * (PI / 6))] },
  { q: 'at least 7.2 metres', key: 2 * TIDE_ONE_SIDE, sig: true, numeric: 2 * firstTimeAt((PI / 6) ** 2, 2.8, 0, 1.2), wrongs: [sf3(TIDE_ONE_SIDE), sf3(2 * (6 / PI) * acos(7.2 / 8.8))] },
  { q: 'greatest speed of the piston', key: 0.06 * 48 * PI, sig: true, wrongs: [sf3(0.12 * 48 * PI)] },
  { q: 'greatest acceleration of the piston', key: 0.06 * (48 * PI) ** 2, sig: true, wrongs: [sf3(0.12 * (48 * PI) ** 2)] },
  { q: '0.03 metres from the centre', key: 48 * PI * sqrt(0.0036 - 0.0009), sig: true, numeric: Math.abs(shm((48 * PI) ** 2, 0.06, 0, acos(0.5) / (48 * PI)).v), wrongs: [sf3(48 * PI * 0.03), sf3(48 * PI * sqrt(0.0144 - 0.0009))] },
  { q: 'Find the period of the motion', key: (2 * PI) / sqrt(3), sig: true, wrongs: [sf3((2 * PI) / 3)] },
  { q: 'By writing the acceleration', key: sqrt(24 * 4 - 3 * 16 - 36), sig: true, numeric: Math.abs(shm(3, 2, 0, PI / 2 / sqrt(3)).v), wrongs: [sf3(4 * sqrt(3))] },
  { q: 'Find the amplitude of the motion', key: EXAM4_AMPLITUDE, sig: true, wrongs: [EXAM4_AMPLITUDE ** 2] },
  { q: 'Find the period, in seconds', key: (2 * PI) / sqrt(EXAM4_W2), sig: true, wrongs: [sf3((2 * PI) / EXAM4_W2)] },
  { q: 'go straight from O to a point 1 metre', key: exam4Time(EXAM4_AMPLITUDE), sig: true, numeric: firstTimeAt(EXAM4_W2, 0, EXAM4_AMPLITUDE * sqrt(EXAM4_W2), 1), wrongs: [sf3(acos(1 / EXAM4_AMPLITUDE) / sqrt(EXAM4_W2))] },
];

test('every typed-answer question on the page has a recomputed case, and every case is on the page once', () => {
  assert.equal(CASES.length, typed.length, `${typed.length} typed questions on the page`);
  for (const testCase of CASES) assert.equal(typed.filter((q) => q.text.includes(testCase.q)).length, 1, `"${testCase.q}"`);
});

for (const testCase of CASES) {
  test(`key and wrong answers of: ${testCase.q}`, () => {
    const question = typed.find((q) => q.text.includes(testCase.q));
    const key = testCase.sig ? sf3(testCase.key) : exactText(testCase.key);
    assert.deepEqual(question.keys, [key], 'the key');
    if (testCase.sig) {
      assert.match(question.text, /to 3 significant figures/, 'a rounded key is asked to 3 significant figures');
      const digits = Math.abs(testCase.key) / 10 ** (Math.floor(Math.log10(Math.abs(testCase.key))) - 2);
      const fraction = digits - Math.floor(digits);
      assert.ok(Math.abs(fraction - 0.5) > 0.05, `not near a rounding edge (${fraction.toFixed(3)})`);
    }
    if (testCase.numeric !== undefined) near(testCase.numeric, testCase.key, 'the numerical route', 1e-5);
    const wrongs = testCase.wrongs.map((w) => (typeof w === 'string' ? w : exactText(w)));
    assert.deepEqual(question.wrongs, wrongs, 'the wrong-answer values');
    for (const wrong of wrongs) assert.ok(!question.keys.includes(wrong), `wrong ${wrong} is also a key`);
    if (question.markscheme.length > 0) assert.ok(question.markscheme.at(-1).includes(key), 'the last mark names the answer');
  });
}

test('exam question 4(c) gives the same answer from the amplitude rounded in part (a)', () => {
  assert.equal(sf3(exam4Time(Number(sf3(EXAM4_AMPLITUDE)))), sf3(exam4Time(EXAM4_AMPLITUDE)));
  assert.equal(sf3(2 * Number(TIDE_ONE_SIDE.toFixed(4))), sf3(2 * TIDE_ONE_SIDE), 'the tide total from the 4-figure half');
});

test('every faded blank is recomputed', () => {
  const blanks = [...page.matchAll(/<div class="worked faded">([\s\S]*?)<\/details>/g)].map((m) => [...m[1].matchAll(/<span class="blank" data-answers="([^"]*)"/g)].map((b) => b[1]));
  assert.deepEqual(blanks, [
    [exactText((2.6 + 4.2) / 2), exactText(4.2 - (2.6 + 4.2) / 2)],
    [exactText(sqrt(25)), exactText(-25 * -0.12)],
    [exactText(0.25), exactText(6 ** 2)],
    [exactText(0.6), sf3(0.6 * cos(2.5 * 0.2))],
    [exactText(10 / 8), sf3((2 * PI) / 1.25)],
    [exactText(0.09 - 0.0324), exactText(sqrt(25 * 0.0576))],
    [exactText(0.15 * 6), exactText(0.15 * 36)],
    [exactText(0.3 / 0.4), sf3(asin(0.75) / 5)],
    [sf3(asin(0.5) / 5), sf3((asin(0.25) + asin(0.5)) / 5)],
    [exactText((4 - 2.25) / (0.16 - 0.09)), exactText(sqrt(0.09 + 4 / 25))],
    [exactText(3.75 / 0.75), exactText(0.75 / 5)],
  ]);
  near(firstTimeAt(25, 0, 2, 0.3), asin(0.75) / 5, 'O to 0.3', 1e-5);
  near(firstTimeAt(25, -0.1, 2 * sqrt(1 - 0.0625), 0.2), (asin(0.25) + asin(0.5)) / 5, 'opposite sides', 1e-5);
});

test('the worked examples are right', () => {
  near(0.5 * cos(0.8), 0.348353, 'the shadow example first', 1e-5);
  near(shm(16, 0.6, 0, 0.35).x, 0.6 * cos(1.4), 'Ella: radians', 1e-5);
  near(0.6 * cos(1.4 * DEGREE), 0.59982, 'Ella: degrees', 1e-5);
  assert.equal(sf3(0.6 * cos(1.4)), '0.102');
  assert.equal(sf3(0.15 * cos(1.5 * DEGREE)), '0.150', 'lesson 4: cosine in degrees gives the same value as sine in radians');
  assert.equal(sf3(0.15 * sin(1.5)), '0.150');
  near(shm(25, 0.3, 0, 0.2).x, 0.162091, 'the shadow of 0.3 at 5', 1e-5);
  near(3.6 * cos(PI / 3), 9 * 0.4 * cos(PI / 3), 'the shadow acceleration two ways');
  near(shm(9, 0, 1.2, 0.5).x, 0.398998, 'start at the centre', 1e-5);
  near(shm(16, 0.25, 0, 0.3).x, 0.0905894, 'start at an end', 1e-5);
  assert.equal(sf3((2 * PI) / 5), '1.26');
  assert.equal(sf3((2 * PI) / sqrt(30)), '1.15');
  assert.equal(sf3(((2 * PI) / 3) ** 2), '4.39');
  near(Math.abs(shm(4, 0.5, 0, acos(0.3 / 0.5) / 2).v), 0.8, 'speed at 0.3 in the example first of lesson 6');
  near(sqrt(9 * (0.16 - 0.0625)), 0.93675, 'speed at 0.25', 1e-5);
  near(2.5 * ((2 * PI) / 12.4), 1.26677, 'the tide', 1e-5);
  near(firstTimeAt(4, 0, 1.2, 0.3), PI / 12, 'O to half the amplitude', 1e-5);
  near(firstTimeAt(9, 0, 1.5, 0.1), 0.067119, 'same side: the first time', 1e-5);
  near(firstTimeAt(9, 0, 1.5, 0.4) - firstTimeAt(9, 0, 1.5, 0.1), 0.24198, 'same side', 1e-5);
  near(firstTimeAt(9, -0.2, 3 * sqrt(0.25 - 0.04), 0.3), 0.351673, 'opposite sides', 1e-5);
  near(asin(0.625) / 1.5, PI / 3 - acos(0.625) / 1.5, 'sine from the centre and cosine from the end');
  near(firstTimeAt(4, -0.6, 0, -0.3), PI / 6, 'from the end nearer the wall');
  near(sqrt(0.04 + 2.25 / 12), 0.47697, 'two speeds: the amplitude', 1e-5);
  near(Math.abs(shm(36, 0.5, 0, acos(0.4 / 0.5) / 6).v), 1.8, 'greatest speed and one other');
  near(firstTimeAt((PI / 3) ** 2, 0, PI / 3, 0.5), 0.5, 'from a time back to the period: 6 seconds');
});

test('the figures are drawn from the motions the page states', () => {
  for (const name of Object.keys(FIGURES)) assert.ok(page.includes(`{fig:${name}}`), `${name} is on the page`);
  for (const t of [0.3, 1, 2.6, 5]) {
    near(SINE_START(t), shm((PI / 2) ** 2, 0, 0.5 * (PI / 2), t).x, `sine at ${t}`, 1e-5);
    near(COSINE_START(t), shm((PI / 2) ** 2, 0.5, 0, t).x, `cosine at ${t}`, 1e-5);
  }
  for (const x of [0, 0.2, 0.45]) near(SPEED_AT(x) ** 2, 4 * (0.25 - x * x), `the oval at ${x}`);
  const sameSide = FIGURES['simple-harmonic-motion-same-side']();
  const shadows = [...sameSide.matchAll(/data-shadow="([^"]*)"/g)].map((m) => Number(m[1]) * 0.5);
  near(shadows[0], 0.1, 'first shadow', 1e-3);
  near(shadows[1], 0.4, 'second shadow', 1e-3);
  near(lowerAngle(0.3, 0.5), -53.130102, 'the angle below the diameter', 1e-5);
  assert.match(FIGURES['simple-harmonic-motion-shadow'](), /data-of="shadow"/);
  assert.match(FIGURES['simple-harmonic-motion-line'](), /data-figure="motionLine"/);
});

test('every exam part has one mark-scheme line per mark, and the four questions total 29 marks', () => {
  const marked = questions.filter((q) => /data-marks="\d+"/.test(q.opening));
  for (const q of marked) assert.equal(q.markscheme.length, Number(/data-marks="(\d+)"/.exec(q.opening)[1]), q.text.slice(0, 50));
  assert.equal(marked.reduce((sum, q) => sum + Number(/data-marks="(\d+)"/.exec(q.opening)[1]), 0), 6 + 7 + 8 + 8);
  assert.equal((page.match(/<h3>Question \d \(\d marks\)<\/h3>/g) ?? []).length, 4);
});

test('every multiple-choice question has one right option and a reason on each wrong one', () => {
  for (const q of questions.filter((question) => /data-type="mc"/.test(question.opening))) {
    assert.equal([...q.block.matchAll(/<li data-correct>/g)].length, 1, q.text.slice(0, 50));
    assert.ok([...q.block.matchAll(/<li data-why="/g)].length >= 2, q.text.slice(0, 50));
  }
});

test('the scaffolding plan is carried out in order', () => {
  const at = (text) => { const i = page.indexOf(text); assert.ok(i >= 0, text); return i; };
  // (a) the motion in words and on a motion line, with the two misconceptions answered
  assert.ok(at('<h2>1. Back and forth about a centre</h2>') < at('{fig:simple-harmonic-motion-line}'));
  at('At the ends the particle stops for an instant, but its acceleration is at its greatest');
  // (b) the defining equation with a number, reading the sign
  assert.ok(at('{m:frac(d^2x, dt^2)=-9x}') < at('The minus sign does <i>not</i> mean the particle is slowing down'));
  // (c) the shadow, linked to circular motion
  assert.ok(at('<h2>3. The shadow of circular motion</h2>') < at('{fig:simple-harmonic-motion-shadow}'));
  at('From the circular motion page, the point&rsquo;s acceleration');
  // (d) checked by differentiating twice, (e) sine or cosine from the start
  assert.ok(at('check it against the defining equation by differentiating twice') < at('<b>Starting at an end</b>'));
  // (f) v from v dv/dx, the amplitude appearing where v = 0
  at('The amplitude appears as the place where {m:v=0}');
  // (g) timing through the function, with the reference circle
  const lesson8 = page.slice(at('<h2>8. How long between two positions?</h2>'), at('<h2>Check your knowledge: how long between two positions?</h2>'));
  assert.equal((lesson8.match(/<div class="worked">/g) ?? []).length, 4, 'same side, opposite sides, two ways, the wrong point');
  assert.equal((lesson8.match(/<div class="worked faded">/g) ?? []).length, 2, 'two faded');
  assert.ok(lesson8.indexOf('{fig:simple-harmonic-motion-same-side}') > 0 && lesson8.indexOf('{fig:simple-harmonic-motion-opposite-sides}') > 0, 'a reference circle for each timing example');
  at('Worked example: one time, found from the centre and from an end');
  at('Worked example: distances measured from the wrong point');
  // Why this works, pointed to by name
  at('<b>The shadow of a circle.</b>');
  assert.ok(at('&ldquo;The shadow of a circle&rdquo; in &ldquo;Why it works&rdquo;') < at('<h2>Why it works</h2>'));
});

test('the page facts: boards, no g, the amplitude letter, and the typing sample is not a key', () => {
  assert.equal(TOPIC_EXTRAS.facts.usesGravity, false);
  assert.doesNotMatch(fullPage, /9\.8/);
  assert.doesNotMatch(TOPIC_EXTRAS.facts.examBoards, /AQA|OCR A\b/);
  assert.match(TOPIC_EXTRAS.facts.examBoards, /OCR MEI writes A/);
  assert.equal((fullPage.match(/OCR MEI writes it \{m:A\}/g) ?? []).length, 1, 'MEI\'s A is mentioned once on the page');
  const samples = TOPIC_EXTRAS.facts.accuracyNotes.match(/\d+\.\d+/g) ?? [];
  for (const sample of samples) assert.ok(!typed.some((q) => q.keys.includes(sample)), `${sample} is a key`);
});

test('letters keep their course meanings: no P, D, R, F, I or T as a quantity, a is never the acceleration, the period in words', () => {
  const maths = [...page.matchAll(/\{m:([^}]*)\}/g)].map((m) => m[1]);
  for (const expression of maths) {
    assert.doesNotMatch(expression.replace(/frac\(d|d\^2|\bd[xtvy]\b|\bdx\b/g, ' '), /(?<![A-Za-z_])[PDRFIT](?![A-Za-z])/, expression);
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
  assert.match(page, /href="\.\.\/further-pure\/second-order-homogeneous\.html"/);
});

test('the page words are the glossary ids, and every term is used on the page', () => {
  assert.deepEqual([...TOPIC_EXTRAS.words].sort(), GLOSSARY_ENTRIES.map((entry) => entry.id).sort());
  for (const id of TOPIC_EXTRAS.words) assert.ok(page.includes(`{term:${id}|`), `${id} is used on the page`);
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

test('review fixes are pinned: the lesson 2 options, the recap key, and the 0.12 metre piston', () => {
  const lesson2 = questions.find((q) => q.text.includes('Which of these acceleration laws'));
  assert.match(lesson2.block, /<li data-correct>\{m:frac\(d\^2x, dt\^2\)=-7x\}<\/li>/);
  assert.match(lesson2.block, /=-7x\^2\}/);
  assert.match(lesson2.block, /=-frac\(7, x\)\}/);
  const recap = typed.find((q) => q.text.includes('y=sin 6t'));
  const buoyPeriod = typed.find((q) => q.text.includes('greatest speed is 2 metres per second'));
  assert.notDeepEqual(recap.keys, buoyPeriod.keys, 'the recap and lesson 7 question 4 do not share a key');
  const piston = questions.find((q) => q.text.includes('greatest speed of the piston'));
  assert.deepEqual(piston.keys, ['9.05']);
  assert.match(page, /0\.12 metres, and it makes 24 complete oscillations/);
  assert.match(page, /\(the angle 1 is in radians\)/, 'the angle in radians is said in words');
});

test('the three graphs are one motion: v is the rate of change of x, and the acceleration is that of v', () => {
  const [x, v, acceleration] = LESSON_SEVEN.quantities;
  const small = 1e-5;
  for (const t of [0.1, 0.7, 1.9, 2.8]) {
    assert.ok(Math.abs((x.at(t + small) - x.at(t - small)) / (2 * small) - v.at(t)) < 1e-6);
    assert.ok(Math.abs((v.at(t + small) - v.at(t - small)) / (2 * small) - acceleration.at(t)) < 1e-6);
  }
  assert.deepEqual([x.greatest, v.greatest, acceleration.greatest], [0.5, 0.5 * LESSON_SEVEN.omega, 0.5 * LESSON_SEVEN.omega ** 2]);
});

test('the wall picture has its centre half way between the ends, and leaves the amplitude as a letter', () => {
  const { ends: [near, far], centre } = FROM_THE_WALL;
  assert.ok(Math.abs((near + far) / 2 - centre) < 1e-9);
  assert.doesNotMatch(FIGURES['simple-harmonic-motion-wall']().replace(/<[^>]*>/g, ' '), /0\.6/);
});
