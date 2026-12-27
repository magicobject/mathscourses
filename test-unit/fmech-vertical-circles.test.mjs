// The Motion in a vertical circle topic page (src/pages/courses/further-mechanics/vertical-circles.html): every answer
// key, every wrong-answer value and every faded blank is recomputed here from the numbers in each question, by formula
// (energy, then Newton's second law along the radius), and the page's figures are read back from their data.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { FIGURES, TANGENT_ANGLE, tensionAt as drawnTensionAt } from '../src/book/fmech/figures/vertical-circles.mjs';
import { TOPIC_EXTRAS } from '../src/book/fmech/topics/vertical-circles.mjs';
import { GLOSSARY_ENTRIES } from '../src/book/fmech/glossary/vertical-circles.mjs';
import { withoutPushIt } from './support/further-push-it.mjs';

const fullPage = readFileSync(join(import.meta.dirname, '..', 'src', 'pages', 'courses', 'further-mechanics', 'vertical-circles.html'), 'utf8');
const page = withoutPushIt(fullPage); // the optional "Push it!" questions are checked in fmech-push-it.test.mjs

// ---- independent formulae -------------------------------------------------------------------------------------
const G = 9.8;
const cos = (degrees) => Math.cos((degrees * Math.PI) / 180);
const sin = (degrees) => Math.sin((degrees * Math.PI) / 180);
const exactText = (value) => String(Number(value.toFixed(9)));
const sf3 = (value) => String(Number(value.toPrecision(3)));
/** the height above the lowest point at an angle from the downward vertical */
const heightAt = (radius, angle) => radius * (1 - cos(angle));
/** speed squared at an angle, from the speed at the lowest point */
const speedSquaredAt = (u, radius, angle) => u ** 2 - 2 * G * heightAt(radius, angle);
/** the tension (or inward reaction) at an angle, from the speed there: T - mg cos(theta) = m v^2 / r */
const tensionAt = (mass, radius, speedSquared, angle) => (mass * speedSquared) / radius + mass * G * cos(angle);
/** the tension as a function of the angle, from the launch speed */
const tensionFromLaunch = (mass, radius, u, angle) => (mass * u ** 2) / radius - mass * G * (2 - 3 * cos(angle));
/** the reaction inside a smooth hoop at an angle, from the speed w at the highest point: R = m w^2 / r + m g (2 + 3 cos(theta)) */
const reactionFromTop = (mass, radius, w, angle) => (mass * w ** 2) / radius + mass * G * (2 + 3 * cos(angle));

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

// sig: the key is to 3 significant figures (written in full, as 34.0). wrongs: the first value of each data-if.
const CASES = [
  // warm-up
  { q: 'ball of mass 0.4 kilograms moves at 6', key: exactText(0.5 * 0.4 * 36), wrongs: [0.4 * 36, 0.5 * 0.4 * 6] },
  { q: 'mass 0.25 kilograms moves at a steady 4', key: exactText((0.25 * 16) / 0.8), wrongs: [(0.25 * 4) / 0.8] },
  { q: 'circle of radius 2 metres is at 60', key: exactText(2 * cos(60)), wrongs: ['1.73'] },
  { q: 'stone falls 3 metres', key: sf3(Math.sqrt(2 * G * 3)), wrongs: [2 * G * 3] },
  // lesson 1
  { q: 'has 6 joules of kinetic energy', key: sf3(6 - 0.3 * G * 0.8), wrongs: [sf3(6 - 0.3 * G * 0.4)] },
  // lesson 2
  { q: 'length 0.7 metres moves in a vertical circle, with speed 8', key: sf3(Math.sqrt(speedSquaredAt(8, 0.7, 180))), wrongs: ['8', sf3(Math.sqrt(speedSquaredAt(8, 0.7, 90))), sf3(speedSquaredAt(8, 0.7, 180))] },
  { q: 'length 1.4 metres moves in a vertical circle, with speed 7', key: sf3(Math.sqrt(speedSquaredAt(7, 1.4, 90))), wrongs: ['7'] },
  { q: 'length 2 metres moves', key: sf3(Math.sqrt(speedSquaredAt(6, 2, 50))), wrongs: [sf3(Math.sqrt(36 - 2 * G * 2 * cos(50)))] },
  { q: 'makes 135 degrees', key: sf3(Math.sqrt(speedSquaredAt(4.5, 0.4, 135))), wrongs: [sf3(Math.sqrt(speedSquaredAt(4.5, 0.4, 45))).padEnd(4, '0')] },
  { q: 'length 1.8 metres goes round', key: sf3(heightAt(1.8, 70)), wrongs: [sf3(1.8 * cos(70))] },
  // lesson 3
  { q: 'mass 0.5 kilograms on a light string of length 0.6 metres passes the lowest', key: sf3(0.5 * G + (0.5 * 16) / 0.6), wrongs: [sf3((0.5 * 16) / 0.6), sf3((0.5 * 16) / 0.6 - 0.5 * G), 0.5 * G] },
  { q: 'mass 2 kilograms', key: (2 * G + (2 * 9) / 1.25).toFixed(1), wrongs: [sf3(2 * G + (2 * 3) / 1.25), sf3((2 * 9) / 1.25)] },
  { q: 'its speed is 2 metres per second', key: sf3(0.3 * G + (0.3 * (4 + 2 * G * 0.9)) / 0.9), wrongs: [sf3(0.3 * G + (0.3 * 4) / 0.9)] },
  // lesson 4
  { q: 'passes the highest point of a vertical circle at 5', key: sf3(tensionAt(0.3, 0.7, 25, 180)), wrongs: [sf3((0.3 * 25) / 0.7 + 0.3 * G), sf3((0.3 * 25) / 0.7)] },
  { q: 'mass 0.25 kilograms on a light string of length 0.4 metres', key: sf3(tensionAt(0.25, 0.4, speedSquaredAt(6.5, 0.4, 180), 180)), wrongs: [tensionAt(0.25, 0.4, 6.5 ** 2, 180).toFixed(1)] },
  { q: 'light rod of length 0.6', key: tensionAt(0.5, 0.6, 1.44, 180).toFixed(2), wrongs: [Math.abs(tensionAt(0.5, 0.6, 1.44, 180)).toFixed(2), ((0.5 * 1.44) / 0.6 + 0.5 * G).toFixed(2)] },
  // lesson 5
  { q: 'moves at 2.5 metres per second', key: exactText((0.6 * 6.25) / 0.5), wrongs: [exactText((0.6 * 6.25) / 0.5 + 0.6 * G), exactText((0.6 * 6.25) / 0.5 - 0.6 * G)] },
  { q: 'length 0.75 metres moves in a vertical circle, with speed 7', key: sf3(tensionAt(0.3, 0.75, speedSquaredAt(7, 0.75, 90), 90)), wrongs: [sf3((0.3 * 49) / 0.75), sf3(tensionAt(0.3, 0.75, speedSquaredAt(7, 0.75, 90), 90) - 0.3 * G)] },
  { q: 'the tension is 6 newtons', key: exactText(Math.sqrt((6 * 0.6) / 0.4)), wrongs: [exactText((6 * 0.6) / 0.4)] },
  // lesson 6
  { q: 'makes 30 degrees', key: sf3(tensionAt(0.4, 0.6, 12.25, 30)), wrongs: [sf3((0.4 * 12.25) / 0.6 + 0.4 * G), sf3((0.4 * 12.25) / 0.6 - 0.4 * G * cos(30)), sf3((0.4 * 12.25) / 0.6 + 0.4 * G * sin(30))] },
  { q: 'makes 150 degrees', key: sf3(tensionAt(0.5, 0.8, 9, 150)), wrongs: [sf3(tensionAt(0.5, 0.8, 9, 30))] },
  { q: 'speed 5.5 metres per second at the lowest', key: sf3(tensionAt(0.25, 0.75, speedSquaredAt(5.5, 0.75, 50), 50)), wrongs: [sf3(tensionAt(0.25, 0.75, 30.25, 50)), sf3(tensionAt(0.25, 0.75, 30.25 - 2 * G * 0.75 * cos(50), 50))] },
  { q: 'hoop of radius 0.9', key: sf3(tensionAt(0.15, 0.9, 16, 135)), wrongs: [sf3(tensionAt(0.15, 0.9, 16, 45))] },
  // lesson 7
  { q: 'mass 1 kilogram', key: tensionFromLaunch(1, 1.6, 8, 120).toFixed(2), wrongs: [exactText(40 - G * 0.5)] },
  { q: 'mass 0.35 kilograms', key: sf3(6 * 0.35 * G), wrongs: [exactText(2 * 0.35 * G)] },
  { q: 'tension equals the weight', key: sf3((Math.acos((0.4 * G - (9 - 2 * 0.4 * G)) / (3 * 0.4 * G)) * 180) / Math.PI), wrongs: [sf3((Math.acos(-(0.4 * G - (9 - 2 * 0.4 * G)) / (3 * 0.4 * G)) * 180) / Math.PI)] },
  // lesson 8
  { q: 'makes 25 degrees', key: sf3(G * sin(25)), wrongs: [sf3(G * cos(25))] },
  { q: 'along the tangent when the string is horizontal', key: (G * sin(90)).toFixed(2), wrongs: ['0'] },
  { q: 'whole acceleration', key: sf3(Math.hypot(9 / 0.5, G)), wrongs: [exactText(9 / 0.5 + G)] },
  // flip it
  { q: 'tension at the lowest point is 12', key: sf3(Math.sqrt(((12 - 0.2 * G) * 0.4) / 0.2)), wrongs: [Math.sqrt((12 * 0.4) / 0.2).toFixed(2), sf3(((12 - 0.2 * G) * 0.4) / 0.2)] },
  { q: 'four times the tension', key: sf3(Math.sqrt(3 * G * 0.7)), wrongs: [sf3(3 * G * 0.7)] },
  { q: 'tension at the highest point is 2.5', key: sf3(Math.sqrt(((2.5 + 0.25 * G) * 0.5) / 0.25 + 4 * G * 0.5)), wrongs: [sf3(Math.sqrt((2.5 * 0.5) / 0.25 + 4 * G * 0.5))] },
  { q: 'reaction of the hoop on the ball is 0.5', key: sf3(Math.sqrt(((0.5 + 0.1 * G) * 0.3) / 0.1)), wrongs: [sf3(Math.sqrt((0.5 * 0.3) / 0.1))] },
  // mixed review
  { q: 'light rod of length 1.1', key: sf3(Math.sqrt(speedSquaredAt(8, 1.1, 180))), wrongs: [sf3(Math.sqrt(speedSquaredAt(8, 1.1, 90)))] },
  { q: 'speed 7.6 metres', key: sf3(tensionFromLaunch(0.5, 1, 7.6, 180)), wrongs: [((0.5 * 7.6 ** 2) / 1 - 0.5 * G).toFixed(1)] },
  { q: 'length 0.35 metres', key: sf3(tensionFromLaunch(0.2, 0.35, 4, 60)), wrongs: [sf3((0.2 * 16) / 0.35 + 0.2 * G * cos(60))] },
  { q: 'hoop of radius 0.8', key: sf3(tensionAt(0.3, 0.8, 25, 0)), wrongs: [sf3((0.3 * 25) / 0.8)] },
  { q: 'rollercoaster car', key: sf3(tensionAt(300, 6, 81, 180)), wrongs: [sf3((300 * 81) / 6 + 300 * G)] },
  // exam
  { q: 'reaction when the radius to the ball makes 60 degrees', key: sf3(reactionFromTop(0.8, 0.9, 3.2, 60)), wrongs: [sf3((0.8 * 3.2 ** 2) / 0.9 + 0.8 * G * (2 - 3 * cos(60)))] },
  { q: 'how much greater the reaction is', key: (reactionFromTop(0.8, 0.9, 3.2, 0) - reactionFromTop(0.8, 0.9, 3.2, 180)).toFixed(1), wrongs: [sf3(2 * 0.8 * G)] },
  { q: 'on the way down', key: sf3(3 * 0.4 * G * cos(60)), wrongs: [exactText(2 * 0.4 * G * cos(60)), sf3(3 * 0.4 * G)] },
  { q: 'speed of the ball at the lowest point of the loop', key: Math.sqrt(2 * G * 2.5).toFixed(2), wrongs: [exactText(2 * G * 2.5)] },
  { q: 'reaction of the track on the ball at the lowest point', key: tensionAt(0.2, 0.75, 2 * G * 2.5, 0).toFixed(1), wrongs: [sf3((0.2 * 49) / 0.75)] },
  { q: 'reaction of the track on the ball at the highest point', key: sf3(tensionAt(0.2, 0.75, 49 - 2 * G * 1.5, 180)), wrongs: [sf3((0.2 * 49) / 0.75 - 0.2 * G)] },
  { q: 'speed of the particle at the highest point, in metres per second. Type', key: sf3(Math.sqrt(2.5 * G * 0.6)), wrongs: [exactText(2.5 * G * 0.6)] },
  { q: 'tension in the string at the lowest point, in newtons. Type', key: sf3(7.5 * 0.4 * G), wrongs: [exactText(1.5 * 0.4 * G)] },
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
    [exactText(0.5 * G * 1.2), exactText(10 - 0.5 * G * 1.2)],
    [exactText(heightAt(0.6, 120)), exactText(speedSquaredAt(6.5, 0.6, 120)), sf3(Math.sqrt(speedSquaredAt(6.5, 0.6, 120)))],
    [exactText((0.6 * 25) / 1.5), sf3(0.6 * G + 10)],
    [exactText((0.5 * 9) / 0.4), exactText((0.5 * 9) / 0.4 - 0.5 * G)],
    [exactText(speedSquaredAt(7, 1.1, 90)), sf3(tensionAt(0.4, 1.1, speedSquaredAt(7, 1.1, 90), 90))],
    [sf3(0.8 * G * cos(40)), sf3(tensionAt(0.8, 1.25, 9, 40))],
    [exactText((0.5 * 49) / 0.5), exactText(49 - 2 * 0.5 * G)],
    [exactText(sin(150)), (G * sin(150)).toFixed(2)],
    [exactText((4.5 * 0.6) / 0.3), exactText(9 + 2 * G * 0.6), sf3(Math.sqrt(9 + 2 * G * 0.6))],
  ]);
});

test('the worked results printed on the page are the recomputed ones', () => {
  const printed = [
    [Math.sqrt(speedSquaredAt(7, 0.8, 180)), 1], [Math.sqrt(speedSquaredAt(6, 0.9, 90)), 4], [Math.sqrt(speedSquaredAt(5, 1.2, 60)), 4],
    [0.4 * G + (0.4 * 36) / 0.8, 2], [tensionAt(0.4, 0.5, 16, 180), 2], [tensionAt(0.2, 0.6, speedSquaredAt(6, 0.6, 180), 180), 1],
    [tensionAt(0.5, 0.8, speedSquaredAt(5.5, 0.8, 90), 90), 2], [tensionAt(0.5, 0.9, 16, 60), 3], [tensionAt(0.4, 0.5, speedSquaredAt(7, 0.5, 120), 120), 2],
    [tensionAt(0.2, 1.4, speedSquaredAt(8, 1.4, 120), 120), 4], [tensionFromLaunch(0.4, 0.5, 5, 0), 2], [tensionFromLaunch(0.4, 0.5, 5, 180), 1],
    [G * sin(40), 4], [Math.sqrt(((20 - 0.5 * G) * 0.8) / 0.5), 4], [Math.sqrt(4 * G * 0.5), 4], [Math.sqrt(8 * G * 0.5), 4],
  ];
  for (const [value, places] of printed) assert.ok(page.includes(value.toFixed(places)), `${value.toFixed(places)} is printed`);
});

test('the review fixes: four times too big, the whole-acceleration example, the AQA skip line and the new letters', () => {
  const wrongTop = tensionAt(0.2, 0.6, 36, 180) / tensionAt(0.2, 0.6, speedSquaredAt(6, 0.6, 180), 180);
  assert.ok(wrongTop > 4 && wrongTop < 5, `the slip makes the tension ${wrongTop.toFixed(2)} times too big`);
  assert.ok(fullPage.includes('more than four times too big'));
  assert.ok(fullPage.includes(Math.hypot(10, G * sin(30)).toFixed(3)), 'the whole acceleration, 11.136');
  assert.ok(fullPage.includes('AQA students can skip these questions'));
  for (const letter of ['{m:w}', '{m:l}', '{m:T_1}', '{m:T_2}']) assert.ok(/<b>The letters on this page\.<\/b>[^]*?\{\/page-facts\}/.exec(fullPage)[0].includes(letter), letter);
  // the exam hoop question is built on the speed at the highest point, and the lowest minus the highest is 6 m g whatever w is
  assert.ok(Math.abs(reactionFromTop(0.8, 0.9, 3.2, 0) - reactionFromTop(0.8, 0.9, 3.2, 180) - 6 * 0.8 * G) < 1e-9);
  // the exam answers are not on a rounding edge
  for (const value of [reactionFromTop(0.8, 0.9, 3.2, 60), 6 * 0.8 * G, tensionAt(0.25, 0.4, speedSquaredAt(6.5, 0.4, 180), 180), Math.sqrt(speedSquaredAt(4.5, 0.4, 135))]) {
    const scale = 10 ** (2 - Math.floor(Math.log10(Math.abs(value))));
    assert.ok(Math.abs((value * scale) % 1 - 0.5) > 0.05, `${value} is on a rounding edge`);
  }
});

test('every exam part has one mark-scheme line per mark, 32 marks in all', () => {
  const marked = questions.filter((q) => /data-marks="\d+"/.test(q.opening));
  assert.equal(marked.length, 12);
  for (const q of marked) assert.equal(q.markscheme.length, Number(/data-marks="(\d+)"/.exec(q.opening)[1]), q.text.slice(0, 50));
  assert.equal(marked.reduce((sum, q) => sum + Number(/data-marks="(\d+)"/.exec(q.opening)[1]), 0), 32);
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

test('the scaffolding plan: special positions before the general angle, the support table with T >= 0, and Why it works', () => {
  const order = ['<h2>2. Speed from energy', '<h2>3. The force towards the centre at the lowest point', '<h2>4. At the highest point', '<h2>5. Level with the centre', '<h2>6. At any angle', '<h2>7. Tension in terms of the angle', '<h2>8. Along the tangent'];
  const positions = order.map((heading) => page.indexOf(heading));
  assert.ok(positions.every((p, i) => p > 0 && (i === 0 || p > positions[i - 1])), 'lessons in the plan order');
  assert.match(page, /<caption>What each support can do/);
  assert.match(page, /\{md:T>=0, " so " frac\(m v\^2, r\)>=m g\}/);
  assert.match(page, /<b>Two separate facts do all the work\.<\/b>/);
  assert.match(page, /<a href="leaving-the-circle\.html">Complete circles and leaving the circle<\/a>/, 'the next topic is linked now that it is live');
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
  const bottom = FIGURES['vertical-circles-bottom']();
  for (const text of ['0.8 m', '6 m s']) assert.ok(bottom.includes(text), text);
  assert.match(FIGURES['vertical-circles-top'](), /data-positions="180"/);
  assert.match(FIGURES['vertical-circles-hoop'](), /data-track="inside"/);
  assert.match(FIGURES['vertical-circles-heights'](), /data-levels="0,65"/);
  const bars = FIGURES['vertical-circles-bars']();
  for (const value of ['2.5', '1.52', '0.98', '0.54', '1.96']) assert.ok(bars.includes(value), value);
});

test('the letters keep one meaning: no period as T, no centrifugal, no "book", no particles P and Q', () => {
  const text = fullPage.replace(/\{md?:[^}]*\}/g, ' ').replace(/<[^>]+>/g, ' ');
  assert.doesNotMatch(text, /centrifugal|\bbook\b/i);
  assert.doesNotMatch(fullPage, /particle[s]? P\b|\bQ\b/);
});

test('the tension graph runs from 23.92 N to 0.4 N, and does not print them', () => {
  for (const degrees of [0, 60, 90, 180]) assert.ok(Math.abs(drawnTensionAt(degrees) - (12.16 + 11.76 * Math.cos((degrees * Math.PI) / 180))) < 1e-9);
  const svg = FIGURES['vertical-circles-tension']();
  assert.match(svg, /data-ends="23\.92,0\.4"/);
  assert.doesNotMatch(svg.replace(/<[^>]*>/g, ' '), /23\.9|0\.4/);
});

test('the tangent picture is drawn at the 40 degrees of the opening example, with two parts of the acceleration', () => {
  assert.equal(TANGENT_ANGLE, 40);
  const svg = FIGURES['vertical-circles-tangent']();
  assert.match(svg, /data-tangent-angle="40"/);
  assert.equal([...svg.matchAll(/data-kind="acceleration"/g)].length, 2);
});
