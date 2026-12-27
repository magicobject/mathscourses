// The Acceleration that depends on velocity or displacement page
// (src/pages/courses/further-mechanics/further-kinematics.html): every answer key, every wrong-answer value and every
// faded blank is recomputed here from the numbers in its question, by closed-form solutions of the separable equations,
// and each closed form is checked against a step-by-step numerical solution of the same acceleration (so a slip in a
// formula here cannot agree with a slip on the page). The figures are read back from their data.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { FIGURES, decaySpeed, decaySpeedByDistance, risingSpeed, speedByDistance } from '../src/book/fmech/figures/further-kinematics.mjs';
import { TOPIC_EXTRAS } from '../src/book/fmech/topics/further-kinematics.mjs';
import { GLOSSARY_ENTRIES } from '../src/book/fmech/glossary/further-kinematics.mjs';
import { withoutPushIt } from './support/further-push-it.mjs';

const fullPage = readFileSync(join(import.meta.dirname, '..', 'src', 'pages', 'courses', 'further-mechanics', 'further-kinematics.html'), 'utf8');
const page = withoutPushIt(fullPage); // the optional "Push it!" questions are checked in fmech-push-it.test.mjs

const exactText = (value) => String(Number(value.toFixed(9)));
/** a key to 3 significant figures, keeping its zeros (18.0, 0.220) */
const sf3 = (value) => { const text = value.toPrecision(3); return text.includes('e') ? String(Number(text)) : text; };
const { log: ln, exp, sqrt } = Math;

// ---- numerical solvers, sharing nothing with the closed forms ------------------------------------------------------
/** Runge-Kutta for dv/dt = accel(v), from v0 for a time. */
function speedAfterTime(accel, v0, time, steps = 20000) {
  let v = v0;
  const h = time / steps;
  for (let i = 0; i < steps; i += 1) {
    const k1 = accel(v); const k2 = accel(v + (h * k1) / 2); const k3 = accel(v + (h * k2) / 2); const k4 = accel(v + h * k3);
    v += (h * (k1 + 2 * k2 + 2 * k3 + k4)) / 6;
  }
  return v;
}
/** The time for dv/dt = accel(v) to take v from v0 to v1: the integral of 1/accel(v) by Simpson's rule. */
const simpson = (f, a, b, n = 20000) => { const h = (b - a) / n; let sum = f(a) + f(b); for (let i = 1; i < n; i += 1) sum += f(a + i * h) * (i % 2 ? 4 : 2); return (sum * h) / 3; };
const timeBetween = (accel, v0, v1) => simpson((v) => 1 / accel(v), v0, v1);
const distanceBetween = (accel, v0, v1) => simpson((v) => v / accel(v), v0, v1);
/** v^2 at x from an acceleration in terms of x: v^2 = v0^2 + 2 * integral of a(x) dx. */
const speedSquaredAt = (accel, x0, v0, x1) => v0 ** 2 + 2 * simpson(accel, x0, x1);

const near = (a, b, what) => assert.ok(Math.abs(a - b) < 1e-6 * Math.max(1, Math.abs(b)), `${what}: ${a} against ${b}`);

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

// Each case: the key by a closed form, the same key by a numerical route where there is one, and the slips' values.
const CASES = [
  // warm-up
  { q: 'v=2t^3+5t', key: 6 * 2 ** 2 + 5, wrongs: [2 * 2 ** 3 + 5 * 2] },
  { q: 'frac(d, dx)(5x+1)^4', key: 4 * 5 * 1 ** 3, wrongs: [4] },
  { q: 'int(0, ln 3) e^x dx', key: exp(ln(3)) - exp(0), wrongs: [3] },
  { q: 'frac(dy, dx)=2y', key: 5 * exp(2), sig: true, numeric: speedAfterTime((y) => 2 * y, 5, 1), wrongs: [5 + 2 * 5] },
  { q: 'int(0, 1) (4-2x) dx', key: 4 - 1, wrongs: [2] },
  // lesson 1
  { q: 'x=2t^3-5t^2', key: 12 * 4 - 10, wrongs: [6 * 16 - 10 * 4] },
  { q: 'a=3t^2 metres per second squared', key: 2 ** 3 + 2, wrongs: [2 ** 3] },
  { q: 'x=t^4-8t', key: 12 * 2 ** 2, wrongs: [4 * 2 ** 3 - 8] },
  // lesson 2
  { q: 'rising by 0.5 metres per second for every metre', key: 8 * 0.5, wrongs: [0.5, 8 / 0.5] },
  { q: 'v=3x+2', key: (3 + 2) * 3, wrongs: [3] },
  { q: 'v=frac(10, x)', key: (10 / 5) * (-10 / 25), wrongs: [-10 / 25] },
  { q: 'v^2=2x+5', key: 1, wrongs: [2] },
  // lesson 3
  { q: 'a=4x^3', key: sqrt(9 + 2 * 1 ** 4), sig: true, numeric: sqrt(speedSquaredAt((x) => 4 * x ** 3, 0, 3, 1)), wrongs: [sf3(sqrt(9 + 1))] },
  // lesson 4
  { q: 'a=4x+1', key: sqrt(9 + 2 * (2 * 4 + 2)), sig: true, numeric: sqrt(speedSquaredAt((x) => 4 * x + 1, 0, 3, 2)), wrongs: [sf3(sqrt(9 + 2 * 4 + 2))] },
  { q: 'a=frac(5, x^2)', key: sqrt(10 - 10 / 5), sig: true, numeric: sqrt(speedSquaredAt((x) => 5 / x ** 2, 1, 0, 5)), wrongs: [sqrt(5 - 5 / 5)] },
  { q: 'a=10-4x', key: 10 / 2, numericZero: (x) => speedSquaredAt((s) => 10 - 4 * s, 0, 0, x), wrongs: [10 / 4] },
  { q: 'a=-9x', key: sqrt(36 / 9), numericZero: (x) => speedSquaredAt((s) => -9 * s, 0, 6, x), wrongs: [sf3(sqrt(18 / 9))] },
  { q: 'a=2 e^(-x)', key: sqrt(4 * (1 - exp(-1))), sig: true, numeric: sqrt(speedSquaredAt((x) => 2 * exp(-x), 0, 0, 1)), wrongs: [sf3(sqrt(2 * (1 - exp(-1))))] },
  // lesson 5
  { q: 'a=-0.25v', key: ln(12 / 3) / 0.25, sig: true, numeric: timeBetween((v) => -0.25 * v, 12, 3), wrongs: [sf3(-ln(12 / 3) / 0.25)] },
  { q: 'a=-0.1v and starts at 30', key: 30 * exp(-0.4), sig: true, numeric: speedAfterTime((v) => -0.1 * v, 30, 4), wrongs: [30 - 0.1 * 30 * 4] },
  { q: 'a=-0.04v^2', key: 1 / (0.04 * 5 + 1 / 8), sig: true, numeric: speedAfterTime((v) => -0.04 * v * v, 8, 5), wrongs: [0.04 * 5 + 1 / 8] },
  // lesson 6
  { q: 'a=-0.5v and starts from', key: 14 / 0.5, wrongs: [14 * 0.5] },
  { q: 'a=-0.01v^2', key: ln(25 / 5) / 0.01, sig: true, numeric: distanceBetween((v) => -0.01 * v * v, 25, 5), wrongs: [(25 - 5) / 0.01] },
  { q: 'a=-0.2v and starts from', key: 6 - 0.2 * 10, wrongs: [6 + 0.2 * 10] },
  // lesson 7
  { q: 'a=15-3v', key: 15 / 3, wrongs: [15] },
  { q: 'a=4-0.8v', key: 1.25 * ln(4 / (4 - 0.8 * 2.5)), sig: true, numeric: timeBetween((v) => 4 - 0.8 * v, 0, 2.5), wrongs: [sf3(-1.25 * ln(2))] },
  { q: 'a=2-0.1v', key: 10 * ln((0.1 * 35 - 2) / (0.1 * 25 - 2)), sig: true, numeric: timeBetween((v) => 2 - 0.1 * v, 35, 25), wrongs: [sf3(-10 * ln(3))] },
  // lesson 8
  { q: 'v=6(1-e^(-0.5t))', key: 6 * 2 + 12 * exp(-1) - 12, sig: true, numeric: simpson((t) => 6 * (1 - exp(-0.5 * t)), 0, 2), wrongs: [sf3(6 * 2 + 12 * exp(-1))] },
  { q: 'a=-3v^2', key: ln(25) / 3, sig: true, numeric: simpson((t) => 2 / (6 * t + 1), 0, 4), wrongs: [sf3(2 * ln(25))] },
  { q: 'v=9 e^(-0.3t)', key: 9 / 0.3, wrongs: [9 * 0.3] },
  // flip it
  { q: 'v^2=16+6x-x^2', key: 3 - 0.5, wrongs: [6 - 1] },
  { q: 'falls from 18 metres per second to 6', key: ln(3) / 5, sig: true, wrongs: [sf3(ln(3))] },
  { q: 'falls from 12 metres per second to 9', key: (12 - 9) / 6, wrongs: [6 / 3] },
  { q: 'halves while it travels 35 metres', key: ln(2) / 35, sig: true, numericCheck: () => near(distanceBetween((v) => -(ln(2) / 35) * v * v, 10, 5), 35, 'halving distance'), wrongs: [sf3(1 / 35)] },
  // mixed review
  { q: 'a=5.2-0.4v', key: 5.2 / 0.4, wrongs: [5.2] },
  { q: 'a=2x+5', key: sqrt(1 + 2 * (1 + 5)), sig: true, numeric: sqrt(speedSquaredAt((x) => 2 * x + 5, 0, 1, 1)), wrongs: [sf3(sqrt(1 + 1 + 5))] },
  { q: 'a=-0.06v^2', key: 15 * exp(-0.6), sig: true, wrongs: [sf3(15 * exp(-0.3))] },
  { q: 'a=4t^3', key: 2 ** 4, wrongs: [4 * 2 ** 3] },
  // exam
  { q: 'greatest distance of A from O', key: (-2 + sqrt(4 + 200)) / 4, sig: true, numericZero: (x) => speedSquaredAt((s) => -(1 + 2 * s), 0, 5, x), wrongs: [sf3((-2 - sqrt(204)) / 4)] },
  { q: 'speed to fall to 4 metres per second', key: ln(10 / 4) / 0.08, sig: true, numeric: timeBetween((v) => -0.08 * v, 10, 4), wrongs: [sf3(-ln(10 / 4) / 0.08)] },
  { q: 'Find the distance from the buoy', key: (10 - 4) / 0.08, numeric: distanceBetween((v) => -0.08 * v, 10, 4), wrongs: [10 / 0.08] },
  { q: 'closer and closer to? Type', key: 10 / 0.08, wrongs: [(10 - 4) / 0.08] },
  { q: 'time for which the motor runs', key: 5 * ln(3), sig: true, numeric: timeBetween((v) => 3 - 0.2 * v, 0, 10), wrongs: [sf3(10 / 3)] },
  { q: 'after the motor stops', key: ln(2) / 0.025, sig: true, numeric: distanceBetween((v) => -0.025 * v * v, 10, 5), wrongs: [(10 - 5) / 0.025] },
  { q: 'Find its speed when x=3', key: sqrt(1 + 4 * ln(4)), sig: true, numeric: sqrt(speedSquaredAt((x) => 2 / (x + 1), 0, 1, 3)), wrongs: [sf3(sqrt(1 + 2 * ln(4)))] },
  { q: 'where the speed is 3 metres per second', key: exp(2) - 1, sig: true, wrongs: [sf3(exp(4) - 1)] },
];

/** The first positive x where a numerically built v^2 reaches zero, by bisection. */
function firstZero(speedSquared) {
  let [low, high] = [1e-6, 1];
  while (speedSquared(high) > 0) high *= 2;
  for (let i = 0; i < 80; i += 1) { const mid = (low + high) / 2; if (speedSquared(mid) > 0) low = mid; else high = mid; }
  return (low + high) / 2;
}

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
      assert.ok(Math.abs(digits - Math.floor(digits) - 0.5) > 1e-4, 'not on a rounding edge');
    }
    if (testCase.numeric !== undefined) near(testCase.numeric, testCase.key, 'the numerical route');
    if (testCase.numericZero !== undefined) near(firstZero(testCase.numericZero), testCase.key, 'the numerical stopping point');
    testCase.numericCheck?.();
    const wrongs = testCase.wrongs.map((w) => (typeof w === 'string' ? w : exactText(w)));
    assert.deepEqual(question.wrongs, wrongs, 'the wrong-answer values');
    for (const wrong of wrongs) assert.ok(!question.keys.includes(wrong), `wrong ${wrong} is also a key`);
    if (question.markscheme.length > 0) assert.ok(question.markscheme.at(-1).includes(key), 'the last mark names the answer');
  });
}

test('every faded blank is recomputed', () => {
  const blanks = [...page.matchAll(/<div class="worked faded">([\s\S]*?)<\/details>/g)].map((m) => [...m[1].matchAll(/<span class="blank" data-answers="([^"]*)"/g)].map((b) => b[1]));
  assert.deepEqual(blanks, [
    [exactText(0), exactText(12 * 3 - 3 * 9)],
    [exactText(2 * 1), exactText(3 * 2)],
    [exactText(0.5), exactText(2 * 4 + 1)],
    [exactText(24 * 2 - 6 * 4), exactText(24 / 6)],
    [exactText(1 / 20), exactText((1 / 10 - 1 / 20) / 0.02)],
    [exactText(-0.3), exactText((9 - 3) / 0.3)],
    [exactText(8 / 2), sf3(0.5 * ln(2))],
    [exactText(6 / 0.15), sf3((6 / 0.15) * (1 - exp(-0.15 * 4)))],
    [exactText(1.5 * 3), exactText(4.5 * 2 ** 2)],
  ]);
  near(timeBetween((v) => -0.02 * v * v, 20, 10), 2.5, 'the puck');
  near(timeBetween((v) => 8 - 2 * v, 0, 2), 0.5 * ln(2), 'a = 8 - 2v');
});

test('the worked examples are right, and the time and the distance for a = -0.4v agree', () => {
  near(timeBetween((v) => -0.4 * v, 15, 5), ln(3) / 0.4, 'time to slow to 5');
  assert.equal(sf3(ln(3) / 0.4), '2.75');
  near(distanceBetween((v) => -0.4 * v, 15, 5), 25, 'distance to slow to 5');
  near(37.5 * (1 - exp(-0.4 * (ln(3) / 0.4))), 25, 'x(t) at the halving time is the distance');
  near(sqrt(speedSquaredAt((x) => -4 * x, 0, 10, 3)), 8, 'the wrong form first: a = -4x');
  near(speedSquaredAt((x) => 3 * x * x + 2, 0, 2, 2), 28, 'a = 3x^2 + 2');
  assert.equal(sf3(sqrt(28)), '5.29');
  near(firstZero((x) => speedSquaredAt((s) => -8 / s ** 2, 1, 3, 1 + x)) + 1, 16 / 7, 'a = -8/x^2 stops at 16/7');
  assert.equal(sf3(16 / 7), '2.29');
  near(speedSquaredAt((x) => 6 * x, 0, 0, 1), 6, 'the example first of lesson 4');
  assert.equal(sf3(sqrt(6)), '2.45');
  near(timeBetween((v) => 6 - 2 * v, 0, 2), 0.5 * ln(3), 'a = 6 - 2v to 2');
  assert.equal(sf3(0.5 * ln(3)), '0.549');
  near(speedAfterTime((v) => 6 - 2 * v, 0, 1.3), 3 * (1 - exp(-2.6)), 'v = 3(1 - e^-2t)');
  near(timeBetween((v) => 10 - 0.5 * v, 30, 25), 2 * ln(2), 'starting above the limit');
  assert.equal(sf3(2 * ln(2)), '1.39');
  near(distanceBetween((v) => -0.05 * v * v, 10, 5), ln(2) / 0.05, 'k v^2 halving');
  assert.equal(sf3(ln(2) / 0.05), '13.9');
  near(simpson((t) => 4 / (8 * t + 1), 0, 1), ln(3), 'a = -2v^2: x after 1 second');
  assert.equal(sf3(ln(3)), '1.10');
  assert.equal(sf3(ln(2) / 8), '0.0866');
  assert.equal((2 * 3 + 1) * 2, 14);
  assert.equal(3 * (6 / -(2 ** 2)), -4.5);
  assert.equal(3 ** 2 * 2 * 3, 54);
});

test('the figures are drawn from the solved laws the page states', () => {
  for (const name of Object.keys(FIGURES)) assert.ok(page.includes(`{fig:${name}}`), `${name} is on the page`);
  for (const t of [0, 1, 2.5, 4]) near(decaySpeed(t), speedAfterTime((v) => -0.4 * v, 15, t), `decay at ${t}`);
  for (const x of [0, 10, 25]) near(decaySpeedByDistance(x), 15 - 0.4 * x, `decay by distance at ${x}`);
  near(decaySpeedByDistance(25), 5, 'the line passes 5 at 25 metres');
  for (const t of [0.5, 1, 2]) near(risingSpeed(t), speedAfterTime((v) => 6 - 2 * v, 0, t), `rising at ${t}`);
  const limit = FIGURES['further-kinematics-limit']();
  assert.match(limit, /data-line="second"/, 'the limit is a dashed second line');
  for (const svg of Object.values(FIGURES).map((draw) => draw())) assert.match(svg, /data-figure="(motionGraph|speedByDistance)"/);
});

test('every exam part has one mark-scheme line per mark, and the four questions total 22 marks', () => {
  const marked = questions.filter((q) => /data-marks="\d+"/.test(q.opening));
  for (const q of marked) assert.equal(q.markscheme.length, Number(/data-marks="(\d+)"/.exec(q.opening)[1]), q.text.slice(0, 50));
  assert.equal(marked.reduce((sum, q) => sum + Number(/data-marks="(\d+)"/.exec(q.opening)[1]), 0), 5 + 6 + 6 + 5);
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
  assert.ok(at('<h2>1. Three ways to write acceleration</h2>') < at('Worked example: where &ldquo;integrate with respect to time&rdquo; gets stuck'), '(a) the A-level case, then why it sticks');
  assert.ok(at('so each second adds about {m:3*4=12} metres per second') < at('<h2>3. Which form?'), '(b) the chain rule with numbers');
  at('{m:v frac(dv, dx)=frac(d, dx)(frac(1, 2)v^2)}'); // (c) the half-v-squared identity
  assert.ok(at('<table class="data-table"><caption>Which form of the acceleration to use</caption>') < at('Worked example: the wrong form first, then the right one'), '(d) the choosing table, then the wrong form first');
  assert.equal((page.match(/<h3>With a constant<\/h3>|<h3>With limits<\/h3>/g) ?? []).length, 2, '(f) a constant and limits side by side');
  at('Worked example: the time and the distance checked against each other');
  at('<b>Why the chain rule fits.</b>');
  assert.ok(at('&ldquo;Why the chain rule fits&rdquo; in &ldquo;Why it works&rdquo;') < at('<h2>Why it works</h2>'), 'lesson 2 points to the reason by name');
  // two worked examples and one faded per row of the table: lessons 4, 5 and 6
  for (const lesson of ['4. Acceleration given in terms of displacement', '5. Acceleration given in terms of velocity: finding time', '6. Acceleration given in terms of velocity: finding distance']) {
    const start = at(`<h2>${lesson}</h2>`);
    const section = page.slice(start, page.indexOf('<h2>Check your knowledge', start));
    assert.equal((section.match(/<div class="worked">/g) ?? []).length, 2, `${lesson}: two worked examples`);
    assert.equal((section.match(/<div class="worked faded">/g) ?? []).length, 1, `${lesson}: one faded`);
  }
});

test('the page facts: boards, no g, and the Edexcel AS line matches the syllabus', () => {
  assert.equal(TOPIC_EXTRAS.facts.usesGravity, false);
  assert.doesNotMatch(page, /9\.8/);
  assert.doesNotMatch(TOPIC_EXTRAS.facts.examBoards, /AQA/);
  assert.match(TOPIC_EXTRAS.facts.examBoards, /AS Further Mechanics 2 has acceleration given in terms of time or velocity only/);
  assert.match(TOPIC_EXTRAS.facts.examBoards, /lessons 3 and 8, the mixed review and the exam questions, leave out anything that uses v dv\/dx: exam questions 2\(a\) and 3\(a\)/);
  assert.doesNotMatch(TOPIC_EXTRAS.facts.accuracyNotes.replace('3 significant', ' ').replace(/[^\d.\s-]/g, ' '), new RegExp(`(^|\\s)(${typed.flatMap((q) => q.keys).map((k) => k.replace('.', '\\.')).join('|')})(\\s|$)`), 'the typing samples are not keys');
});

test('letters keep their course meanings: no P, D, R, F, I or T as a quantity, no d letter, particles are A', () => {
  const maths = [...page.matchAll(/\{m:([^}]*)\}/g)].map((m) => m[1]);
  for (const expression of maths) {
    assert.doesNotMatch(expression.replace(/frac\(d|d\^2|\bd[xtvy]\b|\bdx\b/g, ' '), /(?<![A-Za-z_])[PDRFIT](?![A-Za-z])/, expression);
  }
  assert.doesNotMatch(fullPage, /\{m:[pq]\b/, 'no p or q');
  assert.doesNotMatch(fullPage, /\b(just|simply|easy|easily|obviously|clearly|centrifugal)\b/i);
  assert.doesNotMatch(fullPage.replace(/<[^>]*>/g, ' '), /\bbook\b/i);
});

test('the university paragraph is 40 to 80 words, names no institution and has no link', () => {
  const section = /<h2>Where this is used at university<\/h2>\s*<p>([\s\S]*?)<\/p>/.exec(page)[1];
  const words = section.replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length;
  assert.ok(words >= 40 && words <= 80, `${words} words`);
  assert.doesNotMatch(section, /<a |University of|College/);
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

test('the gradient figure is drawn from v = 2x + 1 at x = 3', () => {
  const svg = FIGURES['further-kinematics-gradient']();
  assert.match(svg, /data-point="3,7" data-gradient="2"/);
  const segment = (cls) => [...svg.matchAll(new RegExp(`<line class="${cls}" x1="([^"]+)" y1="([^"]+)" x2="([^"]+)" y2="([^"]+)"`, 'g'))].map((found) => found.slice(1).map(Number));
  const [[lineX1, lineY1, lineX2, lineY2]] = segment('curve');
  const [[acrossX1, acrossY1, acrossX2, acrossY2], [upX1, upY1, upX2, upY2]] = segment('line');
  const onLine = (x) => lineY1 + ((lineY2 - lineY1) * (x - lineX1)) / (lineX2 - lineX1);
  assert.ok(Math.abs(onLine(acrossX1) - acrossY1) < 0.1 && Math.abs(onLine(upX2) - upY2) < 0.1, 'the triangle starts and ends on the line');
  const [[originX, originY]] = segment('axis');
  assert.ok(Math.abs((acrossX1 - originX) / (acrossX2 - acrossX1) - 3) < 0.01, 'the point is at x = 3');
  assert.ok(Math.abs((originY - acrossY1) / (upY1 - upY2) - 7 / 2) < 0.01, 'and at v = 7, on the scale of the triangle');
  assert.ok(acrossY1 === acrossY2 && upX1 === upX2 && acrossX2 === upX1 && acrossY2 === upY1, 'one side across, one side up');
  assert.match(svg, new RegExp(`<circle class="body-particle" cx="${acrossX1}" cy="${acrossY1}"`), 'the marked point is where the triangle starts');
  assert.equal(speedByDistance(3) * 2, 14, 'the acceleration in the caption and the worked example');
});
