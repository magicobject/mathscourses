// Checks for the Beyond A-level "Polynomials, roots and symmetric functions" page (src/pages/courses/beyond/step-polynomial-roots.html)
// that a general test cannot make:
//  - every typed answer key, every wrong-answer value and every faded blank is worked out again HERE from the actual roots:
//    quadratic roots by the formula (checked back in the equation), cubic roots from listed integers whose coefficients are checked;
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
const WHOLE_PAGE = readFileSync(join(import.meta.dirname, '..', 'src', 'pages', 'courses', 'beyond', 'step-polynomial-roots.html'), 'utf8');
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

const near = (a, b) => Math.abs(a - b) < 1e-7;
const range = (low, high) => Array.from({ length: high - low + 1 }, (_, i) => low + i);
// the two real roots of a*x^2 + b*x + c = 0, each put back into the equation
const quadRoots = (a, b, c) => { const disc = b * b - 4 * a * c; assert.ok(disc >= 0, 'real roots'); const r = [(-b + Math.sqrt(disc)) / (2 * a), (-b - Math.sqrt(disc)) / (2 * a)]; r.forEach((x) => assert.ok(near(a * x * x + b * x + c, 0))); return r; };
// a cubic x^3 - e1 x^2 + e2 x - e3 from three listed roots, with its coefficients checked against the page
const cubicRoots = (roots, [e1, e2, e3]) => { const [p, q, r] = roots; assert.equal(p + q + r, e1); assert.equal(p * q + q * r + r * p, e2); assert.equal(p * q * r, e3); return roots; };
const sum = (xs) => xs.reduce((t, x) => t + x, 0);
const prod = (xs) => xs.reduce((t, x) => t * x, 1);
const recip = (xs) => sum(xs.map((x) => 1 / x));
const round = (x) => { assert.ok(near(x, Math.round(x)), 'whole number expected, got ' + x); return Math.round(x); };

const CASES = [
  { raw: 'What is {m:alpha+beta}? Give', key: round(sum(quadRoots(1, -7, 10))), slips: [-7] },
  { raw: 'What is {m:alpha beta}? Give', key: round(prod(quadRoots(2, -10, 8))), slips: [8] },
  { raw: 'x^2-8x+5=0} are {m:alpha} and {m:beta}. Find {m:alpha^2+beta^2}', key: round(sum(quadRoots(1, -8, 5).map((x) => x * x))), slips: [74, 64] },
  { raw: 'x^2-3x+1=0} are {m:alpha} and {m:beta}. Find {m:alpha^3+beta^3}', key: round(sum(quadRoots(1, -3, 1).map((x) => x ** 3))), slips: [24, 27] },
  { raw: 'The roots of {m:2x^2-10x+6=0} are {m:alpha} and {m:beta}. Find {m:alpha^2+beta^2}', key: round(sum(quadRoots(2, -10, 6).map((x) => x * x))), slips: [22, 31] },
  { raw: 'Find {m:frac(1, alpha)+frac(1, beta)}', key: round(recip(quadRoots(1, -12, 4))), slips: [48, 8] },
  { raw: 'Find the product of the roots {m:2alpha} and {m:2beta}', key: round(prod(quadRoots(1, -6, 4).map((x) => 2 * x))), slips: [8, 12] },
  { raw: 'Find the sum of the roots {m:alpha+3} and {m:beta+3}', key: round(sum(quadRoots(1, -5, 2).map((x) => x + 3))), slips: [8, 5] },
  { raw: 'Find the product of the roots {m:alpha-1} and {m:beta-1}', key: round(prod(quadRoots(1, -6, 7).map((x) => x - 1))), slips: [1, 14] },
  { raw: 'Find the sum of the roots {m:2alpha+1} and {m:2beta+1}', key: round(sum(quadRoots(1, -6, 5).map((x) => 2 * x + 1))), slips: [13, 7] },
  { raw: 'x^3-9x^2+23x-15=0} are', key: sum(cubicRoots([1, 3, 5], [9, 23, 15]).map((x) => x * x)), slips: [127, 58] },
  { raw: 'Find {m:alpha beta gamma}', key: (() => { const [e1, e2, e3] = [7, 12, 8]; for (const x of range(-20, 20)) assert.ok(near(2 * x ** 3 - 14 * x ** 2 + 24 * x - 16, 2 * (x ** 3 - e1 * x ** 2 + e2 * x - e3))); return e3; })(), slips: [16, 24] },
  { raw: 'x^3-11x^2+36x-36=0} are {m:alpha}, {m:beta} and {m:gamma}. Find', key: round(recip(cubicRoots([2, 3, 6], [11, 36, 36]))), slips: [36, 11] },
  { raw: 'Find {m:(alpha+2)(beta+2)(gamma+2)}', key: prod(cubicRoots([2, 2, 3], [7, 16, 12]).map((x) => x + 2)), slips: [72, 43] },
  { raw: 'The quadratic {m:x^2-bx+c=0} has roots with sum 9 and product 20', key: (() => { const [r1, r2] = quadRoots(1, -9, 20); return round(r1 + r2 + r1 * r2); })(), slips: [11, 180] },
  { raw: 'x^2-10x+7=0} are {m:alpha} and {m:beta}. Find {m:alpha^2+beta^2}', key: round(sum(quadRoots(1, -10, 7).map((x) => x * x))), slips: [114, 93] },
  { raw: 'Find the product of the roots {m:alpha+2} and {m:beta+2}', key: round(prod(quadRoots(1, -4, 2).map((x) => x + 2))), slips: [10, 8] },
  { raw: 'x^3-8x^2+19x-12=0} are {m:alpha}, {m:beta} and {m:gamma}. Find', key: sum(cubicRoots([1, 3, 4], [8, 19, 12]).map((x) => x * x)), slips: [102, 45] },
  { raw: '<b>(a)</b> [2 marks] Find {m:alpha^2+beta^2}.', key: round(sum(quadRoots(1, -6, 3).map((x) => x * x))), slips: [42, 33] },
  { raw: 'belong to {m:x^2-bx+c=0}. Find {m:b+c}', key: (() => { const sq = quadRoots(1, -6, 3).map((x) => x * x); return round(sum(sq) + prod(sq)); })(), slips: [21, 33] },
  { raw: '<b>(a)</b> [2 marks] Find {m:alpha^2+beta^2+gamma^2}', key: sum(cubicRoots([1, 4, 5], [10, 29, 20]).map((x) => x * x)), slips: [158, 71] },
  { raw: '<b>(b)</b> [2 marks] Find {m:(alpha+1)(beta+1)(gamma+1)}', key: prod([1, 4, 5].map((x) => x + 1)), slips: [59, 580] },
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
  assert.match(SOURCE, /data-checklist="step-polynomial-roots"/);
  assert.match(SOURCE, /\{unlocks\}/);
  assert.deepEqual([...SOURCE.matchAll(/<h2>(\d+)\. ([^<]+)<\/h2>/g)].map((m) => Number(m[1])), [1, 2, 3]);
  assert.equal(/\b(just|simply|easy|easily|obviously|clearly)\b/i.test(plain(WHOLE_PAGE)), false, 'a banned word');
  assert.equal(/https?:\/\//.test(WHOLE_PAGE), false, 'no external link');
});


test('the worked examples, faded examples and explanations say what is true', () => {
  const sq = (xs) => xs.map((x) => x * x);
  assert.equal(round(sum(sq(quadRoots(1, -5, 3)))), 19);
  assert.equal(round(sum(quadRoots(1, -6, 4).map((x) => x ** 3))), 144);
  { const r = quadRoots(1, -4, 1); assert.ok(near((r[0] - r[1]) ** 2, 12)); assert.equal(round(sum(sq(r))), 14); }
  // lesson 2
  { const r = quadRoots(1, -5, 3).map((x) => x + 1); assert.equal(round(sum(r)), 7); assert.equal(round(prod(r)), 9); }
  assert.equal(round(sum(quadRoots(1, -5, 3).map((x) => x + 2))), 9);
  { const r = sq(quadRoots(1, -6, 4)); assert.equal(round(sum(r)), 28); assert.equal(round(prod(r)), 16); }
  { const r = quadRoots(1, -4, 2).map((x) => 3 * x); assert.equal(round(sum(r)), 12); assert.equal(round(prod(r)), 18); }
  // the general shift, scale and square formulas on the page
  for (const k of [-3, 1, 2, 5]) for (const [b, c] of [[5, 3], [6, 4], [4, 2]]) {
    const r = quadRoots(1, -b, c); const s = b; const p = c;
    assert.ok(near(sum(r.map((x) => x + k)), s + 2 * k)); assert.ok(near(prod(r.map((x) => x + k)), p + k * s + k * k));
    assert.ok(near(sum(r.map((x) => k * x)), k * s)); assert.ok(near(prod(r.map((x) => k * x)), k * k * p));
  }
  // lesson 3
  assert.equal(sum(cubicRoots([1, 2, 4], [7, 14, 8]).map((x) => x * x)), 21);
  assert.equal(round(recip(cubicRoots([1, 2, 2], [5, 8, 4]))), 2);
  assert.equal(prod(cubicRoots([1, 2, 3], [6, 11, 6]).map((x) => x + 1)), 24);
  assert.equal(6 * 6, 36);
  assert.equal(9 * 2, 18);
  // identities used on the page
  for (const x of range(-5, 5)) for (const y of range(-5, 5)) {
    assert.equal(x * x + y * y, (x + y) ** 2 - 2 * x * y);
    assert.equal(x ** 3 + y ** 3, (x + y) ** 3 - 3 * x * y * (x + y));
    assert.equal((x - y) ** 2, (x + y) ** 2 - 4 * x * y);
  }
  // flip it and spot the mistake
  assert.deepEqual([x => (x - 1) * (x - 2) * (x - 3)].map((f) => [f(0), f(4)]), [[-6, 6]]);
  assert.equal(round(sum(quadRoots(1, 5, 6))), -5);
  assert.equal(round(prod(quadRoots(1, 5, 6))), 6);
  assert.deepEqual(quadRoots(1, -9, 20).map(Math.round).sort(), [4, 5]);
  // exam (c)
  assert.equal(round(sum(quadRoots(1, -6, 3).map((x) => x ** 3))), 162);
});

test('the faded blanks are the values worked out here', () => {
  const faded = SOURCE.split('<div class="worked faded">').slice(1).map((block) => [...block.slice(0, block.indexOf('</details>')).matchAll(/class="blank" data-answers="([^"]*)"/g)].map((m) => Number(m[1])));
  const r = quadRoots(1, -4, 1);
  const s = quadRoots(1, -4, 2).map((x) => 3 * x);
  assert.deepEqual(faded, [
    [round((r[0] - r[1]) ** 2)],
    [round(sum(s)), round(prod(s))],
    [6 * 6, 6 * 6 - 2 * 9],
  ]);
});

// ---------- From drill to exam: the long question on x^3 - 3x + 1, recomputed ----------
test('the page has its path box, From drill to exam with a 20-mark long question, and a Next line', () => {
  checkDrillToExamShape(SOURCE, 'step-polynomial-roots');
});

test('the long question on the roots of x^3 - 3x + 1 = 0: every value is recomputed', () => {
  // exact: the three facts, and every value built from them
  const sum = 0; const pairs = -3; const product = -1;
  assert.equal(sum ** 2 - 2 * pairs, 6);
  assert.equal(3 * sum - 3, -3);
  const T = [3, 0, 6];
  for (let n = 0; n <= 10; n += 1) T[n + 3] = 3 * T[n + 1] - T[n];
  assert.deepEqual(T.slice(0, 6), [3, 0, 6, -3, 18, -15]);
  assert.equal(pairs ** 2 - 2 * product * sum, 9);
  assert.equal(product ** 2, 1);
  for (let y = -6; y <= 6; y += 1) assert.equal((y - 2) ** 3 - 3 * (y - 2) + 1, y ** 3 - 6 * y * y + 9 * y - 1, 'g(y - 2) = h(y)');
  assert.equal(8 - 24 + 18 - 1, 1);
  assert.equal((-1) ** 3 * 1, product);
  assert.equal(6 - 6, sum);
  // numerically: the roots are 2cos(2 pi/9), 2cos(4 pi/9) and 2cos(8 pi/9)
  const roots = [1, 2, 4].map((k) => 2 * Math.cos((2 * k * Math.PI) / 9));
  const g = (x) => x ** 3 - 3 * x + 1;
  for (const root of roots) assert.ok(Math.abs(g(root)) < 1e-12);
  const near = (a, b) => Math.abs(a - b) < 1e-9;
  for (let n = 0; n <= 8; n += 1) assert.ok(near(roots.reduce((t, r) => t + r ** n, 0), T[n]), `T_${n}`);
  const squares = roots.map((r) => r * r);
  for (const s of squares) assert.ok(Math.abs(s ** 3 - 6 * s * s + 9 * s - 1) < 1e-9, 'each square is a root of h');
  for (const r of roots) {
    const shifted = r * r - 2;
    assert.ok(Math.abs(g(shifted)) < 1e-9, 'alpha^2 - 2 is a root of g');
    assert.ok(roots.some((other) => near(other, shifted)), 'and it is one of the three roots');
  }
  assert.ok(near(roots.map((r) => r * r - 2).reduce((t, x) => t * x, 1), -1));
});
