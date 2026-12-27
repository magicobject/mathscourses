// The Horizontal circles topic page (src/pages/courses/further-mechanics/horizontal-circles.html): every answer key,
// every wrong-answer value and every faded blank is recomputed here by formula from the numbers in the question, and the
// page's figures are read back from their data.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { FIGURES, BOWL } from '../src/book/fmech/figures/horizontal-circles.mjs';
import { TOPIC_EXTRAS } from '../src/book/fmech/topics/horizontal-circles.mjs';
import { GLOSSARY_ENTRIES } from '../src/book/fmech/glossary/horizontal-circles.mjs';
import { withoutPushIt } from './support/further-push-it.mjs';

const fullPage = readFileSync(join(import.meta.dirname, '..', 'src', 'pages', 'courses', 'further-mechanics', 'horizontal-circles.html'), 'utf8');
const page = withoutPushIt(fullPage); // the optional "Push it!" questions are checked in fmech-push-it.test.mjs

// ---- independent formulae -------------------------------------------------------------------------------------
const G = 9.8;
const rad = (degrees) => (degrees * Math.PI) / 180;
const deg = (radians) => (radians * 180) / Math.PI;
const exactText = (value) => String(Number(value.toFixed(9)));
/** a value to 3 significant figures as the page writes it: trailing zeros kept (7.00), large values in full (5630) */
const sig3 = (value) => { const text = value.toPrecision(3); return text.includes('e') ? String(Number(text)) : text; };
/** conical pendulum: tension from the vertical equation */
const pendulumTension = (mass, angle) => (mass * G) / Math.cos(rad(angle));
/** conical pendulum: angular speed from omega^2 = g / (l cos theta) */
const pendulumOmega = (length, angle) => Math.sqrt(G / (length * Math.cos(rad(angle))));
/** smooth banked track: design speed from tan theta = v^2 / (g r) */
const designSpeed = (angle, radius) => Math.sqrt(G * radius * Math.tan(rad(angle)));
/** rough banked track: greatest and least speeds */
const fastest = (angle, mu, radius) => Math.sqrt(G * radius * (Math.tan(rad(angle)) + mu) / (1 - mu * Math.tan(rad(angle))));
const slowest = (angle, mu, radius) => Math.sqrt(G * radius * (Math.tan(rad(angle)) - mu) / (1 + mu * Math.tan(rad(angle))));
/** mu from the greatest speed on a rough banked track */
const muFromFastest = (angle, speed, radius) => { const k = speed ** 2 / (G * radius); const t = Math.tan(rad(angle)); return (k - t) / (1 + k * t); };
/** smooth cone, vertex down, semi-vertical angle alpha: speed for a circle of radius r */
const coneSpeed = (alpha, radius) => Math.sqrt((G * radius) / Math.tan(rad(alpha)));
/** two equal strings of length s to points a distance d apart: [upper tension, lower tension] */
function twoStrings(mass, stringLength, gap, omega) {
  const radius = Math.sqrt(stringLength ** 2 - (gap / 2) ** 2);
  const [sin, cos] = [radius / stringLength, gap / 2 / stringLength];
  const sum = (mass * radius * omega ** 2) / sin;
  const difference = (mass * G) / cos;
  return [(sum + difference) / 2, (sum - difference) / 2];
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

/** keys: the page's keys, recomputed (a number is written exactly, `sig` writes the first one to 3 significant figures). */
const CASES = [
  // warm-up
  { q: 'A force of 10 newtons acts at 40 degrees', keys: [sig3(10 * Math.cos(rad(40)))], wrongs: [sig3(10 * Math.sin(rad(40)))] },
  { q: 'normal reaction is 25 newtons', keys: [exactText(0.4 * 25)], wrongs: [exactText(25 / 0.4)] },
  { q: 'circle of radius 4 metres at a steady 6', keys: [exactText(36 / 4)], wrongs: [exactText(6 / 4)] },
  { q: 'tan(theta)=0.75', keys: [sig3(deg(Math.atan(0.75)))], wrongs: [sig3(Math.atan(0.75))] },
  // lesson 1
  { q: 'A light string 1.7 metres long', keys: [exactText(Math.sqrt(1.7 ** 2 - 0.8 ** 2))], wrongs: ['1.7'] },
  { q: 'mass 0.6 kilograms moves on a smooth', keys: [exactText((0.6 * 2 * 1.5 ** 2) / 0.8)], wrongs: [exactText(0.6 * 2 * 1.5 ** 2), sig3((0.6 * 2.5 * 1.5 ** 2) / 0.8), exactText((0.6 * 2.5 * 1.5 ** 2) / 0.8)] },
  { q: 'tension is 10 newtons and the string makes an angle of 60', keys: [sig3(2 * G - 10 * Math.cos(rad(60)))], wrongs: [sig3(2 * G), sig3(2 * G + 5)] },
  // lesson 2
  { q: 'conker of mass 0.05', keys: [sig3(pendulumTension(0.05, 25))], wrongs: [sig3(0.05 * G * Math.cos(rad(25)))] },
  { q: 'string 0.9 metres long moves as a conical pendulum', keys: [sig3(pendulumOmega(0.9, 50))], wrongs: ['3.6', sig3(Math.sqrt((G * Math.tan(rad(50))) / 0.9))] },
  { q: 'swing ride', keys: [sig3(Math.sqrt(G * (2.5 + 4 * Math.sin(rad(40))) * Math.tan(rad(40))))], wrongs: [sig3(Math.sqrt(G * 4 * Math.sin(rad(40)) * Math.tan(rad(40)))), sig3(Math.sqrt(G * 4 * Math.tan(rad(40))))] },
  { q: 'tension in its string is 4 newtons', keys: [sig3(deg(Math.acos((0.25 * G) / 4)))], wrongs: [sig3(deg(Math.asin((0.25 * G) / 4)))] },
  // lesson 3
  { q: 'turns at 3.5 radians per second', keys: [sig3(G / 3.5 ** 2)], wrongs: ['2.8', sig3(G / 3.5)] },
  { q: 'string 1.6 metres long', keys: [sig3(deg(Math.acos(G / (1.6 * 16))))], wrongs: [sig3(deg(Math.asin(G / (1.6 * 16))))] },
  { q: 'string 0.45 metres long', keys: [sig3(Math.sqrt(G / 0.45))], wrongs: [sig3(G / 0.45), '21.78'] },
  { q: 'mass 0.15 kilograms on a light inextensible string 0.4', keys: [exactText(0.15 * 0.4 * 36)], wrongs: [exactText(0.15 * 0.4 * 6)] },
  // lesson 4
  { q: 'motorbike', keys: [sig3(Math.sqrt(0.7 * G * 25))], wrongs: [exactText(0.7 * G * 25), sig3(Math.sqrt(0.7 * 25))] },
  { q: 'cyclist rides round a level bend', keys: [sig3(64 / (G * 20))], wrongs: [sig3((G * 20) / 64)] },
  { q: 'least radius', keys: [sig3(400 / (0.8 * G))], wrongs: [sig3((0.8 * G) / 400)] },
  { q: 'mass 1200 kilograms takes a level bend', keys: [exactText((1200 * 256) / 80)], wrongs: [exactText((1200 * 16) / 80)] },
  // lesson 5
  { q: 'smooth cycle track', keys: [sig3(designSpeed(30, 25))], wrongs: [sig3(Math.sqrt(G * 25 * Math.sin(rad(30)))), sig3(Math.sqrt(G * 25 * Math.cos(rad(30))))] },
  { q: 'total mass 90 kilograms', keys: [sig3((90 * G) / Math.cos(rad(25)))], wrongs: [sig3(90 * G * Math.cos(rad(25)))] },
  { q: 'banked at 9 degrees, with a design speed', keys: [sig3(400 / (G * Math.tan(rad(9))))], wrongs: [sig3((G * Math.tan(rad(9))) / 400)] },
  { q: 'motorway bend', keys: [sig3(designSpeed(6, 500) * 3.6)], wrongs: [sig3(designSpeed(6, 500))] },
  // lesson 6
  { q: 'radius 60 metres is banked at 10 degrees', keys: [sig3(fastest(10, 0.4, 60))], wrongs: [sig3(Math.sqrt(0.4 * G * 60))] },
  { q: 'radius 40 metres is banked at 35 degrees', keys: [sig3(slowest(35, 0.3, 40))], wrongs: [sig3(fastest(35, 0.3, 40))] },
  { q: 'radius 70 metres is banked at 16 degrees', keys: [sig3(muFromFastest(16, 24, 70))], wrongs: [sig3(576 / 686), '0.84'] },
  // lesson 7
  { q: 'radius 0.35 metres on the smooth inside', keys: [sig3(coneSpeed(40, 0.35))], wrongs: [sig3(Math.sqrt(G * 0.35 * Math.tan(rad(40))))] },
  { q: 'mass 0.15 kilograms moves in a horizontal circle on the smooth inside of a cone', keys: [sig3((0.15 * G) / Math.sin(rad(50)))], wrongs: [sig3((0.15 * G) / Math.cos(rad(50))), sig3(0.15 * G * Math.sin(rad(50)))] },
  { q: 'hemispherical bowl of radius 0.8', keys: [sig3(G / 25)], wrongs: [sig3(0.8 - G / 25)] },
  { q: '0.9 metres above the vertex', keys: [sig3(Math.sqrt(G * 0.9))], wrongs: [exactText(G * 0.9)] },
  // lesson 8
  { q: 'Find the tension in the upper string', keys: [sig3(twoStrings(0.4, 1.3, 2.4, 5)[0])], wrongs: [sig3(twoStrings(0.4, 1.3, 2.4, 5)[1])] },
  { q: 'find the tension in the lower string', keys: [sig3(twoStrings(0.4, 1.3, 2.4, 5)[1])], wrongs: [exactText(twoStrings(0.4, 1.3, 2.4, 5).reduce((a, b) => a + b))] },
  { q: 'least angular speed at which the lower string is taut', keys: [sig3(Math.sqrt((G * (5 / 12)) / 0.5))], wrongs: [sig3((G * (5 / 12)) / 0.5)] },
  { q: 'A light inextensible string has its ends fixed at A and B on a vertical rod, A 0.45', keys: [sig3(Math.sqrt((0.6 * 1.8 * ((0.1 * G) / 0.6)) / 0.1))], wrongs: [sig3(Math.sqrt((0.6 * 0.8 * ((0.1 * G) / 0.6)) / 0.1))] },
  // flip it
  { q: 'one revolution every 1.5 seconds', keys: [sig3(G / (2 * Math.PI / 1.5) ** 2)], wrongs: [sig3(G / (2 * Math.PI / 1.5))] },
  { q: 'radius 300 metres is to have a design speed of 30', keys: [sig3(deg(Math.atan(900 / (G * 300))))], wrongs: [sig3(900 / (G * 300))] },
  { q: '0.25 metres below the fixed point', keys: [sig3((2 * Math.PI) / Math.sqrt(G / 0.25))], wrongs: [sig3(Math.sqrt(G / 0.25))] },
  { q: 'string at 45 degrees', keys: [sig3(G / (25 * Math.cos(rad(45))))], wrongs: [sig3(G / 25)] },
  // mixed review
  { q: 'The tension is 5 newtons', keys: [sig3(Math.sqrt(1 - ((0.4 * G) / 5) ** 2))], wrongs: [sig3((0.4 * G) / 5)] },
  { q: 'mass 1500 kilograms', keys: [sig3((1500 * 169) / 45)], wrongs: [sig3((1500 * 13) / 45)] },
  { q: 'radius 75 metres is banked at 22', keys: [sig3(designSpeed(22, 75))], wrongs: [sig3(G * 75 * Math.tan(rad(22)))] },
  { q: 'bowl of radius 0.3 metres', keys: [sig3(Math.sqrt(G / 0.1))], wrongs: [exactText(G / 0.1), sig3(G / 0.1)] },
  // exam
  { q: 'find theta, in degrees', keys: [sig3(deg(Math.acos(G / (0.6 * 25))))], wrongs: [sig3(deg(Math.asin(G / (0.6 * 25))))] },
  { q: 'greatest speed at which the car can go round the bend without skidding', keys: [sig3(Math.sqrt(0.5 * G * 50))], wrongs: [exactText(0.5 * G * 50)] },
  { q: 'Find the friction force on the car', keys: [exactText((1100 * 144) / 50)], wrongs: [exactText(0.5 * 1100 * G)] },
  { q: 'Find the normal reaction of the surface', keys: [sig3((0.2 * G) / Math.sin(rad(35)))], wrongs: [sig3((0.2 * G) / Math.cos(rad(35)))] },
  { q: 'Find the speed of the particle', keys: [sig3(coneSpeed(35, 0.8 * Math.tan(rad(35))))], wrongs: [sig3(G * 0.8)] },
  { q: 'go once round its circle', keys: [sig3((2 * Math.PI * 0.8 * Math.tan(rad(35))) / Math.sqrt(G * 0.8))], wrongs: [sig3((0.8 * Math.tan(rad(35))) / Math.sqrt(G * 0.8))] },
  { q: 'Find mu', keys: [sig3(muFromFastest(24, 30, 100))], wrongs: [sig3(900 / 980)] },
];

test('every typed-answer question has a recomputed case, and every case is on the page', () => {
  assert.equal(CASES.length, typed.length, `${typed.length} typed questions on the page`);
  for (const testCase of CASES) {
    const matches = typed.filter((q) => q.text.includes(testCase.q));
    assert.equal(matches.length, 1, `"${testCase.q}" should match exactly one typed question, matched ${matches.length}`);
  }
});

for (const testCase of CASES) {
  test(`key and wrong answers of: ${testCase.q}`, () => {
    const question = typed.find((q) => q.text.includes(testCase.q));
    assert.deepEqual(question.keys, testCase.keys, 'the keys');
    assert.deepEqual(question.wrongs, testCase.wrongs, 'the wrong-answer values');
    for (const wrong of question.wrongs) assert.ok(!question.keys.includes(wrong), `wrong ${wrong} is also a key`);
    if (question.markscheme.length > 0) assert.ok(question.keys.some((key) => question.markscheme.at(-1).includes(key)), 'the last mark names the answer');
  });
}

test('every answer that uses g is asked to 3 significant figures, never exactly', () => {
  const noGravity = ['normal reaction is 25 newtons', 'circle of radius 4 metres', 'A light string 1.7 metres long', 'mass 0.6 kilograms moves on a smooth', 'mass 0.15 kilograms on a light inextensible string 0.4', 'mass 1200 kilograms takes a level bend', 'Find the friction force on the car'];
  for (const q of typed) {
    if (noGravity.some((text) => q.text.includes(text))) continue;
    assert.match(q.text, /3 significant figures/, q.text.slice(0, 60));
  }
});

test('every faded blank is recomputed', () => {
  const blanks = [...page.matchAll(/<div class="worked faded">([\s\S]*?)<\/details>/g)].map((m) => [...m[1].matchAll(/<span class="blank" data-answers="([^"]*)"/g)].map((b) => b[1].split(';')[0]));
  const tan18 = Math.tan(rad(18));
  assert.deepEqual(blanks, [
    [exactText(Math.sqrt(0.25 ** 2 - 0.15 ** 2)), exactText((0.5 * 0.4 ** 2) / 0.2), exactText((0.5 * 0.4 ** 2) / 0.2 / 0.8), sig3(0.5 * G - 0.5 * 0.6)],
    [sig3(pendulumTension(0.4, 40)), sig3(0.6 * Math.sin(rad(40))), sig3(pendulumOmega(0.6, 40))],
    [exactText(0.6 * 0.75 * 25), sig3((0.6 * G) / 11.25), sig3(deg(Math.acos((0.6 * G) / 11.25)))],
    [exactText(0.45 * G * 70), sig3(Math.sqrt(0.45 * G * 70))],
    [sig3(Math.tan(rad(20))), sig3(G * 60 * 0.364), sig3(designSpeed(20, 60))],
    [sig3((Math.tan(rad(25)) - 0.2) / (1 + 0.2 * Math.tan(rad(25)))), sig3(G * 48 * 0.244), sig3(slowest(25, 0.2, 48))],
    [sig3((tan18 + 0.35) / (1 - 0.35 * tan18)), sig3(G * 90 * 0.762), sig3(fastest(18, 0.35, 90))],
    [sig3(0.45 * Math.tan(rad(60))), exactText(G * 0.45), sig3(Math.sqrt(G * 0.45))],
    [sig3((0.25 * G * 13) / 5), sig3(((0.25 * G * 13) / 5) * (12 / 13)), sig3(0.25 * 1.2 * 25 - 0.25 * G * (12 / 5))],
    [sig3(324 / 882), sig3(deg(Math.atan(324 / 882)))],
  ]);
});

test('each faded example gives the same 3 significant figures whether it uses the rounded or the unrounded earlier blank', () => {
  assert.equal(sig3(Math.sqrt(G * 60 * 0.364)), sig3(designSpeed(20, 60)));
  assert.equal(sig3(G * 48 * 0.244), sig3(G * 48 * (Math.tan(rad(25)) - 0.2) / (1 + 0.2 * Math.tan(rad(25)))), 'the squared speed: rounded and unrounded fraction');
  assert.equal(sig3(Math.sqrt(G * 48 * 0.244)), sig3(slowest(25, 0.2, 48)));
  assert.equal(sig3(Math.sqrt(115)), sig3(slowest(25, 0.2, 48)), 'from the rounded squared speed');
  assert.equal(sig3(Math.sqrt(882 * 0.762)), sig3(fastest(18, 0.35, 90)));
  assert.equal(sig3(deg(Math.atan(0.367))), sig3(deg(Math.atan(324 / 882))));
  assert.equal(sig3(deg(Math.acos(0.523))), sig3(deg(Math.acos(5.88 / 11.25))));
  // exam question 3(c) from the rounded speed of part (b)
  const radius = 0.8 * Math.tan(rad(35));
  assert.equal(sig3((2 * Math.PI * radius) / 2.8), sig3((2 * Math.PI * radius) / Math.sqrt(G * 0.8)));
});

test('the numbers in the worked examples are the recomputed ones', () => {
  const printed = [
    [(0.72 / 0.8), 1], [0.2 * G - 0.9 * 0.6, 2], [0.5 * G - 2.6 * (5 / 13), 1],
    [pendulumTension(0.2, 30), 4], [pendulumOmega(1.2, 30), 4], [0.3 * 0.5 * (2 * Math.PI / 1.2) ** 2, 4], [deg(Math.acos((0.3 * G) / (0.3 * 0.5 * (2 * Math.PI / 1.2) ** 2))), 2],
    [deg(Math.acos(G / 18)), 2], [Math.sqrt(G / 0.5), 3],
    [Math.sqrt(0.6 * G * 35), 3], [196 / (G * 45), 4], [designSpeed(12, 150), 2], [(800 * G) / Math.cos(rad(12)), 1], [designSpeed(15, 100), 1],
    [fastest(15, 0.3, 80), 3], [coneSpeed(30, 0.25), 4], [0.5 * (0.98 / 1.8), 4], [twoStrings(0.5, 0.5, 0.6, 6)[0], 4], [twoStrings(0.5, 0.5, 0.6, 6)[1], 3],
    [Math.sqrt((0.4 * 1.8 * ((0.2 * G) / 0.6)) / 0.2), 2], [Math.cos(rad(15)) - 0.3 * Math.sin(rad(15)), 5], [(Math.tan(rad(25)) - 0.2) / (1 + 0.2 * Math.tan(rad(25))) * G * 48, 2], [slowest(25, 0.2, 48), 3], [2.5 + 4 * Math.sin(rad(40)), 4], [G * (2.5 + 4 * Math.sin(rad(40))) * Math.tan(rad(40)), 2], [400 / (G * Math.tan(rad(9))), 2], [designSpeed(6, 500) * 3.6, 2], [0.8 * Math.tan(rad(35)), 5], [Math.sqrt(G * 0.8), 2], [G / (2 * Math.PI / 0.9) ** 2, 4], [deg(Math.atan(625 / 1960)), 2], [Math.sqrt(G * 0.3), 2],
  ];
  for (const [value, places] of printed) assert.ok(page.includes(value.toFixed(places)), `${value.toFixed(places)} is printed on the page`);
});

test('the multiple-choice questions have one right option, reasons on the wrong ones and a ladder', () => {
  const multipleChoice = questions.filter((q) => /data-type="mc"/.test(q.opening));
  assert.equal(multipleChoice.length, 15);
  for (const q of multipleChoice) {
    assert.equal([...q.block.matchAll(/<li data-correct>/g)].length, 1, q.text.slice(0, 50));
    assert.ok([...q.block.matchAll(/<li data-why="/g)].length >= 2, q.text.slice(0, 50));
  }
});

test('every exam part has one mark-scheme line per mark, four questions in all', () => {
  const marked = questions.filter((q) => /data-marks="\d+"/.test(q.opening));
  for (const q of marked) assert.equal(q.markscheme.length, Number(/data-marks="(\d+)"/.exec(q.opening)[1]), q.text.slice(0, 50));
  assert.equal(marked.reduce((sum, q) => sum + Number(/data-marks="(\d+)"/.exec(q.opening)[1]), 0), 30);
  assert.equal([...page.matchAll(/<h3>Question \d/g)].length, 4);
});

test('every ladder says what to do and prints no evaluated number', () => {
  const ladders = [...page.matchAll(/<ol class="ladder">([\s\S]*?)<\/ol>/g)].map((match) => match[1]);
  assert.equal(ladders.length, questions.length);
  for (const ladder of ladders) assert.doesNotMatch(ladder, /\d\s*[*/^+-]\s*\d[^}]*=\s*-?\d/, ladder.slice(0, 90));
});

test('no two keys in one check set repeat', () => {
  for (const set of page.split(/<section class="ckw">/).slice(1).map((chunk) => chunk.split('</section>')[0])) {
    const keys = [...set.matchAll(/<div class="q" data-answers="([^"]*)"/g)].map((m) => m[1]);
    assert.equal(new Set(keys).size, keys.length, keys.join(', '));
  }
});

test('the board-only lessons and the board-only exam question say so, and no core exam question is about banking or two strings', () => {
  assert.equal([...page.matchAll(/<p class="muted"><b>Boards\.<\/b>/g)].length, 3);
  const exam = page.slice(page.indexOf('<h3>Question 1'), page.indexOf('<h3>Question 4'));
  assert.doesNotMatch(exam, /\bbank|two strings|\bring\b/i);
  assert.match(page.slice(page.indexOf('<h3>Question 4')), /AQA students can skip this question/);
  for (const q of questions.filter((item) => /bank/i.test(item.text) && !/data-marks/.test(item.opening))) assert.match(q.text, /^<b>Banked tracks\.<\/b>/, q.text.slice(0, 60));
});

test('the page words are the glossary ids, in order, and every term is used', () => {
  assert.deepEqual(TOPIC_EXTRAS.words, GLOSSARY_ENTRIES.map((entry) => entry.id));
  for (const id of TOPIC_EXTRAS.words) assert.ok(page.includes(`{term:${id}|`), `${id} is used on the page`);
});

test('the university paragraph is 40 to 80 words, hedged, and names no institution', () => {
  const section = /<h2>Where this is used at university<\/h2>\s*<p>([\s\S]*?)<\/p>/.exec(page)[1];
  const words = section.split(/\s+/).filter(Boolean).length;
  assert.ok(words >= 40 && words <= 80, `${words} words`);
  assert.match(section, /often|may/);
  assert.doesNotMatch(section, /<a |University of|College/);
});

test('the figures: every one on the page; side views mark the centre and draw one horizontal acceleration to it; nothing points outward', () => {
  for (const name of Object.keys(FIGURES)) assert.ok(page.includes(`{fig:${name}}`), `${name} is on the page`);
  for (const [name, draw] of Object.entries(FIGURES)) {
    const svg = draw();
    assert.doesNotMatch(svg, /outward/, name);
    if (!svg.includes('data-figure="conicalPendulum"')) continue;
    const accelerations = [...svg.matchAll(/data-kind="acceleration"[^>]*>/g)].map((m) => m[0]);
    if (name.includes('-q-')) { assert.equal(accelerations.length, 0, `${name}: a question figure draws no acceleration`); continue; }
    assert.equal(accelerations.length, 1, name);
    assert.match(accelerations[0], /data-horizontal="true"/, name);
  }
  assert.match(FIGURES['horizontal-circles-banked-fast'](), /data-along="down-slope"/);
  assert.match(FIGURES['horizontal-circles-banked-slow'](), /data-along="up-slope"/);
  const exam = FIGURES['horizontal-circles-q-cone']();
  for (const text of ['35°', '0.8 m']) assert.ok(exam.includes(text), `exam figure: ${text}`);
  assert.match(FIGURES['horizontal-circles-q-cone']().match(/<desc[^>]*>[^<]*/)[0], /0\.8 metres above V/);
  for (const answer of ['3.42', '2.80', '1.26']) assert.ok(!exam.includes(answer), `exam figure gives ${answer}`);
});

test('the centre is C everywhere: the from-above figures name it C, and the page says so', () => {
  for (const name of ['horizontal-circles-from-above', 'horizontal-circles-level-bend']) {
    const svg = FIGURES[name]();
    assert.match(svg.slice(svg.indexOf('data-point="centre"')), /^[^>]*\/><text[^>]*>C<\/text>/, `${name} names the centre C`);
    assert.doesNotMatch(svg, />O<\/text>/, `${name} has no O`);
    assert.doesNotMatch(svg.match(/<desc[^>]*>[^<]*/)[0], /centre O|towards O/, `${name} description`);
  }
  assert.match(page, /with its centre \{m:C\} and the body going round anticlockwise/);
  assert.doesNotMatch(page, /centre \{m:O\}/);
});

test('the ring figure draws its acceleration under the horizontal string, not along it', () => {
  const svg = FIGURES['horizontal-circles-ring']();
  const particleY = Number(/cy="([\d.]+)" r="11" data-point="particle"/.exec(svg)[1]);
  const acceleration = /<line class="motion-arrow acceleration-arrow" x1="[\d.]+" y1="([\d.]+)"/.exec(svg);
  assert.ok(Number(acceleration[1]) - particleY >= 20, 'the acceleration arrow is clear of the string');
});

test('the letters paragraph defines a and l (a string or a bowl radius), the bowl uses l, and the friction box has its own title', () => {
  const letters = /<b>The letters on this page\.<\/b>([\s\S]*?)<\/p>/.exec(fullPage)[1];
  assert.match(letters, /\{m:a\} is the acceleration towards the centre, shown as a dotted arrow/);
  assert.match(letters, /\{m:l\} is the length of a string, or the radius of a bowl/);
  assert.match(fullPage, /bowl of radius \{m:l\}[^<]*string of length \{m:l\}[^<]*\{m:R=m l omega\^2\}/);
  assert.doesNotMatch(fullPage, /\{m:P\}/, 'P is a power, never a force, on this page');
  assert.match(fullPage, /<b>Just enough of limiting friction\.<\/b>/);
  assert.doesNotMatch(fullPage, /inclined-planes/);
});

test('the period is never written as T, and no outward force is named', () => {
  assert.doesNotMatch(fullPage, /\{m:T\s*=\s*frac\(2 pi/);
  assert.doesNotMatch(fullPage, /centrifugal/i);
});

test('the bowl is drawn at the angle the worked example gives, and prints neither the depth nor the reaction', () => {
  const reaction = 0.1 * BOWL.radius * 6 ** 2;
  assert.ok(Math.abs(reaction * Math.cos((BOWL.angle * Math.PI) / 180) - 0.1 * 9.8) < 1e-9, 'the vertical equation');
  const text = FIGURES['horizontal-circles-bowl']().replace(/<[^>]*>/g, ' ');
  assert.doesNotMatch(text, /1\.8|0\.27/);
});
