// Checks for the Beyond A-level "For all, for some, there exists" page (src/pages/courses/beyond/logic-quantifiers.html)
// that a general test cannot make:
//  - every typed answer key, every wrong-answer value and every faded blank is worked out again HERE, by running each
//    quantified statement over its list for every k;
//  - every wrong-answer value is a named slip this file computes, and is not also the key;
//  - every typed question on the page is covered by a case below (a new question fails until it is added);
//  - the numbers printed in worked examples and solutions are recomputed;
//  - a mark scheme has as many marks as its question, and ends on the key;
//  - every multiple-choice question has exactly one right option and a reason for each wrong one.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const SOURCE = readFileSync(join(import.meta.dirname, '..', 'src', 'pages', 'courses', 'beyond', 'logic-quantifiers.html'), 'utf8');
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
// how many k from 1 to kMax make the statement true / false
const trueFor = (kMax, statement) => range(1, kMax).filter(statement).length;
const falseFor = (kMax, statement) => range(1, kMax).filter((k) => !statement(k)).length;
const every = (list, test) => list.every(test);
const some = (list, test) => list.some(test);

const CASES = [
  { raw: 'have {m:n^2>20}', key: range(1, 10).filter((n) => n * n > 20).length, slips: [5] },
  { raw: 'are not prime', key: range(1, 10).filter((n) => !(n > 1 && range(2, n - 1).every((d) => n % d))).length, slips: [4] },
  { raw: 'multiplied by {m:k}', key: trueFor(21, (k) => every([2, 4, 6], (n) => (n * k) % 4 === 0)), slips: [11, 21] },
  { raw: 'at least one of 1, 4, 9, 16 and 25', key: trueFor(40, (k) => some([1, 4, 9, 16, 25], (n) => n > k)), slips: [25, 40] },
  { raw: 'each of 3, 6 and 9 is a multiple of {m:k}', key: trueFor(12, (k) => every([3, 6, 9], (n) => n % k === 0)), slips: [1, 3] },
  { raw: 'at least one of 4, 6, 9 and 10', key: trueFor(12, (k) => some([4, 6, 9, 10], (n) => n % k === 0)), slips: [12, 1] },
  { raw: 'each of the numbers 2, 3 and 5 is less than', key: falseFor(11, (k) => every([2, 3, 5], (n) => n < k)), slips: [trueFor(11, (k) => every([2, 3, 5], (n) => n < k))] },
  { raw: 'at least one of 2, 3 and 5 is a multiple of', key: falseFor(10, (k) => some([2, 3, 5], (n) => n % k === 0)), slips: [trueFor(10, (k) => some([2, 3, 5], (n) => n % k === 0))] },
  { raw: '{m:n+k} is not a multiple of 7', key: falseFor(14, (k) => every(range(1, 6), (n) => (n + k) % 7 !== 0)), slips: [trueFor(14, (k) => every(range(1, 6), (n) => (n + k) % 7 !== 0))] },
  { raw: 'each of 3, 6 and 9 is less than', key: falseFor(12, (k) => every([3, 6, 9], (n) => n < k)), slips: [trueFor(12, (k) => every([3, 6, 9], (n) => n < k)), falseFor(12, (k) => every([3, 6, 9], (n) => n < k)) - 1] },
  { raw: 'for every {m:n} from 1 to 3 there is an {m:m} from 1 to 5', key: trueFor(12, (k) => every([1, 2, 3], (n) => some(range(1, 5), (m) => n + m === k))), slips: [0, trueFor(12, (k) => every([1, 2, 3], (n) => some(range(1, 4), (m) => n + m === k)))] },
  { raw: 'there is an {m:m} from 1 to 12 such that', key: trueFor(12, (k) => some(range(1, 12), (m) => every([1, 2, 3], (n) => n * m === k))), slips: [trueFor(12, (k) => every([1, 2, 3], (n) => some(range(1, 12), (m) => n * m === k)))] },
  { raw: 'for every {m:n} from 2 to 3 there is', key: trueFor(12, (k) => every([2, 3], (n) => some(range(1, 6), (m) => n * m === k))), slips: [trueFor(12, (k) => k % 3 === 0), trueFor(12, (k) => k % 2 === 0)] },
  { raw: 'from 2 to 3, {m:n*m<=k}', key: trueFor(20, (k) => some(range(1, 6), (m) => every([2, 3], (n) => n * m <= k))), slips: [20, trueFor(20, (k) => k > 3)] },
  { raw: 'every integer {m:n} from 1 to 9', key: falseFor(100, (k) => every(range(1, 9), (n) => n * n !== k)), slips: [trueFor(100, (k) => every(range(1, 9), (n) => n * n !== k)), 81] },
  { raw: 'each of 8, 12 and 20', key: trueFor(20, (k) => every([8, 12, 20], (n) => n % k === 0)), slips: [1, 4] },
  { raw: 'at least one of 5, 6 and 7', key: falseFor(10, (k) => some([5, 6, 7], (n) => n > k)), slips: [trueFor(10, (k) => some([5, 6, 7], (n) => n > k))] },
  { raw: '{m:k=n*m}', key: trueFor(10, (k) => every([1, 2], (n) => some(range(1, 4), (m) => k === n * m))), slips: [4, 1] },
  { raw: 'each of 12, 18 and 30', key: trueFor(20, (k) => every([12, 18, 30], (n) => n % k === 0)), slips: [6, 1] },
  { raw: 'integers 1 to 6 squared equals', key: falseFor(40, (k) => some(range(1, 6), (n) => n * n === k)), slips: [trueFor(40, (k) => some(range(1, 6), (n) => n * n === k)), 40] },
  { raw: '{m:m*n=k}', key: trueFor(20, (k) => every([1, 2, 3], (n) => some(range(1, 6), (m) => m * n === k))), slips: [3, 0] },
  { raw: 'for every {m:n} that is 1 or 3', key: trueFor(15, (k) => some(range(1, 4), (m) => every([1, 3], (n) => n + m <= k))), slips: [15, 11] },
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
  assert.match(SOURCE, /data-checklist="logic-quantifiers"/);
  assert.match(SOURCE, /\{unlocks\}/);
  assert.deepEqual([...SOURCE.matchAll(/<h2>(\d+)\. ([^<]+)<\/h2>/g)].map((m) => Number(m[1])), [1, 2, 3]);
  assert.equal(/\b(just|simply|easy|easily|obviously|clearly)\b/i.test(plain(SOURCE)), false, 'a banned word');
  assert.equal(/https?:\/\//.test(SOURCE), false, 'no external link');
});


test('the worked examples, faded examples and explanations say what is true', () => {
  // lesson 1
  assert.equal(trueFor(12, (k) => every([4, 8, 12], (n) => n % k === 0)), 3);
  assert.equal(trueFor(12, (k) => some([5, 7, 9], (n) => n > k)), 8);
  assert.equal(trueFor(15, (k) => every([6, 9, 15], (n) => n % k === 0)), 2);
  assert.deepEqual(range(1, 15).filter((k) => every([6, 9, 15], (n) => n % k === 0)), [1, 3]);
  assert.equal(2 * 3 % 4 === 0, false);
  assert.deepEqual(range(1, 12).filter((k) => some([4, 6, 9, 10], (n) => n % k === 0)), [1, 2, 3, 4, 5, 6, 9, 10]);
  assert.equal(range(1, 15).filter((k) => k % 2 === 1).length, 8);
  // lesson 2
  assert.equal(falseFor(15, (k) => every([3, 5, 7], (n) => (n + k) % 2 === 0)), 7);
  assert.equal(falseFor(15, (k) => some([1, 2, 3], (n) => n * n > k)), 7);
  assert.deepEqual(range(1, 15).filter((k) => !some([1, 2, 3], (n) => n * n > k))[0], 9);
  assert.equal(falseFor(8, (k) => every([4, 6, 8], (n) => n % k === 0)), 6);
  assert.equal(trueFor(8, (k) => every([4, 6, 8], (n) => n % k === 0)), 2);
  assert.ok(![4, 6, 8].every((n) => n % 4 === 0));
  assert.equal(trueFor(14, (k) => every(range(1, 6), (n) => (n + k) % 7 !== 0)), 2);
  // lesson 3
  assert.equal(trueFor(10, (k) => every([1, 2], (n) => some(range(1, 4), (m) => n + m === k))), 3);
  assert.equal(trueFor(10, (k) => some(range(1, 4), (m) => every([1, 2], (n) => n + m === k))), 0);
  assert.equal(trueFor(10, (k) => every([1, 2], (n) => some(range(1, 3), (m) => n * m === k))), 1);
  assert.equal(trueFor(12, (k) => every([1, 2, 3], (n) => some(range(1, 5), (m) => n + m === k)) ), 3);
  assert.ok(range(1, 8).every((n) => some(range(1, 9), (m) => m > n)) && !some(range(1, 9), (m) => every(range(1, 9), (n) => m > n)));
  assert.deepEqual([6, 12].map((k) => [k / 2, k / 3]), [[3, 2], [6, 4]]);
  // flip it
  assert.equal(falseFor(30, (k) => every(range(1, 5), (n) => n * n !== k)), 5);
  assert.equal(falseFor(100, (k) => every(range(1, 9), (n) => n * n !== k)), 9);
  assert.ok(every(range(1, 5), (n) => n * n !== 10));
  assert.ok(!range(-3, 3).some((y) => y * y === -1) && Math.max(...range(1, 9).map((n) => n * n)) === 81);
  // spot the mistake
  assert.ok(!every([2, 3], (n) => n % 2 === 0) && some([2, 3], (n) => n % 2 === 0));
  assert.ok(every(range(1, 8), (n) => some(range(1, 9), (m) => m > n)));
  assert.ok(every([2, 4, 6, 8], (n) => n % 2 === 0));
  assert.ok(every([2, 3, 5, 7], (p) => p === 2 || p % 2 === 1) && some([2, 3, 5, 7], (p) => p % 2 === 0));
  // exam style
  assert.equal(trueFor(20, (k) => every([12, 18, 30], (n) => n % k === 0)), 4);
  assert.deepEqual(range(1, 20).filter((k) => every([12, 18, 30], (n) => n % k === 0)), [1, 2, 3, 6]);
  assert.ok(!some(range(1, 3), (m) => m > 3));
  assert.ok(3 * 2 === 6 && 2 * 3 === 6 && 1 * 6 === 6);
  assert.ok(2 + 1 === 3 && 4 + 1 === 5 && 3 + 1 === 4);
});

test('the faded blanks are the values worked out here', () => {
  const faded = SOURCE.split('<div class="worked faded">').slice(1).map((block) => [...block.slice(0, block.indexOf('</details>')).matchAll(/class="blank" data-answers="([^"]*)"/g)].map((m) => Number(m[1])));
  assert.deepEqual(faded, [
    [3, 2],
    [trueFor(8, (k) => every([4, 6, 8], (n) => n % k === 0)), falseFor(8, (k) => every([4, 6, 8], (n) => n % k === 0))],
    [3, trueFor(10, (k) => every([1, 2], (n) => some(range(1, 3), (m) => n * m === k)))],
  ]);
});
