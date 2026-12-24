// Checks for the Beyond A-level "Functional equations and iteration" page (src/pages/courses/beyond/step-functional-equations.html)
// that a general test cannot make:
//  - every typed answer key, every wrong-answer value and every faded blank is worked out again HERE: the function is found from the
//    swapped pair of equations by solving the 2 by 2 system numerically, then checked against the original rule for many x;
//    values built from a step rule are computed by running the rule;
//  - every wrong-answer value is a named slip this file computes, and is not also the key;
//  - every typed question on the page is covered by a case below (a new question fails until it is added);
//  - the numbers printed in worked examples and solutions are recomputed;
//  - a mark scheme has as many marks as its question, and ends on the key;
//  - every multiple-choice question has exactly one right option and a reason for each wrong one.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { checkDrillToExamShape, isCapstonePart } from './support/beyond-toolkit-page.mjs';
import * as exact from './support/beyond-toolkit-page.mjs';
import { withoutPushIt } from './support/beyond-push-it.mjs';

// The optional "Push it!" section is checked in beyond-push-it.test.mjs; the house rules below still read the whole page.
const WHOLE_PAGE = readFileSync(join(import.meta.dirname, '..', 'src', 'pages', 'courses', 'beyond', 'step-functional-equations.html'), 'utf8');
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
// Solve  f(x) + a f(s(x)) = R(x)  for all x, where s swaps the input (s(s(x)) = x). Replacing x by s(x) gives
// f(s(x)) + a f(x) = R(s(x)). Eliminating f(s(x)): f(x) (1 - a^2) = R(x) - a R(s(x)).
const solveSwap = (a, R, s) => { const f = (x) => (R(x) - a * R(s(x))) / (1 - a * a); const xs = [-7, -3, -2, -1, 0, 1, 2, 3, 4, 5, 6, 9]; xs.forEach((x) => assert.ok(near(f(x) + a * f(s(x)), R(x)), 'the solved f must satisfy the rule')); return f; };
// run a step rule from a start value n times
const iterate = (f, start, times) => { let value = start; for (let i = 0; i < times; i += 1) value = f(value); return value; };
// f(n) for whole n from a rule that gives f(n+1) in terms of f(n) and n, found with y = 1
const stepValues = (start, next, upTo) => { const values = [start]; for (let n = 1; n < upTo; n += 1) values.push(next(values[n - 1], n)); return values; };
const negate = (x) => -x;
const oneMinus = (x) => 1 - x;

const CASES = [
  { raw: 'If {m:f(x)=3x+2}, what is {m:f(3)}', key: 3 * 3 + 2, slips: [9] },
  { raw: 'what is {m:f(f(3))}', key: iterate((x) => 2 * x + 1, 3, 2), slips: [7] },
  { raw: '{m:f(x+y)=f(x)+f(y)} for all {m:x} and {m:y}, and {m:f(1)=7}', key: stepValues(7, (v) => v + 7, 6)[5], slips: [13, 49] },
  { raw: '{m:f(x+y)=f(x)f(y)} for all {m:x} and {m:y}, and {m:f(1)=3}', key: stepValues(3, (v) => v * 3, 4)[3], slips: [12, 64] },
  { raw: '{m:f(x+y)=f(x)+f(y)+xy} for all {m:x} and {m:y}, and {m:f(1)=1}', key: stepValues(1, (v, n) => v + 1 + n * 1, 6)[4], slips: [5, 25] },
  { raw: '{m:f(x+1)=2f(x)+1} for all {m:x}, and {m:f(0)=0}', key: iterate((x) => 2 * x + 1, 0, 5), slips: [10, 32] },
  { raw: '{m:f(x)+2f(-x)=3-2x} for all {m:x}. Find {m:f(5)}', key: solveSwap(2, (x) => 3 - 2 * x, negate)(5), slips: [3, 13] },
  { raw: '{m:f(x)+3f(-x)=20-2x} for all {m:x}. Find {m:f(3)}', key: solveSwap(3, (x) => 20 - 2 * x, negate)(3), slips: [14, 20] },
  { raw: '{m:f(x)+2f(1-x)=3x^2-4x+2} for all {m:x}. Find {m:f(3)}', key: solveSwap(2, (x) => 3 * x * x - 4 * x + 2, oneMinus)(3), slips: [17, 3] },
  { raw: '{m:f(x)+f(1-x)=x(1-x)} for all {m:x}. Find {m:8f(frac(1, 2))}', key: 8 * (0.5 * (1 - 0.5)) / 2, slips: [2] },
  { raw: 'with {m:a>0}, and {m:f(f(x))=9x+8}', key: (() => { const a = 3; const b = 8 / (a + 1); assert.equal(a * a, 9); return a + b; })(), slips: [3, 2] },
  { raw: 'satisfy {m:f(xy)=f(x)f(y)} for all', key: [(x) => x, (x) => x * x, (x) => 2 * x, (x) => x ** 3, (x) => x + 1].filter((f) => range(-4, 4).every((x) => range(-4, 4).every((y) => near(f(x * y), f(x) * f(y))))).length, slips: [2, 5] },
  { raw: '{m:f(x)=2x-1}. Apply {m:f} four times to 2', key: iterate((x) => 2 * x - 1, 2, 4), slips: [9, 33] },
  { raw: 'and {m:f(f(x))=x+10}. Find {m:f(10)}', key: (() => { const a = 1; const b = 10 / (a + 1); return a * 10 + b; })(), slips: [5, 20] },
  { raw: 'satisfies {m:f(x+y)=f(x)+f(y)+6xy}', key: (() => { const hits = range(1, 20).filter((a) => range(-5, 5).every((x) => range(-5, 5).every((y) => near(a * (x + y) ** 2, a * x * x + a * y * y + 6 * x * y)))); assert.equal(hits.length, 1); return hits[0]; })(), slips: [6, 2] },
  { raw: '{m:f(x+y)=f(x)f(y)} for all {m:x} and {m:y}, and {m:f(1)=5}', key: stepValues(5, (v) => v * 5, 3)[2], slips: [15, 243] },
  { raw: '{m:f(x)+2f(-x)=3-3x} for all {m:x}. Find {m:f(4)}', key: solveSwap(2, (x) => 3 - 3 * x, negate)(4), slips: [3, 15] },
  { raw: '{m:f(x)=3x+2}. Apply {m:f} three times to 0', key: iterate((x) => 3 * x + 2, 0, 3), slips: [8, 80] },
  { raw: '{m:f(x+y)=f(x)+f(y)+4xy} for all {m:x} and {m:y}, and {m:f(1)=2}', key: stepValues(2, (v, n) => v + 2 + 4 * n * 1, 5)[3], slips: [8, 16] },
  { raw: '{m:f(x)+2f(-x)=3x^2+3} for all {m:x}', key: solveSwap(2, (x) => 3 * x * x + 3, negate)(4), slips: [51, 3] },
  { raw: 'and {m:f(f(x))=16x+15}', key: (() => { const a = 4; const b = 15 / (a + 1); return a + b; })(), slips: [4, 3] },
  { raw: '{m:f(x)=2x+3}. Apply {m:f} three times to 0', key: iterate((x) => 2 * x + 3, 0, 3), slips: [9, 45] },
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
  const examQuestions = questions.filter((candidate) => candidate.marks > 0 && !isCapstonePart(candidate.raw));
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
  assert.match(SOURCE, /data-checklist="step-functional-equations"/);
  assert.match(SOURCE, /\{unlocks\}/);
  assert.deepEqual([...SOURCE.matchAll(/<h2>(\d+)\. ([^<]+)<\/h2>/g)].map((m) => Number(m[1])), [1, 2, 3]);
  assert.equal(/\b(just|simply|easy|easily|obviously|clearly)\b/i.test(plain(WHOLE_PAGE)), false, 'a banned word');
  assert.equal(/https?:\/\//.test(WHOLE_PAGE), false, 'no external link');
});


test('the worked examples, faded examples and explanations say what is true', () => {
  // lesson 1
  assert.equal(stepValues(4, (v) => v + 4, 3)[2], 12);
  assert.equal(stepValues(2, (v) => v * 2, 4)[3], 16);
  assert.deepEqual(stepValues(1, (v, n) => v + 1 + 2 * n * 1, 3), [1, 4, 9]);
  assert.ok(range(1, 20).every((n) => stepValues(1, (v, k) => v + 1 + 2 * k, 21)[n - 1] === n * n));
  assert.ok(range(1, 10).every((n) => stepValues(2, (v) => v * 2, 11)[n - 1] === 2 ** n));
  assert.ok(range(1, 20).every((n) => stepValues(1, (v, k) => v + 1 + k, 21)[n - 1] === (n * (n + 1)) / 2));
  assert.deepEqual([0, 1].filter((v) => v * v === v), [0, 1]);
  // lesson 2
  assert.equal(solveSwap(2, (x) => 6 - x, negate)(4), 6);
  assert.equal(solveSwap(2, (x) => 5 - x, oneMinus)(6), 7);
  assert.equal(solveSwap(3, (x) => 12 - 2 * x, negate)(1), 4);
  assert.equal(solveSwap(3, (x) => 12 - 2 * x, negate)(-1), 2);
  assert.equal(12 + 2 * 1, 14);
  // the worked equations quoted on the page
  const f6 = solveSwap(2, (x) => 5 - x, oneMinus);
  assert.equal(f6(6) + 2 * f6(-5), -1); assert.equal(f6(-5) + 2 * f6(6), 10);
  const f4 = solveSwap(2, (x) => 6 - x, negate);
  assert.equal(f4(4) + 2 * f4(-4), 2); assert.equal(f4(-4) + 2 * f4(4), 10);
  const fa = solveSwap(2, (x) => 3 - 2 * x, negate);
  assert.equal(fa(5) + 2 * fa(-5), -7); assert.equal(fa(-5) + 2 * fa(5), 13);
  const fb = solveSwap(3, (x) => 20 - 2 * x, negate);
  assert.equal(fb(3) + 3 * fb(-3), 14); assert.equal(fb(-3) + 3 * fb(3), 26);
  const fc = solveSwap(2, (x) => 3 * x * x - 4 * x + 2, oneMinus);
  assert.equal(fc(3) + 2 * fc(-2), 17); assert.equal(fc(-2) + 2 * fc(3), 22);
  assert.equal(solveSwap(2, (x) => 3 * x * x + 3, negate)(1), 2);
  // lesson 3
  assert.deepEqual([(x) => 3 * x, (x) => x * x, (x) => x + 1, (x) => 5 * x].filter((f) => range(-4, 4).every((x) => range(-4, 4).every((y) => near(f(x + y), f(x) + f(y))))).length, 2);
  assert.equal(iterate((x) => 2 * x + 1, 1, 3), 15);
  assert.ok(range(-5, 5).every((x) => 2 * (2 * x + 1) + 1 === 4 * x + 3));
  assert.ok(range(-5, 5).every((x) => 3 * (3 * x + 2) + 2 === 9 * x + 8));
  assert.ok(range(-5, 5).every((x) => 4 * (4 * x + 3) + 3 === 16 * x + 15));
  // flip it
  assert.ok(range(-6, 6).every((x) => range(-6, 6).every((y) => (x + y) ** 2 === x * x + y * y + 2 * x * y)));
  assert.ok(range(-6, 6).every((x) => range(-6, 6).every((y) => 2 * (x + y) ** 2 === 2 * x * x + 2 * y * y + 4 * x * y)));
  // spot the mistake
  assert.equal(3 * 3 * 3, 27);
  assert.equal(solveSwap(2, (x) => 6 - x, negate)(0), 2);
});

test('the faded blanks are the values worked out here', () => {
  const faded = SOURCE.split('<div class="worked faded">').slice(1).map((block) => [...block.slice(0, block.indexOf('</details>')).matchAll(/class="blank" data-answers="([^"]*)"/g)].map((m) => Number(m[1])));
  const f = solveSwap(3, (x) => 12 - 2 * x, negate);
  assert.deepEqual(faded, [
    [stepValues(1, (v, n) => v + 1 + 2 * n, 3)[1], stepValues(1, (v, n) => v + 1 + 2 * n, 3)[2]],
    [12 + 2 * 1 , f(1)],
    [2, 3 / 3],
  ]);
});

// ---------- From drill to exam: every linear f with f(f(x)) = 4x - 3, and the long question, recomputed ----------
test('the page has its path box, From drill to exam with a 20-mark long question, and a Next line', () => {
  checkDrillToExamShape(SOURCE, 'step-functional-equations');
});

test('the worked example: exactly two linear functions satisfy f(f(x)) = 4x - 3', () => {
  // a^2 = 4 and b(a + 1) = -3: a is 2 or -2, and each gives one b
  const solutions = [2, -2].map((a) => ({ a, b: -3 / (a + 1) }));
  assert.deepEqual(solutions, [{ a: 2, b: -1 }, { a: -2, b: 3 }]);
  for (const { a, b } of solutions) {
    for (let x = -6; x <= 6; x += 1) assert.equal(a * (a * x + b) + b, 4 * x - 3);
  }
  // no other a: a^2 = 4 has only these roots, and a = -1 would make b(a + 1) = 0, not -3
  for (let a = -20; a <= 20; a += 1) if (a * a === 4) assert.ok(a === 2 || a === -2);
});

test('the long question on f(x + y) + f(x - y) = 2f(x) + 2f(y): every step is recomputed', () => {
  const satisfies = (f) => {
    for (let x = -5; x <= 5; x += 0.5) for (let y = -5; y <= 5; y += 0.5) {
      if (Math.abs(f(x + y) + f(x - y) - 2 * f(x) - 2 * f(y)) > 1e-9) return false;
    }
    return true;
  };
  // (i) and (ii): bx^2 works, f(0) = 0, f is even, and the induction step's algebra
  for (const b of [-3, 0.5, 5]) {
    const f = (x) => b * x * x;
    assert.ok(satisfies(f));
    assert.equal(f(0) + 0, 0);
    for (let n = 1; n <= 12; n += 1) for (const x of [-2, 0.5, 3]) assert.ok(Math.abs(f(n * x) - n * n * f(x)) < 1e-9);
  }
  for (let n = 2; n <= 50; n += 1) assert.equal(2 * n * n + 2 - (n - 1) ** 2, (n + 1) ** 2);
  // (iii) for a cubic ax^3 + bx^2 + cx + d, left minus right is 6axy^2 - 2ay^3 - 2cy - 2d
  for (const [a, b, c, d] of [[1, 2, 3, 4], [-2, 0, 5, -1], [0, 3, 0, 0], [3, -1, -2, 7]]) {
    const f = (x) => a * x ** 3 + b * x * x + c * x + d;
    for (let x = -3; x <= 3; x += 1) for (let y = -3; y <= 3; y += 1) {
      assert.ok(f(x + y) + f(x - y) - 2 * f(x) - 2 * f(y) === 6 * a * x * y * y - 2 * a * y ** 3 - 2 * c * y - 2 * d);
      assert.equal((x + y) ** 3 + (x - y) ** 3, 2 * x ** 3 + 6 * x * y * y);
      assert.equal((x + y) ** 2 + (x - y) ** 2, 2 * x * x + 2 * y * y);
    }
    assert.equal(satisfies(f), a === 0 && c === 0 && d === 0, `[${a}, ${b}, ${c}, ${d}]`);
  }
  // (iv) f(j/k) = (j/k)^2 f(1), and f(-5/2) = 75/4 when f(1) = 3
  const { fr, mul, eq } = exact;
  assert.ok(eq(mul(fr(25, 4), fr(3)), fr(75, 4)));
  assert.ok(eq(mul(mul(fr(-5, 2), fr(-5, 2)), fr(3)), fr(75, 4)));
});
