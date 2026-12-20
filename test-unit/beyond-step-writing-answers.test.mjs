// Checks for the Beyond A-level "Writing a complete exam answer" page (src/pages/courses/beyond/step-writing-answers.html)
// that a general test cannot make:
//  - every typed answer key, wrong-answer value and faded blank is worked out again HERE: equations are solved by brute force over
//    candidate values and checked in the ORIGINAL equation; mark totals are counted from the marks a described answer earns;
//  - every wrong-answer value is a named slip this file computes, and is not also the key;
//  - every typed question on the page is covered by a case below (a new question fails until it is added);
//  - the numbers printed in worked examples and solutions are recomputed;
//  - a mark scheme has as many marks as its question, and ends on the key;
//  - every multiple-choice question has exactly one right option and a reason for each wrong one.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const SOURCE = readFileSync(join(import.meta.dirname, '..', 'src', 'pages', 'courses', 'beyond', 'step-writing-answers.html'), 'utf8');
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

const near = (a, b, tolerance = 1e-9) => Math.abs(a - b) < tolerance;
const range = (low, high) => Array.from({ length: high - low + 1 }, (_, i) => low + i);
// integer solutions of sqrt(a x + b) = x + c, checked in the ORIGINAL equation
const sqrtSolutions = (a, b, c) => range(-30, 30).filter((x) => a * x + b >= 0 && near(Math.sqrt(a * x + b), x + c));
// integer candidates that satisfy the SQUARED equation a x + b = (x + c)^2
const squaredSolutions = (a, b, c) => range(-30, 30).filter((x) => a * x + b === (x + c) ** 2);
const sum = (values) => values.reduce((total, value) => total + value, 0);
const realSum = (a, b, c) => sum(sqrtSolutions(a, b, c));
const realOnly = (a, b, c) => { const found = sqrtSolutions(a, b, c); assert.equal(found.length, 1); return found[0]; };
const roots = (b, c) => range(-30, 30).filter((x) => x * x + b * x + c === 0);
// marks earned = number of marks listed
const earned = (marks) => marks.length;

const CASES = [
  { raw: 'Solve {m:2*x+3=11}. Give', key: range(-20, 20).filter((x) => 2 * x + 3 === 11)[0], slips: [8] },
  { raw: 'What is the larger root of {m:x^2-5*x+6=0}', key: Math.max(...roots(-5, 6)), slips: [2] },
  { raw: 'A student uses a correct method, gets the first value right, gets the second value wrong, and states the required fact', key: earned(['M1', 'A1', 'B1']), slips: [4] },
  { raw: 'A student uses a correct first method, makes an arithmetic slip', key: earned(['M1', 'M1']), slips: [4] },
  { raw: 'first method is wrong, but the first value happens to be right', key: earned(['M1', 'A1', 'B1']), slips: [5, 4] },
  { raw: 'defines the symbols, but ends with the bare number', key: earned(['M1', 'A1', 'C1']), slips: [4] },
  { raw: 'The roots of {m:x^2-x-12=0} are real', key: Math.max(...roots(-1, -12)) - Math.min(...roots(-1, -12)), slips: [Math.max(...roots(-1, -12)), sum(roots(-1, -12))] },
  { raw: 'Solve {m:2^x=32}, then find {m:x+3}', key: range(0, 10).filter((x) => 2 ** x === 32)[0] + 3, slips: [5, 32] },
  { raw: 'What is the square of the smaller root', key: Math.min(...[2, 7]) ** 2, slips: [2, 49] },
  { raw: 'How many positive integers {m:n} satisfy {m:3*n-7<20}', key: range(1, 100).filter((n) => 3 * n - 7 < 20).length, slips: [9] },
  { raw: 'Solve {m:sqrt(x+6)=x}. What is the sum', key: realSum(1, 6, 0), slips: [sum(squaredSolutions(1, 6, 0))] },
  { raw: 'Solve {m:sqrt(2*x+8)=x}. What is the value', key: realOnly(2, 8, 0), slips: [sum(squaredSolutions(2, 8, 0))] },
  { raw: 'How many solutions does {m:frac(x^2-9, x-3)=0}', key: range(-30, 30).filter((x) => x !== 3 && (x * x - 9) === 0).length, slips: [2] },
  { raw: 'Solve {m:sqrt(x+2)=x-4}. What is the value', key: realOnly(1, 2, -4), slips: [sum(squaredSolutions(1, 2, -4)), Math.min(...squaredSolutions(1, 2, -4))] },
  { raw: 'Your answer has a correct method, the first value right, the second value missing', key: earned(['M1', 'A1', 'C1']), slips: [5, 4] },
  { raw: 'A student earns the B1, uses a correct method', key: earned(['B1', 'M1', 'A1', 'C1']), slips: [5, 3] },
  { raw: 'Solve {m:sqrt(x+12)=x}. What is the value', key: realOnly(1, 12, 0), slips: [sum(squaredSolutions(1, 12, 0))] },
  { raw: 'What is their product minus their sum', key: (() => { const r = roots(-8, 12); return r[0] * r[1] - sum(r); })(), slips: [12, 8] },
  { raw: 'gets both values right, and leaves out the B1 statement', key: earned(['M1', 'A1', 'A1']), slips: [4] },
  { raw: 'Solve {m:sqrt(3*x+4)=x}. What is the value', key: realOnly(3, 4, 0), slips: [sum(squaredSolutions(3, 4, 0))] },
  { raw: 'What is the larger root minus the smaller root', key: Math.max(...roots(-10, 16)) - Math.min(...roots(-10, 16)), slips: [Math.max(...roots(-10, 16)), sum(roots(-10, 16))] },
  { raw: 'then uses a wrong second method', key: earned(['M1', 'A1']), slips: [4, 3] },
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
  assert.match(SOURCE, /data-checklist="step-writing-answers"/);
  assert.match(SOURCE, /\{unlocks\}/);
  assert.deepEqual([...SOURCE.matchAll(/<h2>(\d+)\. ([^<]+)<\/h2>/g)].map((m) => Number(m[1])), [1, 2, 3]);
  assert.equal(/\b(just|simply|easy|easily|obviously|clearly)\b/i.test(plain(SOURCE)), false, 'a banned word');
  assert.equal(/https?:\/\//.test(SOURCE), false, 'no external link');
});


test('the worked examples, faded examples and explanations say what is true', () => {
  // lesson 1
  assert.deepEqual(roots(-5, 6), [2, 3]);
  assert.equal(earned(['M1', 'A1']), 2);
  assert.equal(earned(['M1', 'A1', 'A1']), 3);
  // lesson 2: the combination of roots
  assert.deepEqual(roots(-7, 10), [2, 5]);
  assert.equal(2 ** 2 + 5 ** 2, 29);
  assert.equal(2 + 5, 7);
  assert.equal(range(-20, 20).filter((n) => n * n < 30).length, 11);
  assert.equal(2 * 5 + 1, 11);
  // lesson 3: false roots
  assert.deepEqual(squaredSolutions(1, 2, 0), [-1, 2]);
  assert.deepEqual(sqrtSolutions(1, 2, 0), [2]);
  assert.deepEqual(squaredSolutions(2, 3, 0), [-1, 3]);
  assert.deepEqual(sqrtSolutions(2, 3, 0), [3]);
  assert.deepEqual(squaredSolutions(1, 6, 0), [-2, 3]);
  assert.deepEqual(range(-30, 30).filter((x) => x !== 2 && x * x - 4 === 0), [-2]);
  // exam: x = -1 fails sqrt(3x+4) = x
  assert.equal(Math.sqrt(3 * -1 + 4), 1);
  assert.deepEqual(roots(-3, -4), [-1, 4]);
  assert.deepEqual(roots(-9, 14), [2, 7]);
  assert.deepEqual(roots(-10, 16), [2, 8]);
  assert.deepEqual(roots(-6, 8), [2, 4]);
  assert.deepEqual(squaredSolutions(2, 15, 0), [-3, 5]);
  assert.deepEqual(sqrtSolutions(2, 15, 0), [5]);
  assert.deepEqual(roots(-8, 12), [2, 6]);
});

test('the faded blanks are the values worked out here', () => {
  const faded = SOURCE.split('<div class="worked faded">').slice(1).map((block) => [...block.slice(0, block.indexOf('</details>')).matchAll(/class="blank" data-answers="([^"]*)"/g)].map((m) => Number(m[1])));
  assert.deepEqual(faded, [
    [1, earned(['M1', 'A1'])],
    [range(-20, 20).filter((x) => 3 * x - 2 === 13)[0], 2 * 5 + 1],
    [Math.sqrt(9), sqrtSolutions(2, 3, 0).length],
  ]);
});
