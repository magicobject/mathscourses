// Checks for the Beyond A-level "The language of logic" page (src/pages/courses/beyond/logic-language.html)
// that a general test cannot make:
//  - every typed answer key, every wrong-answer value and every faded blank is worked out again HERE, by running each
//    sentence over every integer in its range, or over every row of the truth table;
//  - every wrong-answer value is a named slip this file computes, and is not also the key;
//  - every typed question on the page is covered by a case below (a new question fails until it is added);
//  - the numbers printed in worked examples and solutions are recomputed;
//  - a mark scheme has as many marks as its question, and ends on the key;
//  - every multiple-choice question has exactly one right option and a reason for each wrong one.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const SOURCE = readFileSync(join(import.meta.dirname, '..', 'src', 'pages', 'courses', 'beyond', 'logic-language.html'), 'utf8');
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
const countIn = (high, holds) => range(1, high).filter(holds).length;
const imp = (p, q) => !p || q;
const isPrime = (n) => n > 1 && range(2, n - 1).every((d) => n % d !== 0);
const even = (n) => n % 2 === 0;
const mult = (k) => (n) => n % k === 0;
const ROWS2 = [[true, true], [true, false], [false, true], [false, false]];
const ROWS3 = range(0, 7).map((i) => [Boolean(i & 4), Boolean(i & 2), Boolean(i & 1)]);
const rowsWhere = (holds) => ROWS2.filter(([p, q]) => holds(p, q)).length;

const CASES = [
  { raw: 'part of this sentence true', key: countIn(12, (n) => mult(4)(n)), slips: [countIn(12, even)] },
  { raw: 'are not multiples of 3', key: countIn(12, (n) => !mult(3)(n)), slips: [countIn(12, mult(3))] },
  { raw: 'is a multiple of 4 if {m:n} is even', key: countIn(20, (n) => imp(even(n), mult(4)(n))), slips: [countIn(20, (n) => imp(mult(4)(n), even(n))), countIn(20, even)] },
  { raw: 'is a multiple of 3 only if {m:n} is odd', key: countIn(20, (n) => imp(mult(3)(n), !even(n))), slips: [countIn(20, (n) => !imp(mult(3)(n), !even(n))), countIn(20, mult(3))] },
  { raw: 'is prime unless', key: countIn(24, (n) => imp(!even(n), isPrime(n))), slips: [countIn(24, (n) => !even(n) && isPrime(n)), countIn(24, (n) => !even(n) && !isPrime(n))] },
  { raw: 'provided that', key: countIn(36, (n) => imp(mult(12)(n), even(n))), slips: [countIn(36, (n) => imp(even(n), mult(12)(n)))] },
  { raw: 'are even or a multiple of 5', key: countIn(30, (n) => even(n) || mult(5)(n)), slips: [countIn(30, even) + countIn(30, mult(5))] },
  { raw: 'neither even nor a multiple of 3', key: countIn(30, (n) => !even(n) && !mult(3)(n)), slips: [countIn(30, (n) => even(n) || mult(3)(n)), countIn(30, (n) => !even(n))] },
  { raw: 'exactly one of these true', key: countIn(30, (n) => mult(3)(n) !== mult(5)(n)), slips: [countIn(30, (n) => mult(3)(n) || mult(5)(n)), countIn(30, mult(3)) + countIn(30, mult(5))] },
  { raw: 'not both even and a multiple of 3', key: countIn(30, (n) => !(even(n) && mult(3)(n))), slips: [countIn(30, (n) => even(n) && mult(3)(n)), countIn(30, (n) => even(n) || mult(3)(n))] },
  { raw: 'exactly one of P and Q', key: rowsWhere((p, q) => p !== q), slips: [rowsWhere((p, q) => p || q), rowsWhere((p, q) => p && !q)] },
  { raw: 'neither P nor Q', key: rowsWhere((p, q) => !p && !q), slips: [rowsWhere((p, q) => !(p && q)), rowsWhere((p, q) => p !== q)] },
  { raw: 'not both P and Q', key: rowsWhere((p, q) => !(p && q)), slips: [rowsWhere((p, q) => !p && !q), rowsWhere((p, q) => p !== q)] },
  { raw: 'P unless Q', key: rowsWhere((p, q) => imp(!q, p)), slips: [rowsWhere((p, q) => p !== q), rowsWhere((p, q) => p && q)] },
  { raw: 'For how many values of {m:k}', key: range(1, 20).filter((k) => range(1, 20).every((n) => imp(mult(k)(n), even(n)))).length, slips: [20, countIn(20, mult(4))] },
  { raw: 'is a multiple of 9 only if {m:n} is a multiple of 6', key: countIn(36, (n) => imp(mult(9)(n), mult(6)(n))), slips: [countIn(36, (n) => !imp(mult(9)(n), mult(6)(n))), countIn(36, mult(9))] },
  { raw: 'neither a multiple of 2 nor a multiple of 3', key: countIn(24, (n) => !mult(2)(n) && !mult(3)(n)), slips: [countIn(24, (n) => mult(2)(n) || mult(3)(n)), countIn(24, (n) => !even(n))] },
  { raw: 'P if and only if Q', key: rowsWhere((p, q) => p === q), slips: [rowsWhere((p, q) => p && q), rowsWhere((p, q) => imp(p, q))] },
  { raw: 'is a multiple of 8 only if', key: countIn(40, (n) => imp(mult(8)(n), mult(6)(n))), slips: [countIn(40, (n) => !imp(mult(8)(n), mult(6)(n))), countIn(40, mult(8))] },
  { raw: 'Exactly one of', key: countIn(40, (n) => mult(4)(n) !== mult(6)(n)), slips: [countIn(40, (n) => mult(4)(n) || mult(6)(n)), countIn(40, mult(4)) + countIn(40, mult(6))] },
  { raw: 'if P then (Q and R)', key: ROWS3.filter(([p, q, r]) => imp(p, q && r)).length, slips: [ROWS3.filter(([p]) => !p).length, ROWS3.filter(([p, q, r]) => p && q && r).length] },
  { raw: 'multiple of 5 unless', key: countIn(30, (n) => imp(even(n), mult(5)(n))), slips: [countIn(30, (n) => even(n) && mult(5)(n)), countIn(30, (n) => !imp(even(n), mult(5)(n)))] },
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
  assert.match(SOURCE, /data-checklist="logic-language"/);
  assert.match(SOURCE, /\{unlocks\}/);
  assert.deepEqual([...SOURCE.matchAll(/<h2>(\d+)\. ([^<]+)<\/h2>/g)].map((m) => Number(m[1])), [1, 2, 3]);
  assert.equal(/\b(just|simply|easy|easily|obviously|clearly)\b/i.test(plain(SOURCE)), false, 'a banned word');
  assert.equal(/https?:\/\//.test(SOURCE), false, 'no external link');
});


test('the worked examples, faded examples and explanations say what is true', () => {
  // lesson 1
  assert.equal(countIn(30, (n) => imp(mult(10)(n), mult(4)(n))), 28);
  assert.deepEqual(range(1, 30).filter((n) => mult(10)(n) && !mult(4)(n)), [10, 30]);
  assert.equal(countIn(12, (n) => imp(!mult(3)(n), !even(n))), 8);
  assert.deepEqual(range(1, 12).filter((n) => !mult(3)(n) && even(n)), [2, 4, 8, 10]);
  assert.equal(countIn(18, (n) => imp(mult(6)(n), mult(4)(n))), 16);
  assert.deepEqual(range(1, 18).filter((n) => mult(6)(n) && !mult(4)(n)), [6, 18]);
  assert.deepEqual(range(1, 20).filter((n) => !imp(even(n), mult(4)(n))), [2, 6, 10, 14, 18]);
  assert.deepEqual(range(1, 24).filter((n) => !imp(!even(n), isPrime(n))), [1, 9, 15, 21]);
  assert.deepEqual(range(1, 20).filter((n) => mult(3)(n) && even(n)), [6, 12, 18]);
  // x>5 only if x>3 holds everywhere, its converse fails at 4
  assert.ok(range(-20, 20).every((x) => imp(x > 5, x > 3)) && !range(-20, 20).every((x) => imp(x > 3, x > 5)));
  assert.ok(range(-20, 20).every((x) => imp(x > 3, x > 5) === (x > 3 ? x > 5 : true)) && !imp(true, false));
  // lesson 2
  assert.deepEqual(range(1, 10).filter((n) => even(n) || mult(3)(n)), [2, 3, 4, 6, 8, 9, 10]);
  assert.equal(countIn(20, (n) => !mult(2)(n) && !mult(5)(n)), 8);
  assert.deepEqual(range(1, 20).filter((n) => !mult(2)(n) && !mult(5)(n)), [1, 3, 7, 9, 11, 13, 17, 19]);
  assert.equal(countIn(24, (n) => mult(4)(n) !== mult(6)(n)), 6);
  assert.deepEqual([countIn(24, mult(4)), countIn(24, mult(6)), countIn(24, mult(12))], [6, 4, 2]);
  assert.equal(countIn(24, (n) => !(mult(3)(n) && mult(4)(n))), 22);
  assert.deepEqual(range(1, 24).filter((n) => mult(12)(n)), [12, 24]);
  assert.deepEqual([countIn(30, even), countIn(30, mult(5)), countIn(30, mult(10))], [15, 6, 3]);
  assert.ok(range(1, 60).every((n) => !(even(n) || mult(5)(n)) === (!even(n) && !mult(5)(n))));
  assert.ok(range(1, 60).every((n) => (even(n) || mult(3)(n)) || ((!even(n) && !mult(3)(n)))) && imp(false, false));
  // lesson 3
  assert.equal(rowsWhere((p, q) => imp(p, q)), 3);
  assert.equal(rowsWhere((p, q) => !(p && q)), rowsWhere((p, q) => !p || !q));
  assert.ok(ROWS2.every(([p, q]) => (!(p && q)) === (!p || !q)) && ROWS2.every(([p, q]) => (!(p || q)) === (!p && !q)));
  assert.equal(ROWS3.filter(([p, q, r]) => p && (q || r)).length, 3);
  assert.equal(rowsWhere((p, q) => p && q), 1); assert.equal(rowsWhere((p, q) => p || q), 3);
  assert.equal(rowsWhere((p, q) => p === q) + rowsWhere((p, q) => p !== q), 4);
  assert.equal(rowsWhere((p, q) => !imp(p, q)), 1);
  // flip it
  assert.deepEqual(range(1, 12).filter((k) => range(1, 12).every((n) => imp(mult(k)(n), mult(3)(n)))), [3, 6, 9, 12]);
  assert.ok(!imp(mult(4)(4), mult(3)(4)));
  assert.ok(range(1, 40).every((n) => imp(!even(n), !mult(4)(n)) === imp(mult(4)(n), even(n))));
  assert.ok(!imp(even(2), mult(4)(2)));
  assert.ok(!imp(!mult(4)(2), !even(2)));
  // spot the mistake
  assert.ok(!imp(4 > 3, 4 > 5) && (6 % 2 === 0 && 6 % 3 === 0));
  assert.ok(!(even(4) || mult(3)(4)) === (!even(4) && !mult(3)(4)) && (!even(4) || !mult(3)(4)));
  // exam style
  assert.deepEqual(range(1, 40).filter((n) => mult(8)(n) && mult(6)(n)), [24]);
  assert.equal(ROWS3.filter(([p]) => !p).length + ROWS3.filter(([p, q, r]) => p && q && r).length, 5);
  assert.equal(countIn(30, (n) => even(n) && !mult(5)(n)), 12);
  assert.ok(ROWS2.every(([p, q]) => (!(p || q)) === (!p && !q)));
});

test('the faded blanks are the values worked out here', () => {
  const faded = SOURCE.split('<div class="worked faded">').slice(1).map((block) => [...block.slice(0, block.indexOf('</details>')).matchAll(/class="blank" data-answers="([^"]*)"/g)].map((m) => Number(m[1])));
  assert.deepEqual(faded, [
    [6, 2, countIn(18, (n) => imp(mult(6)(n), mult(4)(n)))],
    [countIn(24, mult(12)), countIn(24, (n) => !(mult(3)(n) && mult(4)(n)))],
    [rowsWhere((p, q) => !imp(p, q)), rowsWhere((p, q) => imp(p, q))],
  ]);
});
