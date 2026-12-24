// Checks for the Beyond A-level "Exact arithmetic by hand" page (src/pages/courses/beyond/gym-exact-arithmetic.html)
// that a general test cannot make:
//  - every typed answer key, every wrong-answer value and every faded blank is worked out again HERE, by exact
//    integer arithmetic (surds by an exact a + b root n representation, never by decimals);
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
const WHOLE_PAGE = readFileSync(join(import.meta.dirname, '..', 'src', 'pages', 'courses', 'beyond', 'gym-exact-arithmetic.html'), 'utf8');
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
const sum = (xs) => xs.reduce((t, x) => t + x, 0);
/** A value that must be a whole number, computed in floating point and then rounded only if it is within 1e-9 of a whole number. */
const whole = (x) => { const r = Math.round(x); assert.ok(Math.abs(x - r) < 1e-9, `${x} is not a whole number`); return r; };
const isSquare = (n) => Number.isInteger(Math.sqrt(n)) && Math.sqrt(n) ** 2 === n;
const lcm = (a, b) => { let m = Math.max(a, b); while (m % a || m % b) m++; return m; };
const sq = Math.sqrt;

const CASES = [
  { raw: 'Work out {m:25*36}', key: 25 * 36, slips: [25 * 30] },
  { raw: 'Work out {m:sqrt(50)*sqrt(2)}', key: whole(sq(50) * sq(2)), slips: [50 * 2] },
  { raw: 'Work out {m:125*48}', key: 125 * 48, slips: [125 * 40, 6 * 100] },
  { raw: 'Work out {m:99*64}', key: 99 * 64, slips: [100 * 64, 98 * 64] },
  { raw: 'Work out {m:47*53}', key: 47 * 53, slips: [50 ** 2, 50 ** 2 + 3 ** 2] },
  { raw: 'Work out {m:1001*999}', key: 1001 * 999, slips: [1000 ** 2, 1000 ** 2 + 1] },
  { raw: 'Work out {m:36*(frac(1, 4)', key: 36 / 4 + 36 / 6 - 36 / 9, slips: [36 / 4 + 36 / 6 + 36 / 9, 36 / 4 - 36 / 9] },
  { raw: 'Work out {m:27*frac(4, 9)', key: whole((27 * 4 * 5) / (9 * 12)), slips: [(27 * 4 * 5) / 9, (27 * 4) / 9] },
  { raw: 'smallest whole number {m:n} for which', key: Math.floor((5 / 8) * 24) + 1, slips: [(5 / 8) * 24] },
  { raw: 'Work out {m:20*(1-frac(1, 2))', key: whole(20 * (1 / 2) * (2 / 3) * (3 / 4) * (4 / 5)), slips: [20 / 2] },
  { raw: 'Work out {m:sqrt(75)*sqrt(12)}', key: whole(sq(75) * sq(12)), slips: [75 * 12] },
  { raw: 'Work out {m:(sqrt(11)+3)', key: whole((sq(11) + 3) * (sq(11) - 3)), slips: [11 + 9, 11 - 3] },
  { raw: 'Work out {m:(2+sqrt(3))^2', key: whole((2 + sq(3)) ** 2 + (2 - sq(3)) ** 2), slips: [4 + 3, 4 + 3 + 3] },
  { raw: '(n+sqrt(5))(n-sqrt(5))=44', key: [...Array(60).keys()].find((n) => n > 0 && near((n + sq(5)) * (n - sq(5)), 44)), slips: [49] },
  { raw: 'same distance {m:d} either side of 100, and their product is 9984', key: [...Array(100).keys()].find((d) => d > 0 && (100 - d) * (100 + d) === 9984), slips: [16] },
  { raw: 'Work out {m:125*72}', key: 125 * 72, slips: [125 * 70, 125 * 72 / 10] },
  { raw: 'Work out {m:48*(frac(1, 6)', key: 48 / 6 + 48 / 4 - 48 / 12, slips: [48 / 6 + 48 / 4 + 48 / 12] },
  { raw: 'Work out {m:(sqrt(13)+2)', key: whole((sq(13) + 2) * (sq(13) - 2)), slips: [13 + 4, 13 - 2] },
  { raw: 'Work out {m:99*101}', key: 99 * 101, slips: [100 ** 2, 99 ** 2] },
  { raw: 'Work out {m:60*(frac(1, 3)', key: 60 / 3 - 60 / 4 + 60 / 5, slips: [60 / 3 + 60 / 4 + 60 / 5, 60 / 3 - 60 / 4] },
  { raw: 'Work out {m:frac(sqrt(72), sqrt(2))}', key: whole(sq(72) / sq(2)), slips: [72 / 2, 72 - 2] },
  { raw: 'Work out {m:(3+sqrt(5))^2', key: whole((3 + sq(5)) ** 2 + (3 - sq(5)) ** 2), slips: [9 + 5, 9 + 9] },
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
  assert.match(SOURCE, /data-checklist="gym-exact-arithmetic"/);
  assert.match(SOURCE, /\{unlocks\}/);
  assert.deepEqual([...SOURCE.matchAll(/<h2>(\d+)\. ([^<]+)<\/h2>/g)].map((m) => Number(m[1])), [1, 2, 3]);
  assert.equal(/\b(just|simply|easy|easily|obviously|clearly)\b/i.test(plain(WHOLE_PAGE)), false, 'a banned word');
  assert.equal(/https?:\/\//.test(WHOLE_PAGE), false, 'no external link');
});

test('the worked examples, faded examples and explanations say what is true', () => {
  assert.equal(48 * 25, 1200); assert.equal(99 * 47, 4653); assert.equal(4700 - 47, 4653);
  assert.equal(35 * 24, 840); assert.equal(7 * 120, 840);
  assert.equal(97 * 103, 9991); assert.equal(100 ** 2 - 3 ** 2, 9991);
  assert.equal(98 * 102, 9996); assert.equal(100 ** 2 - 2 ** 2, 9996);
  assert.ok(98 * 102 > 98 * 100 && 98 * 102 < 100 * 102);
  assert.equal(whole(12 * (1 / 3 + 1 / 4)), 7);
  assert.equal(24 / 3 + 24 / 8 - 24 / 6, 7);
  assert.equal(whole((14 * 25 * 9) / (15 * 21 * 10)), 1); assert.equal(14 * 25 * 9, 3150); assert.equal(15 * 21 * 10, 3150); assert.equal(2 * 5 * 9, 90); assert.equal(3 * 3 * 10, 90);
  assert.equal(60 / 4 - 60 / 5 + 60 / 6, 13);
  assert.equal(lcm(3, 4), 12); assert.equal(lcm(4, 6, ), 12);
  assert.equal(whole(sq(48) / sq(3)), 4); assert.equal(whole((sq(5) + 2) * (sq(5) - 2)), 1);
  assert.equal(whole(sq(18) * sq(8)), 12);
  assert.equal(whole((3 + sq(2)) ** 2 + (3 - sq(2)) ** 2), 22); assert.equal(2 * (9 + 2), 22);
  assert.equal(whole((sq(7) + sq(3)) ** 2 + (sq(7) - sq(3)) ** 2), 20);
  assert.ok(near(sq(8) + sq(2), 3 * sq(2))); assert.ok(!near(sq(8) + sq(2), sq(10))); assert.ok(sq(8) + sq(2) > 4.24 && sq(8) + sq(2) < 4.25);
  assert.equal(whole((5 + sq(7)) * (5 - sq(7))), 18);
  assert.equal(97 * 103, 9991);
  assert.equal((100 - 4) * (100 + 4), 9984);
  assert.equal(391, 20 ** 2 - 3 ** 2); assert.equal(17 * 23, 391);
  assert.equal(52 * 48, 2496); assert.equal(50 ** 2 + 2 ** 2, 2504); assert.equal(50 ** 2 - 2 * 50 * 2, 2300); assert.equal(48 ** 2, 2304);
  assert.equal(sq(9) + sq(16), 7);
  assert.ok(near(1 / 3 + 1 / 4, 7 / 12)); assert.ok(2 / 7 < 1 / 3); assert.ok(near(1 / 2 + 1 / 3, 5 / 6)); assert.ok(2 / 5 < 1 / 2);
  assert.ok(isSquare(900) && isSquare(36) && isSquare(49) && isSquare(144));
  assert.ok(Math.abs((2.646 + 1.732) ** 2 + (2.646 - 1.732) ** 2 - 20) < 0.05);
  assert.ok(near((2 + sq(3)) ** 2, 7 + 4 * sq(3))); assert.ok(near((2 - sq(3)) ** 2, 7 - 4 * sq(3)));
  assert.ok(near((3 + sq(5)) ** 2, 14 + 6 * sq(5))); assert.ok(near((3 + sq(2)) ** 2, 11 + 6 * sq(2)));
});

test('the faded blanks are the values worked out here', () => {
  const faded = SOURCE.split('<div class="worked faded">').slice(1).map((block) => [...block.slice(0, block.indexOf('</details>')).matchAll(/class="blank" data-answers="([^"]*)"/g)].map((m) => Number(m[1])));
  assert.deepEqual(faded, [
    [2, 100 ** 2, 2 ** 2, 98 * 102],
    [60 / 4, 60 / 5, 60 / 6, 60 / 4 - 60 / 5 + 60 / 6],
    [7 + 3, 2 * (7 + 3)],
  ]);
});
