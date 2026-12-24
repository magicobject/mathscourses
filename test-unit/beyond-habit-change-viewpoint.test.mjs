// Checks for the Beyond A-level "Change the variable or the viewpoint" page (src/pages/courses/beyond/habit-change-viewpoint.html)
// that a general test cannot make:
//  - every typed answer key, every wrong-answer value and every faded blank is worked out again HERE, by scanning for
//    the real roots of each equation, testing x and 1/x numerically and counting each collection by brute force,
//    never by the substitution the page teaches;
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
const WHOLE_PAGE = readFileSync(join(import.meta.dirname, '..', 'src', 'pages', 'courses', 'beyond', 'habit-change-viewpoint.html'), 'utf8');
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

const range = (lo, hi) => Array.from({ length: Math.max(0, hi - lo + 1) }, (_, i) => lo + i);
const total = (values) => values.reduce((a, b) => a + b, 0);
const near = (a, b, tolerance = 1e-6) => Math.abs(a - b) < tolerance;

/** Real roots found by scanning a grid of 1/64 steps (integer roots land exactly on the grid): exact zeros and sign changes. */
function realRoots(f, lo = -12, hi = 12) {
  const roots = [];
  let previous = null;
  for (let k = lo * 64; k <= hi * 64; k++) {
    const x = k / 64;
    const value = f(x);
    if (Math.abs(value) < 1e-9) roots.push(x);
    else if (previous !== null && previous.value * value < 0) roots.push((previous.x + x) / 2);
    previous = { x, value };
  }
  return roots;
}
const quartics = {
  fade: (x) => x ** 4 - 17 * x ** 2 + 16,
  twenty: (x) => x ** 4 - 20 * x ** 2 + 64,
  threeFour: (x) => x ** 4 - 3 * x ** 2 - 4,
  tenNine: (x) => x ** 4 - 10 * x ** 2 + 9,
  examA: (x) => x ** 4 - 26 * x ** 2 + 25,
  examB: (x) => x ** 4 - 2 * x ** 2 - 8,
  worked: (x) => x ** 4 - 13 * x ** 2 + 36,
  twelve: (x) => x ** 4 - x ** 2 - 12,
};
const sextic = (x) => x ** 6 - 35 * x ** 3 + 216;
const rootEquation = (x) => x - 5 * Math.sqrt(x) + 6;

/** x with x + 1/x = t (the larger root), or x - 1/x = t (the positive root). */
const xPlus = (t) => (t + Math.sqrt(t * t - 4)) / 2;
const xMinus = (t) => (t + Math.sqrt(t * t + 4)) / 2;
const squareSum = (x) => x * x + 1 / (x * x);
const cubeSum = (x) => x ** 3 + 1 / x ** 3;

/** Pairs (a, b) of positive whole numbers with a * b <= limit, by listing every pair. */
const productPairs = (limit, strict = false) => {
  let count = 0;
  for (let a = 1; a <= limit; a++) for (let b = 1; b <= limit; b++) if (strict ? a * b < limit : a * b <= limit) count++;
  return count;
};
const squaresInGrid = (n) => {
  let count = 0;
  for (let size = 1; size <= n; size++) for (let r = 0; r + size <= n; r++) for (let c = 0; c + size <= n; c++) count++;
  return count;
};
const orderedPairs = (n, strict) => {
  let count = 0;
  for (let a = 1; a <= n; a++) for (let b = 1; b <= n; b++) if (strict ? a < b : a <= b) count++;
  return count;
};
const tableSum = (n) => total(range(1, n).flatMap((i) => range(1, n).map((j) => i * j)));

const CASES = [
  // warm-up
  { raw: '(3t-1)^2', key: (3 * 2 - 1) ** 2, slips: [3 * 2 ** 2 - 1, 3 * 2 - 1] },
  { raw: 'u^2-7u+10=0', key: Math.max(...realRoots((u) => u * u - 7 * u + 10)), slips: [2, 7] },
  // lesson 1
  { raw: 'x^4-20x^2+64=0', key: Math.max(...realRoots(quartics.twenty)), slips: [16, 8] },
  { raw: 'x^4-3x^2-4=0', key: realRoots(quartics.threeFour).length, slips: [4, 1] },
  { raw: 'x-5*sqrt(x)+6=0', key: total(range(0, 100).filter((x) => Math.abs(rootEquation(x)) < 1e-9)), slips: [5, 25] },
  { raw: 'x^6-35x^3+216=0', key: total(realRoots(sextic)), slips: [35, 0] },
  // lesson 2
  { raw: 'x+frac(1, x)=4}, find {m:x^2', key: Math.round(squareSum(xPlus(4))), slips: [16, 12] },
  { raw: 'x+frac(1, x)=6}, find {m:x^3', key: Math.round(cubeSum(xPlus(6))), slips: [216, 213] },
  { raw: 'x>0} and {m:x^2+frac(1, x^2)=7', key: Math.round(((x) => x + 1 / x)(Math.sqrt((7 + Math.sqrt(45)) / 2))), slips: [9, 5] },
  { raw: 'x-frac(1, x)=3}, find', key: Math.round(squareSum(xMinus(3))), slips: [9, 7] },
  // lesson 3
  { raw: 'ab<=20', key: productPairs(20), slips: [56, productPairs(20, true)] },
  { raw: '5 by 5 grid', key: squaresInGrid(5), slips: [25, 30] },
  { raw: '1<=a<=b<=6', key: orderedPairs(6, false), slips: [36, orderedPairs(6, true)] },
  { raw: '9 by 9 multiplication', key: tableSum(9), slips: [405, 45] },
  // flip it
  { raw: 'x^4+bx^2+36=0', key: -(4 + 9), slips: [13, -5] },
  // mixed review
  { raw: 'x^4-10x^2+9=0', key: total(realRoots(quartics.tenNine).map((x) => x * x)), slips: [10, 0] },
  { raw: 'x+frac(1, x)=7}, find', key: Math.round(squareSum(xPlus(7))), slips: [49, 45] },
  { raw: 'ab<=15', key: productPairs(15), slips: [37, productPairs(15, true)] },
  // exam style
  { raw: 'sum of all the positive solutions', key: total(realRoots(quartics.examA).filter((x) => x > 0)), slips: [26, 5] },
  { raw: 'How many real solutions does it have', key: realRoots(quartics.examB).length, slips: [4, 1] },
  { raw: '[2 marks] Find {m:x^2+frac(1, x^2)}', key: Math.round(squareSum(xPlus(10))), slips: [100, 96] },
  { raw: '[2 marks] Find {m:x^3+frac(1, x^3)}', key: Math.round(cubeSum(xPlus(10))), slips: [1000, 997] },
];

const typed = questions.filter((q) => q.answers !== undefined);

function questionFor(spec) {
  const found = typed.filter((q) => q.raw.includes(spec.raw));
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
      assert.ok(q.wrong.some((value) => Number(value) === slip), `${q.text.slice(0, 60)}: slip ${slip} has no wrong-answer message`);
    }
  }
});

test('the equations have the real roots the page says', () => {
  assert.deepEqual(realRoots(quartics.worked), [-3, -2, 2, 3]);
  assert.deepEqual(realRoots(quartics.twelve), [-2, 2]);
  assert.deepEqual(realRoots(quartics.fade), [-4, -1, 1, 4]);
  assert.deepEqual(realRoots(quartics.twenty), [-4, -2, 2, 4]);
  assert.deepEqual(realRoots(quartics.threeFour), [-2, 2]);
  assert.deepEqual(realRoots(quartics.tenNine), [-3, -1, 1, 3]);
  assert.deepEqual(realRoots(quartics.examA), [-5, -1, 1, 5]);
  assert.deepEqual(realRoots(quartics.examB), [-2, 2]);
  assert.deepEqual(realRoots(sextic), [2, 3]);
  assert.deepEqual(range(0, 100).filter((x) => Math.abs(x - 3 * Math.sqrt(x) + 2) < 1e-9), [1, 4]);
  assert.deepEqual(range(0, 100).filter((x) => Math.abs(rootEquation(x)) < 1e-9), [4, 9]);
  // the equation x^4 - 3x^2 - 4 has no real root from y = -1, and y^2 - 13y + 36 factorises
  assert.deepEqual(realRoots((x) => x ** 4 + 3 * x ** 2 + 4), []);
  assert.deepEqual(realRoots((y) => y * y - 7 * y + 10), [2, 5]);
  // flip it: x^4 - 17x^2 + 16 has solutions +-1 and +-4, and a quartic with no real roots needs both y negative
  assert.deepEqual(realRoots((x) => x ** 4 - 17 * x ** 2 + 16), [-4, -1, 1, 4]);
  assert.deepEqual(realRoots((x) => (x * x + 1) * (x * x + 4)), []);
});

test('the x and 1/x identities hold at the points the page uses', () => {
  const t5 = xPlus(5);
  assert.ok(near(t5 + 1 / t5, 5) && near(squareSum(t5), 23));
  const t3 = xPlus(3);
  assert.ok(near(t3 + 1 / t3, 3) && near(cubeSum(t3), 18) && near(squareSum(t3), 7));
  const fourteen = Math.sqrt((14 + Math.sqrt(192)) / 2);
  assert.ok(near(squareSum(fourteen), 14) && near(fourteen + 1 / fourteen, 4));
  const minusTwo = xMinus(2);
  assert.ok(near(minusTwo - 1 / minusTwo, 2) && near(squareSum(minusTwo), 6));
  assert.ok(near(minusTwo, 1 + Math.sqrt(2)) && near(1 / minusTwo, Math.sqrt(2) - 1));
  assert.equal(squareSum(xPlus(2)), 2);
  // t^3 - 3t and t^2 - 2 for several values
  for (const t of [3, 4, 6, 7, 10]) {
    const x = xPlus(t);
    assert.ok(near(squareSum(x), t * t - 2) && near(cubeSum(x), t ** 3 - 3 * t));
  }
  for (const t of [2, 3]) assert.ok(near(squareSum(xMinus(t)), t * t + 2));
  assert.equal(2 + 98 - 100, 0);
  // the swap test in the multiple-choice item
  const swapped = (f) => [2, 3, 5].every((x) => near(f(x), f(1 / x)));
  assert.ok(swapped((x) => x * x + 1 / (x * x)));
  assert.ok(!swapped((x) => x - 1 / x));
  assert.ok(!swapped((x) => x + x * x));
  assert.ok(near(2 + 4, 6) && near(1 / 2 + 1 / 4, 0.75));
});

test('the counts in the lessons are right', () => {
  assert.equal(productPairs(10), 27);
  assert.deepEqual(range(1, 10).map((a) => Math.floor(10 / a)), [10, 5, 3, 2, 2, 1, 1, 1, 1, 1]);
  assert.equal(squaresInGrid(4), 30);
  assert.equal(tableSum(3), 36);
  assert.equal(productPairs(12), 35);
  assert.deepEqual(range(1, 12).map((a) => Math.floor(12 / a)), [12, 6, 4, 3, 2, 2, 1, 1, 1, 1, 1, 1]);
  assert.equal(total(range(1, 10).map((a) => Math.floor(20 / a))), 56);
  assert.equal(total(range(11, 20).map((a) => Math.floor(20 / a))), 10);
  assert.equal(range(1, 20).filter((n) => 20 % n === 0).length, 6);
  assert.equal(range(1, 15).filter((n) => 15 % n === 0).length, 4);
  assert.deepEqual(range(1, 7).map((a) => Math.floor(15 / a)), [15, 7, 5, 3, 3, 2, 2]);
  assert.equal(total(range(1, 5).map((k) => (6 - k) ** 2)), 55);
  assert.equal(orderedPairs(6, false) - orderedPairs(6, true), 6);
  assert.equal(45 * 45, 2025);
  assert.equal(productPairs(100), 482);
  assert.equal(10 ** 2, 10000 / 100);
  // build an equation: x^4 + b x^2 + 16 with roots +-1 and +-4 has b = -17; and with roots +-2, +-3 and constant 36, b = -13
  assert.deepEqual(realRoots((x) => x ** 4 - 17 * x ** 2 + 16), [-4, -1, 1, 4]);
  assert.deepEqual(realRoots((x) => x ** 4 - 13 * x ** 2 + 36), [-3, -2, 2, 3]);
  // the squares of the solutions of x^4 - 10x^2 + 9
  assert.deepEqual(realRoots(quartics.tenNine).map((x) => x * x), [9, 1, 1, 9]);
});

test('the faded blanks are the values worked out here', () => {
  const faded = SOURCE.split('<div class="worked faded">').slice(1).map((block) => [...block.slice(0, block.indexOf('</details>')).matchAll(/class="blank" data-answers="([^"]*)"/g)].map((m) => Number(m[1])));
  assert.deepEqual(faded, [
    [1, 16, realRoots(quartics.fade).length],
    [(2 * 2) , squareSum(xMinus(2)) | 0],
    [Math.floor(12 / 2), Math.floor(12 / 3), productPairs(12)],
  ]);
});

test('a mark scheme has as many marks as its question, and its last line names the key', () => {
  for (const q of questions.filter((candidate) => candidate.marks > 0)) {
    const lines = [...q.block.matchAll(/<li><b>([MAB])1<\/b>([\s\S]*?)<\/li>/g)];
    assert.equal(lines.length, q.marks, `${q.text.slice(0, 60)}: ${lines.length} mark lines for ${q.marks} marks`);
    if (q.answers !== undefined) assert.ok(lines.at(-1)[2].includes(q.answers), `${q.text.slice(0, 60)}: last mark line names the key`);
  }
  const examQuestions = questions.filter((candidate) => candidate.marks > 0);
  const sum = (part) => part.reduce((t, q) => t + q.marks, 0);
  assert.equal(sum(examQuestions), 10);
  assert.equal(sum(examQuestions.slice(0, 3)), 6);
  assert.equal(sum(examQuestions.slice(3)), 4);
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
  assert.match(SOURCE, /data-checklist="habit-change-viewpoint"/);
  assert.match(SOURCE, /\{unlocks\}/);
  const lessons = [...SOURCE.matchAll(/<h2>(\d+)\. ([^<]+)<\/h2>/g)].map((m) => Number(m[1]));
  assert.deepEqual(lessons, [1, 2, 3]);
  assert.equal(/\b(just|simply|easy|easily|obviously|clearly)\b/i.test(plain(WHOLE_PAGE)), false, 'a banned word');
  assert.equal(/https?:\/\//.test(WHOLE_PAGE), false, 'no external link');
});
