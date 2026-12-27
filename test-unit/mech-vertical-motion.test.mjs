// Checks for the Mechanics "Motion under gravity" page (src/pages/courses/a-level-mechanics/vertical-motion.html) that a
// general test cannot make. The page is read as text, and every number it asks for is worked out again HERE, from the
// question's own data, with this file's own small solvers (never from the page, a figure or a shared helper):
//  - every typed answer key equals the recomputed value, written to exactly the accuracy the question states ("exactly",
//    "to 3 significant figures"), with no trailing zero a student would drop, and the unrounded value is not within 1e-6
//    of a rounding boundary, so a correctly rounded answer cannot be marked wrong by a hair;
//  - every wrong-answer value is a named slip (recomputed here) and is never also a right answer;
//  - the numbers a solution shows on the way are recomputed too;
//  - the last mark of an exam part's mark scheme names the key;
//  - the page keeps the book's rules for words: no "just", seconds are never abbreviated to "s" (s is displacement here),
//    no "m/s" or "km/h" (units are written in full).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { FIGURES } from '../src/book/mech/figures/vertical-motion.mjs';
import { TOPIC_EXTRAS } from '../src/book/mech/topics/vertical-motion.mjs';
import { GLOSSARY_ENTRIES } from '../src/book/mech/glossary/vertical-motion.mjs';
import { STRANDS } from '../src/book/mech/topics.mjs';
import { withoutPushIt } from './support/further-push-it.mjs';

const PAGE = join(import.meta.dirname, '..', 'src', 'pages', 'courses', 'a-level-mechanics', 'vertical-motion.html');
const FULL_SOURCE = readFileSync(PAGE, 'utf8');
const SOURCE = withoutPushIt(FULL_SOURCE); // the optional "Push it!" questions are checked in mech-push-it.test.mjs

// ---------- this file's own solvers: motion under gravity, g = 9.8 unless a case says otherwise ----------
const G = 9.8;
const finalVelocity = (u, a, t) => u + a * t;
const displacement = (u, a, t) => u * t + 0.5 * a * t * t;
const finalVelocitySquared = (u, a, s) => u * u + 2 * a * s;
/** The two times at which s = ut + a t^2 / 2, smaller first. */
function timesAtDisplacement(u, a, s) {
  const discriminant = u * u + 2 * a * s;
  assert.ok(discriminant >= 0, 'the object reaches that displacement');
  return [(-u - Math.sqrt(discriminant)) / a, (-u + Math.sqrt(discriminant)) / a].sort((x, y) => x - y);
}

// a second, separate method for the same numbers: add up the motion in small steps
function simulateFlight(u, a, t, steps = 200000) {
  let s = 0;
  let v = u;
  const dt = t / steps;
  for (let i = 0; i < steps; i += 1) { s += v * dt + 0.5 * a * dt * dt; v += a * dt; }
  return { s, v };
}

test('the solvers here agree with each other and with hand-worked values', () => {
  assert.ok(Math.abs(finalVelocity(0, G, 3) - 29.4) < 1e-9);
  assert.ok(Math.abs(displacement(21, -G, 21 / G) - 22.5) < 1e-9, 'a ball thrown up at 21 rises 22.5 metres');
  assert.ok(Math.abs(finalVelocitySquared(21, -G, 22.5)) < 1e-9, 'and has no velocity there');
  for (const [u, a, t] of [[0, 9.8, 1.5], [21, -9.8, 4.2857], [5, 9.8, 2.1], [-9, 9.8, 2.4]]) {
    const { s, v } = simulateFlight(u, a, t);
    assert.ok(Math.abs(s - displacement(u, a, t)) < 1e-6, 'displacement by stepping');
    assert.ok(Math.abs(v - finalVelocity(u, a, t)) < 1e-6, 'velocity by stepping');
    assert.ok(Math.abs(finalVelocitySquared(u, a, displacement(u, a, t)) - v * v) < 1e-6, 'v squared');
  }
  const [early, late] = timesAtDisplacement(30, -G, 20);
  assert.ok(Math.abs(displacement(30, -G, early) - 20) < 1e-9 && Math.abs(displacement(30, -G, late) - 20) < 1e-9);
  // the time up equals the time down: the two times at one height are symmetric about the top at u / g
  assert.ok(Math.abs((early + late) / 2 - 30 / G) < 1e-12);
});

// ---------- reading the page ----------
const ENTITIES = { quot: '"', lt: '<', gt: '>', amp: '&', minus: '-', nbsp: ' ', rsquo: "'", lsquo: "'", ldquo: '"', rdquo: '"' };
const decode = (text) => text.replace(/&([a-z]+);/gi, (whole, name) => ENTITIES[name] ?? whole);
const plain = (text) => decode(text.replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();

const QUESTIONS = SOURCE.split(/(?=<div class="q")/).filter((block) => block.startsWith('<div class="q"')).map((raw) => {
  const block = raw.split(/<\/section>/)[0];
  const attributes = /^<div class="q"([^>]*)>/.exec(block)?.[1] ?? '';
  const read = (name) => { const found = new RegExp(`${name}="([^"]*)"`).exec(attributes); return found ? decode(found[1]) : undefined; };
  return {
    block,
    type: read('data-type'),
    mode: read('data-mode') ?? 'value',
    marks: Number(read('data-marks') ?? 0),
    keys: (read('data-answers') ?? '').split(';').map((entry) => entry.trim()).filter(Boolean),
    wrongs: [...(/<ul class="wrong">([\s\S]*?)<\/ul>/.exec(block)?.[1] ?? '').matchAll(/<li data-if="([^"]*)">([\s\S]*?)<\/li>/g)].flatMap((found) => decode(found[1]).split(';').map((value) => ({ value: value.trim(), message: found[2] }))),
    text: /<p class="qtext">([\s\S]*?)<\/p>/.exec(block)?.[1] ?? '',
    solution: plain(/<div class="solution">([\s\S]*)/.exec(block)?.[1] ?? ''),
    markscheme: [...(/<ul class="markscheme">([\s\S]*?)<\/ul>/.exec(block)?.[1] ?? '').matchAll(/<li>([\s\S]*?)<\/li>/g)].map((found) => plain(found[1])),
    ladderSteps: (/<ol class="ladder">([\s\S]*?)<\/ol>/.exec(block)?.[1].match(/<li>/g) ?? []).length,
  };
});
const typed = QUESTIONS.filter((question) => question.type !== 'mc' && question.type !== 'show');
const choices = QUESTIONS.filter((question) => question.type === 'mc');

const findQuestion = (fragment) => {
  const hits = QUESTIONS.filter((question) => question.text.includes(fragment));
  assert.equal(hits.length, 1, `exactly one question contains "${fragment}" (found ${hits.length})`);
  return hits[0];
};

/** The accuracy a question asks for, read from its own words. */
function statedAccuracy(questionText) {
  const figures = /to (\d) significant figures/.exec(questionText);
  if (figures) return { digits: Number(figures[1]) };
  assert.ok(/exactly/.test(questionText), `a question states its accuracy ("exactly" or "to N significant figures"): ${plain(questionText)}`);
  return { digits: Infinity };
}
const roundAs = (value, accuracy) => Number(value.toPrecision(Number.isFinite(accuracy.digits) ? accuracy.digits : 12));
/** How far the unrounded value is from the nearest rounding boundary at that accuracy. */
function distanceFromBoundary(value, accuracy) {
  if (!Number.isFinite(accuracy.digits) || value === 0) return Infinity;
  const places = accuracy.digits - 1 - Math.floor(Math.log10(Math.abs(value)));
  const scaled = Math.abs(value) * 10 ** places;
  return Math.abs(scaled - Math.floor(scaled) - 0.5) / 10 ** places;
}
/** A number as the page writes it in a solution: whole numbers plain, others to at most 4 decimal places. */
const near = (value, shown, tolerance = 5e-5) => Math.abs(value - shown) <= tolerance;

// ---------- every typed question, worked out again ----------
// find: text only that question has. value: the exact answer. wrongs: each wrong-answer value and the slip that makes it.
// shows: values the solution must show on the way. Every number is recomputed from the question's own data.
const up = (u, s) => Math.sqrt(finalVelocitySquared(u, -G, s)); // speed when the object is at displacement s (up positive)
const TYPED = [
  // warm-up and recap
  { find: 'A trolley starts from rest', value: () => displacement(0, 3, 4), wrongs: { 48: () => 3 * 4 ** 2, 12: () => 3 * 4 }, shows: [16] },
  { find: 'A cyclist is moving at 12', value: () => (0 - 144) / (2 * -2), wrongs: { 72: () => 144 / 2 }, shows: [144] },
  { find: 'A lift is moving downwards', value: () => -3, wrongs: { 3: () => 3 }, shows: [] },
  { find: '90 kilometres per hour', value: () => (90 * 1000) / 3600, wrongs: { 324: () => 90 * 3.6 }, shows: [90000] },
  // lessons 1 and 2: falling
  { find: 'A coin is dropped', value: () => finalVelocity(0, G, 0.8), wrongs: { 10.6: () => G + 0.8 }, shows: [7.84] },
  { find: 'A box has a mass of 7.5', value: () => 7.5 * G, wrongs: { 0.765: () => 7.5 / G }, shows: [] },
  { find: 'A ball is dropped from rest from a window', value: () => displacement(0, G, 2.4), wrongs: { 56.4: () => G * 2.4 ** 2, 23.5: () => G * 2.4 }, shows: [5.76, 28.224] },
  { find: 'A pebble is dropped from rest. Take up', value: () => finalVelocity(0, -G, 3.5), wrongs: { 34.3: () => G * 3.5 }, shows: [-34.3] },
  { find: 'thrown downwards at 4', value: () => finalVelocity(4, G, 1.8), wrongs: { 13.8: () => 4 + G, 17.6: () => G * 1.8 }, shows: [17.64] },
  { find: 'cliff that is 80 metres', value: () => Math.sqrt((2 * 80) / G), wrongs: { 16.3: () => (2 * 80) / G }, shows: [16.33] },
  // lessons 3 and 4: up, and landing below
  { find: 'at 16.5 metres per second', value: () => 16.5 ** 2 / (2 * G), wrongs: { 27.8: () => 16.5 ** 2 / G }, shows: [272.25] },
  { find: 'at 16.8 metres per second', value: () => 16.8 / G, wrongs: { 165: () => 16.8 * G }, shows: [1.714] },
  { find: 'at 12 metres per second from a hand', value: () => timesAtDisplacement(12, -G, 0)[1], wrongs: { 1.22: () => 12 / G }, shows: [2.449] },
  { find: 'at 9 metres per second. Take up', value: () => finalVelocity(9, -G, 1.5), wrongs: { 23.7: () => 9 + G * 1.5, 5.7: () => 5.7 }, shows: [-5.7, 14.7] },
  { find: 'edge of a platform', value: () => up(4, -28), wrongs: { 23.4: () => up(0, -28) }, shows: [564.8] },
  { find: 'point that is 15 metres above the ground', value: () => timesAtDisplacement(10, -G, -15)[1], wrongs: { '-1.01': () => timesAtDisplacement(10, -G, -15)[0] }, shows: [394] },
  { find: 'more than 10 metres above', value: () => { const [early, late] = timesAtDisplacement(20, -G, 10); return late - early; }, wrongs: { 3.5: () => timesAtDisplacement(20, -G, 10)[1] }, shows: [204, 0.583] },
  // lessons 5 and 6: other g, letters, two objects
  { find: 'Take {m:g=10}', value: () => finalVelocity(0, 10, 3), wrongs: { 29.4: () => finalVelocity(0, G, 3) }, shows: [] },
  { find: 'On a small planet', value: () => Math.sqrt((2 * 20) / 2.5), wrongs: { 16: () => (2 * 20) / 2.5 }, shows: [16] },
  { find: 'One second later', value: () => displacement(0, G, 3) - displacement(0, G, 2), wrongs: { 4.9: () => displacement(0, G, 1) }, shows: [44.1, 19.6] },
  { find: 'Ball A is dropped from rest', value: () => 24 / 15, wrongs: { 0.625: () => 15 / 24 }, shows: [2.21] },
  // flip it
  { find: 'reaches a highest point 35 metres', value: () => Math.sqrt(2 * G * 35), wrongs: { 686: () => 2 * G * 35 }, shows: [686] },
  { find: 'after 5.6 seconds', value: () => { const u = G * (5.6 / 2); return u * u / (2 * G); }, wrongs: { 154: () => { const u = G * 5.6; return u * u / (2 * G); } }, shows: [27.44, 2.8] },
  { find: 'A pupil drops a ball from rest from a height of 2 metres', value: () => (2 * 2) / 0.65 ** 2, wrongs: { 4.73: () => 2 / 0.65 ** 2 }, shows: [0.21125] },
  // mixed review
  { find: 'passes a point 8 metres above', value: () => up(16, 8), wrongs: { 99.2: () => finalVelocitySquared(16, -G, 8) }, shows: [99.2] },
  { find: 'weight of 98 newtons', value: () => 98 / G, wrongs: { 960: () => 98 * G }, shows: [] },
  { find: 'down</em> as positive', value: () => displacement(-9, G, 2.4), wrongs: { 49.8: () => displacement(9, G, 2.4) }, shows: [-21.6, 28.224] },
  { find: 'passes a ledge', value: () => Math.sqrt(8 ** 2 - 2 * -G * 6), wrongs: { 182: () => 8 ** 2 - 2 * -G * 6 }, shows: [181.6] },
  // exam style
  { find: 'greatest height of the ball above the ground', value: () => 16 ** 2 / (2 * G) + 1.2, wrongs: { 13.1: () => 16 ** 2 / (2 * G) }, shows: [13.06] },
  { find: 'speed of the ball as it hits the ground', value: () => up(16, -1.2), wrongs: { 16: () => 16 }, shows: [279.52] },
  { find: 'time from the moment the ball is hit', value: () => timesAtDisplacement(16, -G, -1.2)[1], wrongs: { 1.63: () => 16 / G }, shows: [] },
  { find: 'height of the top of the tower', value: () => displacement(6, G, 3), wrongs: { 44.1: () => displacement(0, G, 3) }, shows: [18, 44.1] },
  { find: 'speed of the pebble as it hits', value: () => finalVelocity(6, G, 3), wrongs: { 29.4: () => G * 3 }, shows: [] },
  { find: 'second pebble is dropped', value: () => displacement(6, G, 3) - displacement(0, G, 3), wrongs: { 44.1: () => displacement(0, G, 3) }, shows: [44.1] },
  { find: 'greatest height of the stone above the point of projection', value: () => 10 ** 2 / (2 * 4), wrongs: { 25: () => 10 ** 2 / 4 }, shows: [] },
  { find: 'time from the throw until the stone', value: () => timesAtDisplacement(10, -4, -5)[1], wrongs: { '-0.458': () => timesAtDisplacement(10, -4, -5)[0] }, shows: [140] },
  { find: 'speed of the stone as it hits the ground', value: () => Math.sqrt(10 ** 2 + 2 * 4 * 5), wrongs: { 140: () => 10 ** 2 + 2 * 4 * 5 }, shows: [140] },
];

test('every typed key is the recomputed answer, to exactly the stated accuracy, away from a rounding boundary', () => {
  assert.equal(typed.length >= 35, true, 'the page has at least 35 typed questions');
  for (const question of typed) assert.ok(TYPED.some((entry) => question.text.includes(entry.find)), 'every typed question is covered here: ' + plain(question.text).slice(0, 80));
  const problems = [];
  for (const entry of TYPED) {
    try {
    const question = findQuestion(entry.find);
    const accuracy = statedAccuracy(question.text);
    const value = entry.value();
    assert.ok(question.type !== 'mc', 'a typed case is not multiple choice: ' + entry.find);
    assert.equal(question.mode, 'value');
    assert.equal(question.keys.length, 1, 'one key for: ' + entry.find);
    const key = question.keys[0];
    assert.equal(String(Number(key)), key, key + ' is written the way a number is normally written');
    assert.equal(Number(key), roundAs(value, accuracy), 'the key for "' + entry.find + '" is ' + key + ' but the answer is ' + value);
    assert.ok(distanceFromBoundary(value, accuracy) > 1e-6, 'the answer to "' + entry.find + '" is too near a rounding boundary: ' + value);
    } catch (error) { problems.push(String(error.message).split('\n')[0]); }
  }
  assert.deepEqual(problems, []);
});

test('every wrong-answer value is a named slip, recomputed here, and is never also right', () => {
  const problems = [];
  for (const entry of TYPED) {
    try {
    const question = findQuestion(entry.find);
    const accuracy = statedAccuracy(question.text);
    const shownWrong = question.wrongs.map((wrong) => wrong.value);
    assert.deepEqual(shownWrong.map(Number).sort((a, b) => a - b), Object.keys(entry.wrongs).map(Number).sort((a, b) => a - b), 'the wrong values for "' + entry.find + '"');
    for (const [shown, compute] of Object.entries(entry.wrongs)) {
      const value = compute();
      assert.equal(Number(shown), roundAs(value, accuracy), 'the slip for "' + entry.find + '" gives ' + value + ', shown as ' + shown);
      assert.notEqual(Number(shown), Number(question.keys[0]), 'a wrong value is never the key: ' + entry.find);
    }
    for (const wrong of question.wrongs) assert.ok(plain(wrong.message).length > 25, 'a wrong-answer message says what went wrong: ' + entry.find);
    } catch (error) { problems.push(String(error.message).split('\n')[0]); }
  }
  assert.deepEqual(problems, []);
});

test('the numbers a solution shows on the way are the recomputed ones', () => {
  const problems = [];
  for (const entry of TYPED) {
    try {
    const question = findQuestion(entry.find);
    for (const shown of entry.shows) {
      const text = question.solution.replace(/(\d),(\d{3})/g, '$1$2');
      const numbers = (text.match(/-?\d+(?:\.\d+)?/g) ?? []).map(Number);
      assert.ok(numbers.some((number) => near(number, shown) || near(Math.abs(number), Math.abs(shown))), 'the solution to "' + entry.find + '" shows ' + shown + ': ' + question.solution);
    }
    } catch (error) { problems.push(String(error.message).split('\n')[0]); }
  }
  assert.deepEqual(problems, []);
});

test('every exam part is worth its marks, and the last mark names the key', () => {
  const exam = QUESTIONS.filter((question) => question.marks > 0);
  assert.ok(exam.length >= 9, 'at least 9 exam parts');
  for (const question of exam) {
    assert.equal(question.markscheme.length, question.marks, 'one line per mark: ' + plain(question.text).slice(0, 60));
    assert.match(question.markscheme.at(-1), /^[AB]1/, 'the last mark is an A1 or B1');
    if (question.keys.length) assert.ok(question.markscheme.at(-1).includes(question.keys[0].replace('-', '')), 'the last mark names the key ' + question.keys[0] + ': ' + question.markscheme.at(-1));
  }
});

test('every multiple-choice question has three options, one right, and a reason for each wrong one', () => {
  assert.ok(choices.length >= 7);
  for (const question of choices) {
    const options = [...question.block.matchAll(/<li data-correct>|<li data-why="([^"]+)">/g)];
    assert.equal(options.length, 3, 'three options: ' + plain(question.text).slice(0, 60));
    assert.equal(options.filter((option) => option[0] === '<li data-correct>').length, 1);
    for (const option of options) if (option[1] !== undefined) assert.ok(option[1].length > 20, 'a reason: ' + option[1]);
  }
});

test('every question has a Help I am stuck ladder of at least two steps, and a solution', () => {
  for (const question of QUESTIONS) {
    assert.ok(question.ladderSteps >= 2, 'a ladder: ' + plain(question.text).slice(0, 60));
    assert.ok(question.solution.length > 10, 'a solution: ' + plain(question.text).slice(0, 60));
  }
});

// ---------- words, notation and units ----------
const lessonText = plain(SOURCE.replace(/<script[\s\S]*?<\/script>/g, '').replace(/\{m:[^}]*\}/g, ' MATH ').replace(/\{md:[^}]*\}/g, ' MATH '));

test('the book\'s word rules: no "just" and none of the false-ease words', () => {
  for (const word of ['just', 'simply', 'easy', 'easily', 'obviously', 'clearly']) assert.ok(!new RegExp('\\b' + word + '\\b', 'i').test(lessonText), 'the page says "' + word + '"');
});

test('units are in full: no m/s or km/h, seconds are never "s" after a number, and only the one sentence about graph labels uses m s', () => {
  assert.ok(!/\bm\/s\b|\bkm\/h\b|\bkm h\b/i.test(lessonText), 'a unit is abbreviated');
  const abbreviated = lessonText.match(/\bm s\b/gi) ?? [];
  assert.ok(abbreviated.length <= 1, 'the page explains the graph label m s^-1 once and writes units in full elsewhere: ' + abbreviated.length);
  assert.ok(!/\d\s?s\b(?!\.\d)/.test(lessonText), 'seconds are written in full: ' + (/.{20}\d\s?s\b.{10}/.exec(lessonText)?.[0] ?? ''));
  assert.ok(!/\d\s?(?:km|kg|cm|mm)\b/.test(lessonText), 'a unit is abbreviated');
});

test('g is taken as 9.8 and g = 10 only where a question says so; no question or key leans on another value', () => {
  assert.ok(/\{m:g=9\.8\}/.test(FULL_SOURCE), 'the page says to take g = 9.8');
  for (const question of QUESTIONS) {
    const asksForTen = /g=10/.test(question.text);
    if (/-?10\b/.test(question.keys[0] ?? '') && !asksForTen) continue;
    if (!asksForTen) assert.ok(!/\{m:a=10\}|\*10\b/.test(question.solution + question.text), 'a solution uses g = 10 without being told: ' + plain(question.text).slice(0, 60));
  }
});

test('the kinds of question the topic needs are all there: falling, thrown up, landing below, g changed, two objects, g as a letter', () => {
  for (const phrase of ['dropped', 'thrown straight up', 'above the ground', 'g=10', 'two objects', 'frac(2u, g)', 'frac(u^2, 2g)', 'weight']) {
    assert.ok(FULL_SOURCE.replaceAll(' ', '').toLowerCase().includes(phrase.replaceAll(' ', '').toLowerCase()), 'the page covers: ' + phrase);
  }
});

test('the highest point is explained: zero velocity, acceleration still -9.8, in the lesson and in a Spot the mistake', () => {
  assert.ok(/velocity is \{m:v=0\} for an instant/.test(SOURCE) && /still \{m:-9\.8\}/.test(SOURCE));
  assert.ok(/<b>Cara says:<\/b>/.test(SOURCE));
});

test('the page has a Modelling assumptions section, a Flip it section, and the notation lesson says what each letter means once', () => {
  assert.match(FULL_SOURCE, /<h2>Modelling assumptions<\/h2>/);
  assert.match(FULL_SOURCE, /<h2>Flip it:/);
  assert.match(FULL_SOURCE, /<main class="book strand-me-motion"[^>]*data-topic="vertical-motion"/);
  for (const letter of ['s', 'u', 'v', 'a', 't']) assert.ok(FULL_SOURCE.includes('<b>' + letter + '</b>') || FULL_SOURCE.includes('{m:' + letter + '}'), letter + ' is introduced');
});

// ---------- figures, search words, glossary ----------
const figureIds = [...SOURCE.matchAll(/\{fig:([a-z0-9-]+)\}/g)].map((found) => found[1]);

test('every figure the page uses exists, is used once, starts with "vertical-motion-", is drawn the same each time, and has a title and a desc', () => {
  assert.ok(figureIds.length >= 12, 'at least 12 figures: ' + figureIds.length);
  assert.equal(new Set(figureIds).size, figureIds.length, 'no figure is used twice');
  for (const id of figureIds) assert.ok(FIGURES[id], 'figure ' + id + ' exists');
  assert.deepEqual(Object.keys(FIGURES).filter((id) => !figureIds.includes(id)), [], 'every figure drawn is used on the page');
  for (const [id, draw] of Object.entries(FIGURES)) {
    assert.ok(id.startsWith('vertical-motion-'), id);
    const svg = draw();
    assert.equal(svg, draw(), id + ' is drawn the same each time');
    assert.match(svg, /<title id="[^"]+">[^<]{12,}<\/title><desc id="[^"]+">[^<]{30,}<\/desc>/, id + ' has a title and a desc');
  }
});

test('a question figure carries no answer: its title, desc and labels never contain the key', () => {
  for (const question of QUESTIONS.filter((candidate) => /\{fig:/.test(candidate.block))) {
    for (const id of [...question.block.matchAll(/\{fig:([a-z0-9-]+)\}/g)].map((found) => found[1])) {
      const svg = FIGURES[id]();
      const words = [...svg.matchAll(/<(?:title|desc|text)[^>]*>([^<]*)</g)].map((found) => found[1]).join(' ');
      for (const key of question.keys) {
        if (!/^-?\d/.test(key)) continue;
        assert.ok(!new RegExp('(?<![\\d.])' + key.replace('.', '\\.').replace('-', '\\u2212?-?') + '(?![\\d.])').test(words), 'figure ' + id + ' prints the key ' + key);
      }
    }
  }
});

test('the search words are text, and the glossary entries are well formed', () => {
  assert.equal(typeof TOPIC_EXTRAS.aka, 'string');
  assert.ok(TOPIC_EXTRAS.aka.includes('free fall'));
  assert.ok(GLOSSARY_ENTRIES.length >= 4);
  const ids = new Set();
  for (const entry of GLOSSARY_ENTRIES) {
    assert.ok(/^[a-z]+(?:-[a-z]+)*$/.test(entry.id) && !ids.has(entry.id), 'unique id ' + entry.id);
    ids.add(entry.id);
    assert.ok(entry.term && entry.def && entry.def.length > 20 && !/[{}<>]/.test(entry.def), entry.id + ' has a plain definition');
    assert.ok(entry.strand in STRANDS, entry.id + ' has a strand of this book');
    assert.ok(!/\bjust\b/i.test(JSON.stringify(entry)));
  }
});

test('every number on a question figure (in its labels) is printed in the question it sits in (or in its exam stem)', () => {
  for (const question of QUESTIONS.filter((candidate) => /\{fig:/.test(candidate.block))) {
    const stem = plain(SOURCE.slice(Math.max(0, SOURCE.indexOf(question.block) - 900), SOURCE.indexOf(question.block))); // an exam part's stem sits just above it
    const questionText = stem + ' ' + plain(question.text);
    for (const id of [...question.block.matchAll(/\{fig:([a-z0-9-]+)\}/g)].map((found) => found[1])) {
      const labels = [...FIGURES[id]().matchAll(/<text[^>]*>([^<]*)</g)].map((found) => found[1]);
      for (const number of labels.join(' ').replace(/m s\^?-?\S*/g, ' ').match(/\d+(?:\.\d+)?/g) ?? []) {
        assert.ok(questionText.includes(number), 'figure ' + id + ' labels ' + number + ', which the question does not give');
      }
    }
  }
});

test('the two sign choices show the same motion, and the set-ups show given values only', () => {
  const signs = FIGURES['vertical-motion-two-sign-choices']();
  assert.deepEqual([...signs.matchAll(/data-positive="(up|down)"/g)].map((found) => found[1]), ['up', 'down']);
  assert.deepEqual([...signs.matchAll(/data-angle="(\d+)"/g)].map((found) => found[1]), ['270', '270', '270', '270'], 'v and a point down both times');
  const balcony = FIGURES['vertical-motion-balcony-setting']();
  const levels = [...balcony.matchAll(/class="level" data-at="([^"]*)"/g)].map((found) => Number(found[1]));
  assert.deepEqual(levels, [49 / 19.6, 0, -12]);
  /** Everything a reader sees or hears: the labels, the title and the description, without the tags and their coordinates. */
  const wordsOf = (svg) => svg.replace(/<[^>]+>/g, ' ');
  assert.match(wordsOf(balcony), /highest point/);
  assert.doesNotMatch(wordsOf(balcony), /2\.43|16\.9|2\.5/);
  const tower = FIGURES['vertical-motion-tower-setting']();
  assert.doesNotMatch(wordsOf(tower), /30\.4|meet/, 'where they meet is not shown');
});
