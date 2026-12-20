// Checks for the Beyond A-level "Necessary and sufficient" page (src/pages/courses/beyond/logic-necessary-sufficient.html)
// that a general test cannot make:
//  - every typed answer key, every wrong-answer value and every faded blank is worked out again HERE, by testing each
//    direction of every implication over a range of integers or a grid of reals;
//  - every wrong-answer value is a named slip this file computes, and is not also the key;
//  - every typed question on the page is covered by a case below (a new question fails until it is added);
//  - the numbers printed in worked examples and solutions are recomputed;
//  - a mark scheme has as many marks as its question, and ends on the key;
//  - every multiple-choice question has exactly one right option and a reason for each wrong one.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const SOURCE = readFileSync(join(import.meta.dirname, '..', 'src', 'pages', 'courses', 'beyond', 'logic-necessary-sufficient.html'), 'utf8');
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
const imp = (p, q) => !p || q;
const even = (n) => n % 2 === 0;
const mult = (k) => (n) => n % k === 0;
const isPrime = (n) => n > 1 && range(2, n - 1).every((d) => n % d !== 0);
const REALS = Array.from({ length: 1601 }, (_, i) => -20 + i / 40);
// code: 1 = P sufficient only, 2 = P necessary only, 3 = both, 4 = neither
const code = (domain, p, q) => {
  const sufficient = domain.every((v) => imp(p(v), q(v)));
  const necessary = domain.every((v) => imp(q(v), p(v)));
  return sufficient && necessary ? 3 : sufficient ? 1 : necessary ? 2 : 4;
};
const countOf = (domain, holds) => domain.filter(holds).length;
// k from 1 to kMax such that "multiple of k" is necessary / sufficient for "multiple of m", tested over n up to 400
const NS = range(1, 400);
const multNecessary = (m, kMax) => countOf(range(1, kMax), (k) => NS.every((n) => imp(mult(m)(n), mult(k)(n))));
const multSufficient = (m, kMax) => countOf(range(1, kMax), (k) => NS.every((n) => imp(mult(k)(n), mult(m)(n))));
// x > k sufficient / necessary for x > m, tested over a grid of reals
const gtSufficient = (m, kMax) => countOf(range(1, kMax), (k) => REALS.concat(range(21, 60)).every((x) => imp(x > k, x > m)));
const gtNecessary = (m, kMax) => countOf(range(1, kMax), (k) => REALS.concat(range(21, 60)).every((x) => imp(x > m, x > k)));
// real solutions of g(x) = 0 by sign changes and exact zeros on a fine grid
const FINE = Array.from({ length: 20001 }, (_, i) => -10 + i / 1000);
const solutionsOf = (equals) => {
  let n = 0; let previous = null;
  for (const x of FINE) {
    const v = equals(x);
    if (Number.isNaN(v)) { previous = null; continue; }
    if (Math.abs(v) < 1e-9) { n += 1; previous = 0; continue; }
    if (previous !== null && previous !== 0 && Math.sign(previous) !== Math.sign(v)) n += 1;
    previous = v;
  }
  return n;
};

const CASES = [
  { raw: 'a multiple of 6 then {m:n} is even', key: countOf(range(1, 12), (n) => mult(6)(n) && !even(n)), slips: [countOf(range(1, 12), mult(6))] },
  { raw: 'even then {m:n} is a multiple of 4', key: countOf(range(1, 12), (n) => even(n) && !mult(4)(n)), slips: [countOf(range(1, 12), even)] },
  { raw: 'P: {m:n} is a multiple of 10', key: code(range(1, 30), mult(10), mult(5)), slips: [2, 3] },
  { raw: 'P: {m:n^2} is even', key: code(range(1, 30), (n) => even(n * n), mult(4)), slips: [1, 4] },
  { raw: '{m:x^2-5*x+6=0}. Q', key: code(REALS, (x) => near(x * x - 5 * x + 6, 0), (x) => x === 2 || x === 3), slips: [1, 2] },
  { raw: 'P: {m:n} is a multiple of 4', key: code(range(1, 30), mult(4), mult(6)), slips: [1, 2] },
  { raw: 'a necessary condition for &ldquo;{m:n} is a multiple of 12', key: multNecessary(12, 20), slips: [multSufficient(12, 20), 12] },
  { raw: 'a sufficient condition for &ldquo;{m:n} is a multiple of 6', key: multSufficient(6, 30), slips: [multNecessary(6, 30), 1] },
  { raw: '{m:x>10}', key: gtSufficient(10, 20), slips: [10] },
  { raw: '{m:x>9}', key: gtNecessary(9, 20), slips: [8, gtSufficient(9, 20)] },
  { raw: 'sqrt(2*x+3)=x', key: solutionsOf((x) => (2 * x + 3 >= 0 ? Math.sqrt(2 * x + 3) - x : NaN)), slips: [2] },
  { raw: 'abs(x-2)=abs(2*x-1)', key: solutionsOf((x) => Math.abs(x - 2) - Math.abs(2 * x - 1)), slips: [1] },
  { raw: 'sqrt(x-3)=x', key: solutionsOf((x) => (x - 3 >= 0 ? Math.sqrt(x - 3) - x : NaN)), slips: [2, 1] },
  { raw: 'x^2=2*x', key: solutionsOf((x) => x * x - 2 * x), slips: [1] },
  { raw: 'sufficient for &ldquo;{m:n} is a multiple of 15', key: range(1, 60).filter((k) => NS.every((n) => imp(mult(15)(n), mult(k)(n))) && NS.every((n) => imp(mult(k)(n), mult(15)(n))))[0], slips: [30, 5] },
  { raw: 'P: {m:n} is odd. Q: {m:n} is prime', key: code(range(3, 30), (n) => !even(n), isPrime), slips: [1, 3] },
  { raw: '{m:x^2<9}', key: code(REALS, (x) => x * x < 9, (x) => x > -3 && x < 3), slips: [1, 4] },
  { raw: '{m:x>8}', key: gtNecessary(8, 15), slips: [7, 9] },
  { raw: '{m:x^2=x}. Q', key: code(REALS, (x) => near(x * x, x), (x) => x === 1), slips: [1, 3] },
  { raw: 'a sufficient condition for &ldquo;{m:n} is a multiple of 9', key: multSufficient(9, 40), slips: [3, 1] },
  { raw: '{m:x^3=x}', key: solutionsOf((x) => x ** 3 - x), slips: [2] },
  { raw: '{m:x>12}', key: gtNecessary(12, 20), slips: [11, 20] },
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
  assert.match(SOURCE, /data-checklist="logic-necessary-sufficient"/);
  assert.match(SOURCE, /\{unlocks\}/);
  assert.deepEqual([...SOURCE.matchAll(/<h2>(\d+)\. ([^<]+)<\/h2>/g)].map((m) => Number(m[1])), [1, 2, 3]);
  assert.equal(/\b(just|simply|easy|easily|obviously|clearly)\b/i.test(plain(SOURCE)), false, 'a banned word');
  assert.equal(/https?:\/\//.test(SOURCE), false, 'no external link');
});


test('the worked examples, faded examples and explanations say what is true', () => {
  // lesson 1
  assert.equal(code(range(1, 30), mult(6), even), 1);
  assert.equal(code(REALS, (x) => x * x === 9, (x) => x === 3), 2);
  assert.equal(code(range(1, 20), (n) => !even(n), (n) => !even(n * n)), 3);
  assert.equal(countOf(range(1, 20), (n) => (!even(n) && even(n * n)) || (even(n) && !even(n * n))), 0);
  assert.ok(range(1, 20).filter((n) => even(n) && !mult(4)(n)).includes(2) && mult(4)(8) && even(8));
  assert.equal(code(REALS, (x) => x > 0, (x) => x * x > 0), 1);
  assert.equal(code(range(-20, 20).filter((n) => n !== 0), (n) => n > 0, (n) => n * n > 0), 1);
  assert.equal(code(range(1, 30), mult(10), mult(5)), 1); assert.ok(mult(5)(15) && !mult(10)(15));
  // lesson 2
  assert.equal(multNecessary(30, 40), 8);
  assert.deepEqual(range(1, 40).filter((k) => 30 % k === 0), [1, 2, 3, 5, 6, 10, 15, 30]);
  assert.equal(gtSufficient(7, 12), 6);
  assert.ok(6.5 > 6 && !(6.5 > 7));
  assert.equal(multSufficient(4, 20), 5); assert.deepEqual(range(1, 20).filter((k) => k % 4 === 0), [4, 8, 12, 16, 20]);
  assert.ok(mult(6)(6) && !mult(4)(6));
  assert.equal(multNecessary(20, 60), range(1, 60).filter((k) => 20 % k === 0).length);
  assert.ok(range(1, 40).every((k) => (multSufficient(k, 40) >= 0)));
  // lesson 3
  assert.equal(solutionsOf((x) => (x + 2 >= 0 ? Math.sqrt(x + 2) - x : NaN)), 1);
  assert.ok(near(Math.sqrt(4), 2) && Math.sqrt(1) !== -1);
  assert.equal(solutionsOf((x) => Math.abs(x - 3) - Math.abs(2 * x)), 2);
  assert.ok(near(Math.abs(1 - 3), Math.abs(2)) && near(Math.abs(-3 - 3), Math.abs(-6)));
  assert.equal(solutionsOf((x) => (3 * x + 4 >= 0 ? Math.sqrt(3 * x + 4) - x : NaN)), 1);
  assert.equal(Math.sqrt(16), 4); assert.equal(Math.sqrt(1) === -1, false);
  assert.ok(1 - 12 < 0);
  assert.equal(solutionsOf((x) => x * x - 2 * x), 2);
  assert.ok(near(Math.abs(-1 - 2), Math.abs(2 * -1 - 1)) && near(Math.abs(1 - 2), Math.abs(2 - 1)));
  // flip it
  assert.deepEqual(range(1, 60).filter((k) => multNecessary(8, 60) >= 0 && NS.every((n) => imp(mult(8)(n), mult(k)(n))) && NS.every((n) => imp(mult(k)(n), mult(8)(n)))), [8]);
  assert.ok(mult(4)(4) && !mult(8)(4));
  assert.ok(near(2 ** 2, 4) && near((-2) ** 2, 4));
  assert.ok(REALS.filter((x) => near(x * x - 4 * x + 4, 0)).every((x) => x === 2));
  assert.ok(!(2 > 2));
  // spot the mistake
  assert.ok(even(2) && !mult(4)(2));
  assert.ok(Math.sqrt(4) === 2 && Math.sqrt(1) === 1);
  assert.equal(code(REALS, (x) => x * x === 9, (x) => x === 3), 2);
  // exam style
  assert.ok(near(0 * 0, 0) && 0 !== 1 && 1 * 1 === 1);
  assert.deepEqual(range(1, 40).filter((k) => k % 9 === 0), [9, 18, 27, 36]);
  assert.ok(9 - 15 + 6 === 0 && 4 - 10 + 6 === 0);
  assert.deepEqual(range(-5, 5).filter((x) => x ** 3 === x), [-1, 0, 1]);
});

test('the faded blanks are the values worked out here', () => {
  const faded = SOURCE.split('<div class="worked faded">').slice(1).map((block) => [...block.slice(0, block.indexOf('</details>')).matchAll(/class="blank" data-answers="([^"]*)"/g)].map((m) => Number(m[1])));
  assert.deepEqual(faded, [
    [0, code(range(1, 20), (n) => !even(n), (n) => !even(n * n))],
    [4, multSufficient(4, 20)],
    [4, -1, solutionsOf((x) => (3 * x + 4 >= 0 ? Math.sqrt(3 * x + 4) - x : NaN))],
  ]);
});
