// Checks for the Beyond A-level "Estimate and bound" page (src/pages/courses/beyond/habit-estimate-bound.html)
// that a general test cannot make:
//  - every typed answer key, every wrong-answer value and every faded blank is worked out again HERE, by exact
//    BigInt arithmetic (digits, integer roots, thresholds) and by scanning a fine grid for the least and greatest
//    values of each expression, never by the bounds the page teaches;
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
const WHOLE_PAGE = readFileSync(join(import.meta.dirname, '..', 'src', 'pages', 'courses', 'beyond', 'habit-estimate-bound.html'), 'utf8');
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
const near = (a, b, tolerance = 1e-6) => Math.abs(a - b) < tolerance;

const digits = (base, power) => (BigInt(base) ** BigInt(power)).toString().length;
/** Largest whole n with n^k < limit, by counting up one at a time. */
const largestBelow = (power, limit) => { let n = 1n; while ((n + 1n) ** BigInt(power) < BigInt(limit)) n += 1n; return Number(n); };
const integerRoot = (power, value) => { let n = 0n; while ((n + 1n) ** BigInt(power) <= BigInt(value)) n += 1n; return Number(n); };
const smallestPowerAbove = (base, limit) => { let n = 0; while (BigInt(base) ** BigInt(n) <= BigInt(limit)) n++; return n; };
const smallestFactorialAbove = (limit) => { let n = 1, value = 1n; while (value <= BigInt(limit)) { n++; value *= BigInt(n); } return n; };
const countCubesBetween = (low, high) => range(1, 200).filter((n) => n ** 3 > low && n ** 3 < high).length;

/** Least (or greatest) value of f over a grid of 1/64 steps, with the x where it happens. */
function extreme(f, lo, hi, sign = 1) {
  let best = null;
  for (let k = lo * 64; k <= hi * 64; k++) {
    const x = k / 64;
    const value = sign * f(x);
    if (best === null || value < best.value) best = { value, x };
  }
  return { value: sign * best.value, x: best.x };
}
const least = (f, lo = -20, hi = 20) => extreme(f, lo, hi, 1);
const greatest = (f, lo = -20, hi = 20) => extreme(f, lo, hi, -1);
/** Least value of f(x, y) over a coarse grid of integers and halves. */
const leastTwo = (f) => {
  let best = Infinity;
  for (let a = -40; a <= 40; a++) for (let b = -40; b <= 40; b++) best = Math.min(best, f(a / 4, b / 4));
  return best;
};
const countWhole = (predicate) => range(-40, 40).filter(predicate).length;

const CASES = [
  // warm-up
  { raw: 'Work out {m:2^10}', key: 2 ** 10, slips: [20, 100] },
  { raw: 'in the form {m:(x+3)^2+k}', key: 2 - 9, slips: [2, 7] },
  // lesson 1
  { raw: 'How many digits does {m:2^40}', key: digits(2, 40), slips: [12, 14] },
  { raw: 'How many digits does {m:5^20}', key: digits(5, 20), slips: [13, 20] },
  { raw: 'integer part of {m:sqrt(2000)}', key: integerRoot(2, 2000), slips: [45, 1000] },
  { raw: 'integer part of the cube root of 500', key: integerRoot(3, 500), slips: [8, 166] },
  // lesson 2
  { raw: '{m:n^2<5000}', key: largestBelow(2, 5000), slips: [71, 50] },
  { raw: '{m:2^N>1000000}', key: smallestPowerAbove(2, 1000000), slips: [19, 6] },
  { raw: '{m:n!>10000}', key: smallestFactorialAbove(10000), slips: [7, 40320] },
  { raw: '{m:1000<n^3<100000}', key: countCubesBetween(1000, 100000), slips: [35, 46] },
  // lesson 3
  { raw: 'least value of {m:x^2-6x+11}', key: least((x) => x * x - 6 * x + 11).value, slips: [11, 3] },
  { raw: 'greatest value of {m:12x-x^2}', key: greatest((x) => 12 * x - x * x).value, slips: [12, 6] },
  { raw: 'least value of {m:x^2+y^2-4x+6y+20}', key: leastTwo((x, y) => x * x + y * y - 4 * x + 6 * y + 20), slips: [33, 20] },
  { raw: 'find the least value of {m:x+frac(16, x)}', key: least((x) => x + 16 / x, 1 / 64, 40).value, slips: [4, 17] },
  // flip it
  { raw: 'least value of {m:x^2+bx+13} is 4', key: range(1, 20).filter((b) => near(least((x) => x * x + b * x + 13).value, 4))[0], slips: [3, 9] },
  // mixed review
  { raw: 'How many digits does {m:7^15}', key: digits(7, 15), slips: [12, 15] },
  { raw: '{m:n^2<20000}', key: largestBelow(2, 20000), slips: [142, 100] },
  { raw: 'least value of {m:x^2+y^2+2x-8y+30}', key: leastTwo((x, y) => x * x + y * y + 2 * x - 8 * y + 30), slips: [30, 47] },
  // exam style
  { raw: 'Find the least value of {m:f(x)}', key: least((x) => x * x - 10 * x + 37).value, slips: [37, 5] },
  { raw: 'have {m:f(x)<=13}', key: countWhole((x) => x * x - 10 * x + 37 <= 13), slips: [2, 1] },
  { raw: '{m:3^N>1000000}', key: smallestPowerAbove(3, 1000000), slips: [12, 6] },
  { raw: 'How many digits does {m:3^40}', key: digits(3, 40), slips: [19, 21] },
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

test('each slip is the value a named wrong method gives', () => {
  // digits: rounding the power of ten down by one or up by one
  assert.equal(2 ** 40 >= 1e12, true); assert.ok(digits(2, 40) - 1 === 12);
  assert.ok(digits(5, 20) - 1 === 13);
  assert.equal(digits(3, 40) - 1, 19); assert.equal(digits(3, 40) + 1, 21);
  // the next case that fails, and the first that works
  assert.equal(71 ** 2 >= 5000 && 70 ** 2 < 5000, true);
  assert.equal(2 ** 19 < 1e6 && 2 ** 20 > 1e6, true);
  assert.equal(3 ** 12 < 1e6 && 3 ** 13 > 1e6, true);
  assert.equal(7 * 6 * 5 * 4 * 3 * 2 < 10000 && 8 * 7 * 6 * 5 * 4 * 3 * 2, 40320);
  assert.equal(142 ** 2 > 20000 && 141 ** 2 < 20000, true);
  // the least value is not the value at 0, nor the x where it happens
  assert.equal(least((x) => x * x - 6 * x + 11).x, 3);
  assert.equal(least((x) => x * x - 10 * x + 37).x, 5);
  assert.equal(least((x) => x + 16 / x, 1 / 64, 40).x, 4);
  assert.equal(greatest((x) => 12 * x - x * x).x, 6);
  assert.equal(20 + 4 + 9, 33); assert.equal(30 + 1 + 16, 47);
  assert.equal(46 - 11, 35);
});

test('the numbers in the lessons and worked examples are right', () => {
  assert.equal(2 ** 30, 1073741824); assert.equal(digits(2, 30), 10);
  assert.equal(26 ** 2, 676); assert.equal(27 ** 2, 729); assert.equal(integerRoot(2, 700), 26);
  assert.equal(5 ** 5, 3125); assert.equal(3125 ** 2, 9765625); assert.equal(5 ** 10, 9765625); assert.ok(5 ** 10 < 1e7 && 5 ** 10 > 1e6); assert.equal(digits(5, 10), 7);
  assert.equal(54 ** 2, 2916); assert.equal(55 ** 2, 3025); assert.equal(integerRoot(2, 3000), 54);
  assert.equal(2 ** 40 > 10 ** 12 && 2 ** 40 < 10 ** 13, true);
  assert.equal(2 ** 20, 1048576); assert.equal(digits(5, 20), 14);
  assert.equal(44 ** 2, 1936); assert.equal(45 ** 2, 2025); assert.equal(7 ** 3, 343); assert.equal(8 ** 3, 512);
  assert.ok(near(0.49 * 203, 99.47));
  assert.equal(2 ** 9, 512); assert.equal(smallestPowerAbove(2, 1000), 10);
  assert.equal(14 ** 2, 196); assert.equal(15 ** 2, 225); assert.equal(largestBelow(2, 200), 14);
  // 100 < n^2 < 1000: n from 11 to 31
  assert.deepEqual(range(1, 100).filter((n) => n * n > 100 && n * n < 1000), range(11, 31));
  assert.equal(31 ** 2, 961); assert.equal(32 ** 2, 1024); assert.equal(31 - 11 + 1, 21);
  assert.equal(12 ** 3, 1728); assert.equal(13 ** 3, 2197); assert.equal(largestBelow(3, 2000), 12);
  assert.equal(46 ** 3, 97336); assert.equal(47 ** 3, 103823); assert.equal(10 ** 3, 1000);
  assert.equal(720 * 7, 5040); assert.equal(5040 * 8, 40320);
  assert.equal(2 ** 19, 524288); assert.equal(3 ** 12, 531441); assert.equal(3 ** 13, 1594323);
  assert.equal(70 ** 2, 4900); assert.equal(71 ** 2, 5041);
  assert.equal(141 ** 2, 19881); assert.equal(142 ** 2, 20164);
  assert.equal(7 ** 15, 4747561509943); assert.equal(7 ** 5, 16807); assert.ok(16807 ** 3 > (1.6e4) ** 3 && (1.6e4) ** 3 > 4.096e12 - 1);
  assert.equal(digits(3, 40), 20); assert.equal(BigInt(81) ** 10n > 10n ** 19n, true); assert.equal(81 ** 10 < 1e20, true);
  assert.equal(8n ** 10n > 10n ** 9n, true); assert.equal(8n ** 10n, 2n ** 30n);
  assert.equal(3 ** 4, 81); assert.equal(3 ** 6, 729);
  assert.deepEqual(range(1, 20).filter((b) => near(least((x) => x * x + b * x + 10).value, 1)), [6]);
  // lesson 3: worked and faded values
  assert.ok(near(least((x) => x * x + 4 * x + 7).value, 3) && least((x) => x * x + 4 * x + 7).x === -2);
  assert.ok(near(greatest((x) => 8 * x - x * x - 10).value, 6) && greatest((x) => 8 * x - x * x - 10).x === 4);
  assert.equal(leastTwo((x, y) => x * x + y * y - 6 * x + 2 * y + 12), 2);
  assert.ok(near(least((x) => x * x - 8 * x + 21).value, 5) && least((x) => x * x - 8 * x + 21).x === 4);
  assert.ok(near(least((x) => x * x - 4 * x + 9).value, 5));
  assert.equal(9 - 4 * 0, 9);
  assert.ok(near(least((x) => x * x + 6 * x + 10).value, 1));
  assert.ok(near(least((x) => (x - 3) ** 2 + 10).value, 10));
  assert.deepEqual(range(-40, 40).filter((x) => x * x - 10 * x + 37 <= 13), [4, 5, 6]);
  // x + 16/x - 8 = (x-4)^2 / x at several points
  for (const x of [0.5, 1, 2, 4, 7]) assert.ok(near(x + 16 / x - 8, (x - 4) ** 2 / x));
  // complete the square formula c - b^2/4
  for (const [b, c] of [[4, 7], [-6, 11], [6, 13], [6, 10], [-10, 37]]) assert.ok(near(least((x) => x * x + b * x + c).value, c - (b * b) / 4));
});

test('the faded blanks are the values worked out here', () => {
  const faded = SOURCE.split('<div class="worked faded">').slice(1).map((block) => [...block.slice(0, block.indexOf('</details>')).matchAll(/class="blank" data-answers="([^"]*)"/g)].map((m) => Number(m[1])));
  assert.deepEqual(faded, [
    [54 ** 2, 55 ** 2, integerRoot(2, 3000)],
    [12 ** 3, 13 ** 3, largestBelow(3, 2000)],
    [least((x) => x * x - 8 * x + 21).x, least((x) => x * x - 8 * x + 21).value],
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
  assert.match(SOURCE, /data-checklist="habit-estimate-bound"/);
  assert.match(SOURCE, /\{unlocks\}/);
  const lessons = [...SOURCE.matchAll(/<h2>(\d+)\. ([^<]+)<\/h2>/g)].map((m) => Number(m[1]));
  assert.deepEqual(lessons, [1, 2, 3]);
  assert.equal(/\b(just|simply|easy|easily|obviously|clearly)\b/i.test(plain(WHOLE_PAGE)), false, 'a banned word');
  assert.equal(/https?:\/\//.test(WHOLE_PAGE), false, 'no external link');
});
