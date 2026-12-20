// Checks for the Beyond A-level "Inequalities and the AM-GM inequality" page (src/pages/courses/beyond/step-inequalities-amgm.html)
// that a general test cannot make:
//  - every typed answer key, every wrong-answer value and every faded blank is worked out again HERE: least and greatest values
//    are found by scanning a fine grid that contains the equality point, and bounds are checked against the scan;
//  - every wrong-answer value is a named slip this file computes, and is not also the key;
//  - every typed question on the page is covered by a case below (a new question fails until it is added);
//  - the numbers printed in worked examples and solutions are recomputed;
//  - a mark scheme has as many marks as its question, and ends on the key;
//  - every multiple-choice question has exactly one right option and a reason for each wrong one.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const SOURCE = readFileSync(join(import.meta.dirname, '..', 'src', 'pages', 'courses', 'beyond', 'step-inequalities-amgm.html'), 'utf8');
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
const range = (low, high) => Array.from({ length: high - low + 1 }, (_, i) => low + i);
// a fine grid of positive x, step 1/1000, which contains every equality point used on this page (all are multiples of 1/1000 or 1/3)
const positive = Array.from({ length: 60000 }, (_, i) => (i + 1) / 1000);
const scanLeast = (f, xs = positive) => xs.reduce((best, x) => Math.min(best, f(x)), Infinity);
const scanGreatest = (f, xs = positive) => xs.reduce((best, x) => Math.max(best, f(x)), -Infinity);
const argLeast = (f, xs = positive) => xs.reduce((best, x) => (f(x) < f(best) - 1e-12 ? x : best), xs[0]);
const roundWhole = (v) => { assert.ok(Math.abs(v - Math.round(v)) < 1e-6, `${v} should be a whole number`); return Math.round(v); };
// the least of f over a grid that also contains the given extra points (so an exact equality point like 2/3 is included)
const leastWith = (f, extras, xs = positive) => scanLeast(f, [...xs, ...extras]);
// the least of a+b+c with abc = P over a grid of a and b
const leastSumOfThree = (P) => { let best = Infinity; for (let a = 0.25; a <= 20; a += 0.25) for (let b = 0.25; b <= 20; b += 0.25) best = Math.min(best, a + b + P / (a * b)); return best; };

const CASES = [
  { raw: 'least value of {m:(x-3)^2+5}', key: roundWhole(scanLeast((x) => (x - 3) ** 2 + 5, range(-100, 100))), slips: [3] },
  { raw: 'What is {m:sqrt(a*b)} when', key: Math.sqrt(2 * 8), slips: [(2 + 8) / 2] },
  { raw: 'least value of {m:x+frac(16, x)} for {m:x>0}? Give', key: roundWhole(scanLeast((x) => x + 16 / x)), slips: [4, 17] },
  { raw: 'least value of {m:4*x+frac(1, x)}', key: roundWhole(leastWith((x) => 4 * x + 1 / x, [0.5])), slips: [5, 2] },
  { raw: 'add up to 20. What is the greatest possible product', key: roundWhole(scanGreatest((a) => a * (20 - a), positive.filter((a) => a < 20))), slips: [10, 400] },
  { raw: 'At what value of {m:x} does {m:x+frac(36, x)}', key: argLeast((x) => x + 36 / x), slips: [12, 36] },
  { raw: 'add up to 6. What is the least value of {m:a^2+b^2}', key: roundWhole(scanLeast((a) => a * a + (6 - a) ** 2, range(-4000, 10000).map((i) => i / 1000))), slips: [36, 9] },
  { raw: 'least value of {m:x+frac(100, x)} for {m:x>=20}', key: roundWhole(scanLeast((x) => x + 100 / x, positive.filter((x) => x >= 20))), slips: [20] },
  { raw: 'least value of {m:frac(1, a)+frac(1, b)}', key: roundWhole(scanLeast((a) => 1 / a + 1 / (4 - a), positive.filter((a) => a < 4))), slips: [2, 4] },
  { raw: 'least value of {m:(x+frac(1, x))^2}', key: roundWhole(scanLeast((x) => (x + 1 / x) ** 2)), slips: [2, 1] },
  { raw: 'have product 27. What is the least value of {m:a+b+c}', key: roundWhole(leastSumOfThree(27)), slips: [3, 81] },
  { raw: 'least value of {m:x^2+frac(54, x)}', key: roundWhole(scanLeast((x) => x * x + 54 / x)), slips: [3, 55] },
  { raw: 'greatest value of {m:x*y^2}', key: roundWhole(scanGreatest((x) => x * (9 - x) ** 2, positive.filter((x) => x < 9))), slips: [27, 64] },
  { raw: 'does {m:2*x+frac(1, x^2)} have its least value', key: argLeast((x) => 2 * x + 1 / (x * x)), slips: [3, 2] },
  { raw: 'is 10. What is {m:k}', key: (() => { const ks = range(1, 200).filter((k) => near(scanLeast((x) => x + k / x), 10)); assert.equal(ks.length, 1); return ks[0]; })(), slips: [5, 100] },
  { raw: 'least value of {m:9*x+frac(4, x)}', key: roundWhole(leastWith((x) => 9 * x + 4 / x, [2 / 3])), slips: [13, 6] },
  { raw: 'add up to 14. What is the greatest possible product', key: roundWhole(scanGreatest((a) => a * (14 - a), positive.filter((a) => a < 14))), slips: [7, 196] },
  { raw: 'have product 8. What is the least value of {m:a+b+c}', key: roundWhole(leastSumOfThree(8)), slips: [2, 8] },
  { raw: 'least value of {m:x+frac(49, x)}', key: roundWhole(scanLeast((x) => x + 49 / x)), slips: [7, 50] },
  { raw: 'least value of {m:x+frac(36, x)} for {m:x>=9}', key: roundWhole(scanLeast((x) => x + 36 / x, positive.filter((x) => x >= 9))), slips: [12, 6] },
  { raw: 'add up to 16. What is the greatest value of {m:a*b}', key: roundWhole(scanGreatest((a) => a * (16 - a), positive.filter((a) => a < 16))), slips: [8, 256] },
  { raw: 'what is the greatest value of {m:x^2*(12-x)}', key: roundWhole(scanGreatest((x) => x * x * (12 - x), positive.filter((x) => x < 12))), slips: [216, 8] },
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
  assert.match(SOURCE, /data-checklist="step-inequalities-amgm"/);
  assert.match(SOURCE, /\{unlocks\}/);
  assert.deepEqual([...SOURCE.matchAll(/<h2>(\d+)\. ([^<]+)<\/h2>/g)].map((m) => Number(m[1])), [1, 2, 3]);
  assert.equal(/\b(just|simply|easy|easily|obviously|clearly)\b/i.test(plain(SOURCE)), false, 'a banned word');
  assert.equal(/https?:\/\//.test(SOURCE), false, 'no external link');
});


test('the worked examples, faded examples and explanations say what is true', () => {
  // lesson 1
  assert.equal(roundWhole(scanLeast((x) => x + 9 / x)), 6); assert.equal(argLeast((x) => x + 9 / x), 3);
  assert.equal(roundWhole(scanGreatest((a) => a * (12 - a), positive.filter((a) => a < 12))), 36);
  assert.equal(roundWhole(scanLeast((x) => x + 25 / x)), 10); assert.equal(argLeast((x) => x + 25 / x), 5);
  assert.ok(near(Math.sqrt(2 * 8), 4) && (2 + 8) / 2 === 5 && Math.sqrt(21) < 5);
  assert.ok(-1 + -4 < 2 * Math.sqrt(4) && (-1 + -4) / 2 < Math.sqrt(4));
  // lesson 2
  assert.equal(roundWhole(scanLeast((a) => a * a + (8 - a) ** 2, range(-4000, 12000).map((i) => i / 1000))), 32);
  assert.equal(roundWhole(scanLeast((a) => a * a + (10 - a) ** 2, range(-4000, 14000).map((i) => i / 1000))), 50);
  assert.equal(roundWhole(scanLeast((x) => x + 16 / x, positive.filter((x) => x >= 8))), 10);
  assert.equal(argLeast((x) => x + 16 / x), 4);
  assert.ok(positive.filter((x) => x >= 8).every((x) => near(x + 16 / x - 10, ((x - 2) * (x - 8)) / x)));
  assert.ok(positive.filter((x) => x >= 20).every((x) => x + 100 / x - 25 >= -1e-9 && near(x + 100 / x - 25, ((x - 5) * (x - 20)) / x)));
  assert.ok(positive.filter((x) => x >= 9).every((x) => near(x + 36 / x - 13, ((x - 4) * (x - 9)) / x)));
  assert.equal(argLeast((x) => x + 49 / x), 7);
  assert.ok(positive.filter((x) => x >= 5).every((x) => x + 9 / x > 6));
  assert.ok(positive.filter((x) => x >= 8).every((x) => x + 16 / x > 8));
  assert.ok(range(-30, 30).every((a) => range(-30, 30).every((b) => a * a + b * b >= 2 * a * b && (a * a + b * b === 2 * a * b) === (a === b))));
  // lesson 3
  assert.equal(roundWhole(leastWith((x) => x * x + 2 / x, [1])), 3);
  assert.equal(roundWhole(scanLeast((x) => x + 4 / (x * x))), 3); assert.equal(argLeast((x) => x + 4 / (x * x)), 2);
  assert.equal(roundWhole(scanLeast((x) => x * x + 16 / x)), 12); assert.equal(argLeast((x) => x * x + 16 / x), 2);
  assert.equal(2 + 4 / 4, 3); assert.equal(4 + 16 / 2, 12);
  assert.equal(argLeast((x) => x * x + 54 / x), 3);
  assert.equal(argLeast((x) => x * (9 - x) ** 2 * -1, positive.filter((x) => x < 9)), 3);
  assert.equal((3 * 6 * 6), 108);
  // flip it
  assert.equal(roundWhole(scanLeast((x) => x + 9 / x)), 6);
  assert.equal(2 * Math.sqrt(9), 6);
  // spot the mistake
  assert.equal(-1 + 1 / -1, -2);
  assert.ok(1 * 5 < 9);
  // mixed review
  assert.ok(near(9 * (2 / 3) + 4 / (2 / 3), 12));
  assert.equal(argLeast((x) => x * x + 16 / x), 2);
});

test('the faded blanks are the values worked out here', () => {
  const faded = SOURCE.split('<div class="worked faded">').slice(1).map((block) => [...block.slice(0, block.indexOf('</details>')).matchAll(/class="blank" data-answers="([^"]*)"/g)].map((m) => Number(m[1])));
  assert.deepEqual(faded, [
    [roundWhole(scanLeast((x) => x + 25 / x)), argLeast((x) => x + 25 / x)],
    [roundWhole(scanLeast((a) => a * a + (10 - a) ** 2, range(-4000, 14000).map((i) => i / 1000))), 5],
    [roundWhole(scanLeast((x) => x * x + 16 / x)), argLeast((x) => x * x + 16 / x)],
  ]);
});
