// Checks for the Beyond A-level "Inequalities in a hurry" page (src/pages/courses/beyond/gym-inequalities.html)
// that a general test cannot make:
//  - every typed answer key, every wrong-answer value and every faded blank is worked out again HERE, by testing every
//    integer in a wide range (and a fine grid of reals) against the inequality as printed;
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
const WHOLE_PAGE = readFileSync(join(import.meta.dirname, '..', 'src', 'pages', 'courses', 'beyond', 'gym-inequalities.html'), 'utf8');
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
const GRID = Array.from({ length: 4001 }, (_, i) => -100 + i / 20);
const intsWhere = (holds) => INTS.filter((n) => holds(n));
const count = (holds) => intsWhere(holds).length;
const smallest = (holds) => Math.min(...intsWhere(holds));
const largest = (holds) => Math.max(...intsWhere(holds));
const positive = (holds) => (n) => n > 0 && holds(n);
const same = (f, g) => GRID.every((x) => f(x) === g(x));

const CASES = [
  { raw: 'positive whole numbers {m:n} satisfy {m:n<5}', key: count(positive((n) => n < 5)), slips: [5] },
  { raw: 'Solve {m:2x+1>7}', key: smallest((n) => 2 * n + 1 > 7), slips: [3] },
  { raw: '{m:4-3n>-8}', key: count(positive((n) => 4 - 3 * n > -8)), slips: [4] },
  { raw: '{m:x^2-6x+5<0}', key: count((x) => x * x - 6 * x + 5 < 0), slips: [5] },
  { raw: 'largest integer {m:x} with {m:(x-2)(x+3)<0}', key: largest((x) => (x - 2) * (x + 3) < 0), slips: [2] },
  { raw: '{m:x^2-3x-10>0}', key: smallest(positive((x) => x * x - 3 * x - 10 > 0)), slips: [5] },
  { raw: '{m:abs(x-2)<5}', key: count((x) => Math.abs(x - 2) < 5), slips: [count((x) => Math.abs(x - 2) <= 5), 5] },
  { raw: '{m:abs(2x-3)<=7}', key: count((x) => Math.abs(2 * x - 3) <= 7), slips: [5, 7] },
  { raw: '{m:abs(x+4)>6}', key: smallest(positive((x) => Math.abs(x + 4) > 6)), slips: [2, 6] },
  { raw: '{m:frac(3, x-1)<1}', key: smallest((x) => x > 0 && x !== 1 && 3 / (x - 1) < 1), slips: [4] },
  { raw: '{m:(x+2)(x-1)(x-4)>0}', key: smallest(positive((x) => (x + 2) * (x - 1) * (x - 4) > 0)), slips: [2] },
  { raw: '{m:(x-1)^2(x-3)<=0}', key: count(positive((x) => (x - 1) ** 2 * (x - 3) <= 0)), slips: [2] },
  { raw: '{m:x^4-10x^2+9<0}', key: count((x) => x ** 4 - 10 * x * x + 9 < 0), slips: [count((x) => x ** 4 - 10 * x * x + 9 <= 0)] },
  { raw: 'from {m:-3} to 3 satisfy', key: count((x) => x >= -3 && x <= 3 && x * x + 2 * x + 5 > 0), slips: [0] },
  { raw: 'has solution set {m:-2<x<5}', key: (() => { for (let p = -20; p <= 20; p++) for (let q = -40; q <= 40; q++) if (same((x) => x * x + p * x + q < 0, (x) => x > -2 && x < 5)) return p + q; })(), slips: [13, -3] },
  { raw: '{m:11-2n>-1}', key: count(positive((n) => 11 - 2 * n > -1)), slips: [6] },
  { raw: '{m:abs(x+2)<4}', key: count((x) => Math.abs(x + 2) < 4), slips: [count((x) => Math.abs(x + 2) <= 4), 4] },
  { raw: '{m:x^2-8x+12<=0}', key: count((x) => x * x - 8 * x + 12 <= 0), slips: [count((x) => x * x - 8 * x + 12 <= 0) - 1] },
  { raw: '{m:9-4n>-7}', key: count(positive((n) => 9 - 4 * n > -7)), slips: [4] },
  { raw: '{m:x^2-x-12<0}', key: count((x) => x * x - x - 12 < 0), slips: [count((x) => x * x - x - 12 <= 0)] },
  { raw: '{m:abs(2x-1)<9}', key: count((x) => Math.abs(2 * x - 1) < 9), slips: [9, 4] },
  { raw: '{m:(x-2)(x-5)(x-8)>0}', key: smallest(positive((x) => (x - 2) * (x - 5) * (x - 8) > 0)), slips: [9, 2] },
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
  assert.match(SOURCE, /data-checklist="gym-inequalities"/);
  assert.match(SOURCE, /\{unlocks\}/);
  assert.deepEqual([...SOURCE.matchAll(/<h2>(\d+)\. ([^<]+)<\/h2>/g)].map((m) => Number(m[1])), [1, 2, 3]);
  assert.equal(/\b(just|simply|easy|easily|obviously|clearly)\b/i.test(plain(WHOLE_PAGE)), false, 'a banned word');
  assert.equal(/https?:\/\//.test(WHOLE_PAGE), false, 'no external link');
});


test('the worked examples, faded examples and explanations say what is true', () => {
  // lesson 1
  assert.ok(same((x) => x * x - 5 * x + 4 < 0, (x) => x > 1 && x < 4));
  assert.equal(0 * 0 - 5 * 0 + 4, 4); assert.equal(2 * 2 - 5 * 2 + 4, -2); assert.equal(25 - 25 + 4, 4);
  assert.ok(same((x) => 5 - 3 * x <= 11, (x) => x >= -2));
  assert.ok(same((x) => x * x - x - 6 <= 0, (x) => x >= -2 && x <= 3)); assert.equal(count((x) => x * x - x - 6 <= 0), 6);
  assert.ok(same((x) => x * x - 2 * x - 8 < 0, (x) => x > -2 && x < 4)); assert.equal(count((x) => x * x - 2 * x - 8 < 0), 5);
  assert.equal(1 - 2 - 8, -9); assert.equal(16 - 8 - 8, 0);
  assert.equal(5 - 3 * -5, 20);
  // lesson 2
  assert.ok(same((x) => Math.abs(x - 1) < 3, (x) => x > -2 && x < 4)); assert.ok(same((x) => Math.abs(x - 1) > 3, (x) => x < -2 || x > 4));
  assert.equal(count((x) => Math.abs(x - 1) <= 3), 7);
  assert.ok(GRID.filter((x) => x !== -1).every((x) => (x / (x + 1) >= 0) === (x < -1 || x >= 0)));
  assert.equal(-2 / -1, 2); assert.equal(-0.5 / 0.5, -1);
  assert.ok(same((x) => Math.abs(x + 1) <= 4, (x) => x >= -5 && x <= 3)); assert.equal(count((x) => Math.abs(x + 1) <= 4), 9);
  assert.ok(GRID.filter((x) => x !== 1 && x > 1).every((x) => (3 / (x - 1) < 1) === (x > 4)));
  assert.ok(GRID.filter((x) => x < 1).every((x) => 3 / (x - 1) < 1));
  // lesson 3
  assert.ok(same((x) => (x + 1) * (x - 2) * (x - 5) > 0, (x) => (x > -1 && x < 2) || x > 5));
  assert.deepEqual([-2, 0, 3, 6].map((x) => (x + 1) * (x - 2) * (x - 5)), [-28, 10, -8, 28]);
  assert.ok(same((x) => x * (x - 3) ** 2 >= 0, (x) => x >= 0));
  assert.deepEqual([-1, 1, 5].map((x) => x * (x - 3) ** 2), [-16, 4, 20]);
  assert.equal(count((x) => x ** 4 - 5 * x * x + 4 < 0), 0);
  assert.ok(GRID.some((x) => x ** 4 - 5 * x * x + 4 < 0));
  assert.equal((0 - 2) * (0 - 6) * (0 + 3), 36); assert.equal((4 - 2) * (4 - 6) * (4 + 3), -28);
  assert.ok(same((x) => (x - 2) * (x - 6) * (x + 3) > 0, (x) => (x > -3 && x < 2) || x > 6));
  assert.ok(GRID.every((x) => x * x + 2 * x + 5 >= 4));
  assert.equal(1 * -2, -2); assert.equal(-1 * -4, 4); assert.equal(4 * 1, 4);
  // flip it
  assert.ok(same((x) => x * x - 3 * x - 4 < 0, (x) => x > -1 && x < 4)); assert.equal(25 - 15 - 4, 6);
  assert.ok(same((x) => (x + 2) * (x - 3) > 0, (x) => x < -2 || x > 3)); assert.ok(!same((x) => (x + 2) * (x - 3) < 0, (x) => x < -2 || x > 3)); assert.ok(!same((x) => (x - 2) * (x + 3) > 0, (x) => x < -2 || x > 3));
  assert.ok(same((x) => (x + 2) * (x - 5) < 0, (x) => x > -2 && x < 5)); assert.equal((-2) + (-5) * 0, -2);
  // spot the mistake
  assert.ok(same((x) => x * x > 16, (x) => x < -4 || x > 4)); assert.equal((-5) ** 2, 25);
  assert.ok(same((x) => -2 * x < 6, (x) => x > -3));
  assert.ok(GRID.filter((x) => x !== 1).every((x) => (x / (x - 1) > 2) === (x > 1 && x < 2)));
  // exam style
  assert.ok(same((x) => x * x - 4 * x + 5 > 0, () => true)); assert.ok(GRID.every((x) => near(x * x - 4 * x + 5, (x - 2) ** 2 + 1)));
});

test('the faded blanks are the values worked out here', () => {
  const faded = SOURCE.split('<div class="worked faded">').slice(1).map((block) => [...block.slice(0, block.indexOf('</details>')).matchAll(/class="blank" data-answers="([^"]*)"/g)].map((m) => Number(m[1])));
  assert.deepEqual(faded, [
    [4, -2, count((x) => x * x - 2 * x - 8 < 0)],
    [-5, 3, count((x) => Math.abs(x + 1) <= 4)],
    [(0 - 2) * (0 - 6) * (0 + 3), (4 - 2) * (4 - 6) * (4 + 3)],
  ]);
});
