// Checks for the Beyond A-level "Curve sketching and families of curves" page (src/pages/courses/beyond/step-curve-families.html)
// that a general test cannot make:
//  - every typed answer key, every wrong-answer value and every faded blank is worked out again HERE: the number of different real
//    roots is counted by scanning the curve for sign changes (no sketch or formula), tangent values by the lowest point of the
//    quadratic found by scanning, and equations from roots by solving for the multiplier;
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
const WHOLE_PAGE = readFileSync(join(import.meta.dirname, '..', 'src', 'pages', 'courses', 'beyond', 'step-curve-families.html'), 'utf8');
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
// number of different real roots of g, found by scanning for sign changes on a fine grid (a touching root is not counted: it is not a crossing)
const crossingCount = (g, from = -40, to = 40, step = 0.0005) => { let count = 0; let previous = g(from); for (let x = from + step; x <= to; x += step) { const current = g(x); if (previous * current < 0) count += 1; previous = current; } return count; };
// whole numbers k in [low, high] for which f(x) = k has exactly the wanted number of crossings
const countValuesOfK = (f, low, high, wanted) => range(low, high).filter((k) => crossingCount((x) => f(x) - k) === wanted).length;
// the lowest height of g on a grid that includes every half-whole-number
const lowestValue = (g, from = -50, to = 50, step = 0.001) => { let lowest = Infinity; for (let x = from; x <= to; x += step) lowest = Math.min(lowest, g(x)); return lowest; };
const linesTouching = (curve, candidates, lineFor) => candidates.filter((k) => near(lowestValue((x) => curve(x) - lineFor(k)(x)), 0, 1e-5));
const linesCrossingTwice = (curve, candidates, lineFor) => candidates.filter((k) => lowestValue((x) => curve(x) - lineFor(k)(x)) < -1e-6);
const modulusSum = (...points) => (x) => points.reduce((total, p) => total + Math.abs(x - p), 0);
const multiplierFromPoint = (roots, point) => point.y / roots.reduce((product, r) => product * (point.x - r), 1);

const CASES = [
  { raw: 'How many different real roots does {m:x^2-6x+9=0} have', key: (() => { const g = (x) => x * x - 6 * x + 9; return [3].filter((x) => near(g(x), 0)).length; })(), slips: [2] },
  { raw: 'If {m:y=2(x-1)(x-3)}', key: 2 * (0 - 1) * (0 - 3), slips: [0] },
  { raw: '{m:x^2-10x=k} have two different real roots', key: countValuesOfK((x) => x * x - 10 * x, -30, 0, 2), slips: [26] },
  { raw: '{m:x^3-12x=k} have exactly three', key: countValuesOfK((x) => x ** 3 - 12 * x, -20, 20, 3), slips: [33] },
  { raw: '{m:x^4-8x^2=k} have exactly four', key: countValuesOfK((x) => x ** 4 - 8 * x * x, -20, 5, 4), slips: [17] },
  { raw: '{m:x^3-3x^2-24x=k} have exactly three', key: countValuesOfK((x) => x ** 3 - 3 * x * x - 24 * x, -100, 40, 3), slips: [109] },
  { raw: 'positive {m:k} does {m:y=kx} touch {m:y=x^2+49}', key: linesTouching((x) => x * x + 49, range(1, 40), (k) => (x) => k * x)[0], slips: [196, 7] },
  { raw: 'For which {m:c} does {m:y=6x+c} touch {m:y=x^2+10}', key: linesTouching((x) => x * x + 10, range(-30, 30), (c) => (x) => 6 * x + c)[0], slips: [10, 9] },
  { raw: 'does {m:y=kx} cross {m:y=x^2+81} at two different points', key: linesCrossingTwice((x) => x * x + 81, range(1, 25), (k) => (x) => k * x).length, slips: [8, 25] },
  { raw: 'does {m:y=2x+c} cross {m:y=x^2} at two different points', key: linesCrossingTwice((x) => x * x, range(-5, 5), (c) => (x) => 2 * x + c).length, slips: [7] },
  { raw: '{m:abs(x-2)+abs(x+4)=k} have exactly two', key: countValuesOfK(modulusSum(2, -4), 0, 15, 2), slips: [10] },
  { raw: '{m:abs(x)+abs(x-8)=k} have infinitely many', key: lowestValue(modulusSum(0, 8), -30, 30, 0.5), slips: [4] },
  { raw: 'smallest value of {m:abs(x)+abs(x-4)+abs(x-10)}', key: lowestValue(modulusSum(0, 4, 10), -30, 30, 0.5), slips: [14, 16] },
  { raw: '{m:abs(x-2)+abs(x+7)=k} have exactly two', key: countValuesOfK(modulusSum(2, -7), 0, 14, 2), slips: [6] },
  { raw: 'A cubic has roots at 1, 2 and 3', key: (() => { const a = multiplierFromPoint([1, 2, 3], { x: 0, y: -12 }); return a * (4 - 1) * (4 - 2) * (4 - 3); })(), slips: [6] },
  { raw: '{m:x^2-8x=k} have two different real roots', key: countValuesOfK((x) => x * x - 8 * x, -20, 0, 2), slips: [17, 15] },
  { raw: 'positive {m:k} does {m:y=kx} touch {m:y=x^2+36}', key: linesTouching((x) => x * x + 36, range(1, 40), (k) => (x) => k * x)[0], slips: [36, 6] },
  { raw: '{m:abs(x-1)+abs(x+6)=k} have exactly two', key: countValuesOfK(modulusSum(1, -6), 0, 14, 2), slips: [8] },
  { raw: '{m:x^3-48x=k} have exactly three', key: countValuesOfK((x) => x ** 3 - 48 * x, -300, 300, 3), slips: [257] },
  { raw: 'positive {m:k} does {m:y=kx} touch {m:y=x^2+64}', key: linesTouching((x) => x * x + 64, range(1, 40), (k) => (x) => k * x)[0], slips: [64, 8] },
  { raw: '{m:abs(x-2)+abs(x-9)=k} have exactly two', key: countValuesOfK(modulusSum(2, 9), 0, 20, 2), slips: [14] },
  { raw: 'A parabola has roots at 2 and 6', key: (() => { const a = multiplierFromPoint([2, 6], { x: 0, y: 24 }); return a * (7 - 2) * (7 - 6); })(), slips: [5] },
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
  assert.match(SOURCE, /data-checklist="step-curve-families"/);
  assert.match(SOURCE, /\{unlocks\}/);
  assert.deepEqual([...SOURCE.matchAll(/<h2>(\d+)\. ([^<]+)<\/h2>/g)].map((m) => Number(m[1])), [1, 2, 3]);
  assert.equal(/\b(just|simply|easy|easily|obviously|clearly)\b/i.test(plain(WHOLE_PAGE)), false, 'a banned word');
  assert.equal(/https?:\/\//.test(WHOLE_PAGE), false, 'no external link');
});


test('the worked examples, faded examples and explanations say what is true', () => {
  // lesson 1
  assert.equal(countValuesOfK((x) => x * x - 4 * x, -5, 5, 2), 9);
  assert.equal(countValuesOfK((x) => x ** 3 - 3 * x, -5, 5, 3), 3);
  assert.equal(countValuesOfK((x) => x * x - 6 * x, -10, 2, 2), 11);
  assert.ok(near(lowestValue((x) => x * x - 6 * x), -9, 1e-5));
  assert.ok(near(lowestValue((x) => x * x - 4 * x), -4, 1e-5));
  assert.equal(crossingCount((x) => x * x - 4 * x + 4), 0, 'the line y = -4 only touches');
  // turning heights quoted on the page
  assert.equal(2 ** 3 - 12 * 2, -16);
  assert.equal((-2) ** 3 - 12 * -2, 16);
  assert.equal(4 ** 3 - 3 * 16 - 24 * 4, -80);
  assert.equal((-2) ** 3 - 3 * 4 - 24 * -2, 28);
  assert.equal(4 ** 3 - 48 * 4, -128);
  assert.equal(2 ** 4 - 8 * 4, -16);
  // lesson 2
  assert.deepEqual(linesTouching((x) => x * x + 9, range(1, 20), (k) => (x) => k * x), [6]);
  assert.deepEqual(linesTouching((x) => x * x + 16, range(1, 20), (k) => (x) => k * x), [8]);
  assert.deepEqual(linesTouching((x) => x * x + 25, range(1, 20), (k) => (x) => k * x), [10]);
  assert.deepEqual(linesTouching((x) => x * x + 4, range(-10, 10), (c) => (x) => 2 * x + c), [3]);
  assert.equal(10 ** 2, 4 * 25);
  for (const c of [4, 9, 16, 25]) assert.ok(near(lowestValue((x) => x * x + c - 2 * Math.sqrt(c) * x), 0, 1e-5), 'k squared = 4c touches');
  // lesson 3
  assert.equal(countValuesOfK(modulusSum(3, -1), 0, 10, 2), 6);
  assert.equal(countValuesOfK(modulusSum(2), -3, 3, 2), 3);
  assert.equal(countValuesOfK(modulusSum(1, 7), 0, 12, 2), 6);
  assert.equal(lowestValue(modulusSum(3, -1), -30, 30, 0.5), 4);
  assert.equal(lowestValue(modulusSum(1, 7), -30, 30, 0.5), 6);
  assert.equal(modulusSum(0, 4, 10)(0), 14); assert.equal(modulusSum(0, 4, 10)(10), 16);
  assert.equal(crossingCount((x) => modulusSum(1, 5)(x) - 3), 0);
  // flip it
  assert.equal(multiplierFromPoint([1, 5], { x: 0, y: 10 }), 2);
  assert.equal(2 * (6 - 1) * (6 - 5), 10);
  assert.equal(multiplierFromPoint([1, 2, 3], { x: 0, y: -12 }), 2);
  // the cubic with a touching root at 2 and a crossing root at -1 changes sign at -1 only
  { const f = (x) => (x - 2) ** 2 * (x + 1); assert.ok(f(-2) < 0 && f(0) > 0 && f(1) > 0 && f(3) > 0); }
  // spot the mistake
  assert.equal(linesTouching((x) => x * x + 81, range(1, 40), (k) => (x) => k * x)[0], 18);
  assert.ok(lowestValue((x) => x * x + 2 * x) < -0.999 && lowestValue((x) => x * x + 2 * x) > -1.001);
  assert.equal(crossingCount((x) => x * x - 9 * x + 9), 2);
});

test('the faded blanks are the values worked out here', () => {
  const faded = SOURCE.split('<div class="worked faded">').slice(1).map((block) => [...block.slice(0, block.indexOf('</details>')).matchAll(/class="blank" data-answers="([^"]*)"/g)].map((m) => Number(m[1])));
  assert.deepEqual(faded, [
    [-Math.round(lowestValue((x) => x * x - 6 * x)), countValuesOfK((x) => x * x - 6 * x, -10, 2, 2)],
    [4 * 25, linesTouching((x) => x * x + 25, range(1, 40), (k) => (x) => k * x)[0]],
    [Math.round(lowestValue(modulusSum(1, 7), -30, 30, 0.5)), countValuesOfK(modulusSum(1, 7), 0, 12, 2)],
  ]);
});

// ---------- From drill to exam: the asymptote example and the long question on (x^2 + lambda)/(x - 1), recomputed ----------
test('the page has its path box, From drill to exam with a 20-mark long question, and a Next line', () => {
  checkDrillToExamShape(SOURCE, 'step-curve-families');
});

test('the worked example: (2x + 1)/(x - 1) takes every value except 2, each once', () => {
  const { fr, add, sub, mul, div, eq } = exact;
  for (let k = -20; k <= 20; k += 1) {
    if (k === 2) continue;
    const x = div(fr(k + 1), fr(k - 2));
    assert.ok(!eq(x, fr(1)), 'never x = 1');
    assert.ok(eq(div(add(mul(fr(2), x), fr(1)), sub(x, fr(1))), fr(k)), `k = ${k}`);
  }
  for (let x = -9; x <= 9; x += 1) if (x !== 1) assert.ok(!eq(fr(2 * x + 1, x - 1), fr(2)), 'the value 2 is never taken');
  for (let x = -9; x <= 9; x += 1) if (x !== 1) assert.ok(eq(fr(2 * x + 1, x - 1), add(fr(2), fr(3, x - 1))));
});

test('the long question: asymptotes, turning points, the gap in the values and lambda = 8 are recomputed', () => {
  const curve = (lambda) => (x) => (x * x + lambda) / (x - 1);
  // (i) lambda = 3: y = x + 1 + 4/(x - 1), turning points (3, 6) minimum and (-1, -2) maximum, y-intercept -3
  for (let x = -9; x <= 9; x += 1) if (x !== 1) assert.ok(Math.abs(curve(3)(x) - (x + 1 + 4 / (x - 1))) < 1e-12);
  assert.equal(curve(3)(3), 6); assert.equal(curve(3)(-1), -2); assert.equal(curve(3)(0), -3);
  const slope = (x) => 1 - 4 / (x - 1) ** 2;
  assert.ok(slope(3) === 0 && slope(-1) === 0);
  assert.ok(8 / (3 - 1) ** 3 > 0 && 8 / (-1 - 1) ** 3 < 0);
  // (ii) no solutions exactly for -2 < k < 6: discriminant k^2 - 4(k + 3) = (k - 6)(k + 2)
  for (let k = -10; k <= 12; k += 1) {
    assert.ok(k * k - 4 * (k + 3) === (k - 6) * (k + 2));
    const hasSolution = k * k - 4 * (k + 3) >= 0;
    assert.equal(hasSolution, !(k > -2 && k < 6), `k = ${k}`);
  }
  // (iii) and (iv): for lambda > -1 the values not taken are exactly those strictly between 2 - 2m and 2 + 2m, m = sqrt(lambda + 1)
  for (const lambda of [-0.75, 0, 3, 8, 15]) {
    const m = Math.sqrt(lambda + 1);
    const f = curve(lambda);
    let leftHighest = -Infinity; let rightLowest = Infinity;
    for (let i = 1; i <= 200000; i += 1) {
      const u = i / 2000; // u from 0.0005 to 100
      leftHighest = Math.max(leftHighest, f(1 - u)); rightLowest = Math.min(rightLowest, f(1 + u));
    }
    assert.ok(Math.abs(rightLowest - (2 + 2 * m)) < 1e-6 && Math.abs(leftHighest - (2 - 2 * m)) < 1e-6, `lambda = ${lambda}`);
    for (let x = -9; x <= 9; x += 0.5) if (x !== 1) assert.ok(Math.abs(f(x) - (x + 1 + (lambda + 1) / (x - 1))) < 1e-9);
  }
  for (const lambda of [-1, -2, -5]) {
    const f = curve(lambda);
    for (let x = -5; x < 0.95; x += 0.05) assert.ok(f(x + 0.05) > f(x) - 1e-9 || Math.abs(x + 0.05 - 1) < 1e-9, 'rising on the left piece');
  }
  assert.equal(4 * Math.sqrt(8 + 1), 12, 'the gap has length 12 at lambda = 8');
  assert.equal(2 - 2 * Math.sqrt(4), -2); assert.equal(2 + 2 * Math.sqrt(4), 6);
});
