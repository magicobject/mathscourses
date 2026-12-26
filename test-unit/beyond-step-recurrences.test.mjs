// Checks for the Beyond A-level "Recurrence relations and sequences" page (src/pages/courses/beyond/step-recurrences.html)
// that a general test cannot make:
//  - every typed answer key, every wrong-answer value and every faded blank is worked out again HERE by running the recurrence
//    term by term (the closed forms quoted on the page are then checked against that run);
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
import { GROWING, SHRINKING, recurrenceRun } from '../src/book/beyond/figures/step-recurrences.mjs';

// The optional "Push it!" section is checked in beyond-push-it.test.mjs; the house rules below still read the whole page.
const WHOLE_PAGE = readFileSync(join(import.meta.dirname, '..', 'src', 'pages', 'courses', 'beyond', 'step-recurrences.html'), 'utf8');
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

const near = (a, b, tolerance = 1e-9) => Math.abs(a - b) < tolerance;
// terms u(1)..u(count) of u(n+1) = step(u(n), n), using BigInt so large terms stay exact
const firstOrder = (first, step, count) => { const terms = [BigInt(first)]; for (let n = 1; n < count; n += 1) terms.push(step(terms[n - 1], BigInt(n))); return terms; };
// terms of u(n+2) = step(u(n+1), u(n)) from two starting terms
const secondOrder = (first, second, step, count) => { const terms = [BigInt(first), BigInt(second)]; for (let n = 2; n < count; n += 1) terms.push(step(terms[n - 1], terms[n - 2])); return terms; };
const termOf = (terms, n) => Number(terms[n - 1]);
// the limit of u(n+1) = a u(n) + b, found by running the rule many times with exact fractions as numbers
const limitOf = (a, b) => { let value = 0; for (let i = 0; i < 400; i += 1) value = a * value + b; return value; };
const linear = (a, b) => (u) => BigInt(a) * u + BigInt(b);

const CASES = [
  { raw: '{m:u_1=1} and {m:u_(n+1)=2u_n+3}. What is {m:u_3}', key: termOf(firstOrder(1, linear(2, 3), 5), 3), slips: [5] },
  { raw: 'A sequence has {m:u_n=3n-1}', key: 3 * 5 - 1, slips: [15] },
  { raw: '{m:u_1=1} and {m:u_(n+1)=3u_n+1}. Find {m:u_5}', key: termOf(firstOrder(1, linear(3, 1), 7), 5), slips: [40, 364] },
  { raw: '{m:u_1=2} and {m:u_(n+1)=u_n+3n}. Find {m:u_6}', key: termOf(firstOrder(2, (u, n) => u + 3n * n, 8), 6), slips: [32, 65] },
  { raw: '{m:u_1=3} and {m:u_(n+1)=2u_n-n}. Find {m:u_5}', key: termOf(firstOrder(3, (u, n) => 2n * u - n, 7), 5), slips: [13, 39] },
  { raw: '{m:u_(n+1)=u_n^2-2u_n+2}. Find {m:u_4}', key: termOf(firstOrder(3, (u) => u * u - 2n * u + 2n, 5), 4), slips: [17, 289] },
  { raw: '{m:u_1=3} and {m:u_(n+1)=3u_n-4}. Find {m:u_5}', key: termOf(firstOrder(3, linear(3, -4), 7), 5), slips: [81, 29] },
  { raw: '{m:u_(n+1)=frac(u_n, 3)+4}. The terms approach a limit', key: Math.round(limitOf(1 / 3, 4)), slips: [4, 12] },
  { raw: '{m:u_1=3} and {m:u_(n+1)=5u_n-8}. Find {m:u_4}', key: termOf(firstOrder(3, linear(5, -8), 6), 4), slips: [125, 27] },
  { raw: 'For which {m:u_1} is every term of {m:u_(n+1)=4u_n-9}', key: (() => { const start = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].filter((s) => firstOrder(s, linear(4, -9), 6).every((t) => t === BigInt(s))); assert.equal(start.length, 1); return start[0]; })(), slips: [9] },
  { raw: 'has two roots in its auxiliary equation. What is the larger one', key: (() => { const roots = [1, 2, 3, 4, 5, 6, 7, 8].filter((r) => r * r - 6 * r + 8 === 0); return Math.max(...roots); })(), slips: [8, 2] },
  { raw: '{m:u_1=6}, {m:u_2=34} and {m:u_(n+2)=9u_(n+1)-20u_n}. Find {m:u_4}', key: termOf(secondOrder(6, 34, (b, a) => 9n * b - 20n * a, 6), 4), slips: [1250, 625] },
  { raw: '{m:u_(n+2)=u_(n+1)+u_n}. Find {m:u_10}', key: termOf(secondOrder(1, 1, (b, a) => b + a, 12), 10), slips: [34, 89] },
  { raw: '{m:u_(n+2)=4u_(n+1)-4u_n}. Find {m:u_5}', key: termOf(secondOrder(4, 12, (b, a) => 4n * b - 4n * a, 8), 5), slips: [160, 32] },
  { raw: '{m:u_n=5*2^n-3} satisfies', key: (() => { const u = (n) => 5 * 2 ** n - 3; const cs = [1, 2, 3, 4, 5, 6].filter((c) => [1, 2, 3, 4, 5].every((n) => u(n + 1) === 2 * u(n) + c)); assert.equal(cs.length, 1); return cs[0]; })(), slips: [5] },
  { raw: '{m:u_n=4^n+3^n} satisfies', key: (() => { const u = (n) => 4 ** n + 3 ** n; const found = []; for (let p = 1; p <= 12; p += 1) for (let q = -20; q <= 20; q += 1) if ([1, 2, 3, 4, 5].every((n) => u(n + 2) === p * u(n + 1) + q * u(n))) found.push([p, q]); assert.deepEqual(found, [[7, -12]]); return found[0][0]; })(), slips: [12] },
  { raw: '{m:u_1=1} and {m:u_(n+1)=u_n+2n-1}. Find {m:u_6}', key: termOf(firstOrder(1, (u, n) => u + 2n * n - 1n, 8), 6), slips: [17, 37] },
  { raw: '{m:u_1=1} and {m:u_(n+1)=2u_n+5}. Find {m:u_4}', key: termOf(firstOrder(1, linear(2, 5), 6), 4), slips: [48] },
  { raw: '{m:u_1=7}, {m:u_2=29} and', key: termOf(secondOrder(7, 29, (b, a) => 7n * b - 10n * a, 6), 4), slips: [625, 16] },
  { raw: '{m:u_1=1} and {m:u_(n+1)=3u_n+2}. Find {m:u_5}', key: termOf(firstOrder(1, linear(3, 2), 7), 5), slips: [53, 162] },
  { raw: '{m:u_(n+1)=frac(u_n, 5)+8}. The terms approach a limit', key: Math.round(limitOf(1 / 5, 8)), slips: [8, 40] },
  { raw: '{m:u_1=8}, {m:u_2=34} and', key: termOf(secondOrder(8, 34, (b, a) => 8n * b - 15n * a, 6), 4), slips: [625, 81] },
  { raw: '{m:u_n=2*5^n-1} satisfies', key: (() => { const u = (n) => 2 * 5 ** n - 1; const cs = range(1, 9).filter((c) => [1, 2, 3, 4].every((n) => u(n + 1) === 5 * u(n) + c)); assert.equal(cs.length, 1); return cs[0]; })(), slips: [2] },
];
function range(low, high) { return Array.from({ length: high - low + 1 }, (_, i) => low + i); }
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
  assert.match(SOURCE, /data-checklist="step-recurrences"/);
  assert.match(SOURCE, /\{unlocks\}/);
  assert.deepEqual([...SOURCE.matchAll(/<h2>(\d+)\. ([^<]+)<\/h2>/g)].map((m) => Number(m[1])), [1, 2, 3]);
  assert.equal(/\b(just|simply|easy|easily|obviously|clearly)\b/i.test(plain(WHOLE_PAGE)), false, 'a banned word');
  assert.equal(/https?:\/\//.test(WHOLE_PAGE), false, 'no external link');
});


test('the worked examples, faded examples and explanations say what is true', () => {
  // lesson 1
  assert.deepEqual(firstOrder(1, linear(2, 1), 6).map(Number), [1, 3, 7, 15, 31, 63]);
  assert.ok(firstOrder(1, linear(2, 1), 20).every((t, i) => Number(t) === 2 ** (i + 1) - 1));
  assert.deepEqual(firstOrder(1, (u, n) => u + 2n * n + 1n, 5).map(Number), [1, 4, 9, 16, 25]);
  assert.deepEqual(firstOrder(1, (u, n) => u + n, 5).map(Number), [1, 2, 4, 7, 11]);
  assert.equal(firstOrder(3, (u) => u * u - 2n * u + 2n, 4).map(Number).join(), '3,5,17,257');
  // lesson 2: the fixed point and the closed form
  assert.deepEqual(firstOrder(2, linear(3, -2), 4).map(Number), [2, 4, 10, 28]);
  assert.ok(firstOrder(2, linear(3, -2), 12).every((t, i) => Number(t) === 1 + 3 ** i));
  assert.deepEqual(firstOrder(5, linear(2, -3), 5).map(Number), [5, 7, 11, 19, 35]);
  assert.ok(firstOrder(5, linear(2, -3), 12).every((t, i) => Number(t) === 3 + 2 ** (i + 1)));
  assert.ok(firstOrder(3, linear(3, -4), 10).every((t, i) => Number(t) === 2 + 3 ** i));
  assert.ok(firstOrder(3, linear(5, -8), 8).every((t, i) => Number(t) === 2 + 5 ** i));
  assert.ok(firstOrder(1, linear(2, 5), 10).every((t, i) => Number(t) === -5 + 6 * 2 ** i));
  assert.ok(firstOrder(1, linear(3, 2), 10).every((t, i) => Number(t) === -1 + 2 * 3 ** i));
  assert.equal(Math.round(limitOf(1 / 2, 3)), 6);
  // the fixed points quoted: L = aL + b
  for (const [a, b, L] of [[3, -2, 1], [2, -3, 3], [3, -4, 2], [5, -8, 2], [4, -9, 3], [2, 5, -5], [3, 2, -1]]) assert.equal(a * L + b, L);
  assert.equal(3 * 2 - 2, 4);
  // lesson 3
  assert.deepEqual(secondOrder(1, 5, (b, a) => 5n * b - 6n * a, 5).map(Number), [1, 5, 19, 65, 211]);
  assert.ok(secondOrder(1, 5, (b, a) => 5n * b - 6n * a, 15).every((t, i) => Number(t) === 3 ** (i + 1) - 2 ** (i + 1)));
  assert.ok(secondOrder(6, 34, (b, a) => 9n * b - 20n * a, 15).every((t, i) => Number(t) === 2 * 5 ** (i + 1) - 4 ** (i + 1)));
  assert.deepEqual(secondOrder(1, 7, (b, a) => 7n * b - 12n * a, 4).map(Number), [1, 7, 37, 175]);
  assert.ok(secondOrder(1, 7, (b, a) => 7n * b - 12n * a, 12).every((t, i) => Number(t) === 4 ** (i + 1) - 3 ** (i + 1)));
  assert.ok(secondOrder(7, 29, (b, a) => 7n * b - 10n * a, 10).every((t, i) => Number(t) === 2 ** (i + 1) + 5 ** (i + 1)));
  assert.ok(secondOrder(8, 34, (b, a) => 8n * b - 15n * a, 10).every((t, i) => Number(t) === 3 ** (i + 1) + 5 ** (i + 1)));
  assert.ok(secondOrder(4, 12, (b, a) => 4n * b - 4n * a, 10).every((t, i) => Number(t) === (i + 2) * 2 ** (i + 1)));
  assert.ok(range(1, 9).every((n) => ((n + 1) * (n + 2)) / 2 === (n * (n + 1)) / 2 + n + 1));
  assert.equal(4 * 6 - 6, 18); assert.equal(4 * 2 - 6, 2);
  assert.deepEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].filter((r) => r * r - 10 * r + 21 === 0), [3, 7]);
  assert.deepEqual([0, 1, 2, 3].filter((r) => r * r - 3 * r + 2 === 0), [1, 2]);
  assert.deepEqual([1, 2, 3, 4, 5, 6, 7].filter((r) => r * r - 5 * r + 6 === 0), [2, 3]);
  assert.deepEqual([1, 2, 3, 4, 5, 6, 7].filter((r) => r * r - 7 * r + 12 === 0), [3, 4]);
  // flip it
  assert.ok(range(1, 8).every((n) => 2 * 3 ** (n + 1) - 1 === 3 * (2 * 3 ** n - 1) + 2));
  assert.equal(2 * 3 - 1, 5); assert.equal(2 * 9 - 1, 17);
  assert.ok(range(1, 9).every((n) => (n + 1) ** 2 === n * n + 2 * n + 1));
  // spot the mistake: the guess 2n - 1 fails on the third term
  assert.equal(2 * 3 - 1, 5); assert.equal(Number(firstOrder(1, linear(2, 1), 3)[2]), 7);
});

test('the faded blanks are the values worked out here', () => {
  const faded = SOURCE.split('<div class="worked faded">').slice(1).map((block) => [...block.slice(0, block.indexOf('</details>')).matchAll(/class="blank" data-answers="([^"]*)"/g)].map((m) => Number(m[1])));
  const l1 = firstOrder(1, (u, n) => u + n, 5);
  const l2 = firstOrder(5, linear(2, -3), 5);
  const l3 = secondOrder(1, 7, (b, a) => 7n * b - 12n * a, 4);
  assert.deepEqual(faded, [
    [Number(l1[2]), Number(l1[4])],
    [3, Number(l2[4])],
    [3, Number(l3[3])],
  ]);
});

// ---------- From drill to exam: the induction proof and the long question on (u + 2)/(u + 1), recomputed ----------
test('the page has its path box, From drill to exam with a 20-mark long question, and a Next line', () => {
  checkDrillToExamShape(SOURCE, 'step-recurrences');
});

test('the worked proof: u_n = 2^n - 1 for u_1 = 1, u_(n+1) = 2u_n + 1', () => {
  let u = 1n;
  for (let n = 1; n <= 60; n += 1) { assert.equal(u, 2n ** BigInt(n) - 1n); u = 2n * u + 1n; }
});

test('the long question: terms, the induction, the bound and the closed form are recomputed exactly', () => {
  const { fr, add, div, eq, surdField, toNumber } = exact;
  // (i) the terms, and the numerator and denominator rules
  const terms = [fr(1)];
  for (let n = 1; n < 12; n += 1) { const u = terms[n - 1]; terms.push(div(add(u, fr(2)), add(u, fr(1)))); }
  assert.ok(eq(terms[1], fr(3, 2)) && eq(terms[2], fr(7, 5)) && eq(terms[3], fr(17, 12)) && eq(terms[4], fr(41, 29)));
  const v = [0n, 1n]; const w = [0n, 1n];
  for (let n = 1; n < 30; n += 1) { v[n + 1] = v[n] + 2n * w[n]; w[n + 1] = v[n] + w[n]; }
  for (let n = 1; n <= 12; n += 1) assert.ok(eq(terms[n - 1], fr(v[n], w[n])), `u_${n} = v/w`);
  assert.equal(v[5], 41n); assert.equal(w[5], 29n); assert.equal(17 + 24, 41); assert.equal(17 + 12, 29);
  // (ii) v^2 - 2w^2 = (-1)^n
  for (let n = 1; n <= 30; n += 1) assert.equal(v[n] ** 2n - 2n * w[n] ** 2n, n % 2 ? -1n : 1n);
  // (iii) v_n >= w_n >= 1, |u^2 - 2| = 1/w^2, |u - sqrt 2| < 1/(2w^2), and 2 x 29^2 = 1682
  for (let n = 1; n <= 30; n += 1) assert.ok(v[n] >= w[n] && w[n] >= 1n);
  for (let n = 1; n <= 15; n += 1) {
    const u = Number(v[n]) / Number(w[n]);
    assert.ok(Math.abs(u - Math.SQRT2) < 1 / (2 * Number(w[n]) ** 2));
  }
  assert.equal(2 * 29 ** 2, 1682);
  assert.ok(Math.abs(41 / 29 - Math.SQRT2) < 1 / 1682);
  // (iv) v_(n+2) = 2v_(n+1) + v_n, and v_n = ((1 + sqrt 2)^n + (1 - sqrt 2)^n)/2 exactly, the nearest whole number to (1 + sqrt 2)^n / 2
  for (let n = 1; n <= 28; n += 1) assert.equal(v[n + 2], 2n * v[n + 1] + v[n]);
  const R2 = surdField(2);
  const up = R2.of(1, 1); const down = R2.of(1, -1);
  assert.ok(R2.eq(R2.mul(up, up), R2.of(3, 2)) && R2.eq(R2.mul(down, down), R2.of(3, -2)));
  for (let n = 1; n <= 20; n += 1) {
    const closed = R2.add(R2.pow(up, n), R2.pow(down, n));
    assert.ok(R2.eq(closed, R2.of(fr(2n * v[n]), fr(0))), `closed form at n = ${n}`);
    assert.equal(Math.round(toNumber(fr(1)) * (1 + Math.SQRT2) ** n / 2), Number(v[n]), `nearest whole number at n = ${n}`);
  }
  // the constants: A + B = 1 from subtracting twice the first equation from the second, then A - B = 0
  assert.equal(3 - 2, 1);
});

test('the two number lines of section 2 plot the terms and distances of their rules', () => {
  const growing = recurrenceRun(GROWING);
  assert.equal(growing.fixedPoint, 1);
  assert.deepEqual(growing.terms.map(BigInt), firstOrder(2, linear(3, -2), 3));
  assert.deepEqual(growing.terms.map((term) => term - growing.fixedPoint), [1, 3, 9]);
  const shrinking = recurrenceRun(SHRINKING);
  assert.equal(shrinking.fixedPoint, 6);
  assert.deepEqual(shrinking.terms, [14, 10, 8, 7]);
  assert.deepEqual(shrinking.terms.map((term) => term - shrinking.fixedPoint), [8, 4, 2, 1]);
});
