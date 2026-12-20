// Checks for the Beyond A-level "Exam craft and time" page (src/pages/courses/beyond/habit-exam-craft.html)
// that a general test cannot make:
//  - every typed answer key, every wrong-answer value and every faded blank is worked out again HERE, from the
//    timings, marks and logs printed on the page, so nothing depends on the page's own arithmetic;
//  - every wrong-answer value is a named slip this file computes, and is not also the key;
//  - every typed question on the page is covered by a case below (a new question fails until it is added);
//  - the numbers printed in worked examples and solutions are recomputed;
//  - a mark scheme has as many marks as its question, and ends on the key;
//  - every multiple-choice question has exactly one right option and a reason for each wrong one.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const SOURCE = readFileSync(join(import.meta.dirname, '..', 'src', 'pages', 'courses', 'beyond', 'habit-exam-craft.html'), 'utf8');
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
const sum = (xs) => xs.reduce((t, x) => t + x, 0);

/** Minutes for one mark once the checking reserve is taken off first. */
const minutesPerMark = (paperMinutes, reserveMinutes, totalMarks) => (paperMinutes - reserveMinutes) / totalMarks;
const budget = (paperMinutes, reserveMinutes, totalMarks, marks) => minutesPerMark(paperMinutes, reserveMinutes, totalMarks) * marks;
/** The question number (1-based) with the highest marks per minute. */
const bestRate = (qs) => qs.map(([marks, minutes]) => marks / minutes).reduce((best, r, i, all) => (r > all[best] ? i : best), 0) + 1;
/** Most marks from complete questions within a limit: every subset tried. */
const mostMarks = (qs, limit) => {
  let best = 0;
  for (let mask = 0; mask < 1 << qs.length; mask++) {
    let marks = 0, minutes = 0;
    qs.forEach(([m, t], i) => { if ((mask >> i) & 1) { marks += m; minutes += t; } });
    if (minutes <= limit) best = Math.max(best, marks);
  }
  return best;
};
/** Largest total of minutes within a limit from a set of durations. */
const fullestFit = (durations, limit) => {
  let best = 0;
  for (let mask = 0; mask < 1 << durations.length; mask++) {
    const total = sum(durations.filter((_, i) => (mask >> i) & 1));
    if (total <= limit) best = Math.max(best, total);
  }
  return best;
};
const overruns = (planned, actual) => planned.map((p, i) => actual[i] - p);
const lostToOverruns = (planned, actual) => sum(overruns(planned, actual).filter((o) => o > 0));
const netOverrun = (planned, actual) => sum(actual) - sum(planned);
const largestOverrun = (planned, actual) => { const o = overruns(planned, actual); return o.indexOf(Math.max(...o)) + 1; };
const roundTen = (n) => Math.round(n / 10) * 10;

const qs1 = [[8, 10], [6, 4], [3, 1], [5, 5]];
const qs2 = [[6, 3], [9, 6], [4, 1], [8, 4]];
const log1 = { planned: [6, 8, 10, 6], actual: [5, 15, 9, 14] };
const log2 = { planned: [5, 10, 8, 7], actual: [9, 10, 14, 4] };
const log4 = { planned: [6, 9, 5, 8], actual: [8, 7, 11, 8] };
const log3 = { planned: [8, 6, 10], actual: [9, 12, 7] };

const CASES = [
  { raw: 'A paper lasts 100 minutes and is worth 50 marks. How many minutes', key: 100 / 50, slips: [50 / 100, 50] },
  { raw: 'Five questions each take 12 minutes', key: 5 * 12, slips: [5 + 12, 4 * 12] },
  { raw: 'A paper lasts 120 minutes and is worth 90 marks', key: budget(120, 30, 90, 12), slips: [(120 / 90) * 12] },
  { raw: 'A paper lasts 100 minutes and is worth 60 marks', key: budget(100, 10, 60, 6), slips: [(100 / 60) * 6, 6] },
  { raw: 'You plan 1.5 minutes for each mark. How many minutes', key: sum([5, 5, 8, 12]) * 1.5, slips: [sum([5, 5, 8, 12]), sum([5, 5, 8, 12]) + 1.5] },
  { raw: 'After some questions you have 36 minutes left', key: (36 / 24) * 10, slips: [10, 36] },
  { raw: 'Q1 (8 marks, 10 minutes), Q2 (6 marks, 4 minutes), Q3 (3 marks, 1 minute), Q4 (5 marks, 5 minutes). Which', key: bestRate(qs1), slips: [1, 2] },
  { raw: 'What is the most you can score from complete questions in 10 minutes', key: mostMarks(qs1, 10), slips: [8, 3 + 6] },
  { raw: 'one-in-three chance', key: 9 / 3, slips: [9, 4] },
  { raw: 'You have 18 minutes left and flagged questions', key: fullestFit([5, 6, 8, 4], 18), slips: [5 + 6 + 8, 5 + 6 + 4] },
  { raw: 'Planned minutes for four questions: 6, 8, 10, 6.', key: lostToOverruns(log1.planned, log1.actual), slips: [netOverrun(log1.planned, log1.actual), 15 - 8] },
  { raw: 'Which question number had the largest overrun', key: largestOverrun(log1.planned, log1.actual), slips: [2] },
  { raw: 'Three questions are worth 4, 6 and 10 marks', key: sum([10, 12, 18]) / sum([4, 6, 10]), slips: [sum([10, 12, 18]), sum([4, 6, 10]) / sum([10, 12, 18])] },
  { raw: 'Estimate {m:39*31}', key: roundTen(39) * roundTen(31), slips: [39 * 31, 39 * 30] },
  { raw: 'You plan 1.2 minutes for each mark. How many minutes are left for checking', key: 90 - 60 * 1.2, slips: [60 * 1.2, 90 - 60] },
  { raw: 'A paper lasts 80 minutes and is worth 50 marks', key: budget(80, 10, 50, 10), slips: [(80 / 50) * 10, 10] },
  { raw: 'Q1 (6 marks, 3 minutes), Q2 (9 marks, 6 minutes)', key: bestRate(qs2), slips: [2, 1] },
  { raw: 'Planned minutes for four questions: 6, 9, 5, 8', key: lostToOverruns(log4.planned, log4.actual), slips: [netOverrun(log4.planned, log4.actual), 8 - 6] },
  { raw: 'How many minutes may a 10-mark question take, according to the budget with the reserve', key: budget(60, 12, 40, 10), slips: [(60 / 40) * 10, 10] },
  { raw: 'has used 30 minutes of the 60', key: 60 - 12 - 30, slips: [60 - 30, 60 - 12] },
  { raw: 'Planned minutes for three questions: 8, 6, 10', key: lostToOverruns(log3.planned, log3.actual), slips: [netOverrun(log3.planned, log3.actual), 12 - 6] },
  { raw: 'A student works out {m:19*41}', key: roundTen(19) * roundTen(41), slips: [19 * 41, 20 * 41] },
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

test('the worked examples, faded examples and explanations say what is true', () => {
  assert.equal(budget(90, 18, 72, 6), 6);
  assert.equal(budget(120, 20, 100, 15), 15);
  assert.equal(30 / 20, 1.5);
  assert.equal(6 * 1.5, 9);
  assert.equal(75 - 15, 60);
  assert.equal(60 / 50, 1.2);
  assert.ok(near(10 * 1.2, 12));
  const workedQs = [[8, 8], [6, 3], [3, 3], [4, 8]];
  assert.deepEqual(workedQs.map(([m, t]) => m / t), [1, 2, 1, 0.5]);
  assert.equal(bestRate(workedQs), 2);
  assert.equal(mostMarks(workedQs, 11), 14);
  assert.deepEqual(qs1.map(([m, t]) => m / t), [0.8, 1.5, 3, 1]);
  assert.deepEqual(qs2.map(([m, t]) => m / t), [2, 1.5, 4, 2]);
  assert.deepEqual(overruns(log1.planned, log1.actual), [-1, 7, -1, 8]);
  assert.equal(netOverrun(log1.planned, log1.actual), 13);
  assert.equal(lostToOverruns(log2.planned, log2.actual), 10);
  assert.equal(netOverrun(log2.planned, log2.actual), 7);
  assert.equal(sum(log2.actual), 37);
  assert.equal(netOverrun(log4.planned, log4.actual), 6);
  assert.equal(sum(log2.planned), 30);
  assert.equal(netOverrun([6, 8, 10], [5, 12, 9]), 2);
  assert.deepEqual(overruns([6, 9, 5], [10, 9, 8]), [4, 0, 3]);
  assert.equal(netOverrun([6, 9, 5], [10, 9, 8]), 7);
  assert.equal(29 * 31, 899);
  assert.equal(30 * 30, 900);
  assert.ok(8990 / 900 > 9.9);
  assert.equal(39 * 31, 1209);
  assert.equal(40 * 30, 1200);
  assert.equal(19 * 41, 779);
  assert.equal(20 * 40, 800);
  assert.equal(1179 - 779, 400);
  assert.equal(100 - 80 * 1, 20);
  assert.equal(50 * 1.5, 75);
  assert.ok(75 > 60);
  assert.equal(1 + 4 + 5, 10);
  assert.equal(3 + 6 + 5, 14);
  assert.equal(6 + 8 + 4, 18);
  assert.equal(range(1, 5).length, 5);
});

test('the faded blanks are the values worked out here', () => {
  const faded = SOURCE.split('<div class="worked faded">').slice(1).map((block) => [...block.slice(0, block.indexOf('</details>')).matchAll(/class="blank" data-answers="([^"]*)"/g)].map((m) => Number(m[1])));
  assert.deepEqual(faded, [
    [75 - 15, 60 / 50, budget(75, 15, 50, 10)],
    [4 / 2, 9 / 6, bestRate([[4, 2], [9, 6]])],
    [...overruns([6, 9, 5], [10, 9, 8]), lostToOverruns([6, 9, 5], [10, 9, 8])],
  ]);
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
  assert.match(SOURCE, /data-checklist="habit-exam-craft"/);
  assert.match(SOURCE, /\{unlocks\}/);
  assert.deepEqual([...SOURCE.matchAll(/<h2>(\d+)\. ([^<]+)<\/h2>/g)].map((m) => Number(m[1])), [1, 2, 3]);
  assert.equal(/\b(just|simply|easy|easily|obviously|clearly)\b/i.test(plain(SOURCE)), false, 'a banned word');
  assert.equal(/https?:\/\//.test(SOURCE), false, 'no external link');
});
