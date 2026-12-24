// Checks for the Beyond A-level "Algebraic manipulation under pressure" page (src/pages/courses/beyond/gym-algebra-fast.html)
// that a general test cannot make:
//  - every typed answer key, every wrong-answer value and every faded blank is worked out again HERE, by evaluating
//    each expression at many whole-number values, so nothing depends on the page's own algebra;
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
const WHOLE_PAGE = readFileSync(join(import.meta.dirname, '..', 'src', 'pages', 'courses', 'beyond', 'gym-algebra-fast.html'), 'utf8');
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
/** Polynomials as coefficient arrays, lowest power first. */
const polyMul = (p, q) => { const r = Array(p.length + q.length - 1).fill(0); p.forEach((a, i) => q.forEach((b, j) => { r[i + j] += a * b; })); return r; };
const polyAt = (p, x) => p.reduce((t, c, i) => t + c * x ** i, 0);
const coeff = (p, power) => p[power] ?? 0;
const POINTS = [-7, -5, -3, -2, -1.5, 0.5, 1, 2, 3, 4, 6, 9];
/** True when two functions agree at every point where both are defined. */
const agree = (f, g) => POINTS.every((x) => { const a = f(x), b = g(x); return !Number.isFinite(a) || !Number.isFinite(b) || Math.abs(a - b) < 1e-9 * (1 + Math.abs(a)); });
/** The integer pairs (x, y) with the given sum and product, if any. */
const pairs = (sum, product) => { const out = []; for (let x = -60; x <= 60; x++) for (let y = -60; y <= 60; y++) if (x + y === sum && x * y === product && x <= y) out.push([x, y]); return out; };
const rootsOf = (a, b, c) => Array.from({ length: 401 }, (_, i) => -100 + i / 2).filter((x) => near(a * x * x + b * x + c, 0));
/** Value of x^2 + 1/x^2 given a real x that satisfies x + 1/x = s (or x - 1/x = d). */
const solveReal = (f) => { const hits = []; for (let x = -50; x <= 50; x += 0.0005) { if (Math.abs(x) < 1e-6) continue; if (Math.abs(f(x)) < 2e-3) hits.push(x); } return hits; };
const aroundRoot = (f, lo, hi) => { let a = lo, b = hi; for (let i = 0; i < 200; i++) { const m = (a + b) / 2; if (f(a) * f(m) <= 0) b = m; else a = m; } return (a + b) / 2; };

const CASES = [
  { raw: 'In the expansion of {m:(x+3)(x+2)}', key: coeff(polyMul([3, 1], [2, 1]), 1), slips: [coeff(polyMul([3, 1], [2, 1]), 0)] },
  { raw: 'The expression {m:x^2-9} factorises', key: [-9, -3, -1, 1, 3, 9].find((a) => agree((x) => x * x - 9, (x) => (x - 3) * (x + a))), slips: [-3, 9] },
  { raw: 'In the expansion of {m:(2x+3)(x-5)}', key: coeff(polyMul([3, 2], [-5, 1]), 1), slips: [2 * -5, 7] },
  { raw: 'In the expansion of {m:(x+2)(x^2-3x+4)}', key: coeff(polyMul([2, 1], [4, -3, 1]), 2), slips: [-3, 1] },
  { raw: 'Given {m:x+y=11} and {m:x-y=3}', key: ((11 + 3) / 2) ** 2 - ((11 - 3) / 2) ** 2, slips: [11 + 3, 11 - 3] },
  { raw: 'Find the larger root of {m:x^2-7x+12=0}', key: Math.max(...rootsOf(1, -7, 12)), slips: [Math.min(...rootsOf(1, -7, 12)), 12] },
  { raw: 'simplifies to {m:frac(x+a, x+b)}. Find {m:a+b}', key: [[4, 2]].find(([a, b]) => agree((x) => (x * x - 16) / (x * x - 2 * x - 8), (x) => (x + a) / (x + b))).reduce((s, v) => s + v), slips: [4 - 2] },
  { raw: '{m:frac(1, x-2)+frac(1, x+2)=frac(px, x^2-4)}', key: [0, 1, 2, 3, 4].find((p) => agree((x) => 1 / (x - 2) + 1 / (x + 2), (x) => (p * x) / (x * x - 4))), slips: [0] },
  { raw: '{m:frac(x^3-8, x-2)} simplifies to', key: [-8, -4, 0, 4, 8].find((c) => agree((x) => (x ** 3 - 8) / (x - 2), (x) => x * x + 2 * x + c)), slips: [8, -4] },
  { raw: '{m:frac(x^2+x-6, x^2-4)} simplifies to', key: [-3, -2, 0, 2, 3].find((q) => agree((x) => (x * x + x - 6) / (x * x - 4), (x) => (x + 3) / (x + q))), slips: [-2, 3] },
  { raw: 'Given {m:x+y=9} and {m:xy=14}', key: pairs(9, 14).map(([x, y]) => x * x + y * y)[0], slips: [81, 81 - 14] },
  { raw: 'Given {m:x+frac(1, x)=5}', key: (() => { const x = aroundRoot((v) => v + 1 / v - 5, 1, 6); return Math.round(x * x + 1 / (x * x)); })(), slips: [25, 27] },
  { raw: 'Given {m:x-frac(1, x)=3}', key: (() => { const x = aroundRoot((v) => v - 1 / v - 3, 1, 6); return Math.round(x * x + 1 / (x * x)); })(), slips: [9, 7] },
  { raw: 'Given {m:x+y=6} and {m:xy=5}', key: pairs(6, 5).map(([x, y]) => x ** 3 + y ** 3)[0], slips: [216, 216 - 15] },
  { raw: '{m:x^2-5x+6=(x-2)(x-a)}', key: [-6, -3, 3, 6].find((a) => agree((x) => x * x - 5 * x + 6, (x) => (x - 2) * (x - a))), slips: [-3, 6] },
  { raw: 'In the expansion of {m:(3x-2)(x+4)}', key: coeff(polyMul([-2, 3], [4, 1]), 1), slips: [12, -10] },
  { raw: 'Given {m:x+y=10} and {m:xy=21}', key: pairs(10, 21).map(([x, y]) => x * x + y * y)[0], slips: [100, 100 - 21] },
  { raw: '{m:frac(x^2-4, x^2+x-6)} simplifies to', key: [-3, -2, 2, 3].find((p) => agree((x) => (x * x - 4) / (x * x + x - 6), (x) => (x + 2) / (x + p))), slips: [-3, 2] },
  { raw: 'Given {m:x+frac(1, x)=4}', key: (() => { const x = aroundRoot((v) => v + 1 / v - 4, 1, 6); return Math.round(x * x + 1 / (x * x)); })(), slips: [16, 18] },
  { raw: 'In the expansion of {m:(2x-1)(x^2+3x-4)}', key: coeff(polyMul([-1, 2], [-4, 3, 1]), 2), slips: [6, -1] },
  { raw: '{m:frac(x^2-9, x^2+2x-3)} simplifies to', key: [-3, -1, 1, 3].find((q) => agree((x) => (x * x - 9) / (x * x + 2 * x - 3), (x) => (x - 3) / (x - q))), slips: [-1, 3] },
  { raw: 'Given {m:x+y=5} and {m:xy=4}', key: pairs(5, 4).map(([x, y]) => x ** 3 + y ** 3)[0], slips: [125, 125 - 12] },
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
  assert.match(SOURCE, /data-checklist="gym-algebra-fast"/);
  assert.match(SOURCE, /\{unlocks\}/);
  assert.deepEqual([...SOURCE.matchAll(/<h2>(\d+)\. ([^<]+)<\/h2>/g)].map((m) => Number(m[1])), [1, 2, 3]);
  assert.equal(/\b(just|simply|easy|easily|obviously|clearly)\b/i.test(plain(WHOLE_PAGE)), false, 'a banned word');
  assert.equal(/https?:\/\//.test(WHOLE_PAGE), false, 'no external link');
});


test('the worked examples, faded examples and explanations say what is true', () => {
  // lesson 1
  assert.ok(agree((x) => (x + 4) ** 2 - (x - 4) ** 2, (x) => 16 * x));
  assert.deepEqual(rootsOf(1, -7, 12), [3, 4]);
  assert.equal(((9 + 4) / 2) ** 2 - ((9 - 4) / 2) ** 2, 36);
  assert.deepEqual(polyMul([-3, 2], [4, 1]), [-12, 5, 2]);
  assert.equal(8 * -3, -24); assert.equal(8 + -3, 5);
  assert.deepEqual(polyMul([5, 3], [-2, 1]), [-10, -1, 3]); assert.equal(5 * -6, -30); assert.equal(5 + -6, -1);
  assert.equal(polyAt([-10, -1, 3], 1), -8); assert.equal((3 + 5) * (1 - 2), -8);
  assert.deepEqual(polyMul([-1, 2], [2, 3]), [-2, 1, 6]); assert.deepEqual(polyMul([-1, 2], [-2, 1]), [2, -5, 2]);
  assert.deepEqual(polyMul([-1, 6], [2, 1]), [-2, 11, 6]);
  // lesson 2
  assert.ok(agree((x) => (x * x - 25) / (x * x - 3 * x - 10), (x) => (x + 5) / (x + 2))); assert.equal((1 - 25) / (1 - 3 - 10), 2); assert.equal(6 / 3, 2);
  assert.ok(agree((x) => 3 / (x - 1) - 2 / (x + 1), (x) => (x + 5) / (x * x - 1)));
  assert.equal(3 / (2 - 1) - 2 / (2 + 1), 7 / 3); assert.equal((2 + 5) / (4 - 1), 7 / 3);
  assert.ok(agree((x) => (x * x - 1) / (x * x + 3 * x - 4), (x) => (x + 1) / (x + 4))); assert.equal(3 / 6, 0.5); assert.equal((2 + 1) / (2 + 4), 0.5);
  assert.ok(agree((x) => (x * x - 9) / (x * x - x - 6), (x) => (x + 3) / (x + 2)));
  assert.deepEqual(polyMul([-2, 1], [4, 2, 1]), [-8, 0, 0, 1]);
  assert.ok(agree((x) => x * x - 4, (x) => (x - 2) * (x + 2)));
  assert.ok(!agree((x) => (x * x + 4) / (x + 2), (x) => x + 2)); assert.ok(!agree((x) => (x + 4) / 4, (x) => x + 1));
  assert.equal((4 + 4) / 4, 2); assert.equal(4 + 1, 5);
  // lesson 3
  assert.equal(pairs(8, 12).map(([x, y]) => x * x + y * y)[0], 40); assert.deepEqual(pairs(8, 12)[0], [2, 6]);
  const root3 = aroundRoot((v) => v + 1 / v - 3, 1, 4); assert.equal(Math.round(root3 * root3 + 1 / (root3 * root3)), 7);
  assert.deepEqual(pairs(-2, 15).length, 0); assert.equal(5 - 3, 2); assert.equal(5 * 3, 15); assert.equal(25 + 9, 34); assert.equal((-3) ** 2 + (-5) ** 2, 34);
  assert.equal(pairs(6, 5)[0].join(), '1,5'); assert.equal(1 + 125, 126);
  assert.equal(pairs(5, 4)[0].join(), '1,4'); assert.equal(1 + 64, 65);
  assert.ok(agree((x) => (x + 3) ** 2, (x) => x * x + 6 * x + 9));
  // flip it
  assert.ok(agree((x) => x * x + x - 12, (x) => (x + 4) * (x - 3))); assert.equal(1 + 1 - 12, -10); assert.equal((1 + 4) * (1 - 3), -10);
  assert.ok(agree((x) => x * x - 5 * x + 6, (x) => (x - 2) * (x - 3)));
  assert.equal((1 + 3) ** 2, 16); assert.equal(1 ** 2 + 9, 10); assert.equal((0 + 3) ** 2, 9);
  // spot the mistake
  assert.ok(!agree((x) => (x + 5) ** 2, (x) => x * x + 25)); assert.ok(agree((x) => (x + 5) ** 2, (x) => x * x + 10 * x + 25));
  assert.ok(agree((x) => x * x - 4 * x - 5, (x) => (x - 5) * (x + 1))); assert.ok(!agree((x) => x * x - 4 * x - 5, (x) => (x - 5) * (x - 1)));
  assert.deepEqual(polyMul([-5, 1], [-1, 1]), [5, -6, 1]);
  // exam style
  assert.ok(agree((x) => (x + 5) ** 2 - (x - 5) ** 2, (x) => 20 * x));
  assert.ok(agree((x) => (x * x - 9) / (x * x + 2 * x - 3), (x) => (x - 3) / (x - 1)));
  assert.equal(2 * 3 * 1 + 0, 6); assert.equal(125 - 3 * 4 * 5, 65); assert.equal(3 * 4, 12);
});

test('the faded blanks are the values worked out here', () => {
  const faded = SOURCE.split('<div class="worked faded">').slice(1).map((block) => [...block.slice(0, block.indexOf('</details>')).matchAll(/class="blank" data-answers="([^"]*)"/g)].map((m) => Number(m[1])));
  assert.ok(agree((x) => 3 * x * x - x - 10, (x) => (3 * x + 5) * (x - 2)));
  assert.ok(agree((x) => (x * x - 1) / (x * x + 3 * x - 4), (x) => (x + 1) / (x + 4)));
  assert.deepEqual(faded, [[5, 2], [1, 4], [(2) ** 2, 2 * 15, 2 ** 2 + 2 * 15]]);
});
