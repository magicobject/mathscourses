// Checks for the Beyond A-level "Multiple choice: elimination and shortcuts" page (src/pages/courses/beyond/tmua-multiple-choice.html)
// that a general test cannot make:
//  - every typed answer key, every wrong-answer value and every faded blank is worked out again HERE: the correct option is the one
//    that agrees with the target at every sampled value; bounds are found by scanning; survivors are counted by testing each option;
//  - every wrong-answer value is a named slip this file computes, and is not also the key;
//  - every typed question on the page is covered by a case below (a new question fails until it is added);
//  - the numbers printed in worked examples and solutions are recomputed;
//  - a mark scheme has as many marks as its question, and ends on the key;
//  - every multiple-choice question is lettered as a real paper is (five or more options, fixed order), has exactly one right
//    option, worked out again here, and a reason for each wrong one;
//  - the page says what the paper is, and has its path box, From drill to exam with a timed set, and a Next line.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { checkDrillToExamShape } from './support/beyond-toolkit-page.mjs';
import { withoutPushIt } from './support/beyond-push-it.mjs';

// The optional "Push it!" section is checked in beyond-push-it.test.mjs; the house rules below still read the whole page.
const WHOLE_PAGE = readFileSync(join(import.meta.dirname, '..', 'src', 'pages', 'courses', 'beyond', 'tmua-multiple-choice.html'), 'utf8');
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
  { raw: 'What is {m:x^2-6x+13} when', key: 9 - 18 + 13, slips: [13] },
  { raw: 'A paper has 20 questions in 75 minutes. On average', key: (75 * 60) / 20, slips: [75 / 20] },
  { raw: 'In 12 questions you can rule out 4 of the 6 options', key: 12 * (1 / (6 - 4)), slips: [12 / 6] },
  { raw: 'how many more marks would she get by guessing all 6 blind', key: 6 / 5, slips: [0] },
  { raw: 'After testing only {m:x=1} and {m:x=2}, how many of the options survive', key: survivors((x) => [2, 4, 8][x - 1], [(x) => 2 * x, (x) => 2 ** x, (x) => x * x - x + 2, (x) => x * x + 1, (x) => 3 * x - 1, (x) => x ** 3 - 3 * x * x + 4 * x], [1, 2]), slips: [6, 2] },
  { raw: 'What is the greatest value of {m:10-(x-1)^2} for {m:2<=x<=5}', key: greatestValue((x) => 10 - (x - 1) ** 2, Array.from({ length: 301 }, (_, i) => 2 + i / 100)), slips: [10, leastValue((x) => 10 - (x - 1) ** 2, Array.from({ length: 301 }, (_, i) => 2 + i / 100))] },
  { raw: 'How many of these expressions are unchanged when {m:a} and {m:b} are swapped? <b>A</b>', key: [(a, b) => a * a * b, (a, b) => a * a + b * b, (a, b) => a - b, (a, b) => a * b + a + b, (a, b) => (a - b) ** 2, (a, b) => a ** 3 - b ** 3].filter(swapUnchanged).length, slips: [2, 4] },
  { raw: 'How many of the options does the single value {m:x=1} rule out', key: [() => 12, (x) => 12 * x, (x) => 2 * x * x + 18, (x) => 6 * x, (x) => 12 * x * x, () => 36].filter((option) => !near(option(1), (1 + 3) ** 2 - (1 - 3) ** 2)).length, slips: [5, 2] },
  { raw: 'What is the least value of {m:x^2-8x+20}', key: leastValue((x) => x * x - 8 * x + 20), slips: [20, 16] },
  { raw: '{m:x^2-4x+7} equals {m:(x-2)^2+b}', key: (() => { const b = 2 * 2 - 4 * 2 + 7; assert.ok(range(-9, 9).every((x) => near(x * x - 4 * x + 7, (x - 2) ** 2 + b))); return b; })(), slips: [7, 11] },
  { raw: 'How many of these are unchanged when {m:a} and {m:b} are swapped? {m:a^2-b^2}', key: [(a, b) => a * a - b * b, (a, b) => a * a * b * b, (a, b) => a + b, (a, b) => (a - b) ** 2, (a, b) => a ** 3 + b ** 3, (a, b) => a * a * b - a * b * b].filter(swapUnchanged).length, slips: [3, 5] },
  { raw: 'A paper has 20 questions, each with six options. A student is sure of 11', key: 11 + 6 * (1 / (6 - 4)) + 3 * (1 / (6 - 3)), slips: [11, 20] },
  { raw: 'Two positive numbers have product 36', key: optionWithValue([12], leastValue((x) => x + 36 / x, Array.from({ length: 5000 }, (_, i) => 0.01 + i / 100))) === 1 ? 12 : NaN, slips: [6, 13] },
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

// ---------- the lettered options ----------
const letterOf = (index) => String.fromCharCode(65 + index);
const optionsOf = (q) => [...(q.block.split('<ul class="options">')[1] ?? '').split('</ul>')[0].matchAll(/<li( data-correct| data-why="([^"]+)")>([\s\S]*?)<\/li>/g)]
  .map((m) => ({ correct: m[1] === ' data-correct', why: m[2], html: m[3] }));
const choices = questions.filter((q) => q.type === 'mc');
const choiceFor = (start) => { const found = choices.filter((q) => q.raw.includes(start)); assert.equal(found.length, 1, `one multiple-choice question starts "${start}"`); return found[0]; };
const rightLetter = (q) => letterOf(optionsOf(q).findIndex((o) => o.correct));

test('every multiple-choice question is laid out as a real paper: lettered options in a fixed order, one right, a reason for every wrong one', () => {
  assert.equal(choices.length, 22);
  for (const q of choices) {
    const options = optionsOf(q);
    assert.ok(/^<div class="q" data-type="mc" data-fixed-order>/.test(q.block), `${q.text.slice(0, 60)}: fixed order, so the letters stay put`);
    assert.ok(options.length >= 5, `${q.text.slice(0, 60)}: at least five options (${options.length})`);
    assert.equal(options.filter((o) => o.correct).length, 1, `${q.text.slice(0, 60)}: one right option`);
    assert.ok(options.every((o) => o.correct || o.why), `${q.text.slice(0, 60)}: a reason for every wrong option`);
    options.forEach((o, i) => assert.ok(o.html.startsWith(`<b>${letterOf(i)}</b>&nbsp; `), `${q.text.slice(0, 60)}: option ${i + 1} is lettered ${letterOf(i)}`));
    assert.equal(new Set(options.map((o) => o.html)).size, options.length, `${q.text.slice(0, 60)}: no repeated option`);
  }
});

test('the right letter of each multiple-choice question is worked out again here', () => {
  const sampleAt = (fs, values) => fs.map((f) => values.map((v) => f(v)));
  const onlyAgreeing = (target, options, samples) => {
    const agree = options.map((option, i) => samples.every((s) => near(option(s), target(s))) ? letterOf(i) : null).filter(Boolean);
    assert.equal(agree.length, 1, `exactly one option agrees: ${agree}`);
    return agree[0];
  };
  const onlyAgreeing2 = (target, options) => {
    const agree = options.map((option, i) => pairsSamples.every(([a, b]) => Number.isNaN(target(a, b)) || near(option(a, b), target(a, b))) ? letterOf(i) : null).filter(Boolean);
    assert.equal(agree.length, 1, `exactly one option agrees: ${agree}`);
    return agree[0];
  };
  const sumTo = (n, term) => range(1, n).reduce((t, r) => t + term(r), 0);
  const expected = new Map([
    ['There is no penalty for a wrong answer. You are halfway', 'C'],
    ['{m:sum(r=1, n) (2r-1)^2} equals', onlyAgreeing((n) => sumTo(n, (r) => (2 * r - 1) ** 2), [(n) => (n * (2 * n - 1) * (2 * n + 1)) / 3, (n) => n * (2 * n - 1) ** 2, (n) => n ** 3, (n) => (n * (n + 1) * (2 * n + 1)) / 3, (n) => 2 * n * n - 1, (n) => (2 * n - 1) ** 3], range(1, 8))],
    ['Which of these are true for every real number', (() => {
      const xs = Array.from({ length: 2001 }, (_, i) => -10 + i / 100);
      const truth = [xs.every((x) => x * x >= x), xs.every((x) => x ** 4 + 1 >= 2 * x * x - 1e-12), xs.every((x) => Math.abs(x - 1) <= Math.abs(x) + 1)];
      const sets = [[], [0], [1], [2], [0, 1], [1, 2], [0, 2], [0, 1, 2]];
      const want = truth.map((t, i) => (t ? i : -1)).filter((i) => i >= 0);
      return letterOf(sets.findIndex((set) => set.join() === want.join()));
    })()],
    ['What is the remainder when {m:x^100-2x^51+1}', (() => {
      const p = (x) => x ** 100 - 2 * x ** 51 + 1;
      return onlyAgreeing(p, [() => 0, () => 4, (x) => 2 - 2 * x, (x) => 2 * x - 2, (x) => 2 * x + 2, (x) => -2 * x], [1, -1]);
    })()],
    ['How many positive real roots', (() => {
      const f = (x) => x ** 3 - 12 * x + 7;
      let changes = 0; for (let i = 0; i < 100000; i += 1) if (Math.sign(f(i / 10000)) !== Math.sign(f((i + 1) / 10000))) changes += 1;
      return letterOf([0, 1, 2, 3].indexOf(changes));
    })()],
    ['How many digits does {m:2^100}', letterOf([28, 29, 30, 31, 32, 33].indexOf((2n ** 100n).toString().length))],
    ['What is the greatest value of {m:6x-x^2-2}', letterOf([3, 5, 6, 7, 8, 9].indexOf(greatestValue((x) => 6 * x - x * x - 2, Array.from({ length: 101 }, (_, i) => 1 + i / 100))))],
    ['{m:(a-b)^2+(a+b)^2} equals', onlyAgreeing2((a, b) => (a - b) ** 2 + (a + b) ** 2, [(a, b) => 4 * a * b, (a, b) => 2 * a * b, (a, b) => a * a + b * b, (a, b) => 2 * a * a + 2 * b * b, (a) => 2 * a * a, (a, b) => 2 * (a + b) ** 2])],
    ['For {m:x} not equal to 3', onlyAgreeing((x) => (x * x - 9) / (x - 3), [(x) => x - 3, () => 3, (x) => x * x - 3, (x) => x + 3, (x) => 2 * x + 3, (x) => x * x + 3], range(-6, 6).filter((x) => x !== 3))],
    ['Which trial value is the weakest check', 'A'],
    ['For the same question, which trial value rules out all five', (() => {
      const target = (x) => (x + 3) ** 2 - (x - 3) ** 2;
      const options = [() => 12, (x) => 12 * x, (x) => 2 * x * x + 18, (x) => 6 * x, (x) => 12 * x * x, () => 36];
      const separates = (x) => options.filter((o) => near(o(x), target(x))).length === 1;
      assert.deepEqual([0, 1, 2].map(separates), [false, false, true]);
      return 'C';
    })()],
    ['For the same question, which slip produces option C', (() => { assert.ok(range(-9, 9).every((x) => (x + 3) ** 2 + (x - 3) ** 2 === 2 * x * x + 18)); return 'A'; })()],
    ['Ana says', 'A'], ['Ben says', 'A'], ['Cara says', 'A'],
    ['For {m:a} not equal to {m:b}', onlyAgreeing2((a, b) => (a === b ? NaN : (a * a - b * b) / (a - b)), [(a, b) => a - b, (a, b) => a + b, (a, b) => a * b, () => 1, (a, b) => a * a + b * b, (a) => 2 * a])],
    ['The numbers {m:x} and {m:y} satisfy', letterOf([7, 10, 13, 16, 19, 22].indexOf(1 ** 2 + 3 ** 2))],
    ['<b>Timed 1.</b>', (() => {
      const roots = range(-20, 20).filter((x) => near(2 ** (2 * x) - 6 * 2 ** x + 8, 0));
      assert.deepEqual(roots, [1, 2]);
      return letterOf([1, 2, 3, 6, 8].indexOf(roots[0] + roots[1]));
    })()],
    ['<b>Timed 2.</b>', (() => {
      const tangent = (m) => near(m * m - 16, 0);
      const options = [[4], [-4], [4, -4], [2, -2], [16, -16], []];
      const all = range(-50, 50).filter(tangent);
      return letterOf(options.findIndex((set) => [...set].sort((a, b) => a - b).join() === all.join()));
    })()],
    ['<b>Timed 3.</b>', (() => {
      // exact: sin x = 0 at 0, pi, 2pi and sin x = 1 at pi/2, in [0, 2pi]; check numerically that no other x works
      const candidates = [0, Math.PI / 2, Math.PI, 2 * Math.PI];
      for (const x of candidates) assert.ok(near(Math.sin(x) ** 2, Math.sin(x)));
      const g = (x) => Math.sin(x) ** 2 - Math.sin(x);
      let zerosAway = 0;
      for (let i = 1; i < 200000; i += 1) { const x = (2 * Math.PI * i) / 200000; if (candidates.every((c) => Math.abs(x - c) > 1e-3) && Math.abs(g(x)) < 1e-9) zerosAway += 1; }
      assert.equal(zerosAway, 0);
      return letterOf([2, 3, 4, 5, 6].indexOf(candidates.length));
    })()],
    ['<b>Timed 4.</b>', (() => {
      const xs = Array.from({ length: 2001 }, (_, i) => -10 + i / 100);
      const holds = (x) => x * x < 4 * x;
      const conditions = [(x) => x < 4, (x) => x > 0, (x) => x > 0 && x < 4, (x) => x > 4, (x) => x < 0 || x > 4, (x) => x >= 0 && x <= 4];
      const exact = conditions.map((c, i) => (xs.every((x) => c(x) === holds(x)) ? letterOf(i) : null)).filter(Boolean);
      assert.deepEqual(exact, ['C']);
      return exact[0];
    })()],
    ['<b>Timed 5.</b>', letterOf([1, 2, 3, 4, 5, 6].indexOf(Number(2n ** 100n % 7n)))],
  ]);
  assert.equal(expected.size, choices.length, 'every multiple-choice question has a case');
  for (const [start, letter] of expected) assert.equal(rightLetter(choiceFor(start)), letter, start);
  assert.ok(sampleAt([(x) => x], [1]).length === 1);
});

test('the reasons on the wrong options quote values that are right', () => {
  // test a value: the sum of odd squares
  assert.deepEqual([(n) => n * (2 * n - 1) ** 2, (n) => n ** 3, (n) => 2 * n * n - 1, (n) => (2 * n - 1) ** 3].map((f) => f(2)), [18, 8, 7, 27]);
  assert.equal((1 * 2 * 3) / 3, 2);
  // the remainder: values at 1 and -1
  assert.deepEqual([1, -1].map((x) => x ** 100 - 2 * x ** 51 + 1), [0, 4]);
  assert.deepEqual([(x) => 2 * x - 2, (x) => 2 * x + 2, (x) => -2 * x].map((f) => [f(1), f(-1)]), [[0, -4], [4, 0], [-2, 2]]);
  // roots of x^3 - 12x + 7
  assert.deepEqual([0, 1, 3, 4, -4, -3].map((x) => x ** 3 - 12 * x + 7), [7, -4, -2, 23, -9, 16]);
  // digits of 2^100
  assert.equal(1.024 ** 2, 1.048576); assert.ok(1.05 ** 5 < 1.3 && Math.abs(1.05 ** 5 - 1.28) < 0.01);
  assert.ok(2n ** 100n > 10n ** 30n && 2n ** 100n * 10n < 13n * 10n ** 30n);
  assert.equal((10n ** 30n).toString().length, 31);
  // the greatest value on a range
  assert.ok(range(-9, 9).every((x) => 6 * x - x * x - 2 === 7 - (x - 3) ** 2));
  assert.equal(6 * 1 - 1 - 2, 3); assert.ok(near(6 * (3 - Math.SQRT2) - (3 - Math.SQRT2) ** 2 - 2, 5));
  assert.ok(3 - Math.SQRT2 >= 1 && 3 - Math.SQRT2 <= 2);
  // special cases
  assert.deepEqual([(a, b) => 4 * a * b, (a, b) => 2 * a * b, (a, b) => a * a + b * b, (a, b) => 2 * a * a + 2 * b * b, (a) => 2 * a * a, (a, b) => 2 * (a + b) ** 2].map((f) => f(2, 1)), [8, 4, 5, 10, 8, 18]);
  assert.deepEqual([0, 1, 2].map((x) => (x * x - 9) / (x - 3)), [3, 4, 5]);
  assert.deepEqual([(x) => x - 3, () => 3, (x) => x * x - 3, (x) => x + 3, (x) => 2 * x + 3, (x) => x * x + 3].map((f) => f(0)), [-3, 3, -3, 3, 3, 3]);
  assert.deepEqual([() => 3, (x) => x + 3, (x) => 2 * x + 3, (x) => x * x + 3].map((f) => f(1)), [3, 4, 5, 4]);
  assert.deepEqual([(x) => x + 3, (x) => x * x + 3].map((f) => f(2)), [5, 7]);
  // flip it
  assert.deepEqual([() => 12, (x) => 12 * x, (x) => 2 * x * x + 18, (x) => 6 * x, (x) => 12 * x * x, () => 36].map((f) => f(2)), [12, 24, 26, 12, 48, 36]);
  assert.deepEqual([() => 12, (x) => 12 * x, (x) => 2 * x * x + 18, (x) => 6 * x, (x) => 12 * x * x, () => 36].map((f) => f(0)), [12, 0, 18, 0, 0, 36]);
  assert.equal((2 + 3) ** 2 - (2 - 3) ** 2, 24);
  // mixed review
  assert.deepEqual([(a, b) => a - b, (a, b) => a + b, (a, b) => a * b, () => 1, (a, b) => a * a + b * b, (a) => 2 * a].map((f) => f(3, 1)), [2, 4, 3, 1, 10, 6]);
  assert.deepEqual([4 + 3, 16 - 3, 16, 16 + 3, 16 + 6], [7, 13, 16, 19, 22]);
  // timed set
  assert.deepEqual([2 + 4, 2 * 4], [6, 8]);
  assert.deepEqual([4, -4].map((m) => m * m - 4 * 4), [0, 0]);
  assert.equal(Number(2n ** 99n % 7n), 1); assert.equal(Number(2n ** 101n % 7n), 4);
  assert.deepEqual([...new Set(range(1, 30).map((k) => Number(2n ** BigInt(k) % 7n)))].sort(), [1, 2, 4]);
  assert.deepEqual([-1, 5].map((x) => x * x < 4 * x), [false, false]);
  // Timed 3: adding sin x = -1 (at 3pi/2) would give 5, option D; nothing gives 6
  assert.equal([0, Math.PI / 2, Math.PI, 2 * Math.PI, (3 * Math.PI) / 2].length, 5);
  assert.ok(!near(Math.sin((3 * Math.PI) / 2) ** 2, Math.sin((3 * Math.PI) / 2)));
  // flip it: 2^n + 2^n is not 2n (option D adds the exponents and drops the base)
  assert.ok(!near(2 ** 3 + 2 ** 3, 3 + 3));
  assert.deepEqual([0, 4].map((x) => x * x < 4 * x), [false, false]);
});

test('the page has the parts a topic needs and no banned word', () => {
  assert.match(SOURCE, /\{page-facts\}\s*\{\/page-facts\}/);
  assert.match(SOURCE, /class="flip-section"/);
  assert.match(SOURCE, /<h2>Spot the mistake<\/h2>/);
  assert.match(SOURCE, /<h2>Exam style<\/h2>/);
  assert.match(SOURCE, /data-checklist="tmua-multiple-choice"/);
  assert.match(SOURCE, /\{unlocks\}/);
  assert.deepEqual([...SOURCE.matchAll(/<h2>(\d+)\. ([^<]+)<\/h2>/g)].map((m) => Number(m[1])), [1, 2, 3, 4]);
  assert.equal(/\b(just|simply|easy|easily|obviously|clearly)\b/i.test(plain(WHOLE_PAGE)), false, 'a banned word');
  assert.equal(/https?:\/\//.test(WHOLE_PAGE), false, 'no external link');
});

test('the page says what the paper is: 20 questions in 75 minutes, no calculator, no penalty, and that its own questions are made up', () => {
  const lead = /<p class="lead">([\s\S]*?)<\/p>/.exec(SOURCE)[1];
  assert.match(lead, /20 questions in 75 minutes/);
  assert.match(lead, /no calculator/);
  assert.match(lead, /no marks taken off for a wrong answer/);
  assert.match(lead, /multiple-choice format/);
  assert.match(SOURCE, /<h2>1\. The paper: time, guessing and elimination<\/h2>/);
  assert.match(SOURCE, /practice questions written for this course, not taken from a real paper/);
  assert.equal((75 * 60) / 20, 225);
  assert.equal(19 * 60 >= 5 * 225 && 18 * 60 < 5 * 225, true, '19 minutes is five questions at the real pace, rounded up');
  checkDrillToExamShape(SOURCE, 'tmua-multiple-choice', { capstone: false });
  const timed = SOURCE.slice(SOURCE.indexOf('<h2>From drill to exam</h2>'), SOURCE.indexOf('<h2>Why it works</h2>')).split(/(?=<div class="q[" ])/).slice(1);
  assert.equal(timed.length, 5, 'a timed set of five');
});

test('the worked examples, faded examples and explanations say what is true', () => {
  // section 1: guessing
  assert.equal(11 + 6 / 3 + 3 / 6, 13.5);
  assert.equal(6 / 3 / (3 / 6), 4);
  // section 2: the sum of r(r + 2), and two letters
  const sumTo = (n, term) => range(1, n).reduce((t, r) => t + term(r), 0);
  const sumOptions = [(n) => (n * (n + 1) * (2 * n + 7)) / 6, (n) => (n * (n + 2) * (n + 3)) / 4, (n) => (n * (n + 1) * (n + 2)) / 3, (n) => (n * (n + 1) * (2 * n + 1)) / 6 + 2 * n, (n) => (n * (n + 1) * (2 * n + 1)) / 3, (n) => 3 * n * n];
  assert.equal(correctOption((n) => sumTo(n, (r) => r * (r + 2)), sumOptions, range(1, 10)), 1);
  assert.deepEqual(sumOptions.map((f) => f(1)), [3, 3, 2, 3, 2, 3]);
  assert.deepEqual([0, 1, 3, 5].map((i) => sumOptions[i](2)), [11, 10, 9, 12]);
  assert.equal(sumTo(2, (r) => r * (r + 2)), 11);
  assert.ok(range(1, 10).every((n) => near(sumOptions[2](n), sumTo(n, (r) => r * (r + 1)))), 'C is the sum of r(r + 1)');
  const cubeOptions = [(a) => 2 * a ** 3, (a, b) => 6 * a * a * b + 2 * b ** 3, (a, b) => 2 * b ** 3, (a, b) => 6 * a * b * b, (a, b) => 6 * a * a * b];
  assert.equal(correctOption2((a, b) => (a + b) ** 3 - (a - b) ** 3, cubeOptions), 2);
  assert.deepEqual(cubeOptions.map((f) => f(1, 1)), [2, 8, 2, 6, 6]);
  const fadedOptions = [() => 2, (x) => 2 * x + 2, (x) => 6 * x, (x) => x * x + 2, (x) => 3 * x + 2];
  assert.equal(correctOption((x) => (x + 1) * (x + 2) - x * (x + 3), fadedOptions), 1);
  assert.deepEqual(fadedOptions.map((f) => f(1)), [2, 4, 6, 3, 5]);
  // the survivors question: x = 3 still leaves two
  assert.deepEqual([(x) => 2 * x, (x) => 2 ** x, (x) => x * x - x + 2, (x) => x ** 3 - 3 * x * x + 4 * x].map((f) => f(3)), [6, 8, 8, 12]);
  // section 3: least value, the estimate, x + 1/x
  assert.equal(leastValue((x) => x * x - 6 * x + 13), 4);
  assert.ok(fine.every((x) => near(x * x - 6 * x + 13, (x - 3) ** 2 + 4)));
  assert.ok(near((1 + Math.SQRT2) ** 4, 17 + 12 * Math.SQRT2));
  assert.ok(near(12 * 1.41, 16.92) && near(12 * 1.42, 17.04));
  assert.ok(1.41 < Math.SQRT2 && Math.SQRT2 < 1.42);
  assert.ok((1 + Math.SQRT2) ** 4 > 30 && (1 + Math.SQRT2) ** 4 < 35);
  assert.ok(near(leastValue((x) => x + 1 / x, Array.from({ length: 5000 }, (_, i) => 0.01 + i / 100)), 2));
  // section 4: a second test, counting survivors
  const squareOptions = [(a, b) => 2 * a * a + 2 * b * b, (a, b) => 4 * a * b, (a, b) => 2 * a * b, () => 0, (a) => 4 * a * a];
  assert.equal(correctOption2((a, b) => (a + b) ** 2 - (a - b) ** 2, squareOptions), 2);
  assert.deepEqual(squareOptions.map((f) => f(1, 1)), [4, 4, 2, 0, 4]);
  assert.deepEqual([0, 1].map((i) => squareOptions[i](2, 1)), [10, 8]);
  assert.equal(swapUnchanged(squareOptions[4]), false);
  const countOptions = [(x) => 2 * x + 1, (x) => x * x + 2, (x) => x + 2, (x) => 3 * x, (x) => x ** 3 - x + 3];
  assert.deepEqual(countOptions.map((f) => f(1)), [3, 3, 3, 3, 3]);
  assert.deepEqual(countOptions.map((f) => f(2)), [5, 6, 4, 6, 9]);
  assert.equal(survivors((x) => [3, 5][x - 1], countOptions, [1, 2]), 1);
  // flip it
  assert.deepEqual([(n) => 2 ** (n + 1), (n) => 4 ** n, (n) => 2 ** (2 * n), (n) => 2 * n, (n) => 2 ** (n * n)].map((f) => f(3)), [16, 64, 64, 6, 512]);
  assert.equal(2 ** 3 + 2 ** 3, 16);
  // exam style
  assert.equal(4 - 8 + 7, 3);
  assert.equal(11 + 6 / 2 + 3 / 3, 15); assert.equal(11 + 6 + 3, 20);
  // timed set
  assert.ok([1, 2].every((x) => 2 ** (2 * x) - 6 * 2 ** x + 8 === 0));
});

test('the faded blanks are the values worked out here', () => {
  const faded = SOURCE.split('<div class="worked faded">').slice(1).map((block) => [...block.slice(0, block.indexOf('</details>')).matchAll(/class="blank" data-answers="([^"]*)"/g)].map((m) => Number(m[1])));
  const fTarget = (x) => [2, 5, 10][x - 1];
  const fOptions = [(x) => x * x + 1, (x) => 3 * x - 1, (x) => 2 * x, (x) => x + 1, (x) => 2 * x * x - 3 * x + 3];
  assert.equal(survivors(fTarget, fOptions, [1]), 5);
  assert.deepEqual(fOptions.map((f) => f(3)), [10, 8, 6, 4, 12]);
  assert.deepEqual(faded, [
    [10 * (1 / 5), 10 * (1 / 2)],
    [(1 + 1) * (1 + 2) - 1 * (1 + 3), [() => 2, (x) => 2 * x + 2, (x) => 6 * x, (x) => x * x + 2, (x) => 3 * x + 2].filter((f) => f(1) === 2).length],
    [1 + 1 / 1, 2 + 1 / 2],
    [survivors(fTarget, fOptions, [1, 2]), survivors(fTarget, fOptions, [1, 2, 3])],
  ]);
});
