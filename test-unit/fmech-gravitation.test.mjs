// The Newton's law of gravitation page (src/pages/courses/further-mechanics/gravitation.html): every answer key, every
// wrong-answer value and every faded blank is recomputed here from the numbers in its question, by the closed forms of
// the inverse square law (v^2 = u^2 - 2gR^2(1/R - 1/x), the greatest distance, the escape speed, the work
// mgR^2(1/R - 1/x), the orbit v^2 = gR^2/x), and the closed forms are checked against a step-by-step numerical solution
// of x'' = -gR^2/x^2 and a numerical integral of the pull (so a slip in a formula here cannot agree with a slip on the
// page). A key to 3 significant figures must not sit near a rounding edge: its fourth significant figure is at least
// 0.05 away from a 5. The figures are read back from their data.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { FIGURES, PULL_ON_ONE_KILOGRAM, EARTH_RADIUS_MILLIONS, EARTH_G, LAUNCHES, squaredSpeedAt } from '../src/book/fmech/figures/gravitation.mjs';
import { TOPIC_EXTRAS } from '../src/book/fmech/topics/gravitation.mjs';
import { GLOSSARY_ENTRIES } from '../src/book/fmech/glossary/gravitation.mjs';
import { withoutPushIt } from './support/further-push-it.mjs';

const fullPage = readFileSync(join(import.meta.dirname, '..', 'src', 'pages', 'courses', 'further-mechanics', 'gravitation.html'), 'utf8');
const page = withoutPushIt(fullPage); // the optional "Push it!" questions are checked in fmech-push-it.test.mjs

const exactText = (value) => String(Number(value.toFixed(9)));
/** a key to 3 significant figures, keeping its zeros (49.0), and written in full when large (11200) */
const sf3 = (value) => { const text = value.toPrecision(3); return text.includes('e') ? String(Number(text)) : text; };
const { sqrt, PI } = Math;
const near = (a, b, what, tolerance = 1e-6) => assert.ok(Math.abs(a - b) < tolerance * Math.max(1, Math.abs(b)), `${what}: ${a} against ${b}`);

// ---- the planets on the page ----------------------------------------------------------------------------------------
const EARTH = { g: 9.8, R: 6.4e6 };
const MARS = { g: 3.7, R: 3.4e6 }; // worked examples only
const MOON = { g: 1.6, R: 1.7e6 }; // questions only

// ---- the closed forms ----
const speedAt = ({ g, R }, u, x) => sqrt(u * u - 2 * g * R * R * (1 / R - 1 / x));
const greatestDistance = ({ g, R }, u) => (2 * g * R * R) / (2 * g * R - u * u);
const escapeSpeed = ({ g, R }) => sqrt(2 * g * R);
const work = ({ g, R }, mass, x) => mass * g * R * R * (1 / R - 1 / x);
const orbitSpeed = ({ g, R }, x) => sqrt((g * R * R) / x);
const launchFor = ({ g, R }, x) => sqrt(2 * g * R * (1 - R / x));

// ---- a numerical route sharing nothing with the closed forms --------------------------------------------------------
/** Runge-Kutta in time for x'' = -gR^2/x^2 from the surface (or any x0) at speed v0 outwards: the state when x first reaches target, or the greatest x. */
function fly({ g, R }, x0, v0, target = Infinity) {
  const acceleration = (x) => (-g * R * R) / (x * x);
  let [x, v] = [x0, v0];
  const h = 0.05;
  for (let i = 0; i < 4e6; i += 1) {
    const k1 = [v, acceleration(x)];
    const k2 = [v + (h * k1[1]) / 2, acceleration(x + (h * k1[0]) / 2)];
    const k3 = [v + (h * k2[1]) / 2, acceleration(x + (h * k2[0]) / 2)];
    const k4 = [v + h * k3[1], acceleration(x + h * k3[0])];
    const [nx, nv] = [x + (h * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0])) / 6, v + (h * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1])) / 6];
    if (v0 >= 0 && nv < 0) return { x: x + (nx - x) * (v / (v - nv)), v: 0 };
    if ((v0 >= 0 && nx >= target) || (v0 < 0 && nx <= target)) { const f = (target - x) / (nx - x); return { x: target, v: v + f * (nv - v) }; }
    [x, v] = [nx, nv];
  }
  throw new Error('did not finish');
}
/** The work done against the pull, by Simpson's rule. */
function numericalWork({ g, R }, mass, from, to, steps = 20000) {
  const f = (x) => (mass * g * R * R) / (x * x);
  const h = (to - from) / steps;
  let sum = f(from) + f(to);
  for (let i = 1; i < steps; i += 1) sum += f(from + i * h) * (i % 2 ? 4 : 2);
  return (sum * h) / 3;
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

const km = (metres) => metres / 1000;
const MJ = (joules) => joules / 1e6;
const PLANET_8_9 = { g: 8.9, R: 6.1e6 };
const PLANET_2_4 = { g: 2.4, R: 2.6e6 };
const PLANET_7_2 = { g: 7.2, R: 5.5e6 };
const PLANET_4_5 = { g: 4.5, R: 3.1e6 };
const PLANET_5_5 = { g: 5.5, R: 3.8e6 }; // worked example: released from rest at 2R
const PLANET_5_2 = { g: 5.2, R: 3.0e6 };
const PLANET_6_4 = { g: 6.4, R: 4.5e6 };
const SMALL = { g: 5, R: 2.8e6 };
const EXAM4_U = launchFor(MOON, 5 * MOON.R);

// Each case: the key by a closed form, the same key by the numerical route where there is one, and the slips' values.
const CASES = [
  // warm-up
  { q: 'int(1, 4) frac(1, x^2) dx', key: 1 - 1 / 4, wrongs: [-0.75] },
  { q: 'v frac(dv, dx)=-frac(2, x^2)', key: 2 * (2 / 2 + (4.5 - 2)), wrongs: [3.5] },
  { q: 'radius 50 metres at a steady 20', key: 400 / 50, wrongs: [20 / 50] },
  { q: 'int(2, 10) frac(1, x^2) dx', key: 1 / 2 - 1 / 10, wrongs: [-0.4] },
  { q: 'weight, in newtons, of a 15 kg', key: 15 * 9.8, sig: true, wrongs: [15] },
  // lesson 1
  { q: 'weighs 72 newtons', key: 72 / 25, wrongs: [72 / 5] },
  { q: 'A 30 kg mass is taken to a height', key: (30 * 9.8) / 16, sig: true, wrongs: [294, 73.5, sf3((30 * 9.8) / 9)] },
  { q: 'one sixteenth', key: 4, wrongs: [3, 16] },
  // lesson 2
  { q: 'radius 2.8*10^6 metres and g=5', key: SMALL.g * (SMALL.R / 7e6) ** 2, wrongs: [SMALL.g * (SMALL.R / 7e6), 3 * SMALL.g * (SMALL.R / 7e6) ** 2] },
  { q: '400 kg lander', key: (400 * MOON.g) / 4, wrongs: [400 * MOON.g, (400 * MOON.g) / 2] },
  { q: 'height of 9.6*10^6 metres above', key: EARTH.g * (EARTH.R / (EARTH.R + 9.6e6)) ** 2, sig: true, wrongs: [sf3(EARTH.g * (EARTH.R / 9.6e6) ** 2)] },
  { q: 'at x=2R is 30 newtons', key: 30 * 4, wrongs: [60] },
  // lesson 3
  { q: 'at 9000 metres per second', key: speedAt(EARTH, 9000, 1.5 * EARTH.R), sig: true, numeric: fly(EARTH, EARTH.R, 9000, 1.5 * EARTH.R).v, wrongs: [sf3(sqrt(9000 ** 2 - 2 * 9.8 * 3.2e6)), '4270'] },
  { q: 'at 2100 metres per second', key: speedAt(MOON, 2100, 2 * MOON.R), sig: true, numeric: fly(MOON, MOON.R, 2100, 2 * MOON.R).v, wrongs: [sf3(sqrt(2100 ** 2 - MOON.g * MOON.R / 2))] },
  // lesson 4
  { q: 'u^2=1.5 g R', key: 1 / (1 - 1.5 / 2), wrongs: [3] },
  { q: 'at 1500 metres per second', key: km(greatestDistance(MOON, 1500) - MOON.R), sig: true, numeric: km(fly(MOON, MOON.R, 1500).x - MOON.R), wrongs: [sf3(km(1500 ** 2 / (2 * MOON.g))), sf3(km(greatestDistance(MOON, 1500)))] },
  { q: 'at 7000 metres per second', key: km(greatestDistance(EARTH, 7000)), sig: true, numeric: km(fly(EARTH, EARTH.R, 7000).x), wrongs: [sf3(km(greatestDistance(EARTH, 7000) - EARTH.R))] },
  // lesson 5
  { q: 'radius 6.1*10^6 metres and g=8.9', key: escapeSpeed(PLANET_8_9), sig: true, wrongs: [sf3(sqrt(PLANET_8_9.g * PLANET_8_9.R))] },
  { q: 'at 11 500 metres per second', key: sqrt(11500 ** 2 - 2 * EARTH.g * EARTH.R), sig: true, wrongs: [11500 - escapeSpeed(EARTH)] },
  { q: 'at exactly the escape speed', key: speedAt(EARTH, escapeSpeed(EARTH), 4 * EARTH.R), sig: true, numeric: fly(EARTH, EARTH.R, escapeSpeed(EARTH), 4 * EARTH.R).v, wrongs: [escapeSpeed(EARTH) / 4] },
  // lesson 6
  { q: 'A 4 kg mass is lifted', key: MJ(work(EARTH, 4, 1.25 * EARTH.R)), sig: true, numeric: MJ(numericalWork(EARTH, 4, EARTH.R, EARTH.R + 1.6e6)), wrongs: [sf3(MJ(4 * 9.8 * 1.6e6))] },
  { q: 'h=0.25R', key: 1 / 1.25, wrongs: [1.25] },
  { q: '50 kg probe', key: MJ(50 * MOON.g * MOON.R), numeric: MJ(work(MOON, 50, 1e15)), wrongs: [MJ(work(MOON, 50, 2 * MOON.R))] },
  // lesson 7 (circular orbits, the extension)
  { q: 'circle of radius 2.5*10^6 metres. Find its speed', key: orbitSpeed(MOON, 2.5e6), sig: true, wrongs: [sqrt(MOON.g * 2.5e6)] },
  { q: 'Find the period of its orbit, in hours', key: (2 * PI * 2.5e6) / 1360 / 3600, sig: true, wrongs: [sf3(2.5e6 / 1360 / 3600)] },
  { q: 'in a circle of radius 5R', key: orbitSpeed(EARTH, 5 * EARTH.R), sig: true, wrongs: [sf3(sqrt(EARTH.g * EARTH.R))] },
  // flip it
  { q: 'escape speed 3000 metres per second', key: km(3000 ** 2 / (2 * 2.5)), wrongs: [km(3000 ** 2 / 2.5)] },
  { q: 'two Moon radii above the surface. Find its launch speed', key: launchFor(MOON, 3 * MOON.R), sig: true, numeric: launchFor(MOON, fly(MOON, MOON.R, launchFor(MOON, 3 * MOON.R)).x), wrongs: [sf3(sqrt(2 * MOON.g * 2 * MOON.R))] },
  { q: 'greatest distance of 6R', key: launchFor(EARTH, 6 * EARTH.R), sig: true, wrongs: [sf3(launchFor(EARTH, 7 * EARTH.R))] },
  // mixed review
  { q: 'radius 5.5*10^6 metres and g=7.2', key: escapeSpeed(PLANET_7_2), sig: true, wrongs: [sf3(sqrt(PLANET_7_2.g * PLANET_7_2.R))] },
  { q: '70 kg mass', key: (70 * 9.8) / 16, sig: true, wrongs: [sf3((70 * 9.8) / 9)] },
  { q: 'at 6000 metres per second. Find its greatest height', key: km(greatestDistance(EARTH, 6000) - EARTH.R), sig: true, numeric: km(fly(EARTH, EARTH.R, 6000).x - EARTH.R), wrongs: [sf3(km(6000 ** 2 / (2 * 9.8)))] },
  { q: 'released from rest at 5R', key: sqrt(2 * PLANET_4_5.g * PLANET_4_5.R * (1 - 1 / 5)), sig: true, numeric: -fly(PLANET_4_5, 5 * PLANET_4_5.R, -1e-9, PLANET_4_5.R).v, wrongs: [sf3(sqrt(2 * PLANET_4_5.g * 4 * PLANET_4_5.R))] },
  // exam
  { q: 'R=3.0*10^6 metres and g=5.2', key: sqrt(1.5 * PLANET_5_2.g * PLANET_5_2.R), sig: true, numeric: -fly(PLANET_5_2, 4 * PLANET_5_2.R, -1e-9, PLANET_5_2.R).v, wrongs: [sf3(sqrt(2 * PLANET_5_2.g * 3 * PLANET_5_2.R)), '9680'] },
  { q: 'Find the greatest height of the particle', key: km(greatestDistance(EARTH, 8400) - EARTH.R), sig: true, numeric: km(fly(EARTH, EARTH.R, 8400).x - EARTH.R), wrongs: [sf3(km(greatestDistance(EARTH, 8400)))] },
  { q: 'pull is {m:m g} all the way up'.replace(/\{m:|\}/g, ''), key: km(8400 ** 2 / (2 * 9.8)), sig: true, wrongs: [sf3(km(8400 ** 2 / 9.8))] },
  { q: 'find the escape speed of the planet', key: escapeSpeed(PLANET_6_4), sig: true, wrongs: [sf3(sqrt(PLANET_6_4.g * PLANET_6_4.R))] },
  { q: 'surface at 6000 metres per second. Find its speed at', key: speedAt(PLANET_6_4, 6000, 2 * PLANET_6_4.R), sig: true, numeric: fly(PLANET_6_4, PLANET_6_4.R, 6000, 2 * PLANET_6_4.R).v, wrongs: [sf3(sqrt(6000 ** 2 - PLANET_6_4.g * PLANET_6_4.R / 2))] },
  { q: 'The body in part (b) keeps rising', key: km(greatestDistance(PLANET_6_4, 6000) - PLANET_6_4.R), numeric: km(fly(PLANET_6_4, PLANET_6_4.R, 6000).x - PLANET_6_4.R), wrongs: [km(greatestDistance(PLANET_6_4, 6000))] },
  { q: 'Find U, to 3 significant figures', key: EXAM4_U, sig: true, numeric: launchFor(MOON, fly(MOON, MOON.R, EXAM4_U).x), wrongs: [sf3(launchFor(MOON, 6 * MOON.R))] },
  { q: 'height of one Moon radius above the surface, in metres', key: speedAt(MOON, EXAM4_U, 2 * MOON.R), sig: true, numeric: fly(MOON, MOON.R, EXAM4_U, 2 * MOON.R).v, wrongs: [sf3(EXAM4_U)] },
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
    } else {
      assert.match(question.text, /exactly/, 'an exact key is asked for exactly');
    }
    if (testCase.numeric !== undefined) near(testCase.numeric, testCase.key, 'the numerical route', 1e-4);
    const wrongs = testCase.wrongs.map((w) => (typeof w === 'string' ? w : exactText(w)));
    assert.deepEqual(question.wrongs, wrongs, 'the wrong-answer values');
    for (const wrong of wrongs) assert.ok(!question.keys.includes(wrong), `wrong ${wrong} is also a key`);
    if (question.markscheme.length > 0) assert.ok(question.markscheme.at(-1).includes(key), 'the last mark names the answer');
  });
}

test('every answer that uses g = 9.8 for the Earth is asked to 3 significant figures', () => {
  for (const q of typed.filter((question) => /Earth/.test(question.text))) assert.match(q.text, /to 3 significant figures/, q.text.slice(0, 60));
});

test('exam question 4(b) gives the same answer from U rounded in part (a)', () => {
  const rounded = Number(sf3(EXAM4_U));
  assert.equal(sf3(sqrt(rounded ** 2 - MOON.g * MOON.R)), sf3(speedAt(MOON, EXAM4_U, 2 * MOON.R)));
  const fromRounded = sqrt(rounded ** 2 - MOON.g * MOON.R);
  assert.ok(Math.abs(fromRounded - 1285) > 1 && Math.abs(fromRounded - 1275) > 1, 'the rounded route is clear of a rounding edge');
});

test('every faded blank is recomputed', () => {
  const blanks = [...page.matchAll(/<div class="worked faded">([\s\S]*?)<\/details>/g)].map((m) => [...m[1].matchAll(/<span class="blank" data-answers="([^"]*)"/g)].map((b) => b[1]));
  assert.deepEqual(blanks, [
    [exactText(2.5 ** 2), exactText(185 / 2.5 ** 2)],
    [exactText(3.4 / 5.0), sf3(MARS.g * (3.4 / 5.0) ** 2)],
    [exactText((4000 ** 2 - MARS.g * MARS.R) / 1e6), sf3(speedAt(MARS, 4000, 2 * MARS.R))],
    [exactText((2 * MARS.g * MARS.R) / 1e6), sf3(km(greatestDistance(MARS, 3000) - MARS.R))],
    [exactText((2 * PLANET_2_4.g * PLANET_2_4.R) / 1e6), sf3(escapeSpeed(PLANET_2_4))],
    [exactText(MJ(work(MARS, 10, 2 * MARS.R))), exactText(MJ(10 * MARS.g * MARS.R))],
    [exactText((MARS.g * MARS.R) / 2 / 1e6), sf3(orbitSpeed(MARS, 2 * MARS.R))],
    [exactText(km(6600 ** 2 / 12))],
  ]);
  for (const value of [MARS.g * (3.4 / 5.0) ** 2, speedAt(MARS, 4000, 2 * MARS.R), km(greatestDistance(MARS, 3000) - MARS.R), escapeSpeed(PLANET_2_4), orbitSpeed(MARS, 2 * MARS.R)]) {
    const digits = value / 10 ** (Math.floor(Math.log10(value)) - 2);
    assert.ok(Math.abs(digits - Math.floor(digits) - 0.5) > 0.05, `faded ${value} not near a rounding edge`);
  }
  near(fly(MARS, MARS.R, 4000, 2 * MARS.R).v, speedAt(MARS, 4000, 2 * MARS.R), 'Mars at 2R, numerically', 1e-4);
  near(fly(MARS, MARS.R, 3000).x, greatestDistance(MARS, 3000), 'Mars greatest distance, numerically', 1e-4);
});

test('the worked examples are right', () => {
  near(7840 / 2.25, 3484.44, 'the satellite at 1.5 radii', 1e-5);
  assert.equal(sf3(1500 * 9.8 * 0.64), '9410');
  near(speedAt(EARTH, 8000, 2 * EARTH.R), 1131.37, 'fired at 8000 to 2R', 1e-5);
  near(fly(EARTH, EARTH.R, 8000, 2 * EARTH.R).v, 1131.37, 'fired at 8000, numerically', 1e-4);
  near(greatestDistance(EARTH, 5000), 7.99299e6, 'greatest distance at 5000', 1e-5);
  near(fly(EARTH, EARTH.R, 5000).x, 7.99299e6, 'greatest distance at 5000, numerically', 1e-4);
  assert.equal(sf3(km(greatestDistance(EARTH, 5000) - EARTH.R)), '1590');
  assert.equal(greatestDistance({ g: 1, R: 1 }, 1), 2, 'u^2 = gR reaches 2R');
  assert.equal(escapeSpeed(EARTH), 11200);
  near(escapeSpeed(MARS), 5015.97, 'Mars escape speed', 1e-5);
  near(sqrt(PLANET_5_5.g * PLANET_5_5.R), 4571.65, 'released from rest at 2R, closed form', 1e-5);
  near(-fly(PLANET_5_5, 2 * PLANET_5_5.R, -1e-9, PLANET_5_5.R).v, 4571.65, 'released from rest at 2R, numerically', 1e-4);
  assert.equal(sf3(4571.65), '4570');
  near(work(EARTH, 2, EARTH.R + 1000), 19596.94, 'the small height', 1e-6);
  near(numericalWork(EARTH, 2, EARTH.R, EARTH.R + 1000), 19596.94, 'the small height, numerically', 1e-6);
  near(work(EARTH, 1000, 3 * EARTH.R), 4.18133e10, 'to 3R', 1e-5);
  near(orbitSpeed(EARTH, 6.76e6), 7705.83, 'the low orbit', 1e-5);
  near((2 * PI * 6.76e6) / orbitSpeed(EARTH, 6.76e6), 5511.97, 'its period', 1e-5);
  assert.equal(6000 ** 2 / (2 * 4.5), 4e6, 'from the escape speed back to the radius');
  near(launchFor(EARTH, 3.5 * EARTH.R), 9465.73, 'from 3.5R back to the launch speed', 1e-5);
  near(sqrt(81e6 - (2 / 3) * 9.8 * 6.4e6), 6259.93, 'lesson 3 question 1 solution', 1e-5);
});

test('no question reuses a worked example\'s planet other than the Earth, and Mars is in worked examples only', () => {
  for (const q of questions) assert.doesNotMatch(q.text, /Mars|3\.4\*10\^6 metres, g=3\.7|g=3\.7/, q.text.slice(0, 60));
  const worked = [...page.matchAll(/<div class="worked(?: faded)?">([\s\S]*?)<\/div>/g)].map((m) => m[1]).join(' ');
  assert.doesNotMatch(worked, /Moon/, 'the Moon is for questions only');
});

test('the figures are drawn from the law the page states', () => {
  for (const name of Object.keys(FIGURES)) assert.ok(page.includes(`{fig:${name}}`), `${name} is on the page`);
  near(PULL_ON_ONE_KILOGRAM(EARTH_RADIUS_MILLIONS), EARTH_G, 'the surface pull on 1 kg');
  near(PULL_ON_ONE_KILOGRAM(2 * EARTH_RADIUS_MILLIONS), EARTH_G / 4, 'a quarter at 2R');
  assert.equal(EARTH_RADIUS_MILLIONS * 1e6, EARTH.R);
  // the hatched area is the work on 1 kg from R to 2R: half of the rectangle mgR
  near(work(EARTH, 1, 2 * EARTH.R), 0.5 * 9.8 * EARTH.R, 'half the rectangle');
  const planet = FIGURES['gravitation-planet']();
  assert.match(planet, /data-figure="planetLine" data-bodies="3"/);
  assert.match(planet, /data-force="k\/x\^2"/);
  assert.match(FIGURES['gravitation-rising'](), /data-bodies="1,4.4"/);
  assert.match(FIGURES['gravitation-work'](), /data-figure="forceGraph"/);
  assert.match(FIGURES['gravitation-orbit'](), /data-figure="circleFromAbove"/);
});

test('every exam part has one mark-scheme line per mark, and the four questions total 29 marks', () => {
  const marked = questions.filter((q) => /data-marks="\d+"/.test(q.opening));
  for (const q of marked) assert.equal(q.markscheme.length, Number(/data-marks="(\d+)"/.exec(q.opening)[1]), q.text.slice(0, 50));
  assert.equal(marked.reduce((sum, q) => sum + Number(/data-marks="(\d+)"/.exec(q.opening)[1]), 0), 8 + 7 + 8 + 6);
  assert.equal((page.match(/<h3>Question \d \(\d marks\)<\/h3>/g) ?? []).length, 4);
});

test('the optional orbit lesson feeds no mixed review or exam question', () => {
  const after = page.slice(page.indexOf('<h2>Check your knowledge: mixed review</h2>'));
  assert.doesNotMatch(after.slice(0, after.indexOf('<h2>Modelling assumptions</h2>')), /orbit/i);
  assert.match(page, /<h2>7\. Circular orbits<\/h2>\s*<p class="muted"><b>Boards\.<\/b>/);
});

test('every multiple-choice question has one right option and a reason on each wrong one', () => {
  for (const q of questions.filter((question) => /data-type="mc"/.test(question.opening))) {
    assert.equal([...q.block.matchAll(/<li data-correct>/g)].length, 1, q.text.slice(0, 50));
    assert.ok([...q.block.matchAll(/<li data-why="/g)].length >= 2, q.text.slice(0, 50));
  }
});

test('the scaffolding plan is carried out in order', () => {
  const at = (text) => { const i = page.indexOf(text); assert.ok(i >= 0, text); return i; };
  // (a) numbers at one, two and three radii, with both misconceptions answered
  assert.ok(at('weighs {m:10*9.8=98} newtons') < at('So {m:g=9.8} is not the same everywhere'));
  at('two radii from the <i>centre</i> is only one radius above the <i>ground</i>');
  // (b) fit the constant to g at the surface
  assert.ok(at('<h2>2. Finding the constant') < at('{m:k=m g R^2}'));
  at('Nothing needs to be looked up');
  // (c) the equation of motion, outwards positive, the force negative; (d) v dv/dx integrated with limits
  assert.ok(at('{m:m v frac(dv, dx)=-frac(m g R^2, x^2)}. The minus sign') < at('{m:int(u, v) w dw=int(R, x) -frac(g R^2, s^2) ds}'));
  // (e) the greatest distance where v = 0; (f) the escape speed as a limit; (g) mgh as the approximation
  assert.ok(at('<h2>4. The greatest distance reached</h2>') < at('<h2>5. Escape speed</h2>'));
  at('As {m:x} grows without limit, {m:v^2} tends to {m:u^2-2 g R}');
  at('So the old formula is the new one&rsquo;s approximation for small heights');
  // extra: two worked and two faded on (c) to (e) with different planets, and a numerical comparison for (g)
  const lessons3to4 = page.slice(at('<h2>3. Rising a long way'), at('<h2>Check your knowledge: the greatest distance</h2>'));
  assert.ok((lessons3to4.match(/<div class="worked">/g) ?? []).length >= 2);
  assert.equal((lessons3to4.match(/<div class="worked faded">/g) ?? []).length, 2);
  at('Worked example: a small height');
});

test('the page facts: the board line, g used, and the typing sample is not a key', () => {
  assert.notEqual(TOPIC_EXTRAS.facts.usesGravity, false);
  assert.match(TOPIC_EXTRAS.facts.examBoards, /^Edexcel Further Mechanics 2 \(4\.1, in the A-level only\) is the only board/);
  assert.match(TOPIC_EXTRAS.facts.examBoards, /Students of the other boards can skip this page/);
  const samples = TOPIC_EXTRAS.facts.accuracyNotes.match(/\d+(?:\.\d+)?/g) ?? [];
  for (const sample of samples) assert.ok(!typed.some((q) => q.keys.includes(sample)), `${sample} is a key`);
});

test('letters keep their course meanings: R is the radius, no P, D, F, I, T or G as a quantity, no p or q', () => {
  const maths = [...page.matchAll(/\{m:([^}]*)\}/g)].map((m) => m[1]);
  for (const expression of maths) assert.doesNotMatch(expression.replace(/frac\(d|\bd[xtvy]\b/g, ' '), /(?<![A-Za-z_])[PDFITG](?![A-Za-z])/, expression);
  assert.doesNotMatch(fullPage, /\{m:[pq]\b/, 'no p or q');
  assert.match(fullPage, /on this page it is never a normal reaction/);
  assert.doesNotMatch(fullPage, /\b(just|simply|easy|easily|obviously|clearly|centrifugal)\b/i);
  assert.doesNotMatch(fullPage.replace(/<[^>]*>/g, ' '), /\bbook\b/i);
});

test('the university paragraph is 40 to 80 words, hedged, names no institution and has no link', () => {
  const section = /<h2>Where this is used at university<\/h2>\s*<p>([\s\S]*?)<\/p>/.exec(page)[1];
  const words = section.replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length;
  assert.ok(words >= 40 && words <= 80, `${words} words`);
  assert.doesNotMatch(section, /<a |University of|College/);
  assert.match(section, /often|many/);
  assert.match(page, /href="further-kinematics\.html"/);
  assert.match(page, /href="circular-motion\.html"/);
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

test('no two typed keys in one check set are the same, and each check set has 4 to 6 questions', () => {
  for (const section of page.split(/<section class="ckw">/).slice(2)) {
    const body = section.split('</section>')[0];
    const keys = [...body.matchAll(/<div class="q" data-answers="([^"]*)"/g)].map((m) => m[1]);
    assert.equal(new Set(keys).size, keys.length, keys.join(', '));
    const count = (body.match(/<div class="q"/g) ?? []).length;
    assert.ok(count >= 4 && count <= 6, `${count} questions`);
  }
});

test('the escape graph: one launch stops at a finite distance, one tends to zero, one tends to u^2 - 2gR', () => {
  const { above, escape, below } = LAUNCHES;
  const svg = FIGURES['gravitation-escape']();
  const greatest = Number(/data-greatest="([\d.]+)"/.exec(svg)[1]);
  assert.ok(Math.abs(squaredSpeedAt(below, greatest)) < 0.01, 'v is zero at the greatest distance');
  assert.ok(squaredSpeedAt(escape, 1e9) > 0 && squaredSpeedAt(escape, 1e9) < 1e-6);
  assert.ok(Math.abs(squaredSpeedAt(above, 1e9) - (above - 1)) < 1e-6);
  assert.equal([...svg.matchAll(/data-launch="/g)].length, 3);
});
