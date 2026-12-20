// Checks for the Beyond A-level "Say exactly what is being claimed" page (src/pages/courses/beyond/habit-logic.html)
// that a general test cannot make:
//  - every typed answer key, every wrong-answer value and every faded blank is worked out again HERE, by testing
//    every whole number in the range against each statement, its converse, its negation and its contrapositive
//    (a statement is evaluated, never reasoned about), so the counts do not depend on the page's method;
//  - every wrong-answer value is a named slip this file computes, and is not also the key;
//  - every typed question on the page is covered by a case below (a new question fails until it is added);
//  - the numbers printed in worked examples and solutions are recomputed;
//  - a mark scheme has as many marks as its question, and ends on the key;
//  - every multiple-choice question has exactly one right option and a reason for each wrong one.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const SOURCE = readFileSync(join(import.meta.dirname, '..', 'src', 'pages', 'courses', 'beyond', 'habit-logic.html'), 'utf8');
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
const near = (a, b) => Math.abs(a - b) < 1e-9;
const isPrime = (n) => n > 1 && range(2, Math.floor(Math.sqrt(n))).every((d) => n % d !== 0);
const multiple = (n, k) => n % k === 0;

/** Truth of "if P then Q" for one number. */
const implies = (p, q) => !p || q;
/** Numbers in lo..hi where "if P then Q" is false (the counterexamples). */
const counterexamples = (lo, hi, P, Q) => range(lo, hi).filter((n) => P(n) && !Q(n));
const trueCount = (lo, hi, P, Q) => range(lo, hi).filter((n) => implies(P(n), Q(n))).length;
const agreeCount = (lo, hi, P, Q) => range(lo, hi).filter((n) => P(n) === Q(n)).length;
const smallest = (predicate, lo = 1, hi = 1000) => range(lo, hi).find(predicate);
const bigPow = (base, power) => BigInt(base) ** BigInt(power);
const bigIsPrime = (n) => { if (n < 2n) return false; for (let d = 2n; d * d <= n; d++) if (n % d === 0n) return false; return true; };

const CASES = [
  // warm-up
  { raw: 'How many positive whole numbers divide exactly into 12', key: range(1, 12).filter((d) => multiple(12, d)).length, slips: [4, 12, 3] },
  { raw: 'smallest prime number greater than 20', key: smallest(isPrime, 21), slips: [21, 22] },
  // lesson 1
  { raw: 'multiple of 3, then {m:n} is a multiple of 6', key: counterexamples(1, 60, (n) => multiple(n, 3), (n) => multiple(n, 6)).length, slips: [range(1, 60).filter((n) => multiple(n, 3)).length, range(1, 60).filter((n) => !multiple(n, 6)).length] },
  { raw: 'if {m:n} is prime, then {m:n} is odd', key: counterexamples(1, 100, isPrime, (n) => n % 2 === 1).length, slips: [range(1, 100).filter(isPrime).length, 50] },
  { raw: 'if {m:n} is odd, then {m:n^2-1}', key: smallest((n) => n % 2 === 1 && (n * n - 1) % 16 !== 0), slips: [2, 3 * 3 - 1] },
  { raw: 'if {m:p} is prime, then {m:2^p-1}', key: smallest((p) => isPrime(p) && !bigIsPrime(bigPow(2, p) - 1n)), slips: [Number(bigPow(2, 11) - 1n), 23] },
  // lesson 2
  { raw: 'for which {m:n^2+n+17} is not prime', key: smallest((n) => !isPrime(n * n + n + 17)), slips: [17, 16 * 16 + 16 + 17] },
  { raw: 'is odd and {m:n>20}', key: range(1, 40).filter((n) => !(n % 2 === 1 && n > 20)).length, slips: [range(1, 40).filter((n) => n % 2 === 1 && n > 20).length, 20] },
  { raw: 'primes {m:p} up to 50', key: counterexamples(1, 50, isPrime, (p) => isPrime(p + 2)).length, slips: [range(1, 50).filter(isPrime).length, range(1, 50).filter((p) => isPrime(p) && isPrime(p + 2)).length] },
  { raw: 'multiple of 4 and of 6, then', key: counterexamples(1, 60, (n) => multiple(n, 4) && multiple(n, 6), (n) => multiple(n, 24)).length, slips: [range(1, 60).filter((n) => multiple(n, 12)).length, range(1, 60).filter((n) => multiple(n, 24)).length] },
  // lesson 3
  { raw: 'For how many of these four statements', key: [[(n) => multiple(n, 10), (n) => multiple(n, 5)], [(n) => n % 2 === 0, (n) => (n + 1) % 2 !== 0], [(n) => n > 3, (n) => n * n > 9], [(n) => multiple(n, 6), (n) => multiple(n, 2) && multiple(n, 3)]].filter(([P, Q]) => range(-50, 50).every((n) => implies(P(n), Q(n)) && implies(Q(n), P(n)))).length, slips: [1, 4] },
  { raw: 'multiple of 6 if and only if {m:n} is a multiple of 9', key: agreeCount(1, 100, (n) => multiple(n, 6), (n) => multiple(n, 9)), slips: [range(1, 100).filter((n) => multiple(n, 18)).length, range(1, 100).filter((n) => !multiple(n, 6) && !multiple(n, 9)).length] },
  { raw: 'multiple of 4, then {m:n} is a multiple of 8&rdquo; true', key: trueCount(1, 50, (n) => multiple(n, 4), (n) => multiple(n, 8)), slips: [range(1, 50).filter((n) => multiple(n, 8)).length, range(1, 50).filter((n) => !multiple(n, 4)).length] },
  { raw: 'is even or {m:n} is a multiple of 3', key: range(1, 40).filter((n) => n % 2 === 0 || multiple(n, 3)).length, slips: [20 + 13, range(1, 40).filter((n) => multiple(n, 6)).length] },
  // flip it
  { raw: 'For how many whole numbers {m:k} from 1 to 30', key: range(1, 30).filter((k) => range(1, 600).filter((n) => multiple(n, 12)).every((n) => multiple(n, k))).length, slips: [12, 5] },
  // mixed review
  { raw: 'multiple of 3 and of 5, then', key: counterexamples(1, 100, (n) => multiple(n, 3) && multiple(n, 5), (n) => multiple(n, 30)).length, slips: [range(1, 100).filter((n) => multiple(n, 15)).length, range(1, 100).filter((n) => multiple(n, 5)).length] },
  { raw: 'then {m:6*p+1}', key: smallest((p) => isPrime(p) && !isPrime(6 * p + 1)), slips: [6 * 19 + 1, 5] },
  { raw: 'is odd, then {m:n} is not a multiple of 9', key: trueCount(1, 40, (n) => n % 2 === 1, (n) => !multiple(n, 9)), slips: [counterexamples(1, 40, (n) => n % 2 === 1, (n) => !multiple(n, 9)).length, 20] },
  // exam style
  { raw: 'that is a counterexample to S', key: smallest((n) => multiple(n * n, 8) && !multiple(n, 8)), slips: [8, 16] },
  { raw: 'counterexamples to S?', key: counterexamples(1, 60, (n) => multiple(n * n, 8), (n) => multiple(n, 8)).length, slips: [range(1, 60).filter((n) => multiple(n, 4)).length, range(1, 60).filter((n) => multiple(n, 8)).length] },
  { raw: 'multiple of 3, then {m:n} is odd', key: trueCount(1, 50, (n) => multiple(n, 3), (n) => n % 2 === 1), slips: [counterexamples(1, 50, (n) => multiple(n, 3), (n) => n % 2 === 1).length, range(1, 50).filter((n) => !multiple(n, 3)).length] },
  { raw: 'multiple of 5 if and only if {m:n} is odd', key: agreeCount(1, 50, (n) => multiple(n, 5), (n) => n % 2 === 1), slips: [range(1, 50).filter((n) => multiple(n, 5) && n % 2 === 1).length, range(1, 50).filter((n) => !multiple(n, 5) && n % 2 === 0).length] },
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

test('the claims in the lessons, worked examples and mark schemes are right', () => {
  const multiplesOf6 = (n) => multiple(n, 6);
  // lesson 1 intro: the claim, converse and contrapositive for 6 and even
  assert.ok(range(1, 100).every((n) => implies(multiplesOf6(n), n % 2 === 0)));
  assert.ok(!range(1, 100).every((n) => implies(n % 2 === 0, multiplesOf6(n))) && !multiple(4, 6));
  assert.ok(range(1, 100).every((n) => implies(n % 2 === 1, !multiplesOf6(n))));
  // worked: multiples of 4 not of 8 up to 30
  assert.deepEqual(counterexamples(1, 30, (n) => multiple(n, 4), (n) => multiple(n, 8)), [4, 12, 20, 28]);
  assert.equal(range(1, 30).filter((n) => multiple(n, 4)).length, 7);
  // worked: p^2+p+1 for primes
  assert.deepEqual([2, 3, 5, 7].map((p) => p * p + p + 1), [7, 13, 31, 57]);
  assert.equal(57, 3 * 19);
  // faded: converse of 5 / 10 up to 40
  assert.equal(range(1, 40).filter((n) => multiple(n, 5)).length, 8);
  assert.deepEqual(counterexamples(1, 40, (n) => multiple(n, 5), (n) => multiple(n, 10)), [5, 15, 25, 35]);
  // lesson 2: n^2+n+11
  assert.deepEqual(range(1, 9).map((n) => n * n + n + 11), [13, 17, 23, 31, 41, 53, 67, 83, 101]);
  assert.ok(range(1, 9).every((n) => isPrime(n * n + n + 11)));
  assert.equal(smallest((n) => !isPrime(n * n + n + 11)), 10); assert.equal(10 * 10 + 10 + 11, 121);
  assert.deepEqual(range(1, 15).map((n) => n * n + n + 17), [19, 23, 29, 37, 47, 59, 73, 89, 107, 127, 149, 173, 199, 227, 257]);
  assert.equal(16 * 16 + 16 + 17, 289); assert.equal(289, 17 * 17); assert.equal(17 * 17 + 17 + 17, 323); assert.equal(323, 17 * 19);
  assert.deepEqual([2, 3, 5, 7, 11, 13, 17, 19].map((p) => 6 * p + 1), [13, 19, 31, 43, 67, 79, 103, 115]); assert.equal(115, 5 * 23);
  assert.deepEqual(counterexamples(1, 50, (n) => multiple(n, 3), (n) => n % 2 === 1).length, 8);
  assert.equal(2 ** 23 - 1, 47 * 178481);
  // worked: even and > 10 up to 20; primes with p+2
  assert.equal(range(1, 20).filter((n) => n % 2 === 0 && n > 10).length, 5);
  assert.equal(range(1, 20).filter((n) => !(n % 2 === 0 && n > 10)).length, 15);
  assert.deepEqual(counterexamples(1, 20, isPrime, (p) => isPrime(p + 2)), [2, 7, 13, 19]);
  assert.deepEqual(range(1, 20).filter((p) => isPrime(p) && isPrime(p + 2)), [3, 5, 11, 17]);
  assert.deepEqual([2, 3, 5, 7, 11, 13, 17, 19].map((p) => isPrime(p + 2)), [false, true, true, false, true, false, true, false]);
  // faded: not a multiple of 3 or 5 up to 30
  assert.equal(range(1, 30).filter((n) => multiple(n, 3)).length, 10); assert.equal(range(1, 30).filter((n) => multiple(n, 5)).length, 6);
  assert.equal(range(1, 30).filter((n) => multiple(n, 3) || multiple(n, 5)).length, 14);
  assert.equal(range(1, 30).filter((n) => !(multiple(n, 3) || multiple(n, 5))).length, 16);
  assert.deepEqual(range(1, 30).filter((n) => multiple(n, 3) && multiple(n, 5)), [15, 30]);
  assert.deepEqual(range(1, 60).filter((n) => multiple(n, 4) && multiple(n, 6)), [12, 24, 36, 48, 60]);
  assert.deepEqual(counterexamples(1, 60, (n) => multiple(n, 4) && multiple(n, 6), (n) => multiple(n, 24)), [12, 36, 60]);
  assert.equal(2 ** 7 - 1, 127); assert.ok([2, 3, 5, 7].every((p) => bigIsPrime(bigPow(2, p) - 1n))); assert.equal(2047, 23 * 89);
  assert.equal(range(1, 5).some((n) => n * n >= 20), true); assert.equal(range(1, 5).every((n) => n * n < 20), false);
  assert.equal(range(1, 5).filter((n) => n * n >= 20).length, 1);
  // lesson 3
  assert.ok(range(-50, 50).every((n) => (n % 2 === 0) === ((n + 1) % 2 !== 0)));
  assert.equal(trueCount(1, 30, (n) => multiple(n, 3), (n) => n % 2 === 0), 25);
  assert.deepEqual(counterexamples(1, 30, (n) => multiple(n, 3), (n) => n % 2 === 0), [3, 9, 15, 21, 27]);
  assert.equal(agreeCount(1, 30, (n) => multiple(n, 2), (n) => multiple(n, 3)), 15);
  assert.equal(range(1, 30).filter((n) => !multiple(n, 2) && !multiple(n, 3)).length, 10);
  assert.equal(range(1, 30).filter((n) => multiple(n, 6)).length, 5);
  assert.equal(trueCount(1, 40, (n) => multiple(n, 5), (n) => n % 2 === 1), 36);
  assert.equal(range(1, 40).filter((n) => !multiple(n, 5)).length, 32);
  assert.deepEqual(range(1, 40).filter((n) => multiple(n, 5) && n % 2 === 1), [5, 15, 25, 35]);
  assert.equal(range(1, 100).filter((n) => multiple(n, 6)).length, 16); assert.equal(range(1, 100).filter((n) => multiple(n, 9)).length, 11);
  assert.equal(range(1, 100).filter((n) => multiple(n, 6) || multiple(n, 9)).length, 22);
  assert.equal(range(1, 50).filter((n) => multiple(n, 4)).length, 12);
  assert.equal(range(1, 40).filter((n) => n % 2 === 0).length, 20); assert.equal(range(1, 40).filter((n) => multiple(n, 3)).length, 13);
  assert.deepEqual(range(1, 100).filter((n) => multiple(n, 15)), [15, 30, 45, 60, 75, 90]);
  assert.deepEqual(range(1, 40).filter((n) => n % 2 === 1 && multiple(n, 9)), [9, 27]);
  // flip it: k divides 12
  assert.deepEqual(range(1, 10).filter((k) => range(1, 600).filter((n) => multiple(n, 12)).every((n) => multiple(n, k))), [1, 2, 3, 4, 6]);
  // spot the mistake
  assert.ok(range(1, 200).every((n) => implies(n % 2 === 0, (n * n) % 2 === 0)));
  assert.equal(3 * 3 % 2, 1);
  // exam style: n^2 a multiple of 8 exactly when n is a multiple of 4
  assert.ok(range(1, 200).every((n) => multiple(n * n, 8) === multiple(n, 4)));
  assert.deepEqual(counterexamples(1, 60, (n) => multiple(n * n, 8), (n) => multiple(n, 8)), [4, 12, 20, 28, 36, 44, 52, 60]);
  assert.ok(range(1, 200).every((n) => implies(multiple(n, 8), multiple(n * n, 8))));
  assert.deepEqual(range(1, 3).map((n) => n * n), [1, 4, 9]); assert.equal(4 * 4, 16);
  assert.equal(range(1, 50).filter((n) => multiple(n, 5) && n % 2 === 0).length, 5);
  assert.equal(range(1, 50).filter((n) => !multiple(n, 5)).length, 40);
  assert.equal(range(1, 50).filter((n) => n % 2 === 0).length - 5, 20);
});

test('the faded blanks are the values worked out here', () => {
  const faded = SOURCE.split('<div class="worked faded">').slice(1).map((block) => [...block.slice(0, block.indexOf('</details>')).matchAll(/class="blank" data-answers="([^"]*)"/g)].map((m) => Number(m[1])));
  assert.deepEqual(faded, [
    [range(1, 40).filter((n) => multiple(n, 5)).length, counterexamples(1, 40, (n) => multiple(n, 5), (n) => multiple(n, 10)).length],
    [range(1, 30).filter((n) => multiple(n, 5)).length, range(1, 30).filter((n) => multiple(n, 3) || multiple(n, 5)).length],
    [range(1, 40).filter((n) => !multiple(n, 5)).length, range(1, 40).filter((n) => multiple(n, 5) && n % 2 === 1).length, trueCount(1, 40, (n) => multiple(n, 5), (n) => n % 2 === 1)],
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
  assert.match(SOURCE, /data-checklist="habit-logic"/);
  assert.match(SOURCE, /\{unlocks\}/);
  const lessons = [...SOURCE.matchAll(/<h2>(\d+)\. ([^<]+)<\/h2>/g)].map((m) => Number(m[1]));
  assert.deepEqual(lessons, [1, 2, 3]);
  assert.equal(/\b(just|simply|easy|easily|obviously|clearly)\b/i.test(plain(SOURCE)), false, 'a banned word');
  assert.equal(/https?:\/\//.test(SOURCE), false, 'no external link');
});
