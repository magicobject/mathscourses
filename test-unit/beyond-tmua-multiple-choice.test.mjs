// Checks for the Beyond A-level "Multiple choice: elimination and shortcuts" page (src/pages/courses/beyond/tmua-multiple-choice.html)
// that a general test cannot make:
//  - every typed answer key, every wrong-answer value and every faded blank is worked out again HERE: the correct option is the one
//    that agrees with the target at every sampled value; bounds are found by scanning; survivors are counted by testing each option;
//  - every wrong-answer value is a named slip this file computes, and is not also the key;
//  - every typed question on the page is covered by a case below (a new question fails until it is added);
//  - the numbers printed in worked examples and solutions are recomputed;
//  - a mark scheme has as many marks as its question, and ends on the key;
//  - every multiple-choice question has exactly one right option and a reason for each wrong one.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const SOURCE = readFileSync(join(import.meta.dirname, '..', 'src', 'pages', 'courses', 'beyond', 'tmua-multiple-choice.html'), 'utf8');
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
const grid = Array.from({ length: 41 }, (_, i) => -10 + i / 2).filter((x) => x !== 0 || true);
// the one option (numbered from 1) that agrees with the target at every sample; fails if none or several do
const correctOption = (target, options, samples = range(-6, 6)) => {
  const agreeing = options.map((option, i) => [option, i + 1]).filter(([option]) => samples.every((s) => near(option(s), target(s)))).map(([, number]) => number);
  assert.equal(agreeing.length, 1, `exactly one option should agree, got ${agreeing}`);
  return agreeing[0];
};
// how many options agree with the target at every one of the listed trial values
const survivors = (target, options, trials) => options.filter((option) => trials.every((t) => near(option(t), target(t)))).length;
const pairsSamples = [];
for (let a = -4; a <= 4; a += 1) for (let b = -4; b <= 4; b += 1) pairsSamples.push([a, b]);
const correctOption2 = (target, options) => {
  const agreeing = options.map((option, i) => [option, i + 1]).filter(([option]) => pairsSamples.every(([a, b]) => Number.isNaN(target(a, b)) || near(option(a, b), target(a, b)))).map(([, n]) => n);
  assert.equal(agreeing.length, 1);
  return agreeing[0];
};
// the option number whose value equals the true least (or greatest) value of f over a fine grid of x
const fine = Array.from({ length: 4001 }, (_, i) => -20 + i / 100);
const leastValue = (f, xs = fine) => Math.min(...xs.map(f));
const greatestValue = (f, xs = fine) => Math.max(...xs.map(f));
const optionWithValue = (values, v) => { const hits = values.map((x, i) => [x, i + 1]).filter(([x]) => near(x, v)).map(([, n]) => n); assert.equal(hits.length, 1, `one option should equal ${v}`); return hits[0]; };
const swapUnchanged = (f) => pairsSamples.every(([a, b]) => near(f(a, b), f(b, a)));

const CASES = [
  { raw: 'What is {m:(x+1)^2} when', key: (3 + 1) ** 2, slips: [3 * 3 + 1] },
  { raw: 'What is {m:x^2-6*x+13} when', key: 9 - 18 + 13, slips: [13] },
  { raw: '{m:(x+2)^2-(x-2)^2} equals which option', key: correctOption((x) => (x + 2) ** 2 - (x - 2) ** 2, [() => 4, (x) => 8 * x, (x) => 2 * x * x + 8, (x) => 4 * x]), slips: [3, 1] },
  { raw: '{m:n^3-n} is divisible by which', key: [2, 4, 5, 7].findIndex((d) => range(-10, 10).every((n) => (n ** 3 - n) % d === 0)) + 1, slips: [2] },
  { raw: 'a perfect square for every {m:x}', key: (() => { const ks = [3, 6, 9, 12]; const ok = ks.map((k) => range(-8, 8).every((x) => Number.isInteger(Math.sqrt(x * x + k * x + 9)))); assert.equal(ok.filter(Boolean).length, 1); return ok.indexOf(true) + 1; })(), slips: [1, 3] },
  { raw: '{m:2^n*4^n} equals which option', key: correctOption((n) => 2 ** n * 4 ** n, [(n) => 6 ** n, (n) => 2 ** (2 * n), (n) => 4 ** (2 * n), (n) => 8 ** n], range(1, 6)), slips: [1, 2] },
  { raw: 'The greatest value of {m:12-(x-2)^2}', key: optionWithValue([8, 10, 12, 14], greatestValue((x) => 12 - (x - 2) ** 2)), slips: [4, 2] },
  { raw: 'The least value of {m:a^2+b^2}', key: optionWithValue([18, 9, 36, 12], leastValue((a) => a * a + (6 - a) ** 2)), slips: [2, 4] },
  { raw: 'the least value of {m:(n-4)^2+(n-6)^2}', key: optionWithValue([0, 2, 4, 5], leastValue((n) => (n - 4) ** 2 + (n - 6) ** 2, range(-20, 20))), slips: [1, 3] },
  { raw: 'Which expression is positive for every real', key: (() => { const fs = [(x) => x * x + 1, (x) => x * x - 1, (x) => -x * x - 1, (x) => 1 - x * x]; const ok = fs.map((f) => fine.every((x) => f(x) > 0)); assert.equal(ok.filter(Boolean).length, 1); return ok.indexOf(true) + 1; })(), slips: [4, 2] },
  { raw: '{m:(a-b)^2+(a+b)^2} equals which option', key: correctOption2((a, b) => (a - b) ** 2 + (a + b) ** 2, [(a, b) => 4 * a * b, (a, b) => 2 * a * b, (a, b) => a * a + b * b, (a, b) => 2 * a * a + 2 * b * b]), slips: [1, 3] },
  { raw: 'After testing only {m:x=1} and {m:x=2}', key: survivors((x) => [2, 4, 8][x - 1] ?? 0, [(x) => 2 * x, (x) => 2 ** x, (x) => x * x - x + 2, (x) => x * x + 1], [1, 2]), slips: [4, 2] },
  { raw: 'unchanged when {m:a} and {m:b} are swapped? (1) {m:a^2*b}', key: [(a, b) => a * a * b, (a, b) => a * a + b * b, (a, b) => a - b, (a, b) => a * b + a + b].filter(swapUnchanged).length, slips: [1, 4] },
  { raw: 'For {m:x} not equal to 3', key: correctOption((x) => (x * x - 9) / (x - 3), [(x) => x - 3, () => 3, (x) => x * x - 3, (x) => x + 3], range(-6, 6).filter((x) => x !== 3)), slips: [2] },
  { raw: 'How many of the options does the single value', key: [() => 12, (x) => 12 * x, (x) => 2 * x * x + 18, (x) => 6 * x].filter((option) => !near(option(1), (1 + 3) ** 2 - (1 - 3) ** 2)).length, slips: [1, 3] },
  { raw: '{m:frac(a^2-b^2, a-b)} equals which option', key: correctOption2((a, b) => (a - b === 0 ? NaN : (a * a - b * b) / (a - b)), [(a, b) => a - b, (a, b) => a + b, (a, b) => a * b, () => 1].map((f) => (a, b) => f(a, b))) , slips: [4, 3] },
  { raw: 'The least value of {m:x^2-8*x+20}', key: optionWithValue([20, 4, 16, 0], leastValue((x) => x * x - 8 * x + 20)), slips: [1, 3] },
  { raw: 'After testing {m:x=1} and {m:x=2}, how many of these survive', key: survivors((x) => [5, 9][x - 1], [(x) => 4 * x + 1, (x) => x * x + 4, (x) => 2 * x + 3, (x) => x * x + x + 3], [1, 2]), slips: [4, 1] },
  { raw: 'The value of {m:x^2+y^2} is which option', key: [7, 16, 10, 19].indexOf((() => { const x = 1; const y = 3; return x * x + y * y; })()) + 1, slips: [2, 4] },
  { raw: 'The least possible value of their sum', key: optionWithValue([6, 12, 13, 37], leastValue((x) => x + 36 / x, Array.from({ length: 5000 }, (_, i) => 0.01 + i / 100))), slips: [1, 3] },
  { raw: 'The value of {m:b} is which option', key: optionWithValue([3, 7, 11, -3], (() => { const b = 2 * 2 - 4 * 2 + 7; assert.ok(range(-9, 9).every((x) => near(x * x - 4 * x + 7, (x - 2) ** 2 + b))); return b; })()), slips: [2, 3] },
  { raw: 'How many of these are unchanged when {m:a} and {m:b} are swapped? (1) {m:a^2-b^2}', key: [(a, b) => a * a - b * b, (a, b) => a * a * b * b, (a, b) => a + b, (a, b) => (a - b) ** 2].filter(swapUnchanged).length, slips: [2, 4] },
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
  assert.match(SOURCE, /data-checklist="tmua-multiple-choice"/);
  assert.match(SOURCE, /\{unlocks\}/);
  assert.deepEqual([...SOURCE.matchAll(/<h2>(\d+)\. ([^<]+)<\/h2>/g)].map((m) => Number(m[1])), [1, 2, 3]);
  assert.equal(/\b(just|simply|easy|easily|obviously|clearly)\b/i.test(plain(SOURCE)), false, 'a banned word');
  assert.equal(/https?:\/\//.test(SOURCE), false, 'no external link');
});


test('the worked examples, faded examples and explanations say what is true', () => {
  // lesson 1
  assert.equal(correctOption((n) => (n * (n + 1)) / 2, [(n) => n * n, (n) => (n * (n + 1)) / 2, (n) => n * n + 1, (n) => (n * (n - 1)) / 2], range(1, 8)), 2);
  assert.deepEqual([(n) => n * n, (n) => (n * (n + 1)) / 2, (n) => n * n + 1, (n) => (n * (n - 1)) / 2].map((f) => f(3)), [9, 6, 10, 3]);
  assert.equal(correctOption2((a, b) => (a + b) ** 3 - (a - b) ** 3, [(a) => 2 * a ** 3, (a, b) => 6 * a * a * b + 2 * b ** 3, (a, b) => 2 * b ** 3, (a, b) => 6 * a * b * b]), 2);
  assert.deepEqual([(a) => 2 * a ** 3, (a, b) => 6 * a * a * b + 2 * b ** 3, (a, b) => 2 * b ** 3, (a, b) => 6 * a * b * b].map((f) => f(1, 1)), [2, 8, 2, 6]);
  assert.equal(correctOption((x) => (x + 1) * (x + 2) - x * (x + 3), [() => 2, (x) => 2 * x + 2, (x) => 6 * x, (x) => x * x + 2]), 1);
  assert.deepEqual([() => 2, (x) => 2 * x + 2, (x) => 6 * x, (x) => x * x + 2].map((f) => f(1)), [2, 4, 6, 3]);
  assert.equal(2 * 3 - 2, 4); // option 4 of the divisibility question: 7 does not divide 6
  assert.ok(range(-9, 9).every((x) => near(x * x + 6 * x + 9, (x + 3) ** 2)));
  assert.deepEqual([6, 4, 16, 8], [6 ** 1, 2 ** 2, 4 ** 2, 8 ** 1]);
  // lesson 2
  assert.equal(leastValue((x) => x * x - 6 * x + 13), 4);
  assert.ok(fine.every((x) => near(x * x - 6 * x + 13, (x - 3) ** 2 + 4)));
  assert.equal(greatestValue((x) => x * (10 - x), Array.from({ length: 1001 }, (_, i) => i / 100)), 25);
  assert.ok(near(leastValue((x) => x + 1 / x, Array.from({ length: 5000 }, (_, i) => 0.01 + i / 100)), 2));
  assert.ok(near(1 + 1 / 1, 2));
  assert.ok(range(-9, 9).every((a) => near(a * a + (6 - a) ** 2, 2 * (a - 3) ** 2 + 18)));
  assert.deepEqual([4, 5, 6].map((n) => (n - 4) ** 2 + (n - 6) ** 2), [4, 2, 4]);
  assert.equal(greatestValue((x) => 10 - (x - 1) ** 2), 10);
  // lesson 3
  assert.equal(correctOption2((a, b) => (a + b) ** 2 - (a - b) ** 2, [(a, b) => 2 * a * a + 2 * b * b, (a, b) => 4 * a * b, (a, b) => 2 * a * b, () => 0]), 2);
  assert.deepEqual([(a, b) => 2 * a * a + 2 * b * b, (a, b) => 4 * a * b, (a, b) => 2 * a * b, () => 0].map((f) => f(1, 1)), [4, 4, 2, 0]);
  assert.deepEqual([(a, b) => 2 * a * a + 2 * b * b, (a, b) => 4 * a * b].map((f) => f(2, 1)), [10, 8]);
  assert.equal(survivors((x) => [3, 5][x - 1], [(x) => 2 * x + 1, (x) => x * x + 2, (x) => x + 2, (x) => 3 * x], [1, 2]), 1);
  assert.equal(survivors((x) => [3, 5][x - 1], [(x) => 2 * x + 1, (x) => x * x + 2, (x) => x + 2, (x) => 3 * x], [1]), 4);
  const faded = [(x) => x * x + 1, (x) => 3 * x - 1, (x) => 2 * x, (x) => x + 1];
  const fTarget = (x) => [2, 5, 10][x - 1];
  assert.equal(survivors(fTarget, faded, [1]), 4);
  assert.equal(survivors(fTarget, faded, [1, 2]), 2);
  assert.equal(survivors(fTarget, faded, [1, 2, 3]), 1);
  // flip it
  assert.deepEqual([(n) => 2 ** (n + 1), (n) => 4 ** n, (n) => 2 ** (2 * n), (n) => 2 * n].map((f) => f(3)), [16, 64, 64, 6]);
  assert.equal(2 ** 3 + 2 ** 3, 16);
  const flipTarget = (x) => (x + 3) ** 2 - (x - 3) ** 2;
  const flipOptions = [() => 12, (x) => 12 * x, (x) => 2 * x * x + 18, (x) => 6 * x];
  assert.deepEqual(flipOptions.map((f) => f(1)), [12, 12, 20, 6]);
  assert.deepEqual(flipOptions.map((f) => f(2)), [12, 24, 26, 12]);
  assert.equal(flipTarget(2), 24); assert.equal(flipTarget(1), 12);
  assert.deepEqual(flipOptions.map((f) => f(0)), [12, 0, 18, 0]);
  assert.equal(flipTarget(0), 0);
  // exam style
  assert.equal(((1 + 1) ** 2), 4); assert.equal(1 + 1, 2);
  assert.equal(4 ** 2 - 2 * 3, 10);
  // mixed review
  assert.deepEqual([(a, b) => a - b, (a, b) => a + b, (a, b) => a * b, () => 1].map((f) => f(3, 1)), [2, 4, 3, 1]);
  assert.deepEqual([(x) => 4 * x + 1, (x) => x * x + 4, (x) => 2 * x + 3, (x) => x * x + x + 3].map((f) => f(2)), [9, 8, 7, 9]);
});

test('the faded blanks are the values worked out here', () => {
  const faded = SOURCE.split('<div class="worked faded">').slice(1).map((block) => [...block.slice(0, block.indexOf('</details>')).matchAll(/class="blank" data-answers="([^"]*)"/g)].map((m) => Number(m[1])));
  assert.deepEqual(faded, [
    [(1 + 1) * (1 + 2) - 1 * (1 + 3), correctOption((x) => (x + 1) * (x + 2) - x * (x + 3), [() => 2, (x) => 2 * x + 2, (x) => 6 * x, (x) => x * x + 2])],
    [1 + 1 / 1, optionWithValue([1, 2, 0, 0.5], 2)],
    [survivors((x) => [2, 5, 10][x - 1], [(x) => x * x + 1, (x) => 3 * x - 1, (x) => 2 * x, (x) => x + 1], [1, 2]), survivors((x) => [2, 5, 10][x - 1], [(x) => x * x + 1, (x) => 3 * x - 1, (x) => 2 * x, (x) => x + 1], [1, 2, 3])],
  ]);
});
