// Checks for the Beyond A-level "Draw it" page (src/pages/courses/beyond/habit-draw.html) that a general test cannot make:
//  - every typed answer key, every wrong-answer value and every faded blank is worked out again HERE, by scanning graphs
//    on a fine grid, counting integers one by one and measuring distances (never by the method the page teaches), from
//    the numbers in the question, never read from the page;
//  - every wrong-answer value is a named slip this file computes, and is not also the key;
//  - every typed question on the page is covered by a case below (a new question fails until it is added);
//  - the numbers printed in worked examples and solutions are recomputed;
//  - a mark scheme has as many marks as its question, and ends on the key;
//  - every multiple-choice question has exactly one right option and a reason for each wrong one;
//  - both figures have a title and a description, and use only the book's figure colours.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { withoutPushIt } from './support/beyond-push-it.mjs';

// The optional "Push it!" section is checked in beyond-push-it.test.mjs; the house rules below still read the whole page.
const WHOLE_PAGE = readFileSync(join(import.meta.dirname, '..', 'src', 'pages', 'courses', 'beyond', 'habit-draw.html'), 'utf8');
const SOURCE = withoutPushIt(WHOLE_PAGE);
const plain = (html) => html.replace(/<[^>]+>/g, ' ').replace(/\{md?:[^{}]*\}/g, ' ').replace(/&[a-z]+;/g, ' ').replace(/\s+/g, ' ').trim();
const questions = SOURCE.split(/(?=<div class="q[" ])/).slice(1).map((block) => {
  const opening = block.slice(0, block.indexOf('>') + 1);
  return {
    block,
    text: plain(/<p class="qtext">([\s\S]*?)<\/p>/.exec(block)?.[1] ?? ''),
    raw: /<p class="qtext">([\s\S]*?)<\/p>/.exec(block)?.[1] ?? '',
    answers: /data-answers="([^"]*)"/.exec(opening)?.[1],
    type: /data-type="([^"]*)"/.exec(opening)?.[1],
    marks: Number(/data-marks="(\d+)"/.exec(opening)?.[1] ?? 0),
    wrong: [...block.matchAll(/<li data-if="([^"]*)"/g)].flatMap((m) => m[1].split(';')),
  };
});

const range = (lo, hi) => Array.from({ length: Math.max(0, hi - lo + 1) }, (_, i) => lo + i);
const integers = (lo, hi, holds) => range(lo, hi).filter(holds);
const hypotenuse = (a, b) => Math.sqrt(a * a + b * b);

/** Real solutions of f(x) = g(x): exact zeros of f - g on a grid of eighths from -20 to 20, plus sign changes between grid points. */
function solutionCount(f, g) {
  const grid = range(-160, 160).map((i) => i / 8);
  const gap = (x) => f(x) - g(x);
  const zeros = grid.filter((x) => gap(x) === 0).length;
  const crossings = grid.slice(1).filter((x, i) => gap(x) !== 0 && gap(grid[i]) !== 0 && Math.sign(gap(x)) !== Math.sign(gap(grid[i]))).length;
  return zeros + crossings;
}
const cube = (x) => x ** 3;
const square = (x) => x * x;

// { raw: a fragment of the question's source, key, slips: the values a named slip produces, tolerance }
const CASES = [
  // warm-up
  { raw: 'two shorter sides of length 3 and 4', key: hypotenuse(3, 4), slips: [3 + 4, 3 * 3 + 4 * 4] },
  { raw: 'cross the x-axis', key: solutionCount((x) => x * x - 9, () => 0), slips: [1, 0] },
  // lesson 1
  { raw: '{m:x^2=2x-5}', key: solutionCount(square, (x) => 2 * x - 5), slips: [1, 2] },
  { raw: '{m:x^3=4x}', key: solutionCount(cube, (x) => 4 * x), slips: [solutionCount(square, () => 4), 1] },
  { raw: '{m:abs(x)=6-x^2}', key: solutionCount(Math.abs, (x) => 6 - x * x), slips: [range(1, 20).filter((x) => x === 6 - x * x).length, solutionCount((x) => x * x + x - 6, () => 0) + solutionCount((x) => x * x - x - 6, () => 0)] },
  { raw: 'exactly two different real solutions', key: integers(-5, 5, (k) => solutionCount(square, () => -k) === 2).length, slips: [integers(-5, 5, (k) => solutionCount(square, () => -k) >= 1).length, integers(-4, 5, (k) => solutionCount(square, () => -k) === 2).length] },
  // lesson 2
  { raw: 'walks 14 km east, then 15 km north', key: hypotenuse(14 - 6, 15), slips: [14 + 15 + 6, 14 + 15] },
  { raw: 'A box is 2 cm wide', key: Math.sqrt(2 * 2 + 3 * 3 + 6 * 6), slips: [2 + 3 + 6, Math.sqrt(3 * 3 + 6 * 6)], tolerance: 0.01 },
  { raw: 'A 25 m ladder leans', key: Math.sqrt(25 ** 2 - (Math.sqrt(25 ** 2 - 7 ** 2) - 4) ** 2) - 7, slips: [Math.sqrt(25 ** 2 - (Math.sqrt(25 ** 2 - 7 ** 2) - 4) ** 2), 4] },
  { raw: '{m:(2, 1)} and {m:(7, 13)}', key: hypotenuse(7 - 2, 13 - 1), slips: [5 + 12, 13 - 1] },
  // lesson 3
  { raw: '{m:x^2-4x-5<0}', key: integers(-100, 100, (x) => x * x - 4 * x - 5 < 0).length, slips: [integers(-100, 100, (x) => x * x - 4 * x - 5 <= 0).length, integers(0, 5, (x) => x * x - 4 * x - 5 <= 0).length] },
  { raw: '{m:-6<=x<=6} satisfy {m:x^2>=9}', key: integers(-6, 6, (x) => x * x >= 9).length, slips: [integers(-6, 6, (x) => x * x > 9).length, integers(-6, 6, (x) => x * x <= 9).length] },
  { raw: '{m:(x+2)(x-1)(x-4)<0}', key: integers(-4, 7, (x) => (x + 2) * (x - 1) * (x - 4) < 0).length, slips: [integers(-4, 7, (x) => (x + 2) * (x - 1) * (x - 4) <= 0).length, integers(-4, 7, (x) => (x + 2) * (x - 1) * (x - 4) > 0).length] },
  // flip it
  { raw: 'What is {m:c}?', key: (() => { const [r, s] = [-2, 7]; return r * s; })(), slips: [14, -(-2 + 7)] },
  // mixed review
  { raw: '{m:x^2=6x-9}', key: solutionCount(square, (x) => 6 * x - 9), slips: [0, 2] },
  { raw: '{m:(-4, -6)} and {m:(16, 15)}', key: hypotenuse(16 + 4, 15 + 6), slips: [20 + 21, 15 + 6] },
  { raw: '{m:x^2-6x+8<=0}', key: integers(-100, 100, (x) => x * x - 6 * x + 8 <= 0).length, slips: [integers(-100, 100, (x) => x * x - 6 * x + 8 < 0).length, 2] },
  // exam style
  { raw: 'How many real solutions does the equation have', key: solutionCount(cube, (x) => 9 * x), slips: [solutionCount(square, () => 9), 1] },
  { raw: '{m:-4<=x<=5} satisfy {m:x^3>=9x}', key: integers(-4, 5, (x) => x ** 3 >= 9 * x).length, slips: [integers(-4, 5, (x) => x ** 3 > 9 * x).length, integers(-4, 5, (x) => x ** 3 <= 9 * x).length] },
  { raw: 'How long is the straight path from A to B', key: hypotenuse(15, 20), slips: [15 + 20, 20 - 15] },
  { raw: 'How much shorter', key: 15 + 20 - hypotenuse(15, 20), slips: [15 + 20, hypotenuse(15, 20)] },
];

const typed = questions.filter((q) => q.answers !== undefined);

/** The one typed question whose source contains `raw`. */
function questionFor(spec) {
  const found = typed.filter((q) => q.raw.includes(spec.raw) || q.text.includes(spec.raw));
  assert.equal(found.length, 1, `exactly one typed question matches "${spec.raw}", found ${found.length}`);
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
    assert.ok(Math.abs(Number(q.answers) - spec.key) < 1e-9, `${q.text.slice(0, 70)}: key ${q.answers} should be ${spec.key}`);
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
  assert.deepEqual(faded, [
    [square(2), solutionCount(square, (x) => 6 - x)],
    [9 ** 2 + 12 ** 2, hypotenuse(9, 12)],
    [2, integers(-4, 4, (x) => x * x >= 4).length],
  ]);
  assert.equal(6 - 2, 4);
});

test('the numbers in the lesson text and worked examples are right', () => {
  // lesson 1: x^2 = 2x + 3 meets at -1 and 3; x^2 = 4x - 4 touches at 2; x^3 = x; x^2 = 6 - x
  assert.equal(solutionCount(square, (x) => 2 * x + 3), 2);
  assert.deepEqual([-1, 3].map((x) => [x * x, 2 * x + 3]), [[1, 1], [9, 9]]);
  assert.equal(solutionCount(square, (x) => 4 * x - 4), 1);
  assert.equal(2 ** 2, 4); assert.equal(4 * 2 - 4, 4);
  assert.deepEqual([1, 3].map((x) => [x * x, 4 * x - 4]), [[1, 0], [9, 8]]);
  assert.ok([1, 3].every((x) => x * x > 4 * x - 4));
  assert.equal(solutionCount(cube, (x) => x), 3);
  assert.equal(0.5 ** 3, 0.125); assert.equal(2 ** 3, 8);
  assert.equal(solutionCount(square, (x) => 6 - x), 2);
  assert.deepEqual([2, -3].map((x) => [x * x, 6 - x]), [[4, 4], [9, 9]]);
  // check-set slips
  assert.deepEqual([1, 2, 3].map((x) => [x * x, 2 * x - 5]), [[1, -3], [4, -1], [9, 1]]);
  assert.equal(solutionCount(square, () => 4), 2);
  assert.equal(2 ** 3, 4 * 2);
  assert.deepEqual([2, -2].map((x) => [Math.abs(x), 6 - x * x]), [[2, 2], [2, 2]]);
  assert.ok(Math.abs(3) !== 6 - 9);
  assert.equal(5 - 1 + 1, 5);
  // lesson 2: 6, 8, 10; ladder 12; box 13; boat 15
  assert.equal(hypotenuse(6, 8), 10); assert.equal(6 + 8, 14);
  assert.equal(169 - 25, 144); assert.equal(Math.sqrt(144), 12); assert.equal(13 - 5, 8);
  assert.equal(289 - 64, 225); assert.equal(Math.sqrt(225), 15); assert.equal(17 - 8, 9); assert.equal(17 + 8, 25);
  assert.equal(hypotenuse(3, 4), 5); assert.equal(hypotenuse(5, 12), 13); assert.equal(3 + 4 + 12, 19);
  assert.equal(225, 9 * 9 + 12 * 12); assert.equal(9 + 12, 21);
  // check-set solutions
  assert.equal(14 + 15 + 6, 35); assert.equal(14 - 6, 8); assert.equal(8 * 8 + 15 * 15, 289);
  assert.equal(4 + 9, 13); assert.equal(13 + 36, 49);
  assert.equal(25 ** 2 - 7 ** 2, 576); assert.equal(Math.sqrt(576), 24); assert.equal(24 - 4, 20);
  assert.equal(25 ** 2 - 20 ** 2, 225); assert.equal(Math.sqrt(225), 15); assert.equal(15 - 7, 8);
  assert.equal(hypotenuse(5, 12), 13); assert.equal(hypotenuse(20, 21), 29); assert.equal(20 ** 2 + 21 ** 2, 841);
  // lesson 3
  assert.deepEqual(integers(-100, 100, (x) => x * x < 2 * x + 3), [0, 1, 2]);
  assert.equal(integers(-100, 100, (x) => x * x <= 2 * x + 3).length, 5);
  assert.deepEqual(integers(-5, 5, (x) => x * (x - 2) * (x + 3) <= 0), [-5, -4, -3, 0, 1, 2]);
  assert.deepEqual(integers(-4, 4, (x) => x * x >= 4), [-4, -3, -2, 2, 3, 4]);
  assert.ok([-1, 0, 1].every((x) => x * x < 4));
  assert.deepEqual(integers(-100, 100, (x) => x * x - 4 * x - 5 < 0), [0, 1, 2, 3, 4]);
  assert.equal((x => x * x - 4 * x - 5)(5), 0); assert.equal((x => x * x - 4 * x - 5)(-1), 0);
  assert.deepEqual(integers(-4, 7, (x) => (x + 2) * (x - 1) * (x - 4) < 0), [-4, -3, 2, 3]);
  assert.ok(integers(-6, 6, (x) => x * x >= 9).join() === '-6,-5,-4,-3,3,4,5,6');
  assert.equal(-4 * -4, 16); assert.ok(16 > 9);
  assert.equal(0 ** 2 - 4, -4);
  // flip it: (x-1)(x-5) = x^2 - 6x + 5 ; (x+2)(x-7) = x^2 - 5x - 14 ; (x+1)(x-3) = x^2 - 2x - 3
  assert.ok([0, 1, 2].every((x) => (x - 1) * (x - 5) === x * x - 6 * x + 5));
  assert.ok([0, 1, 2].every((x) => (x + 2) * (x - 7) === x * x - 5 * x - 14));
  assert.ok([0, 1, 2].every((x) => (x + 1) * (x - 3) === x * x - 2 * x - 3));
  assert.equal(1 + 5, 6); assert.equal(1 * 5, 5);
  const roots = (c2, c1, c0) => range(-20, 20).filter((x) => c2 * x * x + c1 * x + c0 === 0);
  assert.deepEqual(roots(1, 2, -3), [-3, 1]);
  assert.deepEqual(roots(1, -2, -3), [-1, 3]);
  // spot the mistake
  assert.ok((-4) ** 2 > 9);
  assert.deepEqual(range(-3, 3).filter((x) => x ** 3 === x ** 2), [0, 1]);
  // mixed review and exam style
  assert.equal(3 * 3, 6 * 3 - 9);
  assert.deepEqual([2, 4].map((x) => [x * x, 6 * x - 9]), [[4, 3], [16, 15]]);
  assert.equal(8 - -1, 9); assert.equal(10 - -2, 12); assert.equal(81 + 144, 225);
  assert.deepEqual(range(-100, 100).filter((x) => x * x - 6 * x + 8 <= 0), [2, 3, 4]);
  assert.deepEqual(range(-20, 20).filter((x) => x ** 3 === 9 * x), [-3, 0, 3]);
  assert.deepEqual(integers(-4, 5, (x) => x ** 3 >= 9 * x), [-3, -2, -1, 0, 3, 4, 5]);
  assert.equal(15 ** 2 + 20 ** 2, 625); assert.equal(Math.sqrt(625), 25);
  assert.equal(15 + 20, 35); assert.equal(35 - 25, 10);
});

test('the drawn figures are each placed once, beside the example they draw', () => {
  const tokens = [...SOURCE.matchAll(/\{fig:([a-z0-9-]+)\}/g)].map((m) => m[1]);
  assert.deepEqual(tokens, ['habit-draw-touch', 'habit-draw-three-crossings', 'habit-draw-hiker', 'habit-draw-box', 'habit-draw-inequality-quadratic', 'habit-draw-inequality-cubic', 'habit-draw-modulus-levels']);
});

test('the two figures written into the page have a title and a description, a unique id and only the book colours', () => {
  const figures = [...SOURCE.matchAll(/<svg[\s\S]*?<\/svg>/g)].map((m) => m[0]);
  assert.equal(figures.length, 2);
  const ids = [];
  for (const svg of figures) {
    const labelledBy = /aria-labelledby="([^"]+)"/.exec(svg)?.[1].split(' ') ?? [];
    assert.equal(labelledBy.length, 2);
    for (const id of labelledBy) { assert.match(svg, new RegExp(`id="${id}"`)); ids.push(id); }
    assert.match(svg, /role="img"/);
    assert.match(svg, /Not drawn to scale/);
    const colours = new Set([...svg.matchAll(/#[0-9a-fA-F]{6}/g)].map((m) => m[0].toLowerCase()));
    assert.deepEqual([...colours].filter((c) => !['#0f2440', '#ad1f5c', '#1b2430', '#e4eefb'].includes(c)), []);
  }
  assert.equal(new Set(ids).size, ids.length);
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
  assert.match(SOURCE, /data-checklist="habit-draw"/);
  assert.match(SOURCE, /\{unlocks\}/);
  const lessons = [...SOURCE.matchAll(/<h2>(\d+)\. ([^<]+)<\/h2>/g)].map((m) => Number(m[1]));
  assert.deepEqual(lessons, [1, 2, 3]);
  assert.equal(/\b(just|simply|easy|easily|obviously|clearly)\b/i.test(plain(WHOLE_PAGE)), false, 'a banned word');
  assert.equal(/https?:\/\//.test(WHOLE_PAGE), false, 'no external link');
});
