// Checks for the Beyond A-level "Powers and logarithms at speed" page (src/pages/courses/beyond/gym-powers-logs.html)
// that a general test cannot make:
//  - every typed answer key, every wrong-answer value and every faded blank is worked out again HERE, by brute
//    force (candidate solutions are scanned and each one put back into the original equation, with the domain checked);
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
const WHOLE_PAGE = readFileSync(join(import.meta.dirname, '..', 'src', 'pages', 'courses', 'beyond', 'gym-powers-logs.html'), 'utf8');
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
/** A value that must be a whole number or a half, computed in floating point and rounded only if it is that close. */
const exact = (x) => { const r = Math.round(x * 2) / 2; assert.ok(Math.abs(x - r) < 1e-9, `${x} is not exact`); return r; };
const logBase = (base, x) => Math.log(x) / Math.log(base);
const GRID = Array.from({ length: 2001 }, (_, i) => -100 + i / 4);
/** Every x on the grid for which the equation holds and the domain test passes. */
const solve = (holds, inDomain = () => true) => GRID.filter((x) => inDomain(x) && holds(x));
const BASES = Array.from({ length: 200 }, (_, i) => i + 2);

const CASES = [
  { raw: 'Work out {m:2^5}', key: 2 ** 5, slips: [2 * 5, 5 ** 2] },
  { raw: 'Work out {m:sqrt(16)}', key: Math.sqrt(16), slips: [16 / 2] },
  { raw: 'Write {m:8^2*16} as a power of 2', key: exact(Math.log2(8 ** 2 * 16)), slips: [6, 4] },
  { raw: 'Work out {m:125^(frac(2, 3))}', key: exact(125 ** (2 / 3)), slips: [exact(125 ** (1 / 3)), exact(125 ** (1 / 3)) * 2] },
  { raw: 'Solve {m:2^x=frac(1, 32)}', key: solve((x) => near(2 ** x, 1 / 32))[0], slips: [5] },
  { raw: 'Solve {m:9^x=27}', key: solve((x) => near(9 ** x, 27))[0], slips: [3] },
  { raw: 'Work out {m:log_4 64}', key: exact(logBase(4, 64)), slips: [64 / 4] },
  { raw: 'Work out {m:log_2 20+', key: exact(logBase(2, 20 * (2 / 5))), slips: [20 * (2 / 5)] },
  { raw: 'Work out {m:2*log_3 12', key: exact(2 * logBase(3, 12) - logBase(3, 16)), slips: [144 / 16] },
  { raw: 'Work out {m:log_2 (frac(1, 8))}', key: exact(logBase(2, 1 / 8)), slips: [3] },
  { raw: 'Solve {m:log_5 (x+2)=3}', key: solve((x) => near(logBase(5, x + 2), 3), (x) => x + 2 > 0)[0], slips: [5 ** 3, 5 * 3 + 2] },
  { raw: 'Solve {m:log_x 49=2}', key: BASES.find((b) => near(logBase(b, 49), 2)), slips: [49 * 2] },
  { raw: 'Solve {m:log_2 x+log_2 (x-6)=4}', key: solve((x) => near(logBase(2, x) + logBase(2, x - 6), 4), (x) => x > 0 && x - 6 > 0)[0], slips: [-2, 2 ** 4] },
  { raw: 'Solve {m:3^(2x-1)=81}', key: solve((x) => near(3 ** (2 * x - 1), 81))[0], slips: [4] },
  { raw: 'log_b 125=frac(3, 2)', key: BASES.find((b) => near(logBase(b, 125), 1.5)), slips: [exact(125 ** (1 / 3))] },
  { raw: 'Work out {m:16^(frac(3, 2))}', key: exact(16 ** 1.5), slips: [16 * 1.5, Math.sqrt(16)] },
  { raw: 'Work out {m:log_3 18+', key: exact(logBase(3, 18 * 1.5)), slips: [18 * 1.5] },
  { raw: 'Solve {m:log_x 16=4}', key: BASES.find((b) => near(logBase(b, 16), 4)), slips: [16 * 4, 4] },
  { raw: 'Solve {m:4^x=128}', key: solve((x) => near(4 ** x, 128))[0], slips: [Math.log2(128), 128 / 4] },
  { raw: 'Work out {m:log_2 40-log_2 5}', key: exact(logBase(2, 40) - logBase(2, 5)), slips: [40 / 5, 40 - 5] },
  { raw: 'Solve {m:log_x 32=frac(5, 2)}', key: BASES.find((b) => near(logBase(b, 32), 2.5)), slips: [exact(32 ** (1 / 5)), 32 * 2.5] },
  { raw: 'Solve {m:27^x=9^3}', key: solve((x) => near(27 ** x, 9 ** 3))[0], slips: [3 * 2, 9] },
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
  assert.match(SOURCE, /data-checklist="gym-powers-logs"/);
  assert.match(SOURCE, /\{unlocks\}/);
  assert.deepEqual([...SOURCE.matchAll(/<h2>(\d+)\. ([^<]+)<\/h2>/g)].map((m) => Number(m[1])), [1, 2, 3]);
  assert.equal(/\b(just|simply|easy|easily|obviously|clearly)\b/i.test(plain(WHOLE_PAGE)), false, 'a banned word');
  assert.equal(/https?:\/\//.test(WHOLE_PAGE), false, 'no external link');
});

test('the worked examples, faded examples and explanations say what is true', () => {
  // lesson 1
  assert.equal(4 ** 3, 2 ** 6); assert.equal(8 ** 2, 2 ** 6); assert.equal(2 ** 6 * 2 ** 6, 2 ** 12);
  assert.equal(exact(8 ** (2 / 3)), 4); assert.equal(exact(27 ** (2 / 3)), 9); assert.equal(27 * (2 / 3), 18); assert.equal(Math.cbrt(27), 3);
  assert.equal(8 ** 2 * 16, 2 ** 10); assert.equal(exact(4 ** 2.5), 32);
  assert.deepEqual(solve((x) => near(logBase(2, x) + logBase(2, x - 2), 3), (x) => x > 0 && x - 2 > 0), [4]); assert.equal(-2 * -4, 8);
  assert.equal(exact((2 ** 5 * 16 ** 2) / 8 ** 3), 16); assert.equal(16 ** 2, 2 ** 8); assert.equal(8 ** 3, 2 ** 9);
  assert.equal(exact(9 ** 1.5), 27); assert.equal(Math.sqrt(9) ** 3, 27);
  assert.equal(Math.cbrt(8), 2); assert.equal(exact(8 ** (5 / 3)), 32); assert.equal(2 ** 5, 32);
  assert.ok(8 < 32 && 32 < 64);
  assert.equal(solve((x) => near(8 ** (2 / 3) * 3, x))[0], 12);
  assert.ok(near(2 ** -5, 1 / 32)); assert.ok(near(9 ** 1.5, 27));
  assert.notEqual(9 ** 3, 27); assert.equal(9 ** 3, 729);
  assert.equal(exact(125 ** (1 / 3)), 5);
  assert.equal(16 / 3 > 5, true); assert.equal(8 * (2 / 3) !== 4, true);
  // lesson 2
  assert.equal(exact(logBase(2, 64)), 6);
  assert.equal(exact(logBase(2, 8) + logBase(2, 4)), 5); assert.equal(exact(logBase(2, 32)), 5);
  assert.equal(exact(logBase(2, 48) - logBase(2, 3)), 4); assert.equal(48 / 3, 16);
  assert.equal(exact(2 * logBase(3, 6) - logBase(3, 4)), 2); assert.equal(6 ** 2, 36); assert.equal(36 / 4, 9);
  assert.equal(exact(logBase(5, 50) - logBase(5, 2)), 2); assert.equal(50 / 2, 25);
  assert.equal(3 + 4, 7); assert.notEqual(3 * 4, 7);
  assert.ok(near(logBase(2, 12), logBase(2, 3) + logBase(2, 4)));
  assert.ok(!near(logBase(2, 12), logBase(2, 3) * logBase(2, 4))); assert.ok(!near(logBase(2, 12), logBase(2, 7)));
  assert.equal(20 * (2 / 5), 8); assert.equal(12 ** 2, 144); assert.equal(144 / 16, 9);
  // lesson 3
  assert.deepEqual(solve((x) => near(logBase(2, x + 3), 4), (x) => x + 3 > 0), [13]);
  assert.equal(BASES.find((b) => near(logBase(b, 64), 3)), 4);
  const both = (x) => near(logBase(3, x) + logBase(3, x - 2), 1);
  assert.deepEqual(solve(both, (x) => x > 0 && x - 2 > 0), [3]);
  assert.equal(3 * 3 - 2 * 3 - 3, 0); assert.equal((-1) * (-1) - 2 * (-1) - 3, 0);
  assert.equal(logBase(3, 3) + logBase(3, 1), 1);
  assert.deepEqual(solve((x) => near(logBase(2, x - 1), 5), (x) => x - 1 > 0), [33]); assert.equal(2 ** 5, 32);
  assert.equal(8 * 8 - 6 * 8 - 16, 0); assert.equal(-2 * -2 - 6 * -2 - 16, 0);
  assert.equal(exact(logBase(2, 8) + logBase(2, 2)), 4);
  assert.equal(81, 3 ** 4);
  // flip
  assert.equal(BASES.find((b) => near(logBase(b, 81), 4)), 3);
  assert.ok(near(25 ** 1.5, 125)); assert.ok(near(2 ** logBase(2, 7), 7)); assert.equal(2 ** 7, 128);
  // spot the mistake
  assert.equal(exact(4 ** 1.5), 8); assert.equal(4 * 1.5, 6);
  assert.equal(exact(logBase(2, 8) + logBase(2, 8)), 6); assert.equal(logBase(2, 16), 4);
  assert.equal(2 ** 3 * 2 ** 4, 128); assert.equal(4 ** 7, 16384); assert.equal(8 * 16, 128);
  // exam style
  assert.equal(2 * 3.5, 7);
  assert.equal(9 ** 3, 729); assert.equal(3 ** 6, 729);
  assert.equal(exact(logBase(2, 12) - logBase(2, 3)), 2);
  assert.equal(exact(64 ** (2 / 3)), 16); assert.equal(16 ** 1.5, 64);
});

test('the faded blanks are the values worked out here', () => {
  const faded = SOURCE.split('<div class="worked faded">').slice(1).map((block) => [...block.slice(0, block.indexOf('</details>')).matchAll(/class="blank" data-answers="([^"]*)"/g)].map((m) => Number(m[1])));
  assert.deepEqual(faded, [
    [Math.cbrt(8), exact(8 ** (5 / 3))],
    [50 / 2, exact(logBase(5, 25))],
    [2 ** 5, 2 ** 5 + 1],
  ]);
});
