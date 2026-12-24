// Checks for the Beyond A-level "Sums and telescoping" page (src/pages/courses/beyond/step-sums-telescoping.html)
// that a general test cannot make:
//  - every typed answer key, every wrong-answer value and every faded blank is worked out again HERE: sums are added term by term
//    in exact fractions (BigInt), and each closed form is checked against that direct sum for many n;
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
const WHOLE_PAGE = readFileSync(join(import.meta.dirname, '..', 'src', 'pages', 'courses', 'beyond', 'step-sums-telescoping.html'), 'utf8');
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
// exact fractions with BigInt
const gcd = (a, b) => { a = a < 0n ? -a : a; b = b < 0n ? -b : b; while (b) [a, b] = [b, a % b]; return a; };
const fr = (n, d = 1n) => { n = BigInt(n); d = BigInt(d); if (d < 0n) { n = -n; d = -d; } const g = gcd(n, d) || 1n; return { n: n / g, d: d / g }; };
const add = (x, y) => fr(x.n * y.d + y.n * x.d, x.d * y.d);
const sub = (x, y) => fr(x.n * y.d - y.n * x.d, x.d * y.d);
const mul = (x, y) => fr(x.n * y.n, x.d * y.d);
const wholeOf = (x) => { assert.equal(x.d, 1n, `${x.n}/${x.d} should be a whole number`); return Number(x.n); };
const sumFrac = (lo, hi, term) => range(lo, hi).reduce((total, r) => add(total, term(r)), fr(0));
const fact = (n) => (n <= 1 ? 1 : n * fact(n - 1));
const inv = (n) => fr(1, n);
const t1 = (r) => fr(1, r * (r + 1));
const t2 = (r) => fr(1, r * (r + 2));
const gap2 = (r) => sub(inv(r), inv(r + 2));
// k times a sum, where k is the stated multiplier
const times = (k, x) => wholeOf(mul(fr(k), x));

const CASES = [
  { raw: 'equals {m:frac(1, b)} for a whole number', key: Number(sub(inv(3), inv(4)).d), slips: [7] },
  { raw: 'What is {m:(n+1)^2-n^2} when', key: 7 * 7 - 6 * 6, slips: [12] },
  { raw: 'Find 20 times the sum of {m:frac(1, r(r+1))} for {m:r} from 1 to 19', key: times(20, sumFrac(1, 19, t1)), slips: [1, 20] },
  { raw: 'equals {m:frac(9, 10)}. What is {m:n}', key: range(1, 100).find((n) => { const s = sumFrac(1, n, t1); return s.n === 9n && s.d === 10n; }), slips: [10, 8] },
  { raw: 'Find 10 times the sum of {m:frac(1, r(r+1))} for {m:r} from 2 to 9', key: times(10, sumFrac(2, 9, t1)), slips: [9, 5] },
  { raw: 'Find 10 times the sum of {m:frac(2, r(r+1))} for {m:r} from 1 to 9', key: times(10, sumFrac(1, 9, (r) => fr(2, r * (r + 1)))), slips: [9, 20] },
  { raw: 'sum of {m:(r+1)^3-r^3} for {m:r} from 1 to 10', key: range(1, 10).reduce((t, r) => t + (r + 1) ** 3 - r ** 3, 0), slips: [1331, 1000] },
  { raw: 'sum of {m:r(r+1)} for {m:r} from 1 to 6. Use', key: range(1, 6).reduce((t, r) => t + r * (r + 1), 0), slips: [336, 91] },
  { raw: 'sum of r × r! for {m:r} from 1 to 5', key: range(1, 5).reduce((t, r) => t + r * fact(r), 0), slips: [720, 120] },
  { raw: 'sum of {m:2^(r+1)-2^r} for {m:r} from 1 to 6', key: range(1, 6).reduce((t, r) => t + 2 ** (r + 1) - 2 ** r, 0), slips: [128, 64] },
  { raw: 'Find 56 times the sum of {m:frac(1, r)-frac(1, r+2)}', key: times(56, sumFrac(1, 6, gap2)), slips: [84, 15] },
  { raw: 'Find 264 times the sum of {m:frac(1, r(r+2))} for {m:r} from 1 to 10', key: times(264, sumFrac(1, 10, t2)), slips: [198] },
  { raw: 'for {m:r} from 1 to {m:n}, with {m:n} large, how many pieces survive', key: (() => { const n = 30; const g = 3; const pieces = new Map(); for (let r = 1; r <= n; r += 1) { pieces.set(r, (pieces.get(r) || 0) + 1); pieces.set(r + g, (pieces.get(r + g) || 0) - 1); } return [...pieces.values()].filter((v) => v !== 0).length; })(), slips: [4, 3] },
  { raw: 'sum to infinity of {m:frac(1, r(r+2))}', key: (() => { const total = range(1, 4000).reduce((t, r) => t + 1 / (r * (r + 2)), 0); const four = 4 * total; assert.ok(Math.abs(four - 3) < 0.01); return Math.round(four); })(), slips: [6, 2] },
  { raw: 'The fourth term is {m:frac(1, b)}', key: (() => { const S = (n) => fr(n, n + 2); const term = sub(S(4), S(3)); assert.equal(term.n, 1n); return Number(term.d); })(), slips: [6, 5] },
  { raw: 'Find 30 times the sum of {m:frac(1, r(r+1))} for {m:r} from 3 to 9', key: times(30, sumFrac(3, 9, t1)), slips: [27, 10] },
  { raw: 'sum of {m:r(r+1)} for {m:r} from 1 to 7', key: range(1, 7).reduce((t, r) => t + r * (r + 1), 0), slips: [504, 140] },
  { raw: 'What is the fifth term', key: (() => { const S = (n) => n * n + n; return S(5) - S(4); })(), slips: [30, 20] },
  { raw: 'Find 25 times the sum of {m:frac(1, r(r+1))} for {m:r} from 1 to 24', key: times(25, sumFrac(1, 24, t1)), slips: [25, 1] },
  { raw: 'Find 45 times the sum of {m:frac(1, r(r+2))} for {m:r} from 1 to 8', key: times(45, sumFrac(1, 8, t2)), slips: [58] },
  { raw: 'sum of r × r! for {m:r} from 1 to 6', key: range(1, 6).reduce((t, r) => t + r * fact(r), 0), slips: [5040, 720] },
  { raw: 'What is the sixth term', key: (() => { const S = (n) => n * n + 2 * n; return S(6) - S(5); })(), slips: [48, 14] },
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
  assert.match(SOURCE, /data-checklist="step-sums-telescoping"/);
  assert.match(SOURCE, /\{unlocks\}/);
  assert.deepEqual([...SOURCE.matchAll(/<h2>(\d+)\. ([^<]+)<\/h2>/g)].map((m) => Number(m[1])), [1, 2, 3]);
  assert.equal(/\b(just|simply|easy|easily|obviously|clearly)\b/i.test(plain(WHOLE_PAGE)), false, 'a banned word');
  assert.equal(/https?:\/\//.test(WHOLE_PAGE), false, 'no external link');
});


test('the worked examples, faded examples and explanations say what is true', () => {
  // closed forms checked against direct sums for many n
  for (const n of range(1, 40)) {
    assert.deepEqual(sumFrac(1, n, t1), fr(n, n + 1));
    assert.deepEqual(sumFrac(1, n, gap2), sub(add(fr(1), inv(2)), add(inv(n + 1), inv(n + 2))));
    assert.deepEqual(sumFrac(1, n, t2), mul(inv(2), sub(add(fr(1), inv(2)), add(inv(n + 1), inv(n + 2)))));
    assert.equal(range(1, n).reduce((t, r) => t + r * (r + 1), 0), (n * (n + 1) * (n + 2)) / 3);
    assert.equal(range(1, Math.min(n, 15)).reduce((t, r) => t + r * fact(r), 0), fact(Math.min(n, 15) + 1) - 1);
    assert.equal(range(1, n).reduce((t, r) => t + (r + 1) ** 2 - r ** 2, 0), (n + 1) ** 2 - 1);
  }
  assert.ok(range(1, 40).every((r) => t1(r).n === 1n && sub(inv(r), inv(r + 1)).d === t1(r).d));
  assert.ok(range(1, 40).every((r) => { const a = t2(r); const b = mul(inv(2), gap2(r)); return a.n === b.n && a.d === b.d; }));
  // lesson 1
  assert.deepEqual(sumFrac(1, 4, t1), fr(4, 5));
  assert.equal(times(100, sumFrac(1, 99, t1)), 99);
  assert.deepEqual(sumFrac(1, 9, t1), fr(9, 10));
  assert.deepEqual(add(add(fr(1, 2), fr(1, 6)), add(fr(1, 12), fr(1, 20))), fr(4, 5));
  // lesson 2
  assert.equal(range(1, 5).reduce((t, r) => t + (r + 1) ** 2 - r ** 2, 0), 35); assert.equal(3 + 5 + 7 + 9 + 11, 35);
  assert.equal(5 * 6 * 7, 210); assert.equal(2 + 6 + 12 + 20 + 30, 70);
  assert.ok(range(1, 20).every((r) => r * (r + 1) === (r * (r + 1) * (r + 2) - (r - 1) * r * (r + 1)) / 3));
  assert.equal(fact(5) - 1, 119); assert.equal(1 * 1 + 2 * 2 + 3 * 6 + 4 * 24, 119);
  assert.ok(range(1, 10).every((r) => r * fact(r) === fact(r + 1) - fact(r)));
  // lesson 3
  assert.deepEqual(sumFrac(1, 4, gap2), fr(17, 15));
  assert.deepEqual(sumFrac(1, 2, t2), fr(11, 24)); assert.deepEqual(add(fr(1, 3), fr(1, 8)), fr(11, 24));
  assert.deepEqual(sumFrac(1, 10, t2), fr(175, 264));
  assert.deepEqual(sumFrac(1, 8, t2), fr(29, 45));
  // flip it
  assert.equal(16 - 9, 7);
  // spot the mistake
  assert.notDeepEqual(sumFrac(1, 9, t1), sub(fr(1), inv(9)));
  assert.notDeepEqual(sumFrac(1, 5, gap2), sub(fr(1), inv(7)));
});

test('the faded blanks are the values worked out here', () => {
  const faded = SOURCE.split('<div class="worked faded">').slice(1).map((block) => [...block.slice(0, block.indexOf('</details>')).matchAll(/class="blank" data-answers="([^"]*)"/g)].map((m) => Number(m[1])));
  assert.deepEqual(faded, [
    [10, Number(sumFrac(1, 9, t1).n)],
    [fact(5), range(1, 4).reduce((t, r) => t + r * fact(r), 0)],
    [4, times(24, sumFrac(1, 2, t2))],
  ]);
});

// ---------- From drill to exam: the sum below 2 and the long question on cubes, recomputed exactly ----------
test('the page has its path box, From drill to exam with a 20-mark long question, and a Next line', () => {
  checkDrillToExamShape(SOURCE, 'step-sums-telescoping');
});

test('the worked example: the sum of 1/r^2 is below 2 - 1/n, and below 2, for every n checked', () => {
  for (const n of range(1, 300)) {
    const sum = sumFrac(1, n, (r) => fr(1, r * r));
    const telescoped = add(fr(1), sumFrac(2, n, (r) => sub(inv(r - 1), inv(r))));
    assert.deepEqual(telescoped, n === 1 ? fr(1) : sub(fr(2), inv(n)));
    if (n >= 2) assert.ok(sub(telescoped, sum).n > 0n, `the bound is above the sum at n = ${n}`);
    assert.ok(sub(fr(2), sum).n > 0n);
  }
  for (const r of range(2, 50)) assert.deepEqual(fr(1, r * (r - 1)), sub(inv(r - 1), inv(r)));
});

test('the long question: the identity, both bounds on the sum of 1/r^3 and the 1/24 are recomputed exactly', () => {
  const t3 = (r) => fr(1, r * (r + 1) * (r + 2));
  const sumCubes = (n) => sumFrac(1, n, (r) => fr(1, r * r * r));
  // (i) the identity and the closed form
  for (const r of range(1, 60)) assert.deepEqual(sub(t1(r), fr(1, (r + 1) * (r + 2))), fr(2, r * (r + 1) * (r + 2)));
  for (const n of range(1, 80)) assert.deepEqual(sumFrac(1, n, t3), sub(fr(1, 4), fr(1, 2 * (n + 1) * (n + 2))));
  assert.deepEqual(mul(fr(1, 2), sub(fr(1, 2), fr(1, 6))), sub(fr(1, 4), fr(1, 2 * 2 * 3)));
  // (ii) 1/r^3 < 1/((r-1)r(r+1)) = 1/(r^3 - r), the shifted sum, and the bound 5/4
  for (const r of range(2, 60)) {
    assert.equal((r - 1) * r * (r + 1), r ** 3 - r);
    assert.ok(sub(fr(1, r ** 3 - r), fr(1, r ** 3)).n > 0n);
  }
  for (const n of range(2, 80)) {
    assert.deepEqual(sumFrac(2, n, (r) => fr(1, (r - 1) * r * (r + 1))), sub(fr(1, 4), fr(1, 2 * n * (n + 1))));
    assert.ok(sub(fr(5, 4), sumCubes(n)).n > 0n, `below 5/4 at n = ${n}`);
  }
  assert.ok(sub(fr(5, 4), sumCubes(1)).n > 0n);
  // (iii) from r = 3: 1/12 - 1/(2n(n+1)), the bound 29/24, the small cases and the overestimate 1/(r^3(r^2-1))
  for (const n of range(3, 80)) {
    assert.deepEqual(sumFrac(3, n, (r) => fr(1, (r - 1) * r * (r + 1))), sub(fr(1, 12), fr(1, 2 * n * (n + 1))));
    assert.ok(sub(fr(29, 24), sumCubes(n)).n > 0n, `below 29/24 at n = ${n}`);
  }
  assert.deepEqual(sub(fr(1, 4), fr(1, 6)), fr(1, 12));
  assert.deepEqual(add(add(fr(1), fr(1, 8)), fr(1, 12)), fr(29, 24)); assert.equal(24 + 3 + 2, 29);
  assert.deepEqual(sumCubes(1), fr(1)); assert.deepEqual(sumCubes(2), fr(9, 8)); assert.deepEqual(fr(9, 8), fr(27, 24));
  assert.ok(sub(fr(29, 24), sumCubes(2)).n > 0n);
  for (const r of range(2, 40)) assert.deepEqual(sub(fr(1, r ** 3 - r), fr(1, r ** 3)), fr(1, r ** 3 * (r * r - 1)));
  assert.deepEqual(fr(1, 8 * 3), fr(1, 24));
  assert.deepEqual(sub(fr(5, 4), fr(29, 24)), fr(1, 24)); assert.deepEqual(fr(30 - 1, 24), fr(29, 24));
  // the bound is close: the sum to 2000 terms is within 0.007 of 29/24
  assert.ok(29 / 24 - range(1, 2000).reduce((t, r) => t + 1 / r ** 3, 0) < 0.007);
});
