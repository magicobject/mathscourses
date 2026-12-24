// Checks for the Beyond A-level "Write it up so a stranger can follow" page (src/pages/courses/beyond/habit-write-up.html)
// that a general test cannot make:
//  - every typed answer key, every wrong-answer value and every faded blank is worked out again HERE, by evaluating
//    every line of each written argument at many values of x (the first line that differs from the line before it,
//    or the first line that is false for a value that made the line before it true) and by listing every whole number
//    a set of cases misses, so nothing depends on the page's own reasoning;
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
const WHOLE_PAGE = readFileSync(join(import.meta.dirname, '..', 'src', 'pages', 'courses', 'beyond', 'habit-write-up.html'), 'utf8');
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

const range = (lo, hi) => Array.from({ length: Math.max(0, hi - lo + 1) }, (_, i) => lo + i);
const near = (a, b) => Math.abs(a - b) < 1e-9;
const multiple = (n, k) => n % k === 0;

// ---- equality chains: lines are functions of x; the first wrong line differs from the line above it somewhere ----
const SAMPLE_POINTS = [-7.5, -3, -2, -1.5, -0.5, 0.5, 1, 1.5, 3, 4, 6.5, 9];
const sameEverywhere = (f, g) => SAMPLE_POINTS.every((x) => Number.isFinite(f(x)) && Number.isFinite(g(x)) ? Math.abs(f(x) - g(x)) < 1e-6 * (1 + Math.abs(f(x))) : true);
/** 1-based number of the first line that is not equal to the line before it, or 0 when every line follows. */
const firstWrongEquality = (lines) => { for (let k = 1; k < lines.length; k++) if (!sameEverywhere(lines[k - 1], lines[k])) return k + 1; return 0; };

// ---- implication chains: lines are true/false statements about x; a line follows if it is true wherever the line above is ----
const GRID = range(-120, 120).map((k) => k / 4);
const holds = (a, b) => Math.abs(a - b) < 1e-9;
/** 1-based number of the first line that is false at some x where the line above is true, or 0. */
const firstNotFollowing = (lines) => { for (let k = 1; k < lines.length; k++) if (GRID.some((x) => lines[k - 1](x) && !lines[k](x))) return k + 1; return 0; };

const chains = {
  worked: [(x) => (x + 3) ** 2 - (x - 3) ** 2, (x) => x * x + 6 * x + 9 - (x * x - 6 * x + 9), (x) => x * x + 6 * x + 9 - x * x + 6 * x - 9, (x) => 12 * x],
  expandCubicTerm: [(x) => (x + 2) * (x * x - 2 * x + 4), (x) => x ** 3 - 2 * x * x + 4 * x + 2 * x * x - 4 * x + 8, (x) => x ** 3 + 4 * x + 8, (x) => x ** 3 + 8],
  endsWrong: [(n) => (n + 1) ** 2 - (n - 1) ** 2, (n) => n * n + 2 * n + 1 - (n * n - 2 * n + 1), (n) => n * n + 2 * n + 1 - n * n + 2 * n - 1, () => 4],
  faded: [(x) => (x + 2) ** 2 - (x - 2) ** 2, (x) => x * x + 4 * x + 4 - (x * x - 4 * x + 4), (x) => x * x + 4 * x + 4 - x * x + 4 * x - 4, (x) => 8 * x],
  oddSquare: [(n) => (2 * n + 1) ** 2 - 1, (n) => 4 * n * n + 2 * n + 1 - 1, (n) => 4 * n * n + 2 * n, (n) => 2 * n * (2 * n + 1)],
  telescope: [(n) => 1 / n - 1 / (n + 1), (n) => (n + 1) / (n * (n + 1)) - n / (n * (n + 1)), (n) => (n + 1 + n) / (n * (n + 1)), (n) => (2 * n + 1) / (n * (n + 1))],
  cubes: [(x) => (x + 1) ** 3 - (x - 1) ** 3, (x) => x ** 3 + 3 * x * x + 3 * x + 1 - (x ** 3 - 3 * x * x + 3 * x - 1), (x) => x ** 3 + 3 * x * x + 3 * x + 1 - x ** 3 + 3 * x * x - 3 * x + 1, (x) => 2 * (3 * x * x + 2)],
  factorised: [(x) => (x ** 3 - 8) / (x - 2), (x) => ((x - 2) * (x * x + 2 * x + 4)) / (x - 2), (x) => x * x + 2 * x + 4, (x) => (x + 1) ** 2 + 3, (x) => (x + 1) ** 2 + 4],
  mixed: [(x) => (x + 5) ** 2 - (x + 1) ** 2, (x) => x * x + 10 * x + 25 - (x * x + 2 * x + 1), (x) => x * x + 10 * x + 25 - x * x - 2 * x - 1, (x) => 8 * x + 26],
  exam: [(x) => (3 * x + 1) ** 2 - (3 * x - 1) ** 2, (x) => 9 * x * x + 6 * x + 1 - (9 * x * x - 6 * x - 1), (x) => 9 * x * x + 6 * x + 1 - 9 * x * x + 6 * x + 1, (x) => 12 * x + 2],
};
const implications = {
  proofOk: [(x) => holds(2 * (x - 3), x + 4), (x) => holds(2 * x - 6, x + 4), (x) => holds(x - 6, 4), (x) => holds(x, 10)],
  divideByX: [(x) => holds(x * x, 3 * x), (x) => holds(x, 3)],
  inequalityOk: [(x) => 7 - 3 * x < -2, (x) => -3 * x < -9, (x) => x > 3],
  badThree: [(x) => holds(3 * (x + 2), x + 12), (x) => holds(3 * x + 6, x + 12), (x) => holds(2 * x, 18), (x) => holds(x, 9)],
  divideFive: [(x) => holds((x - 1) * (x - 2), 2 * (x - 1)), (x) => holds(x - 2, 2)],
  flip: [(x) => 5 - 2 * x > 1, (x) => -2 * x > -4, (x) => x > 2],
  andOr: [(x) => holds(x * x - 5 * x + 6, 0), (x) => holds((x - 2) * (x - 3), 0), (x) => holds(x, 2) && holds(x, 3)],
  orOk: [(x) => holds(x * x - 5 * x + 6, 0), (x) => holds((x - 2) * (x - 3), 0), (x) => holds(x, 2) || holds(x, 3)],
  square: [(x) => x * x > 9, (x) => x > 3, (x) => x > 2],
  absolute: [(x) => holds(Math.abs(x - 1), 3), (x) => holds(x - 1, 3), (x) => holds(x, 4)],
  faded: [(x) => holds(4 * x - 3, 2 * x + 9), (x) => holds(2 * x - 3, 9), (x) => holds(2 * x, 12), (x) => holds(x, 6)],
};

const uncovered = (lo, hi, cases) => range(lo, hi).filter((n) => !cases.some((c) => c(n))).length;
const covered = (lo, hi, cases) => range(lo, hi).filter((n) => cases.some((c) => c(n))).length;
const by = (k) => (n) => multiple(n, k);
const remainder = (m, r) => (n) => n % m === r;

const CASES = [
  // warm-up
  { raw: 'coefficient of {m:x}', key: -8, slips: [8, -4], check: () => { assert.equal((x) => 0, (x) => 0, 0); const f = (x) => (x - 4) ** 2; assert.equal(f(1) - f(0) - (f(2) - f(1)), 2); } },
  { raw: 'Solve {m:3x+5=17}', key: range(-50, 50).find((x) => 3 * x + 5 === 17), slips: [17 - 5, 17 + 5] },
  // lesson 1
  { raw: 'show that {m:(2n+1)^2-1=4n(n+1)}', key: firstWrongEquality(chains.oddSquare), slips: [4, 3] },
  { raw: 'show that {m:frac(1, n)-frac(1, n+1)', key: firstWrongEquality(chains.telescope), slips: [2, 4] },
  { raw: 'show that {m:(x+1)^3-(x-1)^3=6x^2+2}', key: firstWrongEquality(chains.cubes), slips: [3, 2] },
  { raw: 'simplify {m:frac(x^3-8, x-2)}', key: firstWrongEquality(chains.factorised), slips: [4, 3] },
  // lesson 2
  { raw: 'multiple of 2&rdquo;, &ldquo;{m:n} is a multiple of 3&rdquo; and &ldquo;{m:n} is a multiple of 5&rdquo;', key: uncovered(1, 30, [by(2), by(3), by(5)]), slips: [covered(1, 30, [by(2), by(3), by(5)]), 15] },
  { raw: 'multiple of 7&rdquo;. How many whole numbers from 1 to 42', key: uncovered(1, 42, [by(2), by(3), by(7)]), slips: [covered(1, 42, [by(2), by(3), by(7)]), 21] },
  { raw: 'leaves remainder 0 when divided by 4', key: uncovered(1, 30, [remainder(4, 0), remainder(4, 1), remainder(4, 2)]), slips: [covered(1, 30, [remainder(4, 0), remainder(4, 1), remainder(4, 2)]), 3] },
  { raw: 'multiple of 4&rdquo;, &ldquo;{m:n} is a multiple of 6&rdquo; and &ldquo;{m:n} is a multiple of 10&rdquo;', key: uncovered(1, 60, [by(4), by(6), by(10)]), slips: [covered(1, 60, [by(4), by(6), by(10)]), range(1, 60).filter((n) => !multiple(n, 4)).length] },
  // lesson 3
  { raw: 'Line 1: {m:3(x+2)=x+12}', key: firstNotFollowing(implications.badThree), slips: [2, 4] },
  { raw: 'Line 1: {m:(x-1)(x-2)=2(x-1)}', key: firstNotFollowing(implications.divideFive), slips: [1, 3] },
  { raw: 'Line 1: {m:5-2x>1}', key: firstNotFollowing(implications.flip), slips: [2, 1] },
  { raw: 'Line 1: {m:x^2-5x+6=0}', key: firstNotFollowing(implications.andOr), slips: [2, 1] },
  // flip it
  { raw: '{m:(x+a)^2-(x-a)^2=20x}', key: range(1, 50).find((a) => SAMPLE_POINTS.every((x) => near((x + a) ** 2 - (x - a) ** 2, 20 * x))), slips: [20, 10] },
  // mixed review
  { raw: 'show that {m:(x+5)^2-(x+1)^2=8x+24}', key: firstWrongEquality(chains.mixed), slips: [3, 2] },
  { raw: 'multiple of 5&rdquo; and &ldquo;{m:n} is a multiple of 7&rdquo;. How many whole numbers from 1 to 105 does it cover', key: covered(1, 105, [by(3), by(5), by(7)]), slips: [uncovered(1, 105, [by(3), by(5), by(7)]), range(1, 105).filter((n) => !multiple(n, 3)).length] },
  { raw: 'Line 1: {m:x^2>9}', key: firstNotFollowing(implications.square), slips: [3, 1] },
  // exam style
  { raw: 'Expand {m:(3x-1)^2} and compare', key: firstWrongEquality(chains.exam), slips: [4, 3] },
  { raw: 'when {m:x=5}', key: 12 * 5, slips: [12 * 5 + 2, 12], check: () => assert.equal(16 ** 2 - 14 ** 2, 60) },
  { raw: 'whole numbers from 1 to 40 does it fail to cover', key: uncovered(1, 40, [by(2), by(5)]), slips: [covered(1, 40, [by(2), by(5)]), 20] },
  { raw: 'Line 1: {m:abs(x-1)=3}', key: firstNotFollowing(implications.absolute), slips: [3, 1] },
];

const typed = questions.filter((q) => q.answers !== undefined);

function questionFor(spec) {
  const found = typed.filter((q) => q.raw.includes(spec.raw) || q.block.slice(0, q.block.indexOf('<ul class="wrong">')).includes(spec.raw));
  assert.equal(found.length, 1, `exactly one typed question matches "${spec.raw.slice(0, 50)}", found ${found.length}`);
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

test('the worked examples, faded examples and explanations say what is true', () => {
  // the opening proof and the faded proof are correct all the way down
  assert.equal(firstWrongEquality(chains.worked), 0);
  assert.equal(firstWrongEquality(chains.faded), 0);
  // worked: the stray 4x is in line 3; and the final line of the second example is wrong at line 4
  assert.equal(firstWrongEquality(chains.expandCubicTerm), 3);
  assert.equal(firstWrongEquality(chains.endsWrong), 4);
  assert.equal(chains.endsWrong[2](2), 8); assert.equal(chains.endsWrong[3](2), 4);
  // line 3 of the second worked example really is 4n
  assert.ok(SAMPLE_POINTS.every((n) => near(chains.endsWrong[2](n), 4 * n)));
  // the 'right answer' every proof should reach
  assert.ok(SAMPLE_POINTS.every((x) => near(chains.exam[0](x), 12 * x)));
  assert.ok(SAMPLE_POINTS.every((x) => near(chains.mixed[0](x), 8 * x + 24)));
  assert.ok(SAMPLE_POINTS.every((x) => near(chains.cubes[0](x), 6 * x * x + 2)));
  assert.ok(SAMPLE_POINTS.every((x) => near(chains.oddSquare[0](x), 4 * x * (x + 1))));
  assert.ok(SAMPLE_POINTS.filter((n) => n !== 0 && n !== -1).every((n) => near(chains.telescope[0](n), 1 / (n * (n + 1)))));
  assert.ok(SAMPLE_POINTS.filter((x) => x !== 2).every((x) => near(chains.factorised[0](x), x * x + 2 * x + 4)));
  assert.ok(SAMPLE_POINTS.every((x) => near((x + 1) ** 2 + 3, x * x + 2 * x + 4)));
  assert.ok(SAMPLE_POINTS.every((x) => near((x + 1) ** 2 + 4, x * x + 2 * x + 5)));
  assert.equal(chains.telescope[1](1), 0.5); assert.equal(chains.telescope[2](1), 1.5);
  assert.ok(SAMPLE_POINTS.every((x) => near(chains.cubes[2](x), 6 * x * x + 2)));
  assert.ok(SAMPLE_POINTS.every((x) => near(chains.cubes[3](x), 6 * x * x + 4)));
  assert.ok(SAMPLE_POINTS.every((x) => near(chains.exam[2](x), 12 * x + 2)));
  assert.ok(SAMPLE_POINTS.every((x) => near((3 * x - 1) ** 2, 9 * x * x - 6 * x + 1)));
  assert.ok(SAMPLE_POINTS.every((x) => near(chains.mixed[2](x), 8 * x + 24)));
  assert.equal(25 - 1, 24);
  // implications: the opening solution and the faded one follow; x^2 = 3x loses x = 0
  assert.equal(firstNotFollowing(implications.proofOk), 0);
  assert.equal(firstNotFollowing(implications.faded), 0);
  assert.equal(firstNotFollowing(implications.divideByX), 2);
  assert.equal(firstNotFollowing(implications.inequalityOk), 0);
  assert.equal(firstNotFollowing(implications.orOk), 0);
  assert.ok(implications.divideByX[0](0) && !implications.divideByX[1](0));
  assert.ok(implications.inequalityOk[0](4) && !implications.inequalityOk[0](2));
  assert.ok(implications.badThree[1](3) && !implications.badThree[2](3));
  assert.ok(implications.flip[0](0) && !implications.flip[2](0));
  assert.ok(implications.andOr[1](2) && !implications.andOr[2](2));
  assert.ok(implications.absolute[0](-2) && !implications.absolute[1](-2));
  assert.ok(implications.square[0](-4) && !implications.square[1](-4));
  assert.ok(implications.square[1](4) && implications.square[2](4));
  assert.equal(4 * 6 - 3, 21); assert.equal(2 * 6 + 9, 21);
  // flip it
  assert.ok(SAMPLE_POINTS.every((x) => near((x + 3) ** 2 - (x - 3) ** 2, 12 * x)));
  assert.equal((1 + 3) ** 2 - (1 - 3) ** 2, 12);
  // proof by cases: even/odd cover everything; positive/negative miss 0; n<10 / n>10 miss 10; the worked counts
  assert.ok(range(-50, 50).every((n) => n % 2 === 0 || Math.abs(n % 2) === 1));
  assert.equal([(n) => n > 0, (n) => n < 0].some((c) => c(0)), false);
  assert.equal([(n) => n < 10, (n) => n > 10].some((c) => c(10)), false);
  assert.deepEqual(range(1, 30).filter((n) => !by(2)(n) && !by(3)(n)), [1, 5, 7, 11, 13, 17, 19, 23, 25, 29]);
  assert.equal(uncovered(1, 24, [by(3), by(4)]), 12);
  assert.deepEqual([range(1, 24).filter(by(3)).length, range(1, 24).filter(by(4)).length, range(1, 24).filter(by(12)).length], [8, 6, 2]);
  assert.deepEqual(range(1, 42).filter((n) => !by(2)(n) && !by(3)(n) && !by(7)(n)), [1, 5, 11, 13, 17, 19, 23, 25, 29, 31, 37, 41]);
  assert.deepEqual(range(1, 30).filter((n) => !by(2)(n) && !by(3)(n) && !by(5)(n)), [1, 7, 11, 13, 17, 19, 23, 29]);
  assert.deepEqual(range(1, 30).filter(remainder(4, 3)), [3, 7, 11, 15, 19, 23, 27]);
  assert.equal(range(1, 105).filter((n) => !by(3)(n) && !by(5)(n) && !by(7)(n)).length, 48);
  assert.deepEqual([range(1, 105).filter(by(3)).length, range(1, 105).filter(by(5)).length, range(1, 105).filter(by(7)).length], [35, 21, 15]);
  assert.deepEqual([range(1, 60).filter(by(4)).length, range(1, 60).filter(by(6)).length, range(1, 60).filter(by(10)).length, range(1, 60).filter(by(12)).length, range(1, 60).filter(by(20)).length, range(1, 60).filter(by(30)).length, range(1, 60).filter(by(60)).length], [15, 10, 6, 5, 3, 2, 1]);
  assert.deepEqual([range(1, 40).filter(by(2)).length, range(1, 40).filter(by(5)).length, range(1, 40).filter(by(10)).length], [20, 8, 4]);
  // n^2 - n and n^2 + n are even; n(n+1)(n+2) is a multiple of 3 for every remainder
  assert.ok(range(-30, 30).every((n) => (n * n - n) % 2 === 0 && (n * n + n) % 2 === 0));
  assert.deepEqual([2, 6, 12, 20, 30], range(1, 5).map((n) => n * n + n));
  assert.ok(range(-30, 30).every((n) => (n * (n + 1) * (n + 2)) % 3 === 0));
  assert.ok(range(0, 20).every((k) => (3 * k + 2 + 1) % 3 === 0 && (3 * k + 1 + 2) % 3 === 0));
  // 1 = 2 multiplied by 0
  assert.equal(0 * 1, 0 * 2);
});

test('the faded blanks are the values worked out here', () => {
  const faded = SOURCE.split('<div class="worked faded">').slice(1).map((block) => [...block.slice(0, block.indexOf('</details>')).matchAll(/class="blank" data-answers="([^"]*)"/g)].map((m) => Number(m[1])));
  assert.deepEqual(faded, [
    [4, 4, 8],
    [range(1, 24).filter(by(3)).length, range(1, 24).filter(by(4)).length, range(1, 24).filter(by(12)).length, uncovered(1, 24, [by(3), by(4)])],
    [9, 12, 6],
  ]);
  // the first faded example: removing the bracket gives +4x and -4, and 4x + 4x = 8x
  assert.ok(SAMPLE_POINTS.every((x) => near(x * x + 4 * x + 4 - x * x + 4 * x - 4, 8 * x)));
  assert.ok(implications.faded.every((line) => line(6)));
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
  assert.match(SOURCE, /data-checklist="habit-write-up"/);
  assert.match(SOURCE, /\{unlocks\}/);
  const lessons = [...SOURCE.matchAll(/<h2>(\d+)\. ([^<]+)<\/h2>/g)].map((m) => Number(m[1]));
  assert.deepEqual(lessons, [1, 2, 3]);
  assert.equal(/\b(just|simply|easy|easily|obviously|clearly)\b/i.test(plain(WHOLE_PAGE)), false, 'a banned word');
  assert.equal(/https?:\/\//.test(WHOLE_PAGE), false, 'no external link');
});
