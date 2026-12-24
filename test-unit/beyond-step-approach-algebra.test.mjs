// Every answer, wrong-answer value, worked example and faded blank on the page is worked out again here.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { withoutPushIt } from './support/beyond-push-it.mjs';

const PAGE = 'step-approach-algebra';

// The optional "Push it!" section is checked in beyond-push-it.test.mjs; the house rules below still read the whole page.
const WHOLE_PAGE = readFileSync(join(import.meta.dirname, '..', 'src', 'pages', 'courses', 'beyond', `${PAGE}.html`), 'utf8');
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
    wrong: [...block.matchAll(/<li data-if="([^"]*)"/g)].map((m) => m[1]),
  };
});

// Exact rationals: [numerator, denominator] with a positive denominator, in lowest terms.
const gcd = (a, b) => (b === 0 ? Math.abs(a) : gcd(b, a % b));
const R = (n, d = 1) => { if (d < 0) { n = -n; d = -d; } const g = gcd(n, d) || 1; return [n / g, d / g]; };
const add = (a, b) => R(a[0] * b[1] + b[0] * a[1], a[1] * b[1]);
const sub = (a, b) => R(a[0] * b[1] - b[0] * a[1], a[1] * b[1]);
const mul = (a, b) => R(a[0] * b[0], a[1] * b[1]);
const div = (a, b) => R(a[0] * b[1], a[1] * b[0]);
const same = (a, b) => a[0] === b[0] && a[1] === b[1];
/** "3/8", "-1/4", "7.5", "12" as an exact rational. */
function parseRational(text) {
  const t = text.trim();
  const frac = /^(-?\d+)\/(\d+)$/.exec(t);
  if (frac) return R(Number(frac[1]), Number(frac[2]));
  const dec = /^(-?)(\d+)(?:\.(\d+))?$/.exec(t);
  if (!dec) throw new Error(`not a number: "${text}"`);
  const places = dec[3]?.length ?? 0;
  const value = Number(`${dec[2]}${dec[3] ?? ''}`) * (dec[1] ? -1 : 1);
  return R(value, 10 ** places);
}
/** A key or wrong value as a sorted list of rationals ("-1 or 3" is two). */
const parseList = (text) => text.split(/\s+or\s+/).map(parseRational).sort((a, b) => a[0] * b[1] - b[0] * a[1]);
/** A key with several answers, typed with "or" between them. */
const either = (...values) => ({ either: values });
/** A computed key or slip (a number, an exact rational, or either(...)) as a sorted list of rationals. */
const asList = (value) => (value?.either ?? [value]).map((v) => (typeof v === 'number' ? parseRational(String(v)) : v)).sort((a, b) => a[0] * b[1] - b[0] * a[1]);
const sameList = (a, b) => a.length === b.length && a.every((v, i) => same(v, b[i]));
const show = (list) => list.map(([n, d]) => (d === 1 ? `${n}` : `${n}/${d}`)).join(' or ');
const range = (low, high) => Array.from({ length: high - low + 1 }, (_, i) => low + i);
const sum = (values) => values.reduce((total, value) => total + value, 0);
const near = (a, b, tolerance = 1e-9) => Math.abs(a - b) < tolerance;
const isSquare = (n) => n >= 0 && Number.isInteger(Math.sqrt(n));
const isPrime = (n) => n > 1 && range(2, Math.floor(Math.sqrt(n))).every((d) => n % d !== 0);

const typed = questions.filter((q) => q.answers !== undefined);
function questionFor(spec) {
  const found = typed.filter((q) => q.raw.includes(spec.raw));
  assert.equal(found.length, 1, `exactly one typed question matches "${spec.raw.slice(0, 50)}", found ${found.length}`);
  return found[0];
}
function checkCases(CASES) {
  const matched = CASES.map(questionFor);
  assert.equal(new Set(matched).size, CASES.length, 'each case matches a different question');
  assert.deepEqual(typed.filter((q) => !matched.includes(q)).map((q) => q.text.slice(0, 70)), [], 'every typed question has a case');
  for (const spec of CASES) {
    const q = questionFor(spec);
    const key = asList(spec.key);
    assert.ok(sameList(parseList(q.answers), key), `${q.text.slice(0, 70)}: key ${q.answers} should be ${show(key)}`);
    assert.ok(q.wrong.length >= 1, `${q.text.slice(0, 60)}: has a wrong-answer message`);
    const slips = spec.slips.map(asList);
    for (const slip of slips) assert.ok(!sameList(slip, key), `${q.text.slice(0, 60)}: slip ${show(slip)} is the key`);
    for (const value of q.wrong) {
      const parsed = parseList(value);
      assert.ok(!sameList(parsed, key), `${q.text.slice(0, 60)}: wrong value ${value} is the key`);
      assert.ok(slips.some((slip) => sameList(slip, parsed)), `${q.text.slice(0, 60)}: wrong value ${value} is not a slip computed here`);
    }
  }
}
function checkStructure({ mcCount, examMarks }) {
  for (const q of questions) assert.match(q.block, /<ol class="ladder"><li>/, `${q.text.slice(0, 60)}: every question has a help ladder`);
  const choices = questions.filter((q) => q.type === 'mc');
  assert.equal(choices.length, mcCount, 'the number of multiple-choice questions');
  for (const q of choices) {
    const options = [...q.block.matchAll(/<li data-correct>|<li data-why="([^"]+)"/g)];
    assert.equal(options.filter((m) => m[0] === '<li data-correct>').length, 1, `${q.text.slice(0, 60)}: one right option`);
    assert.equal(options.filter((m) => m[1]).length, 2, `${q.text.slice(0, 60)}: two wrong options with a reason`);
    assert.doesNotMatch(q.block, /<ul [a-z]+ class=/, `${q.text.slice(0, 60)}: a stray attribute on the options list`);
  }
  const exam = questions.filter((q) => q.marks > 0);
  assert.equal(exam.reduce((t, q) => t + q.marks, 0), examMarks, 'exam marks');
  for (const q of exam) {
    const lines = [...q.block.matchAll(/<li><b>([MAB])1<\/b>([\s\S]*?)<\/li>/g)];
    assert.equal(lines.length, q.marks, `${q.text.slice(0, 60)}: ${lines.length} mark lines for ${q.marks} marks`);
    if (q.answers !== undefined) assert.ok(lines.at(-1)[2].includes(q.answers), `${q.text.slice(0, 60)}: the last mark line names the key ${q.answers}`);
  }
  assert.equal((SOURCE.match(/<div class="key path-box">\n      <h2>Your path on this page<\/h2>/g) ?? []).length, 1, 'one path box');
  assert.match(SOURCE, /<b>Back:<\/b> <a href="[a-z-]+\.html">/, 'a Back link');
  assert.ok((SOURCE.match(/<b>From drill to exam\.<\/b>/g) ?? []).length >= 3, 'a From drill to exam box in each lesson');
  assert.match(SOURCE, /class="flip-section"/);
  assert.match(SOURCE, /<h2>Spot the mistake<\/h2>/);
  assert.match(SOURCE, /<h2>Exam style<\/h2>/);
  assert.match(SOURCE, new RegExp(`data-checklist="${PAGE}"`));
  assert.match(SOURCE, /\{unlocks\}/);
  assert.match(SOURCE, /<p><b>Next:<\/b>/, 'a Next link');
  assert.deepEqual([...SOURCE.matchAll(/<h2>(\d+)\. ([^<]+)<\/h2>/g)].map((m) => Number(m[1])), [1, 2, 3]);
  assert.equal(/\b(just|simply|easy|easily|obviously|clearly)\b/i.test(plain(WHOLE_PAGE)), false, 'a banned word');
  assert.equal(/https?:\/\//.test(WHOLE_PAGE), false, 'no external link');
  assert.equal(/[\u21d2\u21d4]|\{m:[^}]*\b(implies|iff)\b/.test(SOURCE), false, 'no arrow symbols (owner decision, 21 Dec 2026)');
  assert.equal(/\btop\b|\bbottom\b/i.test(plain(SOURCE)), false, 'numerator and denominator, never top and bottom');
}
const fadedBlanks = () => SOURCE.split('<div class="worked faded">').slice(1).map((block) => [...block.slice(0, block.indexOf('</details>')).matchAll(/class="blank" data-answers="([^"]*)"/g)].map((m) => parseRational(m[1])));

const samePolynomial = (f, g) => range(-6, 6).every((x) => near(f(x), g(x)));
/** The first line (counting from 1) whose value at x differs from line 1's, or 0 when every line agrees. */
const firstSlipLine = (lines, x) => lines.findIndex((line) => !near(line(x), lines[0](x))) + 1;

// the slip hunts, line by line, exactly as the page writes them
const workedHunt = [
  (x) => (x + 3) ** 2 - 2 * (x - 1) ** 2,
  (x) => x * x + 6 * x + 9 - 2 * (x * x - 2 * x + 1),
  (x) => x * x + 6 * x + 9 - 2 * x * x - 4 * x - 2,
  (x) => -x * x + 2 * x + 7,
];
const fractionHunt = [
  (x) => 1 / (x - 1) - 1 / (x + 1),
  (x) => ((x + 1) - (x - 1)) / ((x - 1) * (x + 1)),
  (x) => (x + 1 - x - 1) / (x * x - 1),
  () => 0,
];
const fadedHunt = [
  (x) => (x - 2) ** 2 - (x - 4) * (x + 1),
  (x) => x * x - 4 * x + 4 - (x * x - 3 * x - 4),
  (x) => x * x - 4 * x + 4 - x * x + 3 * x + 4,
  (x) => -7 * x + 8,
];
const checkHunt = [
  (x) => (2 * x - 1) ** 2 - (x - 3) * (x + 3),
  (x) => 4 * x * x - 4 * x + 1 - (x * x - 9),
  (x) => 4 * x * x - 4 * x + 1 - x * x - 9,
  (x) => 3 * x * x - 4 * x - 8,
];
const cubeHunt = [
  (x) => (x + 1) ** 3 - (x - 1) ** 3,
  (x) => x ** 3 + 3 * x * x + 3 * x + 1 - (x ** 3 - 3 * x * x + 3 * x + 1),
  (x) => 6 * x * x,
];

test('every typed key and wrong-answer value is worked out again here', () => {
  // (x + 2y + 1)^2 - (x - 2y + 1)^2 = k y (x + 1): read k at x = 0, y = 1
  const k = ((0 + 2 + 1) ** 2 - (0 - 2 + 1) ** 2) / (1 * (0 + 1));
  for (const x of range(-4, 4)) for (const y of range(-4, 4)) assert.ok((x + 2 * y + 1) ** 2 - (x - 2 * y + 1) ** 2 === k * y * (x + 1));
  const factorRoots = range(-20, 20).filter((x) => (x + 2) * (x - 5) * (x - 1) === (x + 2) * (x - 5) * (11 - x));
  const claimSumPowers = (n) => (n - 1) * 2 ** n + 2;
  const trueSumPowers = (n) => sum(range(1, n).map((r) => r * 2 ** r));
  const firstFailure = range(1, 20).find((n) => claimSumPowers(n) !== trueSumPowers(n));
  const firstDifferent = range(0, 20).find((x) => x * (x * x + 2) !== 2 * x ** 3 - 3 * x * x + 4 * x);
  const hidingPlaces = range(-10, 10).filter((x) => 3 * (x - 1) * (x + 2) === 0);
  const leastShowing = range(1, 20).find((x) => 5 * x * (x - 2) * (x - 3) !== 0);
  const t = 3;
  const cubes = t ** 3 - 3 * t;
  const squares = t * t - 2;
  const fourths = squares ** 2 - 2;
  const fifths = squares * cubes - t;
  checkCases([
    { raw: 'When {m:(x+3)^2} is expanded', key: 2 * 3, slips: [3] },
    { raw: 'Work out {m:(x-2)^3} when {m:x=5}', key: (5 - 2) ** 3, slips: [5 ** 3 - 2 ** 3] },
    { raw: 'simplifies to {m:ky(x+1)}', key: k, slips: [k / 2] },
    { raw: 'What is the sum of the solutions', key: sum(factorRoots), slips: [factorRoots.filter((x) => x !== -2 && x !== 5)[0]] },
    { raw: 'to find {m:7^3-3^3}', key: 2 * 2 * (3 * 5 ** 2 + 2 ** 2), slips: [(7 - 3) ** 3] },
    { raw: 'A student writes {m:(x-3)^3=x^3-9x^2+27x-9}', key: (2 - 3) ** 3 - (8 - 36 + 54 - 9), slips: [(8 - 36 + 54 - 9) - (2 - 3) ** 3] },
    { raw: 'A student claims {m:sum(r=1, n) r 2^r=(n-1)2^n+2}', key: firstFailure, slips: [1] },
    { raw: 'A student claims {m:x(x^2+2)=2x^3-3x^2+4x}', key: firstDifferent, slips: [firstDifferent - 1] },
    { raw: '(1) {m:(2x-1)^2-(x-3)(x+3)}', key: firstSlipLine(checkHunt, 2), slips: [4] },
    { raw: 'the correct final answer is {m:3x^2-4x+d}', key: checkHunt[0](0), slips: [checkHunt[3](0)] },
    { raw: '(1) {m:(x+1)^3-(x-1)^3}', key: firstSlipLine(cubeHunt, 2), slips: [3] },
    { raw: 'differs from the right one by {m:3(x-1)(x+2)}', key: either(...hidingPlaces), slips: [either(...hidingPlaces.map((x) => -x))] },
    { raw: 'differs from the right one by {m:5x(x-2)(x-3)}', key: leastShowing, slips: [4] },
    { raw: 'Given {m:x+frac(1, x)=5}', key: 5 ** 2 - 2, slips: [5 ** 2] },
    { raw: 'A formula claims {m:sum(r=1, n) (2r-1)^2', key: (3 * 5 * 7) / 3, slips: [3 * 5 * 7] },
    { raw: 'Use part (i) to find {m:x^3+frac(1, x^3)}', key: cubes, slips: [t ** 3] },
    { raw: 'find {m:x^4+frac(1, x^4)}', key: fourths, slips: [squares ** 2] },
    { raw: 'find {m:x^5+frac(1, x^5)}', key: fifths, slips: [squares * cubes] },
  ]);
  // the formula and the hidden check values
  assert.equal(sum(range(1, 3).map((r) => (2 * r - 1) ** 2)), 35);
  for (const n of range(1, 15)) assert.equal(trueSumPowers(n), (n - 1) * 2 ** (n + 1) + 2);
  assert.equal(7 ** 3 - 3 ** 3, 316);
  for (const p of range(-5, 5)) for (const q of range(-5, 5)) assert.ok((p + q) ** 3 - (p - q) ** 3 === 2 * q * (3 * p * p + q * q));
  // the exam values agree with a real x: x + 1/x = 3 at x = (3 + sqrt 5)/2
  const x = (3 + Math.sqrt(5)) / 2;
  assert.ok(near(x + 1 / x, 3));
  assert.ok(near(x ** 3 + x ** -3, 18) && near(x ** 4 + x ** -4, 47) && near(x ** 5 + x ** -5, 123));
  assert.ok(near(x ** 5 + x ** -5, 3 * 47 - 18));
});

test('the page has its parts, its questions have ladders, and the exam adds up', () => {
  checkStructure({ mcCount: 7, examMarks: 10 });
});

test('the worked examples, faded examples and explanations say what is true', () => {
  // lesson 1
  for (const a of range(-3, 3)) for (const b of range(-3, 3)) for (const c of range(-3, 3)) assert.ok((a + b + c) ** 2 - (a - b + c) ** 2 === 4 * b * (a + c));
  assert.deepEqual(range(-20, 20).filter((x) => (x - 1) * (x - 2) * (x - 3) === (x - 1) * (x - 2) * (2 * x - 7)), [1, 2, 4]);
  for (const x of range(-5, 5)) assert.equal((x - 3) - (2 * x - 7), 4 - x);
  // lesson 2
  assert.equal((1 + 2) ** 3 - 1, 26);
  assert.equal(6 + 12 + 6, 24);
  assert.ok(samePolynomial((x) => (x + 2) ** 3 - x ** 3, (x) => 6 * x * x + 12 * x + 8));
  assert.deepEqual([0, 1, 2].map((x) => [x ** 3 - x, x * (x - 1) ** 2]), [[0, 0], [0, 0], [6, 2]]);
  assert.ok(samePolynomial((x) => x ** 3 - x, (x) => x * (x - 1) * (x + 1)));
  // lesson 3: the worked hunt, the fraction hunt and the faded hunt
  assert.deepEqual(workedHunt.map((line) => line(2)), [23, 23, 7, 7]);
  assert.equal(firstSlipLine(workedHunt, 2), 3);
  assert.ok(samePolynomial(workedHunt[0], (x) => -x * x + 10 * x + 7));
  assert.deepEqual(fractionHunt.map((line) => line(3)), [1 / 4, 1 / 4, 0, 0]);
  assert.equal(firstSlipLine(fractionHunt, 3), 3);
  assert.ok(range(2, 8).every((x) => near(fractionHunt[0](x), 2 / (x * x - 1))));
  assert.deepEqual(fadedHunt.map((line) => line(3)), [5, 5, 5, -13]);
  assert.ok(samePolynomial(fadedHunt[0], (x) => -x + 8));
  assert.deepEqual(checkHunt.map((line) => line(2)), [14, 14, -4, -4]);
  assert.ok(samePolynomial(checkHunt[0], (x) => 3 * x * x - 4 * x + 10));
  assert.deepEqual(cubeHunt.map((line) => line(2)), [26, 24, 24]);
  assert.ok(samePolynomial(cubeHunt[0], (x) => 6 * x * x + 2));
  // the odd-function check and the symmetry check
  assert.ok(samePolynomial((x) => (x + 1) ** 4 - (x - 1) ** 4, (x) => 8 * x ** 3 + 8 * x));
  // flip it
  assert.deepEqual(range(-5, 5).filter((x) => 4 * x * (x - 1) === 0), [0, 1]);
  assert.equal(5 * 1 * (1 - 2) * (1 - 3), 10);
});

test('the faded blanks are the values worked out here', () => {
  assert.deepEqual(fadedBlanks(), [
    [R(2 * 1 + 3), R((2 + 2 + 3) ** 2 - (2 - 2 + 3) ** 2)],
    [R(sum(range(1, 2).map((r) => r ** 3))), R(sum(range(1, 3).map((r) => r ** 3)))],
    [R(fadedHunt[2](3)), R(firstSlipLine(fadedHunt, 3))],
  ]);
  assert.equal(((2 * (2 + 1)) / 2) ** 2, 9);
  assert.equal(((3 * (3 + 1)) / 2) ** 2, 36);
});

test('a two-answer key accepts either order, and the spot check on the exam values holds', async () => {
  const { matches, splitList } = await import('../public/js/book-answer.mjs');
  const key = splitList(questionFor({ raw: 'differs from the right one by {m:3(x-1)(x+2)}' }).answers);
  for (const typed of ['-2 or 1', '1 or -2']) assert.equal(matches(typed, key, 'value'), true, typed);
  assert.equal(matches('-1 or 2', key, 'value'), false);
  // (x^n + 1/x^n)(x + 1/x) = x^(n+1) + 1/x^(n+1) + x^(n-1) + 1/x^(n-1), so each value is 3 times the one before minus the one before that
  const values = [2, 3];
  while (values.length < 6) values.push(3 * values.at(-1) - values.at(-2));
  assert.deepEqual(values, [2, 3, 7, 18, 47, 123]);
  assert.doesNotMatch(SOURCE, /r\*2\^r|marker will not choose/);
});
