// The Motion under a variable force: resistance and terminal speed page
// (src/pages/courses/further-mechanics/resisted-motion.html): every answer key, every wrong-answer value and every faded
// blank is recomputed here from the numbers in its question, by the closed-form solutions of the equations of motion,
// and each closed form is checked against a step-by-step numerical solution of Newton's second law for the same forces
// (so a slip in a formula here cannot agree with a slip on the page). The scaffolding plan of
// docs/further-mechanics-plan.md (topic 20) is checked in order, and the figures are read back from their data.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { FIGURES, boatSpeed, linearLawSpeed, squareLawSpeed, stoneSpeed } from '../src/book/fmech/figures/resisted-motion.mjs';
import { TOPIC_EXTRAS } from '../src/book/fmech/topics/resisted-motion.mjs';
import { GLOSSARY_ENTRIES } from '../src/book/fmech/glossary/resisted-motion.mjs';
import { withoutPushIt } from './support/further-push-it.mjs';

const fullPage = readFileSync(join(import.meta.dirname, '..', 'src', 'pages', 'courses', 'further-mechanics', 'resisted-motion.html'), 'utf8');
const page = withoutPushIt(fullPage); // the optional "Push it!" questions are checked in fmech-push-it.test.mjs

const G = 9.8;
const exactText = (value) => String(Number(value.toFixed(9)));
/** a key to 3 significant figures, keeping its zeros (8.10, 0.280) */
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
/** Runge-Kutta in distance for w = v^2, dw/dx = 2 accel(v), from rest-or-v0 over a distance: the speed at the end. */
function speedAfterDistance(accel, v0, distance, steps = 20000) {
  let w = v0 * v0;
  const h = distance / steps;
  const f = (s) => 2 * accel(sqrt(Math.max(s, 0)));
  for (let i = 0; i < steps; i += 1) {
    const k1 = f(w); const k2 = f(w + (h * k1) / 2); const k3 = f(w + (h * k2) / 2); const k4 = f(w + h * k3);
    w += (h * (k1 + 2 * k2 + 2 * k3 + k4)) / 6;
  }
  return sqrt(w);
}
const simpson = (f, a, b, n = 20000) => { const h = (b - a) / n; let sum = f(a) + f(b); for (let i = 1; i < n; i += 1) sum += f(a + i * h) * (i % 2 ? 4 : 2); return (sum * h) / 3; };
/** The time for dv/dt = accel(v) to take v from v0 to v1, and the distance (the integrals of 1/a and v/a). */
const timeBetween = (accel, v0, v1) => simpson((v) => 1 / accel(v), v0, v1);
const distanceBetween = (accel, v0, v1) => simpson((v) => v / accel(v), v0, v1);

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
  { q: 'pulled along a level floor by a horizontal force of 30', key: (30 - 12) / 5, wrongs: [30 / 5, (30 + 12) / 5] },
  { q: 'a=-0.2v and starts at 10', key: 10 * exp(-0.6), sig: true, numeric: speedAfterTime((v) => -0.2 * v, 10, 3), wrongs: [10 - 0.2 * 10 * 3] },
  { q: 'int(0, 4) frac(1, 10-2v)', key: 0.5 * ln(5), sig: true, numeric: simpson((v) => 1 / (10 - 2 * v), 0, 4), wrongs: [sf3(-0.5 * ln(5)), sf3(ln(5))] },
  { q: 'frac(v, (3-v)(3+v))', key: 3 / 6, wrongs: [-3 / 6] },
  { q: 'thrown vertically upwards at 12.6', key: 12.6 ** 2 / (2 * G), sig: true, numeric: distanceBetween(() => -G, 12.6, 0), wrongs: [sf3(12.6 ** 2 / G)] },
  // lesson 1
  { q: 'A trolley of mass 40', key: (-6 * 5) / 40, wrongs: [-6 * 5, (6 * 5) / 40] },
  { q: 'A stone of mass 0.3', key: (0.3 * G - 0.06 * 25) / 0.3, sig: true, wrongs: [sf3((0.3 * G + 0.06 * 25) / 0.3), -0.06 * 25 / 0.3] },
  // lesson 2
  { q: 'canoe and its paddler', key: 4 * exp(-0.9), sig: true, numeric: speedAfterTime((v) => (-54 * v) / 120, 4, 2), wrongs: [4 - (54 / 120) * 4 * 2] },
  { q: 'A cart of mass 50', key: (6 - 1.5) / (20 / 50), numeric: distanceBetween((v) => (-20 * v) / 50, 6, 1.5), wrongs: [(6 - 1.5) / 20] },
  { q: 'rowing boat of mass 250', key: 3 / (50 / 250), numeric: distanceBetween((v) => (-50 * v) / 250, 3, 1e-9), wrongs: [3 * (50 / 250)] },
  // lesson 3
  { q: 'toboggan', key: (1 / 3 - 1 / 12) / (2.1 / 30), sig: true, numeric: timeBetween((v) => (-2.1 * v * v) / 30, 12, 3), wrongs: [sf3(ln(4) / (2.1 / 30))] },
  { q: 'speedboat of mass 800', key: ln(2) / (4 / 800), sig: true, numeric: distanceBetween((v) => (-4 * v * v) / 800, 20, 10), wrongs: [(20 - 10) / (4 / 800)] },
  { q: 'A skater of mass 60', key: 1 / ((0.3 / 60) * 20 + 1 / 8), sig: true, numeric: speedAfterTime((v) => (-0.3 * v * v) / 60, 8, 20), wrongs: [(0.3 / 60) * 20 + 1 / 8] },
  // lesson 4
  { q: 'hailstone', key: sqrt((0.002 * G) / 0.0005), sig: true, numeric: speedAfterTime((v) => G - (0.0005 * v * v) / 0.002, 0, 60), wrongs: [(0.002 * G) / 0.0005] },
  { q: 'small parcel', key: G / 0.35, sig: true, numeric: speedAfterTime((v) => G - 0.35 * v, 0, 120), wrongs: [G * 0.35] },
  { q: 'sinks through oil', key: (3 * G) / 12, sig: true, numeric: speedAfterTime((v) => G - (12 * v) / 3, 0, 20), wrongs: [sf3(G / 12)] },
  // lesson 5
  { q: 'A pebble falls from rest', key: (G / 0.7) * (1 - exp(-1.4)), sig: true, numeric: speedAfterTime((v) => G - 0.7 * v, 0, 2), wrongs: [sf3(G * 2), G / 0.7] },
  { q: '90% of its terminal speed', key: ln(10) / 0.25, sig: true, numeric: timeBetween((v) => G - 0.25 * v, 0, 0.9 * (G / 0.25)), wrongs: [sf3(ln(1 / 0.9) / 0.25)] },
  { q: 'A solution is claimed', key: G / 0.56, sig: true, wrongs: [sf3(G * 0.56)] },
  // lesson 6
  { q: 'upwards at 12 metres per second', key: ln(1 + (0.3 * 12) / G) / 0.3, sig: true, numeric: timeBetween((v) => -(G + 0.3 * v), 12, 0), wrongs: [sf3(12 / G)] },
  { q: 'mass 0.4 kilograms is thrown', key: -(0.4 * G + 0.02 * 256) / 0.4, sig: true, wrongs: [sf3((0.02 * 256 - 0.4 * G) / 0.4), sf3((0.4 * G + 0.02 * 256) / 0.4)] },
  { q: 'upwards at 30 metres per second', key: 100 * ln(1 + (0.005 * 900) / G), sig: true, numeric: distanceBetween((v) => -(G + 0.005 * v * v), 30, 0), wrongs: [sf3(900 / (2 * G))] },
  // lesson 7
  { q: 'height of 30 metres', key: sqrt((G / 0.012) * (1 - exp(-0.72))), sig: true, numeric: speedAfterDistance((v) => G - 0.012 * v * v, 0, 30), wrongs: [sf3(sqrt(2 * G * 30)), sf3(speedAfterDistance((v) => G + 0.012 * v * v, 0, 30))] },
  { q: 'k=0.02. Find its terminal speed when falling', key: sqrt(G / 0.02), sig: true, wrongs: [G / 0.02] },
  // lesson 8
  { q: '15 kilowatts', key: sqrt(15000 / 60), sig: true, numeric: speedAfterTime((v) => (15000 / v - 60 * v) / 1000, 1, 400), wrongs: [15000 / 60] },
  { q: 'mass 900 kilograms', key: (18000 / 10 - 30 * 10) / 900, sig: true, wrongs: [18000 / 10 / 900] },
  { q: 'constant 25 kilowatts', key: 5 * ln(1.5), sig: true, numeric: timeBetween((v) => (25000 / v - 100 * v) / 1000, 5, 10), wrongs: [sf3(10 * ln(1.5))] },
  // flip it
  { q: 'mass 72 kilograms', key: (72 * G) / 54 ** 2, sig: true, numericCheck: () => near(speedAfterTime((v) => G - ((72 * G) / 54 ** 2 / 72) * v * v, 0, 200), 54, 'that k gives a terminal speed of 54'), wrongs: [sf3((72 * G) / 54)] },
  { q: 'half its terminal speed after 2.5', key: ln(2) / 2.5, sig: true, numericCheck: () => near(speedAfterTime((v) => G - (ln(2) / 2.5) * v, 0, 2.5), G / (ln(2) / 2.5) / 2, 'half the terminal speed at 2.5 s'), wrongs: [1 / 2.5] },
  { q: 'terminal speed of 56 metres', key: G / 56, sig: true, numericCheck: () => near(speedAfterTime((v) => G - (G / 56) * v, 0, 400), 56, 'that k gives a terminal speed of 56'), wrongs: [sf3(56 / G)] },
  // mixed review
  { q: 'k=0.008', key: sqrt(G / 0.008), sig: true, wrongs: [G / 0.008] },
  { q: 'A block of mass 4 kilograms', key: ln(3) / (2.2 / 4), sig: true, numeric: timeBetween((v) => (-2.2 * v) / 4, 9, 3), wrongs: [sf3(-ln(3) / (2.2 / 4))] },
  { q: 'upwards at 24.5', key: 10 * ln(1.25), sig: true, numeric: timeBetween((v) => -(G + 0.1 * v), 24.5, 0), wrongs: [sf3(24.5 / G)] },
  { q: 'before its speed is 18 metres per second', key: (100 / 3) * ln(G / 4.94), sig: true, numeric: distanceBetween((v) => G - 0.015 * v * v, 0, 18), wrongs: [sf3(324 / (2 * G))] },
  // exam
  { q: 'thrown at 25 metres per second and', key: 125 * ln(1 + 2.5 / G), sig: true, numeric: distanceBetween((v) => -(G + 0.004 * v * v), 25, 0), wrongs: [sf3(625 / (2 * G))] },
  { q: '8 seconds after stepping out', key: (G / 0.3) * (1 - exp(-2.4)), sig: true, numeric: speedAfterTime((v) => G - (22.5 * v) / 75, 0, 8), wrongs: [G * 8, sf3(G / 0.3)] },
  { q: 'new terminal speed', key: sqrt((75 * G) / 60), sig: true, wrongs: [(75 * G) / 60] },
  { q: 'speed to fall to 4 metres per second, to 3', key: (1 / 4 - 1 / 12) / (0.48 / 80), sig: true, numeric: timeBetween((v) => (-0.48 * v * v) / 80, 12, 4), wrongs: [sf3(ln(3) / 0.006)] },
  { q: 'distance travelled in that time', key: ln(3) / (0.48 / 80), sig: true, numeric: distanceBetween((v) => (-0.48 * v * v) / 80, 12, 4), wrongs: [sf3((12 - 4) / 0.006)] },
  { q: 'increase its speed from 15 to 20', key: 10 * ln(400 / 225), sig: true, numeric: timeBetween((v) => (30000 / v - 48 * v) / 960, 15, 20), wrongs: [sf3(20 * ln(400 / 225))] },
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
      assert.ok(Math.abs(digits - Math.floor(digits) - 0.5) > 1e-3, 'not on a rounding edge');
    }
    if (testCase.numeric !== undefined) assert.ok(Math.abs(testCase.numeric - testCase.key) < 1e-4 * Math.max(1, Math.abs(testCase.key)), `the numerical route: ${testCase.numeric}`);
    testCase.numericCheck?.();
    const wrongs = testCase.wrongs.map((w) => (typeof w === 'string' ? w : exactText(w)));
    assert.deepEqual(question.wrongs, wrongs, 'the wrong-answer values');
    for (const wrong of wrongs) assert.ok(!question.keys.includes(wrong), `wrong ${wrong} is also a key`);
    if (question.markscheme.length > 0) assert.ok(question.markscheme.at(-1).includes(key), 'the last mark names the answer');
  });
}

test('every answer that uses g is asked to 3 significant figures, never exactly', () => {
  for (const q of typed) {
    const usesG = /falls from rest|falls with|falls through|falling|thrown|dropped|sinks|terminal|hailstone|parachut|stone/i.test(q.text);
    if (usesG) assert.match(q.text, /3 significant figures/, q.text.slice(0, 70));
    assert.doesNotMatch(q.text, /exactly/);
  }
});

test('every faded blank is recomputed', () => {
  const blanks = [...page.matchAll(/<div class="worked faded">([\s\S]*?)<\/details>/g)].map((m) => [...m[1].matchAll(/<span class="blank" data-answers="([^"]*)"/g)].map((b) => b[1]));
  assert.deepEqual(blanks, [
    [exactText(5 / 25), exactText((-5 * 4) / 25)],
    [sf3(2 * exp(-0.6)), sf3(2 / 0.15)],
    [exactText(0.1 * 2 + 1 / 5), exactText(1 / (0.1 * 2 + 1 / 5))],
    [sf3(G / 0.0784), sf3(sqrt(G / 0.0784))],
    [sf3(G / 0.2), sf3((G / 0.2) * (1 - exp(-1)))],
    [sf3(-(G + 0.5 * 9.8)), sf3(2 * ln(1.5))],
    [exactText(sqrt(32000 / 80)), sf3(12.5 * ln(384 / 256))],
    [exactText(30 * G), sf3((30 * G) / 36)],
  ]);
  near(speedAfterTime((v) => G - ((30 * G) / 36 / 30) * v * v, 0, 100), 6, 'the parachute and load reach a terminal speed of 6');
  near(speedAfterTime((v) => (-0.05 * v * v) / 0.5, 5, 2), 2.5, 'the toy car');
  near(timeBetween((v) => -(G + 0.5 * v), 9.8, 0), 2 * ln(1.5), 'the faded rising ball');
  near(timeBetween((v) => (32000 / v - 80 * v) / 2000, 4, 12), 12.5 * ln(1.5), 'the van');
  near(speedAfterTime((v) => G - 0.2 * v, 0, 5), 49 * (1 - exp(-1)), 'the package');
});

test('the worked examples are right, by the numerical route too', () => {
  near(timeBetween((v) => (-140 * v) / 400, 7, 3.5), ln(2) / 0.35, 'the boat halves');
  assert.equal(sf3(ln(2) / 0.35), '1.98');
  near(distanceBetween((v) => (-140 * v) / 400, 7, 3.5), 10, 'the boat: 10 metres');
  near(timeBetween((v) => (-0.012 * v * v) / 0.15, 10, 4), 1.875, 'the puck time');
  near(distanceBetween((v) => (-0.012 * v * v) / 0.15, 10, 4), ln(2.5) / 0.08, 'the puck distance');
  assert.equal(sf3(ln(2.5) / 0.08), '11.5');
  assert.equal(sf3(sqrt(784 / 0.32)), '49.5');
  assert.equal(sf3(sqrt(784 / 50)), '3.96');
  near(G / 0.4, 24.5, 'the stone terminal speed');
  near(timeBetween((v) => G - 0.4 * v, 0, 20), 2.5 * ln(24.5 / 4.5), 'the stone to 20');
  assert.equal(sf3(2.5 * ln(24.5 / 4.5)), '4.24');
  near(timeBetween((v) => -(G + 0.2 * v), 14, 0), 5 * ln(9 / 7), 'rising kv');
  assert.equal(sf3(5 * ln(9 / 7)), '1.26');
  const height = 50 * ln(13.8 / G);
  near(distanceBetween((v) => -(G + 0.01 * v * v), 20, 0), height, 'rising kv^2');
  assert.equal(sf3(height), '17.1');
  near(speedAfterDistance((v) => G - 0.01 * v * v, 0, height), sqrt(980 * (1 - G / 13.8)), 'the speed on return');
  assert.equal(sf3(sqrt(980 * (1 - G / 13.8))), '16.9');
  near(timeBetween((v) => (36000 / v - 40 * v) / 1200, 10, 20), 15 * ln(1.6), 'the car at constant power');
  assert.equal(sf3(15 * ln(1.6)), '7.05');
  // partial fractions: 30v/((30-v)(30+v)) = 15/(30-v) - 15/(30+v)
  for (const v of [3, 11, 17]) near(15 / (30 - v) - 15 / (30 + v), (30 * v) / (900 - v * v), `partial fractions at ${v}`);
  assert.equal(sf3(686 / 2500), '0.274');
  near(speedAfterTime((v) => G - (ln(2) / 1.5) * v, 0, 1.5), G / (ln(2) / 1.5) / 2, 'half the terminal speed at 1.5 s');
  assert.equal(sf3(ln(2) / 1.5), '0.462');
});

test('the figures are drawn from the solved laws the page states', () => {
  for (const name of Object.keys(FIGURES)) assert.ok(page.includes(`{fig:${name}}`), `${name} is on the page`);
  for (const t of [0, 1, 3, 8]) {
    near(boatSpeed(t), speedAfterTime((v) => -0.35 * v, 7, t), `boat at ${t}`);
    near(stoneSpeed(t), speedAfterTime((v) => G - 0.4 * v, 0, t), `stone at ${t}`);
  }
  for (const t of [0.5, 2, 4]) {
    near(linearLawSpeed(t), speedAfterTime((v) => -0.8 * v, 10, t), `k v at ${t}`);
    near(squareLawSpeed(t), speedAfterTime((v) => -0.08 * v * v, 10, t), `k v^2 at ${t}`);
  }
  assert.match(FIGURES['resisted-motion-terminal'](), /data-line="second"/, 'the terminal speed is a dashed second line');
  // rising and falling are separate diagrams: the resistance turns round, the weight does not
  const rising = FIGURES['resisted-motion-up']();
  const falling = FIGURES['resisted-motion-down']();
  assert.notEqual(rising, falling);
  for (const svg of [rising, falling, FIGURES['resisted-motion-falling'](), FIGURES['resisted-motion-rising'](), FIGURES['resisted-motion-boat']()]) assert.match(svg, /data-figure="forceDiagram"/);
  assert.ok(page.indexOf('{fig:resisted-motion-up}') < page.indexOf('{fig:resisted-motion-down}'));
  assert.match(page, /<h3>Going up<\/h3><figure class="figure-lg">\{fig:resisted-motion-up\}/);
  assert.match(page, /<h3>Coming down<\/h3><figure class="figure-lg">\{fig:resisted-motion-down\}/);
});

test('every exam part has one mark-scheme line per mark, and the four questions total 24 marks', () => {
  const marked = questions.filter((q) => /data-marks="\d+"/.test(q.opening));
  for (const q of marked) assert.equal(q.markscheme.length, Number(/data-marks="(\d+)"/.exec(q.opening)[1]), q.text.slice(0, 50));
  assert.equal(marked.reduce((sum, q) => sum + Number(/data-marks="(\d+)"/.exec(q.opening)[1]), 0), 6 * 4);
  assert.equal((page.match(/<h3>Question \d \(\d marks\)<\/h3>/g) ?? []).length, 4);
  // the "show that" of question 1 is the formula the worked example reached with numbers
  near((1 / (2 * 0.01)) * ln(1 + (0.01 * 400) / G), 50 * ln(13.8 / G), 'the formula at the worked numbers');
});

test('every multiple-choice question has one right option and a reason on each wrong one', () => {
  for (const q of questions.filter((question) => /data-type="mc"/.test(question.opening))) {
    assert.equal([...q.block.matchAll(/<li data-correct>/g)].length, 1, q.text.slice(0, 50));
    assert.ok([...q.block.matchAll(/<li data-why="/g)].length >= 2, q.text.slice(0, 50));
  }
});

test('the scaffolding plan is carried out in order', () => {
  const at = (text) => { const i = page.indexOf(text); assert.ok(i >= 0, text); return i; };
  // (a) figure, positive direction, then F = ma with the acceleration as a word, before any formula
  assert.ok(at('{fig:resisted-motion-boat}') < at('Worked example: the equation, then the choice of form'));
  assert.ok(at('400 &times; acceleration {m:=-140v}') < at('{m:400 frac(dv, dt)=-140v}'), '(a) the acceleration as a word first');
  // (b) the choosing table of further-kinematics, linked
  assert.ok(at('using the choosing table in <a href="further-kinematics.html">') < at('<h2>2. Slowing down'), '(b) the choosing table');
  // (c) horizontal kv: solve, sketch, interpret
  assert.ok(at('Worked example: the boat, solved, sketched and read') < at('{fig:resisted-motion-boat-speed}'));
  assert.ok(at('{fig:resisted-motion-boat-speed}') < at('<b>Reading the answer.</b>'), '(c) solve, sketch, interpret');
  // (d) terminal speed by a balance of forces before any calculus on falling
  assert.ok(at('<h2>4. Falling: terminal speed without solving anything</h2>') < at('<h2>5. Falling: speed in terms of time</h2>'));
  const lesson4 = page.slice(at('<h2>4. Falling'), at('<h2>5. Falling'));
  assert.doesNotMatch(lesson4.split('<section class="ckw">')[0], /int\(|ln /, '(d) no calculus in lesson 4');
  assert.match(lesson4, /Never set \{m:v=0\}/, '(d) the v = 0 misconception');
  // (e) falling solved, then checked against (d) as t grows
  assert.ok(at('<b>Check against lesson 4:</b>') < at('{fig:resisted-motion-terminal}'), '(e)');
  at('<b>Check by putting it back:</b>');
  // (f) rising: the diagram redrawn, both forces against the motion
  assert.ok(at('Redraw the figure') < at('{fig:resisted-motion-rising}'), '(f)');
  // (g) separate equations, side by side
  assert.ok(at('<h2>7. Up and down are different equations</h2>') < at('<h3>Going up</h3>'), '(g)');
  // (h) constant power: the driving force is P/v
  assert.ok(at('<h2>8. An engine working at constant power</h2>') < at('{m:F=frac(P, v)}'), '(h)');
  // every worked example starts from a positive direction, and the vertical ones are three worked and two faded
  for (const block of page.match(/<div class="worked( faded)?">[\s\S]*?<\/div>/g)) {
    if (/Worked example: two sanity checks|Worked example: from|Worked example: when the parachute|speed on return|a skydiver/.test(block)) continue;
    assert.match(block, /positive|Downwards|Upwards/i, block.slice(0, 80));
  }
  at('Worked example: the time to the top, resistance proportional to v');
  at('Worked example: the greatest height, resistance proportional to v squared');
  at('Worked example: the stone, solved');
  // the sanity checks: k getting closer to 0 for all, units of k for the boards with dimensional analysis
  at('<b>As {m:k} gets closer to 0.</b>');
  at('(for OCR A and OCR MEI, whose courses have dimensional analysis)');
  // Why this works: the plan's wording
  at('Newton&rsquo;s second law holds at every instant, whatever the forces are.');
  at('so the speed is pushed towards that value from both sides and gets closer and closer without the model ever saying it arrives');
});

test('the page facts: boards, g, and the MEI line matches the syllabus', () => {
  assert.notEqual(TOPIC_EXTRAS.facts.usesGravity, false);
  assert.doesNotMatch(TOPIC_EXTRAS.facts.examBoards, /AQA/);
  assert.match(TOPIC_EXTRAS.facts.examBoards, /not the AS/);
  assert.match(TOPIC_EXTRAS.facts.examBoards, /MEI students form the equation of motion and check that a given solution fits it, but are not asked to solve it/);
  const sample = TOPIC_EXTRAS.facts.accuracyNotes.match(/-?\d+\.\d+/g);
  for (const value of sample) assert.ok(!typed.some((q) => q.keys.includes(value)), `the typing sample ${value} is not a key`);
});

test('letters keep their course meanings: D resistance, P power, F driving force; no R, T, I or W quantity, no particle P or Q', () => {
  const maths = [...page.matchAll(/\{m:([^}]*)\}/g)].map((m) => m[1]);
  for (const expression of maths) {
    assert.doesNotMatch(expression.replace(/frac\(d|d\^2|\bd[xtvy]\b|\bdx\b/g, ' '), /(?<![A-Za-z_])[RTIWABQ](?![A-Za-z])/, expression);
  }
  for (const expression of maths.filter((e) => e !== 'F' && /(?<![A-Za-z_])F(?![A-Za-z])/.test(e))) assert.match(expression, /F=frac\(|P=F v/, `F is only the driving force: ${expression}`);
  assert.match(fullPage, /\{m:D\} is the resistance to the motion/);
  assert.match(fullPage, /\{m:P\} is a power in watts and \{m:F\} is the driving force/);
  assert.doesNotMatch(fullPage, /\{m:[pq]\b/, 'no p or q');
  assert.doesNotMatch(fullPage, /\b(just|simply|easy|easily|obviously|clearly|centrifugal)\b/i);
  assert.doesNotMatch(fullPage.replace(/<[^>]*>/g, ' '), /\bbook\b/i);
});

test('the university paragraph is 40 to 80 words, hedged, names no institution and has no link', () => {
  const section = /<h2>Where this is used at university<\/h2>\s*<p>([\s\S]*?)<\/p>/.exec(page)[1];
  const words = section.replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length;
  assert.ok(words >= 40 && words <= 80, `${words} words`);
  assert.match(section, /often|can|may/);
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

test('no two typed keys in one check set are the same, and each set has 4 to 6 questions', () => {
  for (const section of page.split(/<section class="ckw">/).slice(2)) {
    const body = section.split('</section>')[0];
    const keys = [...body.matchAll(/<div class="q" data-answers="([^"]*)"/g)].map((m) => m[1]);
    assert.equal(new Set(keys).size, keys.length, keys.join(', '));
    const count = (body.match(/<div class="q"/g) ?? []).length;
    assert.ok(count >= 4 && count <= 6, `${count} questions`);
  }
  const warmUp = page.split(/<section class="ckw">/)[1].split('<details class="recap">')[0];
  assert.ok((warmUp.match(/<div class="q"/g) ?? []).length <= 3, 'at most three warm-up questions outside the recap');
});

test('the batch 6 review fixes are pinned', () => {
  // the exam greatest speed is 25 (960 kg, 30 kW, 48v), and the time from 15 to 20 is 5.75
  assert.ok(sqrt(30000 / 48) === 25);
  near(timeBetween((v) => (30000 / v - 48 * v) / 960, 15, 20), 5.753641449, 'the exam time');
  assert.match(page, /Show that the greatest speed of the car is 25 metres per second/);
  // the ladder of the "put it back" question works out the equation's own constant, 0.56
  assert.match(page, /work out \{m:9\.8-0\.56v\} from it/);
  assert.doesNotMatch(page, /9\.8-0\.8v/);
  // the exam time wrong message does not print an earlier answer, and names the form
  assert.match(page, /That comes from \{m:v frac\(dv, dx\)\}; a time needs \{m:frac\(dv, dt\)\}\./);
  // the lesson 1 faded example names its constant b, defined in the letters, not k
  assert.match(page, /acceleration is \{m:-b v\} with \{m:b=\}/);
  assert.match(page, /\{m:b\} is the positive constant in an acceleration written/);
  // the puck and the car worked examples each have a force figure
  const puck = FIGURES['resisted-motion-puck']();
  const car = FIGURES['resisted-motion-car']();
  for (const svg of [puck, car]) assert.match(svg, /data-figure="forceDiagram"/);
  assert.ok(page.indexOf('{fig:resisted-motion-puck}') > page.indexOf('Worked example: a puck with resistance'));
  assert.ok(page.indexOf('{fig:resisted-motion-puck}') < page.indexOf('<li>(a) {m:0.15 frac(dv, dt)'));
  assert.ok(page.indexOf('{fig:resisted-motion-car}') > page.indexOf('Worked example: the time to go from 10 to 20'));
  // the Flip it section has a faded example, and its first check no longer starts with a skydiver
  const flip = page.slice(page.indexOf('<h2>Flip it:'), page.indexOf('<h2>Check your knowledge: flip it'));
  assert.equal((flip.match(/<div class="worked faded">/g) ?? []).length, 1);
  assert.doesNotMatch(page.slice(page.indexOf('<h2>Check your knowledge: flip it'), page.indexOf('<h2>Spot the mistake')), /skydiver/);
});
