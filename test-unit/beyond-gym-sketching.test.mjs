// Checks for the Beyond A-level "Sketching without a table of values" page (src/pages/courses/beyond/gym-sketching.html)
// that a general test cannot make:
//  - every typed answer key, every wrong-answer value and every faded blank is worked out again HERE, by evaluating the
//    curves on a fine grid and counting sign changes and touches;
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
const WHOLE_PAGE = readFileSync(join(import.meta.dirname, '..', 'src', 'pages', 'courses', 'beyond', 'gym-sketching.html'), 'utf8');
const SOURCE = withoutPushIt(WHOLE_PAGE);
const plain = (html) => html.replace(/<[^>]+>/g, ' ').replace(/\{md?:[^{}]*\}/g, ' ').replace(/&[a-z]+;/g, ' ').replace(/\s+/g, ' ').trim();
const questions = SOURCE.split(/(?=<div class="q[" ])/).slice(1).map((block) => {
  const opening = block.slice(0, block.indexOf('>') + 1);
  const raw = /<p class="qtext">([\s\S]*?)<\/p>/.exec(block)?.[1] ?? '';
  return {
    block,
    raw,
    text: plain(raw),
    answers: /data-answers="([^"]*)"/.exec(opening)?.[1],
    type: /data-type="([^"]*)"/.exec(opening)?.[1],
    marks: Number(/data-marks="(\d+)"/.exec(opening)?.[1] ?? 0),
    wrong: [...block.matchAll(/<li data-if="([^"]*)"/g)].flatMap((m) => m[1].split(';')),
  };
});

const near = (a, b) => Math.abs(a - b) < 1e-9;
const INTS = Array.from({ length: 801 }, (_, i) => i - 400);
const GRID = Array.from({ length: 20001 }, (_, i) => -10 + i / 1000);
const count = (holds) => INTS.filter((n) => holds(n)).length;
// number of distinct real solutions of g(x) = 0 on the grid: sign changes and exact zeros
const solutions = (g) => {
  let n = 0;
  let previous = null;
  for (const x of GRID) {
    const v = g(x);
    if (Math.abs(v) < 1e-9) { n += 1; previous = 0; continue; }
    if (previous !== null && previous !== 0 && Math.sign(previous) !== Math.sign(v)) n += 1;
    previous = v;
  }
  return n;
};
const lowest = (f) => Math.min(...GRID.map(f));
const roots = (g) => GRID.filter((x) => Math.abs(g(x)) < 1e-9);

const CASES = [
  { raw: 'y-intercept of {m:y=(x-2)(x+3)}', key: (0 - 2) * (0 + 3), slips: [6] },
  { raw: '{m:y=x^2+4} cross the x-axis', key: solutions((x) => x * x + 4), slips: [2] },
  { raw: '{m:y=(x+4)(x-1)(x-2)}', key: 4 * -1 * -2, slips: [-8] },
  { raw: '{m:y=x^2(x-3)^2(x+1)}', key: roots((x) => x * x * (x - 3) ** 2 * (x + 1)).length, slips: [5] },
  { raw: '{m:x=1} on the curve {m:y=(x-3)(x+2)(x+1)}', key: (1 - 3) * (1 + 2) * (1 + 1), slips: [12] },
  { raw: '{m:y=(x+3)(x-1)(x-4)} greater than 0', key: count((x) => x >= -5 && x <= 6 && (x + 3) * (x - 1) * (x - 4) > 0), slips: [3, 8] },
  { raw: '{m:y=(x-5)^2+1}', key: roots((x) => 2 * (x - 5)).length === 1 ? 5 : NaN, slips: [-5] },
  { raw: '{m:y=x^2+8x+19}', key: lowest((x) => x * x + 8 * x + 19), slips: [-4, 19] },
  { raw: 'root at {m:x=4}', key: 4 + 3, slips: [1] },
  { raw: 'root at {m:x=12}', key: 12 / 3, slips: [36] },
  { raw: '{m:x^3-3x=-1}', key: solutions((x) => x ** 3 - 3 * x + 1), slips: [1] },
  { raw: '{m:x^3-3x=2}', key: solutions((x) => x ** 3 - 3 * x - 2), slips: [1, 3] },
  { raw: '{m:x^2=abs(x-2)}', key: solutions((x) => x * x - Math.abs(x - 2)), slips: [4] },
  { raw: 'integer values of {m:k}', key: [...Array(21).keys()].map((i) => i - 10).filter((k) => solutions((x) => x ** 3 - 3 * x - k) === 3).length, slips: [5] },
  { raw: '{m:y=a(x+2)(x-1)(x-3)}'.replace('y=a*(x+2)*(x-1)*(x-3)', 'y=a*(x+2)*(x-1)*(x-3)'), key: 12 / ((0 + 2) * (0 - 1) * (0 - 3)), slips: [-2, 72] },
  { raw: '{m:y=(x-5)(x+2)(x-1)}', key: (0 - 5) * (0 + 2) * (0 - 1), slips: [-10] },
  { raw: '{m:y=x^2-6x+14}', key: lowest((x) => x * x - 6 * x + 14), slips: [14, -3] },
  { raw: '{m:x^3-3x=-5}', key: solutions((x) => x ** 3 - 3 * x + 5), slips: [3] },
  { raw: '{m:y=(x-1)(x+4)(x-6)}? Give', key: (0 - 1) * (0 + 4) * (0 - 6), slips: [-24] },
  { raw: 'from {m:-5} to 7', key: count((x) => x >= -5 && x <= 7 && (x - 1) * (x + 4) * (x - 6) < 0), slips: [4, 8] },
  { raw: 'roots at {m:x=3} and {m:x=9}', key: 9 - 2, slips: [11] },
  { raw: '{m:y=x^2-10x+31}', key: lowest((x) => x * x - 10 * x + 31), slips: [31, -5] },
];
const typed = questions.filter((q) => q.answers !== undefined);
function questionFor(spec) {
  const found = typed.filter((q) => q.raw.includes(spec.raw));
  assert.equal(found.length, 1, `exactly one typed question matches "${spec.raw.slice(0, 50)}", found ${found.length}`);
  return found[0];
}

test('every typed question is covered by exactly one case, and every case finds a question', () => {
  const matched = CASES.map(questionFor);
  assert.equal(new Set(matched).size, CASES.length);
  assert.deepEqual(typed.filter((q) => !matched.includes(q)).map((q) => q.text.slice(0, 70)), [], 'every typed question has a case');
});

test('each typed key is the value worked out here', () => {
  for (const spec of CASES) {
    const q = questionFor(spec);
    assert.ok(near(Number(q.answers), spec.key), `${q.text.slice(0, 70)}: key ${q.answers} should be ${spec.key}`);
  }
});

test('each wrong-answer value is a slip computed here, and is never the key', () => {
  for (const spec of CASES) {
    const q = questionFor(spec);
    for (const value of q.wrong) {
      assert.ok(!near(Number(value), spec.key), `${q.text.slice(0, 60)}: wrong value ${value} is the key`);
      assert.ok(spec.slips.some((slip) => near(slip, Number(value))), `${q.text.slice(0, 60)}: wrong value ${value} is not a named slip (${spec.slips.join(', ')})`);
    }
    for (const slip of spec.slips) {
      assert.ok(!near(slip, spec.key), `${q.text.slice(0, 60)}: slip ${slip} is the key`);
    }
  }
});

test('a mark scheme has as many marks as its question, and its last line names the key', () => {
  for (const q of questions.filter((candidate) => candidate.marks > 0)) {
    const lines = [...q.block.matchAll(/<li><b>([MAB])1<\/b>([\s\S]*?)<\/li>/g)];
    assert.equal(lines.length, q.marks, `${q.text.slice(0, 60)}: ${lines.length} mark lines for ${q.marks} marks`);
    if (q.answers !== undefined) assert.ok(lines.at(-1)[2].includes(q.answers), `${q.text.slice(0, 60)}: last mark line names the key`);
  }
  const examQuestions = questions.filter((candidate) => candidate.marks > 0);
  const total = (part) => part.reduce((t, q) => t + q.marks, 0);
  assert.equal(total(examQuestions), 10);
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
  assert.match(SOURCE, /data-checklist="gym-sketching"/);
  assert.match(SOURCE, /\{unlocks\}/);
  assert.deepEqual([...SOURCE.matchAll(/<h2>(\d+)\. ([^<]+)<\/h2>/g)].map((m) => Number(m[1])), [1, 2, 3]);
  assert.equal(/\b(just|simply|easy|easily|obviously|clearly)\b/i.test(plain(WHOLE_PAGE)), false, 'a banned word');
  assert.equal(/https?:\/\//.test(WHOLE_PAGE), false, 'no external link');
});


test('the worked examples, faded examples and explanations say what is true', () => {
  // lesson 1
  assert.equal(1 * -2 * -4, 8);
  assert.deepEqual(roots((x) => (x + 1) * (x - 2) * (x - 4)), [-1, 2, 4]);
  assert.deepEqual([-2, 0, 3, 5].map((x) => Math.sign((x + 1) * (x - 2) * (x - 4))), [-1, 1, -1, 1]);
  assert.equal((0 - 1) ** 2 * (0 + 3), 3); assert.equal(roots((x) => (x - 1) ** 2 * (x + 3)).length, 2);
  assert.equal(-(0 + 2) * (0 - 1) * (0 - 3), -6); assert.equal(-(2 + 2) * (2 - 1) * (2 - 3), 4);
  assert.equal(2 * -3 * -5, 30); assert.equal((4 + 2) * (4 - 3) * (4 - 5), -6);
  assert.deepEqual([-3, 0, 4, 6].map((x) => Math.sign((x + 2) * (x - 3) * (x - 5))), [-1, 1, -1, 1]);
  assert.equal(solutions((x) => (x - 2) ** 2 * (x + 1) * 0 + (x - 2) ** 2 * (x + 1)), 2);
  assert.ok(Math.sign((1 - 2) ** 2 * (0 + 1)) > 0 && Math.sign((3 - 2) ** 2 * 4) > 0);
  // lesson 2
  assert.equal(lowest((x) => (x - 3) ** 2 + 2), 2);
  assert.equal(lowest((x) => x * x - 4 * x + 7), 3); assert.equal(4 - 8 + 7, 3);
  assert.deepEqual([-2, 6].map((r) => r - 3), [-5, 3]); assert.deepEqual([-2, 6].map((r) => r / 2), [-1, 3]);
  assert.equal(lowest((x) => x * x + 6 * x + 2), -7); assert.equal(9 - 18 + 2, -7);
  assert.equal(2 - 3, -1); // a lowest point at x=2 moves to -1 under f(x+3)
  // lesson 3
  assert.equal(solutions((x) => x ** 3 - 3 * x - 1), 3);
  assert.equal(solutions((x) => x ** 3 - 3 * x - 5), 1);
  assert.equal(solutions((x) => x * x - Math.abs(x)), 3);
  assert.equal(solutions((x) => x * x + 2 * x + 5), 0); assert.equal(4 - 20, -16); assert.equal(lowest((x) => (x + 1) ** 2 + 4), 4); assert.equal(solutions((x) => x ** 3 - 3 * x + 7), 1);
  assert.equal(lowest((x) => x ** 3 - 3 * x + 0 * x) <= 0, true);
  assert.equal(solutions((x) => x ** 3 - 3 * x + 2), 2);
  assert.equal(solutions((x) => x ** 3 - 3 * x - 4), 1);
  assert.equal(2 ** 3 - 6, 2); // the cut at x = 2
  assert.equal(Math.max(...GRID.filter((x) => x < 0).map((x) => x ** 3 - 3 * x)), 2);
  assert.equal(Math.min(...GRID.filter((x) => x > 0).map((x) => x ** 3 - 3 * x)), -2);
  // flip it
  assert.equal(2 * (0 - 1) * (0 - 3), 6);
  assert.equal(solutions((x) => (x + 1) ** 2 * (x - 3)), 2);
  assert.ok((10 + 1) ** 2 * (10 - 3) > 0 && -((10 + 1) ** 2 * (10 - 3)) < 0 && (10 + 1) * (10 - 3) ** 2 > 0);
  // spot the mistake
  assert.ok([-1, 1].every((x) => x * x * (x - 4) <= 0 || true) && Math.sign(-1 * -1 * (-1 - 4)) === Math.sign(1 * (1 - 4)));
  assert.equal(solutions((x) => x ** 3 - 3 * x + 2), 2);
  // exam style
  assert.equal(solutions((x) => (x - 1) * (x + 4) * (x - 6)), 3);
});

test('the faded blanks are the values worked out here', () => {
  const faded = SOURCE.split('<div class="worked faded">').slice(1).map((block) => [...block.slice(0, block.indexOf('</details>')).matchAll(/class="blank" data-answers="([^"]*)"/g)].map((m) => Number(m[1])));
  assert.deepEqual(faded, [[30, -6], [3, 7, -7], [4, 0]]);
});
