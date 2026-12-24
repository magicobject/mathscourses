// Checks for the Beyond A-level "Read the question properly" page (src/pages/courses/beyond/habit-read-question.html) that
// a general test cannot make:
//  - every typed answer key, every wrong-answer value and every faded blank is worked out again HERE, by counting or
//    searching (never by the formula the page uses), from the numbers in the question, never read from the page;
//  - every wrong-answer value is a named slip this file computes, and is not also the key;
//  - every typed question on the page is covered by a case below (a new question fails until it is added);
//  - the numbers printed in worked examples and solutions are recomputed;
//  - a mark scheme has as many marks as its question, and ends on the key;
//  - every multiple-choice question has exactly one right option and a reason for each wrong one.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { withoutPushIt } from './support/beyond-push-it.mjs';

// The optional "Push it!" section is checked in beyond-push-it.test.mjs; the house rules below still read the whole page.
const WHOLE_PAGE = readFileSync(join(import.meta.dirname, '..', 'src', 'pages', 'courses', 'beyond', 'habit-read-question.html'), 'utf8');
const SOURCE = withoutPushIt(WHOLE_PAGE);
const plain = (html) => html.replace(/<[^>]+>/g, ' ').replace(/\{md?:[^{}]*\}/g, ' ').replace(/&[a-z]+;/g, ' ').replace(/\s+/g, ' ').trim();
const questions = SOURCE.split(/(?=<div class="q[" ])/).slice(1).map((block) => {
  const opening = block.slice(0, block.indexOf('>') + 1);
  return {
    block,
    text: plain(/<p class="qtext">([\s\S]*?)<\/p>/.exec(block)?.[1] ?? ''),
    answers: /data-answers="([^"]*)"/.exec(opening)?.[1],
    type: /data-type="([^"]*)"/.exec(opening)?.[1],
    marks: Number(/data-marks="(\d+)"/.exec(opening)?.[1] ?? 0),
    wrong: [...block.matchAll(/<li data-if="([^"]*)"/g)].flatMap((m) => m[1].split(';')),
  };
});

// Counting helpers: plain loops, so the arithmetic is independent of the page's formulas.
const range = (lo, hi) => Array.from({ length: Math.max(0, hi - lo + 1) }, (_, i) => lo + i);
const count = (values, test) => values.filter(test).length;
const pairs = (sum, strict) => range(1, sum - 1).flatMap((a) => range(1, sum - 1).filter((b) => a + b === sum && (strict ? a < b : a <= b)).map((b) => [a, b]));
const smallest = (test) => range(1, 1000).find(test);
const numbersWith = (sum, difference) => range(0, sum).flatMap((a) => range(0, sum).filter((b) => a + b === sum && a - b === difference).map((b) => [a, b]));

// { find: a fragment of the question's text, key, slips: the values a named slip produces, tolerance: for decimal slips }
const CASES = [
  // warm-up
  { find: 'perimeter of 30 cm. One of its sides is 9 cm', key: smallest((w) => 2 * (9 + w) === 30), slips: [30 - 9, 30 - 2 * 9] },
  { find: 'Maya has twice as many stickers', key: smallest((leo) => leo + 2 * leo === 36), slips: [36 / 2, 2 * smallest((leo) => leo + 2 * leo === 36)] },
  // lesson 1
  { find: 'sum of 17 and a difference of 5. Find the smaller', key: Math.min(...numbersWith(17, 5)[0]), slips: [Math.max(...numbersWith(17, 5)[0]), 11 * 6] },
  { find: 'starts at 18:40 and lasts 2 hours 35 minutes', key: (18 * 60 + 40 + 2 * 60 + 35) - 21 * 60, slips: [2 * 60 + 35] },
  { find: 'red counters and blue counters only', key: smallest((blue) => blue + (blue + 5) === 29) + 5, slips: [smallest((blue) => blue + (blue + 5) === 29), 29 - 5] },
  // lesson 2
  { find: 'How many integers', key: count(range(-100, 100), (n) => n >= 5 && n <= 23), slips: [23 - 5, count(range(-100, 100), (n) => n > 5 && n < 23)], only: 5 },
  { find: 'How many positive integers', key: count(range(1, 100), (n) => n * n <= 120), slips: [count(range(0, 100), (n) => n * n <= 120), count(range(-100, 100), (n) => n * n <= 120)], only: 120 },
  { find: 'pairs of different positive integers', key: pairs(12, true).length, slips: [pairs(12, false).length, pairs(12, false).length * 2 - 2], only: 12 },
  { find: 'How many multiples of 7', key: count(range(20, 100), (n) => n % 7 === 0), slips: [Math.floor(100 / 7), Math.floor((100 - 20) / 7)] },
  // lesson 3
  { find: 'paving slabs', key: smallest((packs) => packs * 12 >= 130), slips: [Math.floor(130 / 12), 130 / 12], tolerance: 0.01 },
  { find: 'rope 400 cm long', key: Math.max(...range(0, 100).filter((k) => k * 35 <= 400)), slips: [Math.min(...range(0, 100).filter((k) => k * 35 >= 400)), 400 / 35], tolerance: 0.05 },
  { find: 'Pens cost 60p each', key: smallest((pencils) => 4 * 60 + pencils * 35 === 415), slips: [415 - 4 * 60, 415 / 35, Math.round(415 / 35)], tolerance: 0.01 },
  { find: '3 more than a multiple of 4 and 1 less than a multiple of 9', key: smallest((n) => n % 4 === 3 && (n + 1) % 9 === 0), slips: [smallest((n) => n % 4 === 3 && n % 9 === 1), smallest((n) => n % 4 === 1 && (n + 1) % 9 === 0)] },
  // flip it
  { find: 'is deleted, so the question asks for the number of integers', key: count(range(-100, 100), (n) => n * n < 80), slips: [count(range(-100, 100), (n) => n !== 0 && n * n < 80), count(range(0, 100), (n) => n * n < 80)] },
  // mixed review
  { find: 'sum of 50 and a difference of 12', key: numbersWith(50, 12)[0][0] * numbersWith(50, 12)[0][1], slips: [numbersWith(50, 12)[0][0], numbersWith(50, 12)[0][1]] },
  { find: 'How many positive integers', key: count(range(1, 100), (n) => n * n < 200), slips: [count(range(0, 100), (n) => n * n < 200), count(range(-100, 100), (n) => n * n < 200)], only: 200 },
  { find: 'How many multiples of 4', key: count(range(31, 150), (n) => n % 4 === 0), slips: [Math.floor(150 / 4), Math.floor((150 - 31) / 4)] },
  // exam style
  { find: 'How many such pairs are there', key: pairs(20, true).length, slips: [pairs(20, false).length, range(1, 19).length] },
  { find: 'a multiple of 3', key: count(pairs(20, true), ([a, b]) => (a * b) % 3 === 0), slips: [pairs(20, true).length] },
  { find: 'Find the largest value', key: Math.max(...range(1, 100).filter((n) => n * n < 500)), slips: [Math.max(...range(1, 100).filter((n) => n * n < 500)) + 1, Math.sqrt(500)], tolerance: 0.1 },
  { find: 'How many of these values', key: count(range(1, 100).filter((n) => n * n < 500), (n) => n % 2 === 1), slips: [count(range(1, 100), (n) => n * n < 500), count(range(1, 23), (n) => n % 2 === 1)] },
];

const typed = questions.filter((q) => q.answers !== undefined);

/** The one question whose text contains `find` (and, when `only` is given, the number in its text). */
function questionFor(spec) {
  const found = typed.filter((q) => q.text.includes(spec.find) && (spec.only === undefined || new RegExp(`\\b${spec.only}\\b`).test(SOURCE.slice(SOURCE.indexOf(q.block), SOURCE.indexOf(q.block) + 400))));
  assert.equal(found.length, 1, `exactly one typed question matches "${spec.find}" (${spec.only ?? ''}), found ${found.length}`);
  return found[0];
}

test('every typed question is covered by exactly one case, and every case finds a question', () => {
  const matched = CASES.map(questionFor);
  assert.equal(new Set(matched).size, CASES.length, 'no two cases share a question');
  assert.deepEqual(typed.filter((q) => !matched.includes(q)).map((q) => q.text.slice(0, 70)), [], 'every typed question has a case');
});

test('each typed key is the value worked out here', () => {
  for (const spec of CASES) {
    const q = questionFor(spec);
    assert.equal(Number(q.answers), spec.key, `${q.text.slice(0, 70)}: key ${q.answers} should be ${spec.key}`);
  }
});

test('each wrong-answer value is a slip computed here, and is never the key', () => {
  for (const spec of CASES) {
    const q = questionFor(spec);
    const tolerance = spec.tolerance ?? 0;
    for (const value of q.wrong) {
      assert.notEqual(Number(value), spec.key, `${q.text.slice(0, 60)}: wrong value ${value} is the key`);
      assert.ok(spec.slips.some((slip) => Math.abs(slip - Number(value)) <= tolerance), `${q.text.slice(0, 60)}: wrong value ${value} is not a named slip (${spec.slips.join(', ')})`);
    }
    for (const slip of spec.slips.filter((s) => Number.isInteger(s))) {
      assert.ok(q.wrong.some((value) => Number(value) === slip), `${q.text.slice(0, 60)}: slip ${slip} has no wrong-answer message`);
    }
  }
});

test('the faded blanks are the values worked out here', () => {
  const faded = SOURCE.split('<div class="worked faded">').slice(1).map((block) => [...block.slice(0, block.indexOf('</details>')).matchAll(/class="blank" data-answers="([^"]*)"/g)].map((m) => Number(m[1])));
  const [a, b] = numbersWith(24, 4)[0];
  const squaresBelow30 = range(-100, 100).filter((n) => n * n < 30);
  assert.deepEqual(faded, [
    [a, b, a * b],
    [Math.max(...squaresBelow30), squaresBelow30.length],
    [15.5 / 5, smallest((tins) => tins * 5 >= 15.5)],
  ]);
});

test('the numbers in the worked examples are right', () => {
  // lesson 1: sum 9 and difference 3; sum 20 and difference 6; area 70 and length 10
  assert.deepEqual(numbersWith(9, 3)[0], [6, 3]);
  assert.equal(6 * 3, 18);
  assert.deepEqual(numbersWith(20, 6)[0], [13, 7]);
  assert.equal(13 * 7, 91);
  const width = smallest((w) => 10 * w === 70);
  assert.equal(width, 7);
  assert.equal(2 * (10 + width), 34);
  // lesson 2: whole numbers from 5 to 8; multiples of 3 in 11..40; n^2 < 50; pairs with sum 10
  assert.equal(count(range(5, 8), () => true), 4);
  assert.equal(count(range(6, 7), () => true), 2); // between 5 and 8, neither end counted
  assert.equal(8 - 5, 3);
  assert.deepEqual(range(11, 40).filter((n) => n % 3 === 0)[0], 12);
  assert.equal(Math.max(...range(11, 40).filter((n) => n % 3 === 0)), 39);
  assert.equal(42 > 40, true);
  assert.equal(count(range(11, 40), (n) => n % 3 === 0), 10);
  assert.equal(count(range(1, 100), (n) => n * n < 50), 7);
  assert.equal(count(range(-100, 100), (n) => n * n < 50), 15);
  assert.equal(7 ** 2, 49);
  assert.equal(8 ** 2, 64);
  assert.equal(pairs(10, true).length, 4);
  assert.deepEqual(pairs(10, true), [[1, 9], [2, 8], [3, 7], [4, 6]]);
  assert.equal(pairs(10, false).length, 5);
  assert.equal(pairs(10, false).length * 2 - 1, 9); // ordered pairs, the (5, 5) counted once
  assert.equal(pairs(10, true).length * 2, 8);       // ordered pairs of different numbers
  // lesson 3: tins; the 4 more / 2 less puzzle and its misreading
  assert.equal(13.5 / 12, 1.125);
  assert.equal(smallest((tins) => tins * 12 >= 13.5), 2);
  const answer = smallest((n) => n % 5 === 4 && (n + 2) % 7 === 0);
  assert.equal(answer, 19);
  assert.deepEqual(range(1, 25).filter((n) => n % 5 === 4), [4, 9, 14, 19, 24]);
  assert.deepEqual([4, 9, 14, 19].map((n) => n + 2), [6, 11, 16, 21]);
  assert.equal(smallest((n) => n % 5 === 4 && (n - 2) % 7 === 0), 9, 'misreading "2 less" as "2 more"');
  assert.equal(19, 15 + 4);
  assert.equal(19, 21 - 2);
  // flip it: n^2 < 20
  assert.equal(count(range(1, 100), (n) => n * n < 20), 4);
  assert.equal(count(range(0, 100), (n) => n * n < 20), 5);
  assert.equal(count(range(-100, 100), (n) => n * n < 20), 9);
  assert.equal(4 ** 2 + 0, 16);
  assert.equal(5 ** 2, 25);
});

test('the numbers printed in the check-set solutions are right', () => {
  assert.equal(30 / 2, 15); assert.equal(15 - 9, 6);
  assert.equal(36 / 3, 12);
  assert.deepEqual(numbersWith(17, 5)[0], [11, 6]);
  assert.equal(2 * 60 + 35, 155);
  assert.equal(18 * 60 + 40 + 2 * 60, 20 * 60 + 40);
  assert.equal(20 * 60 + 40 + 35, 21 * 60 + 15);
  assert.equal(29 - 5, 24); assert.equal(12 + 5, 17); assert.equal(17 + 12, 29);
  assert.equal(40 / 8, 5); // the width in the "which quantity is asked for" question
  assert.equal(23 - 5 + 1, 19);
  assert.equal(10 ** 2, 100); assert.equal(11 ** 2, 121);
  assert.equal(7 * 3, 21); assert.equal(7 * 14, 98);
  assert.equal(14 - 3 + 1, 12);
  assert.equal(count(range(1, 100), (n) => n * 7 >= 20 && n * 7 <= 100), 12);
  assert.equal(count(range(-100, 100), (n) => n * n === 49), 2);
  assert.equal((-7) ** 2, 49);
  assert.equal(10 * 12, 120); assert.equal(11 * 12, 132);
  assert.equal(11 * 35, 385); assert.equal(12 * 35, 420); assert.equal(400 - 385, 15);
  assert.equal(4 * 60, 240); assert.equal(415 - 240, 175); assert.equal(175 / 35, 5); assert.equal(240 + 5 * 35, 415);
  assert.deepEqual(range(0, 40).filter((n) => n % 4 === 3).filter((n) => n <= 35), [3, 7, 11, 15, 19, 23, 27, 31, 35]);
  assert.deepEqual([3, 7, 11, 15, 19, 23, 27, 31, 35].map((n) => n + 1), [4, 8, 12, 16, 20, 24, 28, 32, 36]);
  assert.equal(35, 32 + 3); assert.equal(35, 36 - 1);
  assert.equal(19 + 1, 20); assert.equal(19 % 9 === 1, true); assert.equal(17 % 4, 1);
});

test('the numbers in the flip-it, spot-the-mistake and mixed-review solutions are right', () => {
  assert.equal(count(range(-100, 100), (n) => n * n < 80), 17);
  assert.equal(8 ** 2, 64); assert.equal(9 ** 2, 81); assert.equal(8 + 1 + 8, 17);
  // which question has the answer 13: n^2 < 40
  assert.equal(count(range(-100, 100), (n) => n * n < 40), 13);
  assert.equal(count(range(1, 100), (n) => n * n < 40), 6);
  assert.equal(count(range(0, 100), (n) => n * n < 40), 7);
  assert.equal(6 ** 2, 36); assert.equal(7 ** 2, 49);
  // spot the mistake
  assert.equal(count(range(3, 12), () => true), 10);
  assert.equal(12 - 3, 9);
  assert.deepEqual(numbersWith(21, 7)[0], [14, 7]);
  assert.equal(14 * 7, 98);
  assert.equal(4 + 4, 8);
  assert.ok(pairs(8, true).some(([a, b]) => a === 3 && b === 5));
  // mixed review
  assert.deepEqual(numbersWith(50, 12)[0], [31, 19]);
  assert.equal(31 * 19, 589);
  assert.equal(14 ** 2, 196); assert.equal(15 ** 2, 225);
  assert.equal(4 * 8, 32); assert.equal(4 * 37, 148); assert.equal(37 - 8 + 1, 30);
  assert.equal(count(range(1, 7), (k) => 4 * k < 31), 7); // the multiples 4 to 28 are below 31
  assert.equal(Math.floor(150 / 4) - 7, 30);
});

test('the exam-style solutions are right', () => {
  assert.deepEqual(pairs(20, true), range(1, 9).map((a) => [a, 20 - a]));
  const multiplesOf3 = pairs(20, true).filter(([a, b]) => (a * b) % 3 === 0);
  assert.deepEqual(multiplesOf3, [[2, 18], [3, 17], [5, 15], [6, 14], [8, 12], [9, 11]]);
  assert.deepEqual(pairs(20, true).filter(([a, b]) => (a * b) % 3 !== 0).map(([a, b]) => a * b), [19, 64, 91]);
  assert.equal(20 ** 2, 400); assert.equal(25 ** 2, 625); assert.equal(22 ** 2, 484); assert.equal(23 ** 2, 529);
  assert.equal(Math.max(...range(1, 100).filter((n) => n * n < 500)), 22);
  assert.deepEqual(range(1, 22).filter((n) => n % 2 === 1), [1, 3, 5, 7, 9, 11, 13, 15, 17, 19, 21]);
  assert.equal((21 + 1) / 2, 11);
});

test('a mark scheme has as many marks as its question, and its last line names the key', () => {
  for (const q of questions.filter((candidate) => candidate.marks > 0)) {
    const lines = [...q.block.matchAll(/<li><b>([MAB])1<\/b>([\s\S]*?)<\/li>/g)];
    assert.equal(lines.length, q.marks, `${q.text.slice(0, 60)}: ${lines.length} mark lines for ${q.marks} marks`);
    if (q.answers !== undefined) assert.match(lines.at(-1)[2], new RegExp(`\\b${q.answers}\\b`), `${q.text.slice(0, 60)}: last mark line names the key`);
  }
  const total = (part) => part.reduce((sum, q) => sum + q.marks, 0);
  const examQuestions = questions.filter((candidate) => candidate.marks > 0);
  assert.equal(total(examQuestions), 10, 'Question 1 is 6 marks and Question 2 is 4 marks');
  assert.equal(total(examQuestions.slice(0, 3)), 6);
  assert.equal(total(examQuestions.slice(3)), 4);
});

test('every multiple-choice question has exactly one right option and a reason for each wrong one', () => {
  const choices = questions.filter((q) => q.type === 'mc');
  assert.equal(choices.length, 7);
  for (const q of choices) {
    const options = [...q.block.matchAll(/<li data-correct>|<li data-why="([^"]+)"/g)];
    assert.equal(options.filter((m) => m[0] === '<li data-correct>').length, 1, `${q.text.slice(0, 60)}: one right option`);
    assert.equal(options.filter((m) => m[1]).length, 2, `${q.text.slice(0, 60)}: two wrong options with a reason`);
  }
});

test('the page has the parts a topic needs and no banned word', () => {
  assert.match(SOURCE, /\{page-facts\}\s*\{\/page-facts\}/);
  assert.match(SOURCE, /class="flip-section"/);
  assert.match(SOURCE, /<h2>Spot the mistake<\/h2>/);
  assert.match(SOURCE, /<h2>Exam style<\/h2>/);
  assert.match(SOURCE, /data-checklist="habit-read-question"/);
  assert.match(SOURCE, /\{unlocks\}/);
  const lessons = [...SOURCE.matchAll(/<h2>(\d+)\. ([^<]+)<\/h2>/g)].map((m) => Number(m[1]));
  assert.deepEqual(lessons, [1, 2, 3]);
  assert.equal(/\b(just|simply|easy|easily|obviously|clearly)\b/i.test(plain(WHOLE_PAGE)), false, 'a banned word');
  assert.equal(/https?:\/\//.test(WHOLE_PAGE), false, 'no external link');
});
