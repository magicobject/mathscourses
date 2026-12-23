// The Complete circles and leaving the circle topic page (src/pages/courses/further-mechanics/leaving-the-circle.html):
// every answer key, every wrong-answer value and every faded blank is recomputed here from the numbers in each question,
// by formula (energy, the radial equation, the condition T = 0 or R = 0, then projectile motion), and the page's
// figures are read back from their data.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { FIGURES } from '../src/book/fmech/figures/leaving-the-circle.mjs';
import { TOPIC_EXTRAS } from '../src/book/fmech/topics/leaving-the-circle.mjs';
import { GLOSSARY_ENTRIES } from '../src/book/fmech/glossary/leaving-the-circle.mjs';
import { withoutPushIt } from './support/further-push-it.mjs';

const fullPage = readFileSync(join(import.meta.dirname, '..', 'src', 'pages', 'courses', 'further-mechanics', 'leaving-the-circle.html'), 'utf8');
const page = withoutPushIt(fullPage); // the optional "Push it!" questions are checked in fmech-push-it.test.mjs

// ---- independent formulae -------------------------------------------------------------------------------------
const G = 9.8;
const cos = (degrees) => Math.cos((degrees * Math.PI) / 180);
const sin = (degrees) => Math.sin((degrees * Math.PI) / 180);
const acosDegrees = (value) => (Math.acos(value) * 180) / Math.PI;
const exactText = (value) => String(Number(value.toFixed(9)));
const sf3 = (value) => String(Number(value.toPrecision(3)));
/** a 3 significant figure answer written in full, as the page writes it (4.90, -0.530, 0.0327) */
const full3 = (value) => value.toPrecision(3);
/** the cosine of the slack angle on a string (from the downward vertical): T = m u^2/r - m g (2 - 3 cos theta) = 0 */
const slackCos = (radius, u) => (2 - u ** 2 / (G * radius)) / 3;
const slackAngle = (radius, u) => acosDegrees(slackCos(radius, u));
/** the greatest angle of a particle that stops on the circle (rod, or a string below the centre): u^2 = 2 g r (1 - cos theta) */
const stopAngle = (radius, u) => acosDegrees(1 - u ** 2 / (2 * G * radius));
/** the angle from the upward vertical at which a particle leaves the outside of a sphere, speed w at the top */
const sphereAngle = (radius, w) => acosDegrees(2 / 3 + w ** 2 / (3 * G * radius));
/** the greatest height above the lowest point after a string goes slack: the slack height plus the rise of the vertical part */
const greatestHeightAfterSlack = (radius, u) => {
  const c = slackCos(radius, u);
  const speedSquared = -G * radius * c;
  return radius * (1 - c) + (speedSquared * (1 - c * c)) / (2 * G);
};
/** the launch speed from the slack angle: u^2 = g r (2 - 3 cos theta) */
const launchFromSlack = (radius, angle) => Math.sqrt(G * radius * (2 - 3 * cos(angle)));

const questions = page.split(/(?=<div class="q[" ])/).slice(1).map((block) => {
  const opening = block.slice(0, block.indexOf('>') + 1);
  const answers = /data-answers="([^"]*)"/.exec(opening)?.[1];
  return {
    block,
    opening,
    text: /<p class="qtext">([\s\S]*?)<\/p>/.exec(block)[1],
    keys: answers === undefined ? null : answers.split(';'),
    wrongs: [...block.matchAll(/data-if="([^"]*)"/g)].map((m) => m[1].split(';')[0]),
    markscheme: [...(/<ul class="markscheme">([\s\S]*?)<\/ul>/.exec(block)?.[1] ?? '').matchAll(/<li>([\s\S]*?)<\/li>/g)].map((m) => m[1]),
  };
});
const typed = questions.filter((q) => q.keys !== null);

// the key is to 3 significant figures (written in full, as 14.0) unless it is exact. wrongs: the first value of each data-if.
const CASES = [
  // warm-up and recap
  { q: 'length 0.9 metres passes the highest point', key: sf3((0.3 * 3.5 ** 2) / 0.9 - 0.3 * G), wrongs: [sf3((0.3 * 3.5 ** 2) / 0.9 + 0.3 * G), sf3((0.3 * 3.5 ** 2) / 0.9)] },
  { q: 'projected at 5 metres per second at 40', key: sf3((5 * sin(40)) ** 2 / (2 * G)), wrongs: [sf3(25 / (2 * G))] },
  { q: 'Solve', key: exactText(acosDegrees(-0.5)), wrongs: ['60'] },
  { q: 'length 0.75 metres moves in a vertical circle, with speed 7', key: sf3(Math.sqrt(49 - 4 * G * 0.75)), wrongs: [sf3(Math.sqrt(49 - 2 * G * 0.75))] },
  // lesson 1
  { q: 'length 0.8 metres, which turns', key: full3((0.4 * 4) / 0.8 - 0.4 * G), wrongs: [exactText(0.4 * G - (0.4 * 4) / 0.8), exactText((0.4 * 4) / 0.8 + 0.4 * G)] },
  { q: 'mass 0.05 kilograms', key: sf3((0.05 * 4) / 0.3 - 0.05 * G), wrongs: [sf3((0.05 * 4) / 0.3 + 0.05 * G)] },
  // lesson 2
  { q: 'rod of length 1.2', key: sf3(Math.sqrt(4 * G * 1.2)), wrongs: [sf3(Math.sqrt(5 * G * 1.2))] },
  { q: 'rod of length 0.5 metres leaves the lowest point of a vertical circle at 4', key: sf3(stopAngle(0.5, 4)), wrongs: [sf3(acosDegrees(-(1 - 16 / (2 * G * 0.5))))] },
  { q: 'rod of length 1.1', key: sf3(Math.sqrt(7.5 ** 2 - 4 * G * 1.1)), wrongs: [sf3(Math.sqrt(7.5 ** 2 - 2 * G * 1.1))] },
  { q: 'radius 0.35', key: Math.sqrt(4 * G * 0.35).toFixed(2), wrongs: [sf3(Math.sqrt(5 * G * 0.35))] },
  // lesson 3
  { q: 'length 1.8 metres', key: Math.sqrt(G * 1.8).toFixed(2), wrongs: [sf3(G * 1.8), '0'] },
  { q: 'length 0.8 metres passes the highest point', key: sf3((0.25 * 12.25) / 0.8 - 0.25 * G), wrongs: [sf3((0.25 * 12.25) / 0.8 + 0.25 * G)] },
  { q: 'radius 9 metres', key: sf3(Math.sqrt(G * 9)), wrongs: ['0'] },
  // lesson 4
  { q: 'length 1.5 metres moves', key: sf3(Math.sqrt(5 * G * 1.5)), wrongs: [sf3(Math.sqrt(4 * G * 1.5))] },
  { q: 'radius 4 metres', key: Math.sqrt(5 * G * 4).toFixed(1), wrongs: [sf3(Math.sqrt(G * 4))] },
  { q: 'same length', key: sf3(Math.sqrt(5 / 4)), wrongs: [exactText(5 / 4)] },
  // lesson 5
  { q: 'length 0.6 metres leaves the lowest point of a vertical circle at 4.5', key: sf3(slackAngle(0.6, 4.5)), wrongs: [sf3(acosDegrees(-slackCos(0.6, 4.5)))] },
  { q: 'length 1 metre leaves', key: sf3(1 * (1 - slackCos(1, 6))), wrongs: [sf3(-slackCos(1, 6))] },
  { q: 'length 0.7 metres leaves the lowest point of a vertical circle at 5', key: sf3(Math.sqrt(-G * 0.7 * slackCos(0.7, 5))), wrongs: [sf3(-G * 0.7 * slackCos(0.7, 5))] },
  { q: 'hoop of radius 2 metres', key: sf3(slackAngle(2, 6.8)), wrongs: [sf3(acosDegrees(-slackCos(2, 6.8)))] },
  // lesson 6
  { q: 'length 0.7 metres leaves the lowest point of a vertical circle at 3', key: sf3(stopAngle(0.7, 3)), wrongs: [sf3(acosDegrees(-(1 - 9 / (2 * G * 0.7))))] },
  { q: 'length 1.5 metres leaves', key: sf3(16 / (2 * G)), wrongs: [sf3(16 / G)] },
  { q: 'length 1.6 metres', key: Math.sqrt(2 * G * 1.6).toFixed(2), wrongs: [sf3(Math.sqrt(G * 1.6))] },
  // lesson 7
  { q: 'radius 0.8 metres', key: sf3(0.8 / 3), wrongs: [sf3((0.8 * 2) / 3)] },
  { q: 'radius 1.2 metres', key: Math.sqrt((2 / 3) * G * 1.2).toFixed(2), wrongs: [exactText((2 / 3) * G * 1.2)] },
  { q: 'radius 3 metres', key: sf3(sphereAngle(3, 3)), wrongs: [sf3(sphereAngle(1, 0))] },
  { q: 'radius 0.9 metres', key: sf3(Math.sqrt(G * 0.9)), wrongs: [exactText(G * 0.9)] },
  // lesson 8
  { q: 'length 0.6 metres leaves the lowest point of a vertical circle at 4.8', key: greatestHeightAfterSlack(0.6, 4.8).toFixed(2), wrongs: [sf3(0.6 * (1 - slackCos(0.6, 4.8)) - (G * 0.6 * slackCos(0.6, 4.8)) / (2 * G))] },
  { q: 'length 0.4 metres leaves', key: sf3(180 - slackAngle(0.4, 4.1)), wrongs: [sf3(slackAngle(0.4, 4.1) - 90)] },
  { q: '2 metres per second at 50', key: ((2 * sin(50)) ** 2 / (2 * G)).toFixed(3), wrongs: [sf3(4 / (2 * G))] },
  // flip it
  { q: 'makes 150 degrees', key: launchFromSlack(0.6, 150).toFixed(2), wrongs: [sf3(launchFromSlack(0.6, 150) ** 2)] },
  { q: 'mass 0.45 kilograms', key: sf3(6 * 0.45 * G), wrongs: [sf3(5 * 0.45 * G), exactText(0.45 * G)] },
  { q: 'makes 40 degrees with the upward vertical', key: sf3(Math.sqrt(G * (3 * cos(40) - 2))), wrongs: [sf3(G * (3 * cos(40) - 2))] },
  { q: 'makes 110 degrees', key: sf3(launchFromSlack(0.9, 110)), wrongs: [sf3(Math.sqrt(G * 0.9 * (2 + 3 * cos(110))))] },
  // mixed review
  { q: 'radius 0.25 metres', key: Math.sqrt(5 * G * 0.25).toFixed(2), wrongs: [sf3(Math.sqrt(4 * G * 0.25))] },
  { q: 'length 1.3 metres', key: sf3(slackAngle(1.3, 5.5)), wrongs: [sf3(acosDegrees(-slackCos(1.3, 5.5)))] },
  { q: 'radius 2.5 metres', key: sf3(Math.sqrt((2 / 3) * G * 2.5)), wrongs: [sf3(Math.sqrt(G * 2.5))] },
  { q: 'rod of length 0.5 metres leaves the lowest point of a vertical circle at 3', key: sf3(stopAngle(0.5, 3)), wrongs: [sf3(acosDegrees(-(1 - 9 / (2 * G * 0.5))))] },
  // exam
  { q: 'For {m:u=6.4}', key: sf3(slackAngle(1, 6.4)), wrongs: [sf3(acosDegrees(-slackCos(1, 6.4)))] },
  { q: 'Given that {m:r=1.6} and {m:w=2}', key: sf3(sphereAngle(1.6, 2)), wrongs: [sf3(sphereAngle(1, 0))] },
  { q: 'leaves the surface at once, in metres per second. Type', key: sf3(Math.sqrt(G * 1.6)), wrongs: [sf3(G * 1.6)] },
  { q: 'speed of the particle at its lowest point', key: sf3(Math.sqrt(2 * G * 1.4)), wrongs: [sf3(2 * G * 1.4)] },
  { q: 'immediately after it meets the peg', key: sf3(0.5 * G + (0.5 * 2 * G * 1.4) / 0.45), wrongs: [sf3(0.5 * G + (0.5 * 2 * G * 1.4) / 1.4)] },
  { q: 'when the string goes slack, in metres per second. Type', key: sf3(Math.sqrt(-G * 0.8 * cos(120))), wrongs: [sf3(-G * 0.8 * cos(120))] },
  { q: 'greatest height above the lowest point that the particle reaches, in metres. Type', key: greatestHeightAfterSlack(0.8, Math.sqrt(3.5 * G * 0.8)).toFixed(2), wrongs: [(0.8 * 1.5 + (-G * 0.8 * cos(120)) / (2 * G)).toFixed(2)] },
];

test('every typed question on the page has a recomputed case, and every case is on the page once', () => {
  assert.equal(CASES.length, typed.length, `${typed.length} typed questions on the page`);
  for (const testCase of CASES) {
    const matches = typed.filter((q) => q.text.includes(testCase.q));
    assert.equal(matches.length, 1, `"${testCase.q}" matched ${matches.length}`);
  }
});

for (const testCase of CASES) {
  test(`key and wrong answers of: ${testCase.q}`, () => {
    const question = typed.find((q) => q.text.includes(testCase.q));
    assert.equal(Number(question.keys[0]), Number(testCase.key), 'the key');
    assert.equal(question.keys[0], testCase.key, 'the key is written as recomputed');
    const wrongs = testCase.wrongs.map((value) => (typeof value === 'string' ? value : exactText(value)));
    assert.deepEqual(question.wrongs.map(Number), wrongs.map(Number), 'the wrong-answer values');
    for (const wrong of question.wrongs) assert.ok(!question.keys.includes(wrong), `wrong ${wrong} is also a key`);
    if (question.markscheme.length > 0) assert.ok(question.markscheme.at(-1).includes(question.keys[0]), 'the last mark names the answer');
  });
}

test('every faded blank is recomputed', () => {
  const blanks = [...page.matchAll(/<div class="worked faded">([\s\S]*?)<\/details>/g)].map((m) => [...m[1].matchAll(/<span class="blank" data-answers="([^"]*)"/g)].map((b) => b[1]));
  assert.deepEqual(blanks, [
    [exactText((0.1 * 2.25) / 0.5), full3((0.1 * 2.25) / 0.5 - 0.1 * G)],
    [exactText(4 * G * 0.6), sf3(Math.sqrt(4 * G * 0.6))],
    [exactText(G * 1.1), sf3(Math.sqrt(G * 1.1))],
    [exactText(5 * G * 1.3), sf3(Math.sqrt(5 * G * 1.3))],
    [sf3(25 / (G * 0.8)), sf3(slackCos(0.8, 5)), sf3(slackAngle(0.8, 5))],
    [sf3(12.96 / (2 * G * 1.2)), sf3(stopAngle(1.2, 3.6))],
    [full3(1.44 / (3 * G * 1.5)), full3(2 / 3 + 1.44 / (3 * G * 1.5)), full3(sphereAngle(1.5, 1.2))],
    [full3((2 / 3) * G * 0.75), sf3(Math.sqrt((2 / 3) * G * 0.75) * (2 / 3))],
    [sf3(launchFromSlack(0.8, 135) ** 2), sf3(launchFromSlack(0.8, 135))],
  ]);
});

test('the worked results printed on the page are the recomputed ones', () => {
  const printed = [
    [(0.5 * 1) / 0.4 - 0.5 * G, 2], [Math.sqrt(4 * G * 0.9), 4], [Math.sqrt(6.5 ** 2 - 4 * G * 0.8), 1], [25 - 4 * G * 0.7, 2],
    [Math.sqrt(G * 0.7), 4], [(0.3 * 4) / 0.6 - 0.3 * G, 2], [Math.sqrt(5 * G * 0.5), 4], [Math.sqrt(5 * G * 0.6), 4],
    [(0.3 * 4.6 ** 2) / 0.4 - 5 * 0.3 * G, 2], [slackAngle(0.5, 4.2), 2], [Math.sqrt(-G * 0.5 * slackCos(0.5, 4.2)), 4],
    [0.5 * (1 - slackCos(0.5, 4.2)), 5], [stopAngle(0.5, 2.8), 3], [acosDegrees(2 / 3), 3], [sphereAngle(2, 2), 3],
    [greatestHeightAfterSlack(0.5, 4.2), 5], [launchFromSlack(0.5, 130), 4], [6 * 0.25 * G, 1],
  ];
  for (const [value, places] of printed) assert.ok(page.includes(value.toFixed(places)), `${value.toFixed(places)} is printed`);
  // the slack point's speed from T = 0 agrees with energy
  assert.ok(Math.abs(-G * 0.5 * slackCos(0.5, 4.2) - (4.2 ** 2 - 2 * G * 0.5 * (1 - slackCos(0.5, 4.2)))) < 1e-9);
  // the sphere example: still on at 30 degrees, already off at 50
  const reactionPerMass = (angle) => G * cos(angle) - (2 * G * 1.5 * (1 - cos(angle))) / 1.5;
  assert.ok(reactionPerMass(30) > 0 && reactionPerMass(50) < 0);
});

test('the running example: one string of length 0.5 m and three launch speeds, one for each outcome', () => {
  const [twoGr, fiveGr] = [2 * G * 0.5, 5 * G * 0.5];
  assert.ok(2.8 ** 2 <= twoGr, '2.8 oscillates');
  assert.ok(4.2 ** 2 > twoGr && 4.2 ** 2 < fiveGr, '4.2 goes slack');
  assert.ok(5.5 ** 2 >= fiveGr, '5.5 goes round');
  // exam question 1: 1 m with 4, 6.4 and 7.2 (2gr = 19.6, 5gr = 49)
  assert.ok(4 ** 2 <= 2 * G && 6.4 ** 2 > 2 * G && 6.4 ** 2 < 5 * G && 7.2 ** 2 >= 5 * G);
  // exam question 3: the peg's circle is complete; exam question 4 goes slack at 120 degrees
  assert.ok(2 * G * 1.4 >= 5 * G * 0.45, 'the peg 0.95 m below O leaves a circle of radius 0.45 m, which is complete');
  assert.ok(Math.abs(slackCos(0.8, Math.sqrt(3.5 * G * 0.8)) + 0.5) < 1e-12);
  // every slack question really goes slack, and every sphere question stays on at first
  for (const [radius, u] of [[0.6, 4.5], [1, 6], [0.7, 5], [2, 6.8], [1.3, 5.5], [0.6, 4.8], [0.4, 4.1], [0.8, 5], [1, 6.4]]) assert.ok(u ** 2 > 2 * G * radius && u ** 2 < 5 * G * radius, `${radius}, ${u}`);
  for (const [radius, w] of [[2, 2], [1.5, 1.2], [3, 3], [1.6, 2]]) assert.ok(w ** 2 < G * radius);
});

test('the exam and later-step answers are not on a rounding edge', () => {
  const values = [slackAngle(1, 6.4), sphereAngle(1.6, 2), Math.sqrt(G * 1.6), Math.sqrt(2 * G * 1.4), 0.5 * G + (0.5 * 2 * G * 1.4) / 0.45,
    180 - slackAngle(0.4, 4.1), launchFromSlack(0.5, 130), sphereAngle(1.5, 1.2), Math.sqrt(4 * G * 1.7), Math.sqrt(5 * G * 1.7),
    Math.sqrt(-G * 0.8 * cos(120)), greatestHeightAfterSlack(0.8, Math.sqrt(3.5 * G * 0.8)), greatestHeightAfterSlack(0.6, 4.8),
    greatestHeightAfterSlack(0.5, 4.2), stopAngle(1.2, 3.6), stopAngle(0.5, 4), slackAngle(2, 6.8), 6 * 0.45 * G];
  for (const value of values) {
    const scale = 10 ** (2 - Math.floor(Math.log10(Math.abs(value))));
    const fraction = (value * scale) % 1;
    assert.ok(Math.abs(fraction - 0.5) > 0.05, `${value} is on a rounding edge`);
  }
  // exam 4(c) uses the rounded speed of 4(b): both routes give 1.35
  assert.equal((1.2 + (1.98 ** 2 * sin(60) ** 2) / (2 * G)).toFixed(2), greatestHeightAfterSlack(0.8, Math.sqrt(3.5 * G * 0.8)).toFixed(2));
});

test('every exam part has one mark-scheme line per mark, 34 marks in all', () => {
  const marked = questions.filter((q) => /data-marks="\d+"/.test(q.opening));
  assert.equal(marked.length, 12);
  for (const q of marked) assert.equal(q.markscheme.length, Number(/data-marks="(\d+)"/.exec(q.opening)[1]), q.text.slice(0, 50));
  assert.equal(marked.reduce((sum, q) => sum + Number(/data-marks="(\d+)"/.exec(q.opening)[1]), 0), 34);
});

test('every multiple-choice question has one right option, a reason on each wrong one, and a ladder', () => {
  const multipleChoice = questions.filter((q) => /data-type="mc"/.test(q.opening));
  assert.ok(multipleChoice.length >= 10);
  for (const q of multipleChoice) {
    assert.equal([...q.block.matchAll(/<li data-correct>/g)].length, 1, q.text.slice(0, 50));
    assert.ok([...q.block.matchAll(/<li data-why="/g)].length >= 2, q.text.slice(0, 50));
    assert.match(q.block, /<ol class="ladder">/);
  }
});

test('the scaffolding plan: the support table first, the rod, the string at the top, then slack, outcomes, sphere and projectile, and Why it works', () => {
  const order = ['<h2>1. Strings and rods are different', '<h2>2. A rod: reaching the highest point is enough', '<h2>3. A string: it must stay taut at the top', '<h2>4. The least speed for complete circles', '<h2>5. Where does the string go slack?', '<h2>6. Oscillate, go slack or go round: three outcomes', '<h2>7. Sliding off the outside of a sphere', '<h2>8. After leaving: a projectile'];
  const positions = order.map((heading) => page.indexOf(heading));
  assert.ok(positions.every((p, i) => p > 0 && (i === 0 || p > positions[i - 1])), 'lessons in the plan order');
  assert.ok(page.indexOf('<caption>What each support can do') < positions[1], 'the support table is in lesson 1');
  assert.match(page, /\{m:T\+0\.2\*9\.8=0\}, so \{m:T=-1\.96\}/, 'v = 0 at the top gives a negative tension');
  assert.match(page, /<b>The circle demands a force\.<\/b>/);
  assert.match(page, /<b>Why checking the highest point is enough\.<\/b>/);
  assert.match(page, /\{m:cos\(phi\)=frac\(2, 3\)\}\. That value is for a start from rest only/);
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

test('the figures are on the page and drawn from the numbers the page states', () => {
  for (const name of Object.keys(FIGURES)) assert.ok(page.includes(`{fig:${name}}`), name);
  const slack = FIGURES['leaving-the-circle-slack']();
  assert.match(slack, /data-leaves="122.2"/);
  assert.equal(Number(slackAngle(0.5, 4.2).toFixed(1)), 122.2, 'the figure leaves at the slack angle of the running example');
  for (const text of ['0.5 m', '4.2 m s']) assert.ok(slack.includes(text), text);
  const sphere = FIGURES['leaving-the-circle-sphere']();
  assert.match(sphere, /data-support="outside"[^>]*data-motion="clockwise" data-leaves="131.8"/);
  assert.equal(Number((180 - acosDegrees(2 / 3)).toFixed(1)), 131.8, 'the sphere figure leaves where cos phi = 2/3');
  assert.match(FIGURES['leaving-the-circle-oscillates'](), /data-positions="0,78.5"/);
  assert.equal(Number(stopAngle(0.5, 2.8).toFixed(1)), 78.5);
  assert.match(FIGURES['leaving-the-circle-projectile'](), /data-label="0.767 m"/);
  assert.match(FIGURES['leaving-the-circle-rod'](), /data-along="outward"/);
});

test('the letters keep one meaning: w is the speed at the top, no period as T, no centrifugal, no "book", no particles P and Q', () => {
  const letters = /<b>The letters on this page\.<\/b>[^]*?\{\/page-facts\}/.exec(fullPage)[0];
  for (const letter of ['{m:w} the speed at the highest point', '{m:T} is the tension', '{m:R} is a normal reaction', '{m:phi}']) assert.ok(letters.includes(letter), letter);
  const text = fullPage.replace(/\{md?:[^}]*\}/g, ' ').replace(/<[^>]+>/g, ' ');
  assert.doesNotMatch(text, /centrifugal|\bbook\b|\bjust\b/i);
  assert.doesNotMatch(fullPage, /particle[s]? P\b|\bQ\b/);
});

test('review fixes are pinned: the exam string is 1 m, the peg leaves 0.45 m, the apostrophes are curly and v_y is defined', () => {
  // exam 1(c): u = 6.4 on 1 m gives cos theta = -0.72653, 136.60 degrees, and the sign slip gives 43.4
  assert.equal(slackCos(1, 6.4).toFixed(5), '-0.72653');
  assert.equal(slackAngle(1, 6.4).toFixed(2), '136.60');
  assert.equal(2 * G * 1, 19.6);
  assert.equal(5 * G * 1, 49);
  // exam 3: the peg leaves 0.45 m, whose complete circle needs 5gr = 22.05, no more than 27.44
  assert.equal((5 * G * 0.45).toFixed(2), '22.05');
  assert.ok(5 * G * 0.45 <= 2 * G * 1.4);
  assert.equal((0.5 * G + (0.5 * 2 * G * 1.4) / 0.45).toFixed(3), '35.389');
  // the flip worked example: 130 degrees on 0.5 m
  assert.equal(launchFromSlack(0.5, 130).toFixed(2), '4.39');
  assert.equal((G * 0.5 * (2 - 3 * cos(130))).toFixed(3), '19.249');
  // Kai's string: 1.7 m
  assert.equal((4 * G * 1.7).toFixed(2), '66.64');
  assert.equal(Math.sqrt(4 * G * 1.7).toFixed(2), '8.16');
  assert.equal((5 * G * 1.7).toFixed(1), '83.3');
  assert.equal(Math.sqrt(5 * G * 1.7).toFixed(2), '9.13');
  assert.doesNotMatch(page, /[A-Za-z]'s\b/, 'apostrophes in prose are curly');
  const letters = /<b>The letters on this page\.<\/b>[^]*?\{\/page-facts\}/.exec(page)[0];
  assert.ok(letters.includes('{m:v_y} is the upward part of a velocity'), 'v_y is defined before the warm-up uses it');
  assert.doesNotMatch(page, /Give the answer exactly\. Type the number only\.<\/p>\s*<ol class="ladder"><li>Take the force in the rod/, 'the rod force is asked to 3 significant figures');
});

test('the two added figures: the inside of a track beside the support table, and the three outcomes in lesson 6', () => {
  const inside = FIGURES['leaving-the-circle-inside']();
  assert.match(inside, /data-figure="verticalCircle" data-support="inside" data-positions="180"/);
  assert.match(inside, /data-force="R" data-along="centre"/);
  assert.ok(page.indexOf('{fig:leaving-the-circle-inside}') > page.indexOf('<caption>What each support can do') && page.indexOf('{fig:leaving-the-circle-inside}') < page.indexOf('<h2>2. A rod'));
  const outcomes = FIGURES['leaving-the-circle-outcomes']();
  assert.match(outcomes, /data-figure="verticalOutcomes" data-outcomes="oscillates,slack,round"/);
  assert.equal((outcomes.match(/data-path="after-leaving"/g) ?? []).length, 1, 'only the slack panel has a projectile path');
  assert.deepEqual([...outcomes.matchAll(/data-caption="([^"]*)"/g)].map((m) => m[1]), ["u^2 ≤ 2gr", "2gr &lt; u^2 &lt; 5gr", "u^2 ≥ 5gr"]);
  const lesson6 = page.slice(page.indexOf('<h2>6. Oscillate'), page.indexOf('<h2>Check your knowledge: three outcomes'));
  assert.ok(lesson6.includes('{fig:leaving-the-circle-outcomes}'));
});
