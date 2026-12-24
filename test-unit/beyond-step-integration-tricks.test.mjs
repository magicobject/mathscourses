// Checks for the Beyond A-level "Integration tricks: symmetry and reduction" page (src/pages/courses/beyond/step-integration-tricks.html)
// that a general test cannot make:
//  - every typed answer key, every wrong-answer value and every faded blank is worked out again HERE by numerical integration
//    (composite Simpson, many intervals) of the integrand as written, and by differentiating for the check questions;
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
const WHOLE_PAGE = readFileSync(join(import.meta.dirname, '..', 'src', 'pages', 'courses', 'beyond', 'step-integration-tricks.html'), 'utf8');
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

const near = (a, b, tolerance = 1e-6) => Math.abs(a - b) < tolerance;
const range = (low, high) => Array.from({ length: high - low + 1 }, (_, i) => low + i);
// composite Simpson's rule with a large even number of intervals
const integrate = (f, from, to, intervals = 20000) => { const h = (to - from) / intervals; let total = f(from) + f(to); for (let i = 1; i < intervals; i += 1) total += f(from + i * h) * (i % 2 === 0 ? 2 : 4); return (total * h) / 3; };
const wholeNumber = (x) => { assert.ok(near(x, Math.round(x), 1e-5), 'whole number expected, got ' + x); return Math.round(x); };
const ratio = (f, a) => (x) => f(x) / (f(x) + f(a - x));
const beta = (m, n) => integrate((x) => x ** m * (1 - x) ** n, 0, 1);
const reciprocalOfBeta = (m, n) => wholeNumber(1 / beta(m, n));
const derivative = (f, x) => (f(x + 1e-5) - f(x - 1e-5)) / 2e-5;

const CASES = [
  { raw: 'Evaluate {m:int(0, 3) (2x+1) d x}', key: wholeNumber(integrate((x) => 2 * x + 1, 0, 3)), slips: [9] },
  { raw: 'what is {m:f(2)+f(-2)}', key: (() => { const f = (x) => x ** 3 + x ** 2; return f(2) + f(-2); })(), slips: [24] },
  { raw: '{m:int(-3, 3) (x^3+x^2) d x}', key: wholeNumber(integrate((x) => x ** 3 + x ** 2, -3, 3)), slips: [9, 0] },
  { raw: '{m:int(-2, 2) (x^5+4x^3+6) d x}', key: wholeNumber(integrate((x) => x ** 5 + 4 * x ** 3 + 6, -2, 2)), slips: [12, 0] },
  { raw: '{m:int(-1, 1) (10x^4+x^9) d x}', key: wholeNumber(integrate((x) => 10 * x ** 4 + x ** 9, -1, 1)), slips: [2, 0] },
  { raw: 'is an even function and', key: (() => { const f = (x) => (7 / 9) * x * x; assert.ok(near(integrate(f, 0, 3), 7)); return wholeNumber(integrate(f, -3, 3)); })(), slips: [7, 0] },
  { raw: 'Let {m:f(x)=x^2+1}. Find', key: wholeNumber(integrate(ratio((x) => x * x + 1, 10), 0, 10)), slips: [10, 50] },
  { raw: '{m:int(0, 12) frac(e^x', key: wholeNumber(integrate((x) => Math.exp(x) / (Math.exp(x) + Math.exp(12 - x)), 0, 12)), slips: [12, 3] },
  { raw: '{m:int(0, 6) (x^2+(6-x)^2) d x}', key: wholeNumber(integrate((x) => x * x + (6 - x) ** 2, 0, 6)), slips: [72, 6] },
  { raw: '{m:int(0, 14) frac(x+3, 20) d x}', key: wholeNumber(integrate((x) => (x + 3) / 20, 0, 14)), slips: [14, 20] },
  { raw: '{m:I(2, 2)=int', key: reciprocalOfBeta(2, 2), slips: [9] },
  { raw: '{m:I(3, 2)=int', key: reciprocalOfBeta(3, 2), slips: [12] },
  { raw: '{m:I(4, 2)=int', key: reciprocalOfBeta(4, 2), slips: [15] },
  { raw: '{m:I(5, 1)=int', key: reciprocalOfBeta(5, 1), slips: [12] },
  { raw: 'Let {m:F(x)=frac((x^2+3)^3, 6)}', key: wholeNumber(derivative((x) => (x * x + 3) ** 3 / 6, 1)), slips: [8, 96] },
  { raw: '{m:int(-3, 3) (x^5+2x^2) d x}', key: wholeNumber(integrate((x) => x ** 5 + 2 * x * x, -3, 3)), slips: [18, 0] },
  { raw: 'Let {m:f(x)=x^2+2}. Find', key: wholeNumber(integrate(ratio((x) => x * x + 2, 18), 0, 18)), slips: [18, 36] },
  { raw: '{m:I(3, 3)=int', key: reciprocalOfBeta(3, 3), slips: [16] },
  { raw: '{m:int(-3, 3) (x^3+4x^2) d x}', key: wholeNumber(integrate((x) => x ** 3 + 4 * x * x, -3, 3)), slips: [36, 0] },
  { raw: 'Let {m:f(x)=x^4+1}. Find', key: wholeNumber(integrate(ratio((x) => x ** 4 + 1, 12), 0, 12)), slips: [12, 3] },
  { raw: '{m:I(4, 3)=int', key: reciprocalOfBeta(4, 3), slips: [20] },
  { raw: 'Let {m:F(x)=frac((x^2+2)^4, 8)}', key: wholeNumber(derivative((x) => (x * x + 2) ** 4 / 8, 1)), slips: [216, 108] },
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
  assert.match(SOURCE, /data-checklist="step-integration-tricks"/);
  assert.match(SOURCE, /\{unlocks\}/);
  assert.deepEqual([...SOURCE.matchAll(/<h2>(\d+)\. ([^<]+)<\/h2>/g)].map((m) => Number(m[1])), [1, 2, 3]);
  assert.equal(/\b(just|simply|easy|easily|obviously|clearly)\b/i.test(plain(WHOLE_PAGE)), false, 'a banned word');
  assert.equal(/https?:\/\//.test(WHOLE_PAGE), false, 'no external link');
});


test('the worked examples, faded examples and explanations say what is true', () => {
  // lesson 1
  assert.equal(wholeNumber(integrate((x) => x ** 3 + 3 * x * x + x, -2, 2)), 16);
  assert.equal(wholeNumber(integrate((x) => x ** 5 + 5 * x ** 4 + x, -1, 1)), 2);
  assert.equal([(x) => x ** 3, (x) => x ** 4, (x) => x ** 3 + x, (x) => x * x + x, () => 5].filter((f) => range(-5, 5).every((x) => f(-x) === -f(x))).length, 2);
  assert.equal(wholeNumber(integrate((x) => 3 * x * x + x ** 3, -1, 1)), 2);
  assert.equal(wholeNumber(integrate((x) => x ** 3, -1, 1) + 0), 0);
  // lesson 2
  assert.ok(near(integrate(ratio((x) => x * x, 6), 0, 6), 3));
  assert.ok(near(integrate(ratio((x) => x ** 3, 8), 0, 8), 4));
  assert.ok(near(integrate(ratio((x) => x + 1, 4), 0, 4), 2));
  // the reflection really gives the same integral, for several functions and intervals
  for (const f of [(x) => x * x, (x) => Math.exp(x / 3), (x) => x ** 3 + 1]) for (const a of [3, 5, 7]) assert.ok(near(integrate(f, 0, a), integrate((x) => f(a - x), 0, a), 1e-6));
  // lesson 3
  assert.equal(reciprocalOfBeta(1, 1), 6);
  assert.equal(reciprocalOfBeta(2, 1), 12);
  assert.equal(reciprocalOfBeta(3, 1), 20);
  assert.equal(wholeNumber(1 / integrate((x) => x ** 4, 0, 1)), 5);
  // the reduction step I(m,n) = n/(m+1) I(m+1,n-1), and the product of integrals is never the integral of the product
  for (const [m, n] of [[1, 1], [2, 1], [2, 2], [3, 2], [1, 4]]) assert.ok(near(beta(m, n), (n / (m + 1)) * beta(m + 1, n - 1), 1e-9));
  for (const [m, n, slip] of [[2, 2, 9], [3, 2, 12], [4, 2, 15], [5, 1, 12], [3, 3, 16], [4, 3, 20]]) assert.equal(wholeNumber(1 / (integrate((x) => x ** m, 0, 1) * integrate((x) => (1 - x) ** n, 0, 1))), slip);
  // flip it and spot the mistake
  for (const x of [-2, -1, 0.5, 1, 2]) { assert.ok(near(derivative((t) => (t * t + 1) ** 3 / 6, x), x * (x * x + 1) ** 2, 1e-4)); assert.ok(near(derivative((t) => (t * t + 1) ** 3 / 3, x), 2 * x * (x * x + 1) ** 2, 1e-4)); assert.ok(near(derivative((t) => (t * t + 2) ** 4 / 8, x), x * (x * x + 2) ** 3, 1e-3)); }
  assert.ok(near(integrate((x) => x * x + x, -2, 2), 16 / 3, 1e-6));
  assert.ok(!near(integrate((x) => x * x * (1 - x) ** 2, 0, 1), 1 / 9));
  assert.equal(wholeNumber(integrate(ratio((x) => x + 1, 8), 0, 8)), 4);
});

test('the faded blanks are the values worked out here', () => {
  const faded = SOURCE.split('<div class="worked faded">').slice(1).map((block) => [...block.slice(0, block.indexOf('</details>')).matchAll(/class="blank" data-answers="([^"]*)"/g)].map((m) => Number(m[1])));
  assert.deepEqual(faded, [
    [wholeNumber(integrate((x) => x ** 3, -1, 1)), wholeNumber(2 * integrate((x) => 3 * x * x, 0, 1))],
    [wholeNumber(integrate(() => 1, 0, 8)), wholeNumber(integrate(ratio((x) => x ** 3, 8), 0, 8))],
    [wholeNumber(1 / integrate((x) => x ** 4, 0, 1)), reciprocalOfBeta(3, 1)],
  ]);
});

// ---------- From drill to exam: the derivation of the step and the long question on J_n, recomputed ----------
test('the page has its path box, From drill to exam with a 20-mark long question, and a Next line', () => {
  checkDrillToExamShape(SOURCE, 'step-integration-tricks');
});

test('the derived step I(m, n) = n/(m+1) I(m+1, n-1) agrees with the exact values m! n!/(m+n+1)!', () => {
  const { fr, mul, eq } = exact;
  const factorial = (k) => (k <= 1 ? 1n : BigInt(k) * factorial(k - 1));
  const I = (m, n) => fr(factorial(m) * factorial(n), factorial(m + n + 1));
  for (let m = 0; m <= 8; m += 1) for (let n = 1; n <= 8; n += 1) assert.ok(eq(I(m, n), mul(fr(n, m + 1), I(m + 1, n - 1))));
  // and the exact values agree with the integral itself
  const simpson = (f, a, b, steps = 2000) => { const h = (b - a) / steps; let s = f(a) + f(b); for (let i = 1; i < steps; i += 1) s += (i % 2 ? 4 : 2) * f(a + i * h); return (s * h) / 3; };
  for (const [m, n] of [[2, 2], [3, 1], [1, 4]]) assert.ok(Math.abs(simpson((x) => x ** m * (1 - x) ** n, 0, 1) - Number(I(m, n).n) / Number(I(m, n).d)) < 1e-12);
});

test('the long question on J_n: the relation, the exact values, the bounds and the ln 2 bounds are recomputed', () => {
  const { fr, add, sub, eq, lt, toNumber } = exact;
  const simpson = (f, a, b, steps = 4000) => { const h = (b - a) / steps; let s = f(a) + f(b); for (let i = 1; i < steps; i += 1) s += (i % 2 ? 4 : 2) * f(a + i * h); return (s * h) / 3; };
  const J = (n) => simpson((x) => x ** n / (1 + x), 0, 1);
  // exact form: J_n = rational part + (coefficient) ln 2, from J_0 = ln 2 and J_n = 1/n - J_(n-1)
  const exactJ = [{ r: fr(0), c: fr(1) }];
  for (let n = 1; n <= 12; n += 1) exactJ[n] = { r: sub(fr(1, n), exactJ[n - 1].r), c: sub(fr(0), exactJ[n - 1].c) };
  const value = ({ r, c }) => toNumber(r) + toNumber(c) * Math.LN2;
  for (let n = 0; n <= 12; n += 1) assert.ok(Math.abs(J(n) - value(exactJ[n])) < 1e-10, `J_${n}`);
  for (let n = 1; n <= 12; n += 1) assert.ok(Math.abs(J(n) + J(n - 1) - 1 / n) < 1e-10);
  assert.ok(eq(exactJ[1].r, fr(1)) && eq(exactJ[1].c, fr(-1)));
  assert.ok(eq(exactJ[2].r, fr(-1, 2)) && eq(exactJ[2].c, fr(1)));
  assert.ok(eq(exactJ[3].r, fr(5, 6)) && eq(exactJ[3].c, fr(-1)));
  assert.ok(eq(exactJ[4].r, fr(-7, 12)) && eq(exactJ[4].c, fr(1)));
  // (iii) decreasing, and 1/(2(n+1)) < J_n < 1/(2n)
  for (let n = 0; n <= 11; n += 1) assert.ok(J(n + 1) < J(n));
  for (let n = 1; n <= 12; n += 1) assert.ok(1 / (2 * (n + 1)) < J(n) && J(n) < 1 / (2 * n), `bounds at n = ${n}`);
  // (iv) (-1)^n J_n = ln 2 - S_n, where S_n = 1 - 1/2 + 1/3 - ...
  let partial = fr(0);
  for (let n = 1; n <= 12; n += 1) {
    partial = add(partial, fr((-1) ** (n - 1), n));
    const sign = (-1) ** n;
    // (-1)^n J_n = (-1)^n r_n + (-1)^n c_n ln 2 must be -S_n + ln 2
    assert.ok(eq(exactJ[n].c, fr(sign)), `ln 2 coefficient at n = ${n}`);
    assert.ok(eq(sign === 1 ? exactJ[n].r : sub(fr(0), exactJ[n].r), sub(fr(0), partial)), `rational part at n = ${n}`);
    assert.ok(Math.abs(sign * J(n) - (Math.LN2 - toNumber(partial))) < 1e-10);
  }
  const S4 = add(add(fr(1), fr(-1, 2)), add(fr(1, 3), fr(-1, 4)));
  assert.ok(eq(S4, fr(7, 12)));
  assert.ok(eq(add(fr(7, 12), fr(1, 10)), fr(41, 60)) && eq(add(fr(7, 12), fr(1, 8)), fr(17, 24)));
  assert.ok(toNumber(fr(41, 60)) < Math.LN2 && Math.LN2 < toNumber(fr(17, 24)));
  assert.ok(lt(fr(41, 60), fr(17, 24)));
});
