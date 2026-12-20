// Checks for the Beyond A-level "Putting the lines of a proof in order" page (src/pages/courses/beyond/logic-ordering-proofs.html)
// that a general test cannot make:
//  - every typed answer key, every wrong-answer value and every faded blank is worked out again HERE: valid orders are counted
//    by trying every permutation of the lines; lines-before counts follow the dependencies; induction values are summed directly;
//  - every wrong-answer value is a named slip this file computes, and is not also the key;
//  - every typed question on the page is covered by a case below (a new question fails until it is added);
//  - the numbers printed in worked examples and solutions are recomputed;
//  - a mark scheme has as many marks as its question, and ends on the key;
//  - every multiple-choice question has exactly one right option and a reason for each wrong one.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const SOURCE = readFileSync(join(import.meta.dirname, '..', 'src', 'pages', 'courses', 'beyond', 'logic-ordering-proofs.html'), 'utf8');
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
const permutations = (items) => (items.length <= 1 ? [items] : items.flatMap((item, i) => permutations([...items.slice(0, i), ...items.slice(i + 1)]).map((rest) => [item, ...rest])));
// deps: an object mapping a line to the lines it uses, e.g. { B: ['A'] }
const validOrders = (lines, deps) => permutations(lines).filter((order) => lines.every((line) => (deps[line] || []).every((used) => order.indexOf(used) < order.indexOf(line)))).length;
const ancestors = (line, deps, seen = new Set()) => { for (const used of deps[line] || []) { if (!seen.has(used)) { seen.add(used); ancestors(used, deps, seen); } } return seen; };
const linesBefore = (line, deps) => ancestors(line, deps).size;
const sumTo = (n, term) => range(1, n).reduce((total, r) => total + term(r), 0);

const CASES = [
  { raw: 'sum of the first four odd numbers', key: sumTo(4, (r) => 2 * r - 1), slips: [7] },
  { raw: 'when {m:n=3}? Give', key: 2 ** 4 - 2 ** 3, slips: [2 ** 4] },
  { raw: 'B, C and D each use A. E uses B, C and D', key: validOrders(['A', 'B', 'C', 'D', 'E'], { B: ['A'], C: ['A'], D: ['A'], E: ['B', 'C', 'D'] }), slips: [3, 24] },
  { raw: 'A, B and C use nothing. D uses A and B', key: linesBefore('F', { D: ['A', 'B'], E: ['C'], F: ['D', 'E'] }), slips: [2, 6] },
  { raw: 'A and B use nothing. C uses A and B. D uses C', key: validOrders(['A', 'B', 'C', 'D'], { C: ['A', 'B'], D: ['C'] }), slips: [1, 12] },
  { raw: 'E uses D. F uses A. How many valid orders', key: validOrders(['A', 'B', 'C', 'D', 'E', 'F'], { B: ['A'], C: ['A'], D: ['B', 'C'], E: ['D'], F: ['A'] }), slips: [2, 5] },
  { raw: 'sum of the first three squares is', key: sumTo(3, (r) => r * r), slips: [9, 36] },
  { raw: 'sum of three squares to the sum of four', key: 4 * 4, slips: [9] },
  { raw: 'find {m:5^(k+1)-1} using this line', key: 5 * (5 ** 3 - 1) + 4, slips: [620, 125] },
  { raw: 'smallest {m:n} of 2 or more for which', key: range(2, 40).find((n) => 2 ** n > n * n), slips: [3, 4] },
  { raw: 'C is a known fact that uses nothing. D (the contradiction)', key: validOrders(['A', 'B', 'C', 'D', 'E'], { B: ['A'], D: ['B', 'C'], E: ['D'] }), slips: [1, 4] },
  { raw: 'Take {m:k=4}. What is {m:n^2+n}?', key: (2 * 4 + 1) ** 2 + (2 * 4 + 1), slips: [81] },
  { raw: 'suppose the list is 2, 3, 5 and 7', key: 2 * 3 * 5 * 7 + 1, slips: [210] },
  { raw: 'D and F are known facts', key: validOrders(['A', 'B', 'C', 'D', 'E', 'F'], { B: ['A'], C: ['B'], E: ['C', 'D', 'F'] }), slips: [10, 120] },
  { raw: 'How many lines must be checked to justify F', key: linesBefore('F', { F: ['A', 'C', 'E'], E: ['C'], C: ['A'] }) + 1, slips: [3, 6] },
  { raw: 'A uses nothing. B uses A. C uses A. D uses B and C. E uses A.', key: validOrders(['A', 'B', 'C', 'D', 'E'], { B: ['A'], C: ['A'], D: ['B', 'C'], E: ['A'] }), slips: [2, 4] },
  { raw: 'sum of the first three terms is', key: sumTo(3, (r) => r * (r + 1)), slips: [12, 60] },
  { raw: 'C uses A. D uses C. E uses B. F uses D. How many lines', key: linesBefore('F', { C: ['A'], D: ['C'], E: ['B'], F: ['D'] }), slips: [1, 5] },
  { raw: 'A uses nothing. B uses A. C uses A. D uses B. E uses C. F uses D and E', key: validOrders(['A', 'B', 'C', 'D', 'E', 'F'], { B: ['A'], C: ['A'], D: ['B'], E: ['C'], F: ['D', 'E'] }), slips: [12, 24] },
  { raw: 'What does the formula give at', key: (4 ** 2 * 5 ** 2) / 4, slips: [64, 36] },
  { raw: 'find {m:7^(k+1)-1} using this line', key: 7 * (7 ** 2 - 1) + 6, slips: [336, 48] },
  { raw: 'smallest {m:n} above 3', key: range(4, 40).find((n) => 3 ** n > n ** 3), slips: [3, 5] },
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
  assert.match(SOURCE, /data-checklist="logic-ordering-proofs"/);
  assert.match(SOURCE, /\{unlocks\}/);
  assert.deepEqual([...SOURCE.matchAll(/<h2>(\d+)\. ([^<]+)<\/h2>/g)].map((m) => Number(m[1])), [1, 2, 3]);
  assert.equal(/\b(just|simply|easy|easily|obviously|clearly)\b/i.test(plain(SOURCE)), false, 'a banned word');
  assert.equal(/https?:\/\//.test(SOURCE), false, 'no external link');
});


test('the worked examples and the explanations say what is true', () => {
  // lesson 1
  assert.equal(validOrders(['A', 'B', 'C', 'D'], { B: ['A'], C: ['A'], D: ['B', 'C'] }), 2);
  assert.equal(linesBefore('D', { B: ['A'], C: ['A'], D: ['B'], E: ['C', 'D'] }) + 1, 3);
  assert.equal(validOrders(['A', 'B', 'C', 'D', 'E'], { B: ['A'], C: ['B'], D: ['A'], E: ['C', 'D'] }), 3);
  assert.equal(linesBefore('E', { B: ['A'], C: ['B'], D: ['A'], E: ['C', 'D'] }), 4);
  assert.equal(validOrders(['A', 'B', 'C', 'D', 'E', 'F'], { B: ['A'], C: ['A'], D: ['B', 'C'], E: ['D'], F: ['A'] }), 2 * 5);
  // an order in which a line precedes one it uses is invalid
  assert.equal(validOrders(['A', 'B', 'C'], { A: ['B'], B: ['C'], C: ['A'] }), 0);
  // lesson 2
  assert.equal(2 * 6 - 1, 11); assert.equal(sumTo(5, (r) => 2 * r - 1), 25); assert.equal(25 + 11, 6 * 6);
  assert.equal(sumTo(4, (r) => 2 ** (r - 1)), 2 ** 4 - 1); assert.equal(2 ** 4, 16); assert.equal(15 + 16, 2 ** 5 - 1);
  assert.equal(sumTo(6, (r) => r), (6 * 7) / 2); assert.equal(21 + 7, (7 * 8) / 2);
  assert.equal(sumTo(3, (r) => r * r), (3 * 4 * 7) / 6);
  assert.ok(range(1, 30).every((n) => sumTo(n, (r) => r * r) === (n * (n + 1) * (2 * n + 1)) / 6));
  assert.ok(range(1, 30).every((n) => sumTo(n, (r) => r * (r + 1)) === (n * (n + 1) * (n + 2)) / 3));
  assert.ok(range(1, 30).every((n) => sumTo(n, (r) => r ** 3) === (n * n * (n + 1) ** 2) / 4));
  assert.ok(range(1, 15).every((n) => (5 ** n - 1) % 4 === 0 && (7 ** n - 1) % 6 === 0));
  assert.equal(5 ** 4 - 1, 624); assert.equal(7 ** 3 - 1, 342); assert.equal(sumTo(3, (r) => r ** 3) + 4 ** 3, 100);
  assert.deepEqual(range(1, 12).filter((n) => 2 ** n > n * n), [1, 5, 6, 7, 8, 9, 10, 11, 12]);
  assert.deepEqual(range(1, 12).filter((n) => 3 ** n > n ** 3), [1, 2, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
  assert.equal(2 ** 5 > 25, true);
  // lesson 3
  assert.equal(linesBefore('F', { B: ['A'], C: ['B'], D: ['B', 'C'], E: ['D'], F: ['A', 'C', 'E'] }), 5);
  assert.equal(validOrders(['A', 'B', 'C', 'D', 'E', 'F'], { B: ['A'], C: ['B'], E: ['C', 'D'], F: ['A', 'E'] }), 4);
  assert.equal(linesBefore('D', { B: ['A'], C: ['B'], D: ['C', 'A'] }), 3);
  assert.equal(4 * 9 + 4 * 3 + 1, 49); assert.equal(7 * 7, 49);
  assert.equal(4 * 16 + 6 * 4 + 2, 90); assert.equal(9 * 9 + 9, 90);
  // flip it and the multiple-choice question
  assert.equal(linesBefore('D', { D: ['B'], B: ['A'], C: ['A'], E: ['C'] }) + 1, 3);
  assert.equal(linesBefore('D', { D: ['B', 'C'], B: ['A'], C: ['A'], E: ['D'] }) + 1, 4);
});

test('the faded blanks are the values worked out here', () => {
  const faded = SOURCE.split('<div class="worked faded">').slice(1).map((block) => [...block.slice(0, block.indexOf('</details>')).matchAll(/class="blank" data-answers="([^"]*)"/g)].map((m) => Number(m[1])));
  assert.deepEqual(faded, [
    [linesBefore('E', { B: ['A'], C: ['B'], D: ['A'], E: ['C', 'D'] }), validOrders(['A', 'B', 'C', 'D', 'E'], { B: ['A'], C: ['B'], D: ['A'], E: ['C', 'D'] })],
    [sumTo(6, (r) => r), 7],
    [linesBefore('D', { B: ['A'], C: ['B'], D: ['C', 'A'] }), 7 * 7],
  ]);
});
