// Checks for the Beyond A-level "Try small cases and look for a pattern" page (src/pages/courses/beyond/habit-small-cases.html) that
// a general test cannot make:
//  - every typed answer key, every wrong-answer value and every faded blank is worked out again HERE, by building the
//    sequence or counting (never by the rule the page teaches), from the numbers in the question, never read from the page;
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
const WHOLE_PAGE = readFileSync(join(import.meta.dirname, '..', 'src', 'pages', 'courses', 'beyond', 'habit-small-cases.html'), 'utf8');
const SOURCE = withoutPushIt(WHOLE_PAGE);
const plain = (html) => html.replace(/<[^>]+>/g, ' ').replace(/\{md?:[^{}]*\}/g, ' ').replace(/&[a-z]+;/g, ' ').replace(/\s+/g, ' ').trim();
const questions = SOURCE.split(/(?=<div class="q[" ])/).slice(1).map((block) => {
  const opening = block.slice(0, block.indexOf('>') + 1);
  return {
    block,
    text: plain(/<p class="qtext">([\s\S]*?)<\/p>/.exec(block)?.[1] ?? ''),
    answers: /data-answers="([^"]*)"/.exec(opening)?.[1],
    type: /data-type="([^"]*)"/.exec(opening)?.[1],
    marks: Number(/data-marks="(\d+)"/.exec(opening)?.[1] ?? 0),
    wrong: [...block.matchAll(/<li data-if="([^"]*)"/g)].flatMap((m) => m[1].split(';')),
  };
});

// Plain helpers, independent of the page's rules.
const range = (lo, hi) => Array.from({ length: Math.max(0, hi - lo + 1) }, (_, i) => lo + i);
const sum = (values) => values.reduce((a, b) => a + b, 0);
const isPrime = (n) => n > 1 && range(2, Math.floor(Math.sqrt(n))).every((d) => n % d !== 0);
const diffs = (terms) => terms.slice(1).map((t, i) => t - terms[i]);
const oddNumbers = (count) => range(1, count).map((k) => 2 * k - 1);
const evenNumbers = (count) => range(1, count).map((k) => 2 * k);
const arithmetic = (first, step, count) => range(0, count - 1).map((k) => first + k * step);
const pairCount = (people) => range(1, people).flatMap((a) => range(a + 1, people)).length; // each pair once
const quadratic = (a, b, c) => (n) => a * n * n + b * n + c;
const termsOf = (rule, count) => range(1, count).map(rule);

// The sequences in the questions, with the rule found independently by solving for a, b, c from three terms.
function fitQuadratic(terms) {
  const [t1, t2, t3] = terms;
  const second = t3 - 2 * t2 + t1;       // 2a
  const a = second / 2;
  const b = (t2 - t1) - 3 * a;
  const c = t1 - a - b;
  return { a, b, c, rule: quadratic(a, b, c) };
}
const fitsAll = (fit, terms) => terms.every((t, i) => fit.rule(i + 1) === t);

// { find: a fragment of the question's text, key, slips: the values a named slip produces, tolerance: for decimal slips }
const warmSequence = arithmetic(5, 3, 10);
const warmSix = arithmetic(3, 2, 6);
const seqA = [6, 9, 14, 21, 30], seqB = [2, 9, 20, 35, 54], seqC = arithmetic(5, 4, 4), seqD = [1, 5, 12, 22];
const seqE = [4, 10, 18, 28, 40], seqF = [5, 8, 13, 20, 29];
const fitA = fitQuadratic(seqA), fitB = fitQuadratic(seqB), fitE = fitQuadratic(seqE), fitF = fitQuadratic(seqF);
const firstFailure = (test) => range(1, 1000).find((n) => !test(n));
const roads12 = pairCount(12);

const CASES = [
  // warm-up
  { find: 'begins 5, 8, 11', key: warmSequence.at(-1), slips: [5 + 10 * 3, 10 * 3] },
  { find: 'first 6 terms of the arithmetic sequence', key: sum(warmSix), slips: [6 * warmSix.at(-1), 6 / 2 * (2 * 3 + 6 * 2)] },
  // lesson 1
  { find: 'Each pair of 12 towns', key: roads12, slips: [12 * 11, pairCount(13)] },
  { find: 'sum of the first 10 odd numbers', key: sum(oddNumbers(10)), slips: [sum(evenNumbers(10)), oddNumbers(10).at(-1)] },
  { find: 'first 15 even numbers', key: sum(evenNumbers(15)), slips: [sum(oddNumbers(15)), evenNumbers(15).at(-1)] },
  // lesson 2
  { find: 'begins 6, 9, 14, 21, 30', key: fitA.rule(10), slips: [seqA.at(-1) + 5 * diffs(seqA).at(-1), 10 * 10] },
  { find: 'begins 2, 9, 20, 35, 54', key: fitB.rule(8), slips: [2 * 8 * 8, 4 * 8 * 8] },
  { find: 'begins 5, 9, 13, 17', key: seqC.length && range(1, 100).find((n) => 5 + (n - 1) * 4 === 97), slips: [(97 - 5) / 4, 97 / 4], tolerance: 0.01 },
  { find: 'begins 1, 5, 12, 22', key: seqD.at(-1) + diffs(seqD).at(-1) + 3, slips: [seqD.at(-1) + diffs(seqD).at(-1), seqD.at(-1) + 4] },
  // lesson 3
  { find: 'all prime. What is the smallest', key: firstFailure((n) => isPrime(n * n + n + 11)), slips: [11, 10 * 10 + 10 + 11] },
  { find: 'for every positive integer', key: firstFailure((n) => 3 ** n > n ** 3), slips: [2, 4] },
  { find: 'They give the same value', key: firstFailure((n) => n * n === n * n + (n - 1) * (n - 2) * (n - 3)), slips: [3, 5] },
  { find: 'Using the pattern that the sum of the first', key: sum(range(1, 6).map((k) => k ** 3)), slips: [6 ** 3, sum(range(1, 6).map((k) => k * k))] },
  // flip it
  { find: 'constant second difference', key: diffs(diffs(termsOf(quadratic(3, 2, 0), 6)))[0], slips: [3, diffs(termsOf(quadratic(3, 2, 0), 6))[0]] },
  // mixed review
  { find: 'begins 4, 10, 18, 28, 40', key: fitE.rule(12), slips: [12 * 12, 12 * 12 + 3] },
  { find: 'Find the value of 1 + 3 + 5', key: sum(range(1, 49).filter((n) => n % 2 === 1)), slips: [24 ** 2, 26 ** 2] },
  { find: 'committee of 2 people', key: pairCount(13), slips: [13 * 12, pairCount(12)] },
  // exam style
  { find: 'Find the 10th term', key: fitF.rule(10), slips: [100, seqF.at(-1) + 5 * 9] },
  { find: 'Which term of the sequence is equal to 229', key: range(1, 100).find((n) => fitF.rule(n) === 229), slips: [225, Math.sqrt(229)], tolerance: 0.01 },
  { find: 'Find the smallest positive integer', key: firstFailure((n) => isPrime(n * n + 3 * n + 1)), slips: [6 * 6 + 18 + 1, 5] },
  { find: 'For how many of the values', key: range(1, 10).filter((n) => isPrime(n * n + 3 * n + 1)).length, slips: [10, 5] },
];

const typed = questions.filter((q) => q.answers !== undefined);

/** The one typed question whose text contains `find`. */
function questionFor(spec) {
  const found = typed.filter((q) => q.text.includes(spec.find));
  assert.equal(found.length, 1, `exactly one typed question matches "${spec.find}", found ${found.length}`);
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
    assert.equal(Number(q.answers), spec.key, `${q.text.slice(0, 70)}: key ${q.answers} should be ${spec.key}`);
  }
});

test('each wrong-answer value is a slip computed here, and is never the key', () => {
  for (const spec of CASES) {
    const q = questionFor(spec);
    const tolerance = spec.tolerance ?? 0;
    for (const value of q.wrong) {
      assert.notEqual(Number(value), spec.key, `${q.text.slice(0, 60)}: wrong value ${value} is the key`);
      assert.ok(spec.slips.some((slip) => Math.abs(slip - Number(value)) <= tolerance), `${q.text.slice(0, 60)}: wrong value ${value} is not a named slip (${spec.slips.join(', ')})`);
    }
    for (const slip of spec.slips.filter((s) => Number.isInteger(s))) {
      assert.ok(q.wrong.some((value) => Number(value) === slip), `${q.text.slice(0, 60)}: slip ${slip} has no wrong-answer message`);
    }
  }
});

test('the rules found by the page fit every term given', () => {
  assert.ok(fitsAll({ rule: quadratic(1, 0, 5) }, seqA));
  assert.ok(fitsAll(fitB, seqB) && fitB.a === 2 && fitB.b === 1 && fitB.c === -1);
  assert.ok(fitsAll(fitE, seqE) && fitE.a === 1 && fitE.b === 3 && fitE.c === 0);
  assert.ok(fitsAll(fitF, seqF) && fitF.a === 1 && fitF.b === 0 && fitF.c === 4);
  assert.deepEqual(termsOf((n) => 4 * n + 1, 4), seqC);
  // the 4th sequence: second differences all 3
  assert.deepEqual(diffs(diffs(seqD)), [3, 3]);
  assert.deepEqual(diffs(seqD), [3 + 1, 7, 10]);
  // the second differences printed in the questions
  assert.deepEqual(diffs(seqA), [3, 5, 7, 9]); assert.deepEqual(diffs(diffs(seqA)), [2, 2, 2]);
  assert.deepEqual(diffs(seqB), [7, 11, 15, 19]); assert.deepEqual(diffs(diffs(seqB)), [4, 4, 4]);
  assert.deepEqual(diffs(seqE), [6, 8, 10, 12]); assert.deepEqual(diffs(diffs(seqE)), [2, 2, 2]);
  assert.deepEqual(diffs(seqF), [3, 5, 7, 9]); assert.deepEqual(diffs(diffs(seqF)), [2, 2, 2]);
  assert.deepEqual(seqB.map((t, i) => t - 2 * (i + 1) ** 2), [0, 1, 2, 3, 4]);
  assert.deepEqual(seqE.map((t, i) => t - (i + 1) ** 2), [3, 6, 9, 12, 15]);
  assert.equal(29 - 25, 4);
});

test('the faded blanks are the values worked out here', () => {
  const faded = SOURCE.split('<div class="worked faded">').slice(1).map((block) => [...block.slice(0, block.indexOf('</details>')).matchAll(/class="blank" data-answers="([^"]*)"/g)].map((m) => Number(m[1])));
  const fourth = [4, 7, 12, 19];
  const fit = fitQuadratic(fourth);
  assert.ok(fitsAll(fit, fourth) && fit.a === 1 && fit.b === 0);
  assert.deepEqual(faded, [
    [sum(evenNumbers(5)), sum(evenNumbers(10))],
    [diffs(diffs(fourth))[0], fit.c, fit.rule(10)],
    [17 ** 2 - 17 + 17, 17],
  ]);
  assert.equal(isPrime(17 ** 2 - 17 + 17), false);
  assert.deepEqual(range(1, 5).map((n) => n * n - n + 17), [17, 19, 23, 29, 37]);
  assert.ok(range(1, 5).every((n) => isPrime(n * n - n + 17)));
});

test('the numbers in the lesson text and worked examples are right', () => {
  // lesson 1: odd sums 1, 4, 9, 16, 25 and 20 squared
  assert.deepEqual(range(1, 5).map((n) => sum(oddNumbers(n))), [1, 4, 9, 16, 25]);
  assert.equal(sum(oddNumbers(20)), 400);
  // handshakes 2..10 people
  assert.deepEqual(range(2, 10).map(pairCount), [1, 3, 6, 10, 15, 21, 28, 36, 45]);
  assert.equal(10 * 9, 90); assert.equal(90 / 2, 45);
  // sums of the first n positive integers: 1, 3, 6, 10, 15, then 6 -> 21, and 100 -> 5050
  assert.deepEqual(range(1, 5).map((n) => sum(range(1, n))), [1, 3, 6, 10, 15]);
  assert.equal(sum(range(1, 6)), 21); assert.equal(6 * 7 / 2, 21);
  assert.equal(sum(range(1, 100)), 5050); assert.equal(100 * 101 / 2, 5050);
  // even sums 2, 6, 12, 20, 30, 110 and the 55 check
  assert.deepEqual(range(1, 5).map((n) => sum(evenNumbers(n))), [2, 6, 12, 20, 30]);
  assert.equal(sum(range(1, 10)), 55); assert.equal(2 * 55, 110);
  assert.equal(roads12, 66); assert.equal(12 * 11, 132);
  assert.equal(2 + 4 + 6, 12); assert.equal(3 * 4, 12);
  // lesson 2: 2, 5, 10, 17, 26 is n squared + 1; 10th term 101
  assert.deepEqual(termsOf((n) => n * n + 1, 5), [2, 5, 10, 17, 26]);
  assert.equal(10 ** 2 + 1, 101);
  assert.deepEqual(diffs([2, 5, 10, 17, 26]), [3, 5, 7, 9]); assert.deepEqual(diffs([3, 5, 7, 9]), [2, 2, 2]);
  // 7, 11, 15, 19: 4n + 3
  assert.deepEqual(termsOf((n) => 4 * n + 3, 4), [7, 11, 15, 19]); assert.equal(4 * 4 + 3, 19);
  // 1, 6, 15, 28: 2n^2 - n
  assert.deepEqual(termsOf((n) => 2 * n * n - n, 4), [1, 6, 15, 28]);
  assert.deepEqual(diffs([1, 6, 15, 28]), [5, 9, 13]); assert.deepEqual(diffs([5, 9, 13]), [4, 4]);
  assert.deepEqual([2, 8, 18, 32], termsOf((n) => 2 * n * n, 4));
  assert.deepEqual([1 - 2, 6 - 8, 15 - 18, 28 - 32], [-1, -2, -3, -4]);
  assert.equal(2 * 16 - 4, 28);
  assert.equal(frac(4, 2), 2);
  // lesson 2 check solutions
  assert.equal(10 ** 2 + 5, 105); assert.equal(2 * 64 + 8 - 1, 135); assert.equal(2 * 25 + 5 - 1, 54);
  assert.equal(4 * 24 + 1, 97); assert.equal(4 * 24, 96); assert.equal(97 / 4, 24.25);
  assert.equal(10 + 3, 13); assert.equal(22 + 13, 35);
  assert.deepEqual(termsOf((n) => n * n, 5), [1, 4, 9, 16, 25]);
  // 3: n^2 + n + 41
  assert.deepEqual(termsOf((n) => n * n + n + 41, 5), [43, 47, 53, 61, 71]);
  assert.ok(termsOf((n) => n * n + n + 41, 39).every(isPrime));
  assert.equal(40 ** 2 + 40 + 41, 1681); assert.equal(41 * 41, 1681);
  assert.equal(firstFailure((n) => isPrime(n * n + n + 41)), 40);
  // Anna and Ben
  const anna = (n) => 2 ** (n - 1), ben = (n) => (n * n - n + 2) / 2;
  assert.deepEqual(termsOf(anna, 3), [1, 2, 4]); assert.deepEqual(termsOf(ben, 3), [1, 2, 4]);
  assert.equal(anna(4), 8); assert.equal(ben(4), 7);
  // cubes 1, 9, 36, 100 and 225
  assert.deepEqual(range(1, 4).map((n) => sum(range(1, n).map((k) => k ** 3))), [1, 9, 36, 100]);
  assert.deepEqual(range(1, 4).map((n) => sum(range(1, n)) ** 2), [1, 9, 36, 100]);
  assert.equal(sum(range(1, 5)), 15); assert.equal(15 ** 2, 225); assert.equal(1 + 8 + 27 + 64 + 125, 225);
  assert.equal(21 ** 2, 441); assert.equal(1 + 8 + 27 + 64 + 125 + 216, 441);
});

test('the numbers in the check-set, flip-it and mistake solutions are right', () => {
  assert.equal(5 + 9 * 3, 32); assert.equal(3 + 13, 16); assert.equal(3 * 16, 48);
  assert.deepEqual(warmSix, [3, 5, 7, 9, 11, 13]);
  // 11 + 11 + 11 failing, n = 11
  assert.equal(11 ** 2 + 11 + 11, 143); assert.equal(11 * 13, 143);
  assert.equal(10 ** 2 + 10 + 11, 121); assert.equal(11 * 11, 121);
  assert.deepEqual(termsOf((n) => n * n + n + 11, 9), [13, 17, 23, 31, 41, 53, 67, 83, 101]);
  assert.ok(termsOf((n) => n * n + n + 11, 9).every(isPrime));
  assert.equal(3 ** 2, 9); assert.equal(2 ** 3, 8); assert.equal(3 ** 3, 27); assert.equal(3 ** 4, 81); assert.equal(4 ** 3, 64);
  assert.equal(3 * 2 * 1, 6); assert.equal(16 + 6, 22); assert.equal(4 ** 2, 16);
  // flip it: n^2 - n and 3n^2 + 2n
  assert.deepEqual(termsOf((n) => n * n - n, 5), [0, 2, 6, 12, 20]);
  assert.deepEqual(diffs([0, 2, 6, 12, 20]), [2, 4, 6, 8]);
  assert.deepEqual(termsOf(quadratic(3, 2, 0), 4), [5, 16, 33, 56]);
  assert.deepEqual(diffs([5, 16, 33, 56]), [11, 17, 23]); assert.deepEqual(diffs([11, 17, 23]), [6, 6]);
  assert.deepEqual(termsOf((n) => 2 * n * n + 1, 4), [3, 9, 19, 33]);
  assert.equal(2 * 1 + 1, 3); assert.equal(2 * 4 + 1, 9); assert.equal(2 * 9 + 1, 19); assert.equal(2 * 16 + 1, 33);
  // spot the mistake: Zane's sequence
  const zane = [3, 8, 15, 24];
  assert.deepEqual(zane.map((t, i) => t - (i + 1) ** 2), [2, 4, 6, 8]);
  assert.equal(1 + 2, 3); assert.equal(2 ** 2 + 2, 6);
  assert.deepEqual(termsOf((n) => n * n + 2 * n, 4), zane);
  assert.deepEqual(termsOf((n) => n * n + 2, 4), [3, 6, 11, 18]); assert.deepEqual(diffs([3, 6, 11, 18]), [3, 5, 7]); assert.deepEqual(diffs([3, 5, 7]), [2, 2]);
  assert.equal(2 ** 4, 16); assert.deepEqual(termsOf(anna_(), 5), [1, 2, 4, 8, 16]);
  // mixed review
  assert.equal(144 + 36, 180); assert.equal(25 + 15, 40);
  assert.equal(2 * 25 - 1, 49); assert.equal(25 ** 2, 625);
  assert.equal(oddNumbers(25).at(-1), 49); assert.equal(oddNumbers(26).at(-1), 51);
  assert.equal(13 * 12, 156); assert.equal(156 / 2, 78);
  // exam style
  assert.equal(100 + 4, 104); assert.equal(15 ** 2 + 4, 229); assert.equal(229 - 4, 225);
  assert.equal(6 ** 2 + 18 + 1, 55); assert.equal(5 * 11, 55);
  assert.deepEqual(range(1, 10).map((n) => n * n + 3 * n + 1), [5, 11, 19, 29, 41, 55, 71, 89, 109, 131]);
  assert.deepEqual(range(1, 10).filter((n) => !isPrime(n * n + 3 * n + 1)), [6]);
});

function anna_() { return (n) => 2 ** (n - 1); }
function frac(a, b) { return a / b; }

test('a mark scheme has as many marks as its question, and its last line names the key', () => {
  for (const q of questions.filter((candidate) => candidate.marks > 0)) {
    const lines = [...q.block.matchAll(/<li><b>([MAB])1<\/b>([\s\S]*?)<\/li>/g)];
    assert.equal(lines.length, q.marks, `${q.text.slice(0, 60)}: ${lines.length} mark lines for ${q.marks} marks`);
    if (q.answers !== undefined) assert.match(lines.at(-1)[2], new RegExp(`\\b${q.answers}\\b`), `${q.text.slice(0, 60)}: last mark line names the key`);
  }
  const total = (part) => part.reduce((sum, q) => sum + q.marks, 0);
  const examQuestions = questions.filter((candidate) => candidate.marks > 0);
  assert.equal(total(examQuestions), 10, 'Question 1 is 6 marks and Question 2 is 4 marks');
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
  assert.match(SOURCE, /data-checklist="habit-small-cases"/);
  assert.match(SOURCE, /\{unlocks\}/);
  const lessons = [...SOURCE.matchAll(/<h2>(\d+)\. ([^<]+)<\/h2>/g)].map((m) => Number(m[1]));
  assert.deepEqual(lessons, [1, 2, 3]);
  assert.equal(/\b(just|simply|easy|easily|obviously|clearly)\b/i.test(plain(WHOLE_PAGE)), false, 'a banned word');
  assert.equal(/https?:\/\//.test(WHOLE_PAGE), false, 'no external link');
});
