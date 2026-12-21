// Every answer, wrong-answer value, worked example and faded blank on the page is worked out again here.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const PAGE = 'step-approach-practice';

const SOURCE = readFileSync(join(import.meta.dirname, '..', 'src', 'pages', 'courses', 'beyond', `${PAGE}.html`), 'utf8');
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
  assert.equal(/\b(just|simply|easy|easily|obviously|clearly)\b/i.test(plain(SOURCE)), false, 'a banned word');
  assert.equal(/https?:\/\//.test(SOURCE), false, 'no external link');
  assert.equal(/[\u21d2\u21d4]|\{m:[^}]*\b(implies|iff)\b/.test(SOURCE), false, 'no arrow symbols (owner decision, 21 Dec 2026)');
  assert.equal(/\btop\b|\bbottom\b/i.test(plain(SOURCE)), false, 'numerator and denominator, never top and bottom');
}
const fadedBlanks = () => SOURCE.split('<div class="worked faded">').slice(1).map((block) => [...block.slice(0, block.indexOf('</details>')).matchAll(/class="blank" data-answers="([^"]*)"/g)].map((m) => parseRational(m[1])));

const mean = (values) => sum(values) / values.length;
/** Questions in a plan: [weeks, items a week, questions an item] for each stage. */
const planQuestions = (stages) => sum(stages.map(([weeks, itemsAWeek, questionsAnItem]) => weeks * itemsAWeek * questionsAnItem));
const redoDay = (day) => day + 7;
const mostCommon = (letters) => [...new Set(letters)].sort((a, b) => letters.filter((l) => l === b).length - letters.filter((l) => l === a).length)[0];

test('every typed key and wrong-answer value is worked out again here', () => {
  const eightWeekPlan = [[2, 5, 1], [2, 7, 1], [2, 2, 3], [2, 1, 6]];
  const examPlan = [[2, 4, 1], [2, 6, 1], [2, 2, 3], [1, 1, 6]];
  checkCases([
    { raw: 'You try 7 questions a week for 3 weeks', key: 7 * 3, slips: [7 + 3] },
    { raw: 'You try a question on day 5', key: redoDay(5), slips: [7] },
    { raw: 'An eight-week plan', key: planQuestions(eightWeekPlan), slips: [planQuestions([[2, 5, 1], [2, 7, 1], [2, 1, 3], [2, 1, 6]])] },
    { raw: 'In stage 1 you allow 1.5 hours a question', key: R(15, 2), slips: [R(13, 2)] },
    { raw: 'In stage 2 you write each question for 30 minutes', key: (6 * 3 * 30) / 60, slips: [6 * 3 * 30] },
    { raw: 'Six rows of a journal have self-marks 11, 7, 15, 4, 9 and 14', key: mean([11, 7, 15, 4, 9, 14]), slips: [sum([11, 7, 15, 4, 9, 14]) / 5] },
    { raw: 'You try a question on day 16', key: redoDay(16), slips: [16 + 1] },
    { raw: 'Three questions first scored 7, 4 and 9', key: sum([13, 10, 16]) - sum([7, 4, 9]), slips: [sum([13, 10, 16])] },
    { raw: 'Stage 3 of a plan has 2 half papers a week for 4 weeks', key: (2 * 4) / 2, slips: [2 * 4] },
    { raw: 'A journal logs 12 errors', key: R(5, 12), slips: [R(5, 12 - 5)] },
    { raw: 'Five journal rows have self-marks 8, 12, 15, 6 and 14', key: mean([8, 12, 15, 6, 14]), slips: [sum([8, 12, 15, 6, 14])] },
    { raw: 'A question tried on day 23', key: redoDay(23), slips: [23 + 1] },
    { raw: 'A plan has 5 hours a week for 12 weeks', key: 5 * 12, slips: [5 + 12] },
    { raw: 'A plan has 2 weeks at 4 untimed questions a week', key: planQuestions(examPlan), slips: [planQuestions([[2, 4, 1], [2, 6, 1], [2, 1, 3], [1, 1, 6]])] },
    { raw: 'Seven journal rows have self-marks', key: mean([6, 9, 13, 10, 15, 8, 9]), slips: [sum([6, 9, 13, 10, 15, 8, 9])] },
  ]);
  // the multiple-choice journal readings
  assert.equal(mostCommon(['S', 'W', 'K', 'W', 'C']), 'W');
  assert.equal(mostCommon(['S', 'S', 'S', 'S', 'S', 'W', 'W', 'W', 'K', 'K', 'T', 'T']), 'S');
});

test('the page has its parts, its questions have ladders, and the exam adds up', () => {
  checkStructure({ mcCount: 10, examMarks: 8 });
});

test('the worked examples, faded examples and explanations say what is true', () => {
  // the sample twelve-week plan: every row is 6 hours a week
  // each row: the questions or papers, then marking and redos, comes to 6 hours
  assert.equal(3 * 1.5 + 1.5, 6);
  assert.equal(6 * 0.5 + 3, 6);
  assert.equal(2 * 1.5 + 2 + 1, 6);
  assert.equal(1 * 3 + 2 + 1, 6);
  assert.equal(12 * 6, 72);
  assert.equal(planQuestions([[3, 3, 1], [3, 6, 1], [3, 2, 3], [3, 1, 6]]), 63);
  assert.match(SOURCE, /Total: \{m:9\+18\+18\+18=63\}/);
  // a half paper keeps the full paper's mix of 8 pure, 2 mechanics and 2 probability or statistics
  assert.deepEqual([8, 2, 2].map((n) => n / 2), [4, 1, 1]);
  assert.doesNotMatch(SOURCE, /first-year|second-year|first year of Further|no longer listed|lost marks come from/);
  // reading a journal
  const marks = [9, 14, 6, 12, 8, 17, 5, 13];
  assert.equal(sum(marks), 84);
  assert.equal(mean(marks), 10.5);
  assert.equal(mostCommon(['W', 'S', 'K', 'W', 'W', 'T', 'S']), 'W');
  // past papers for stage 3 of the sample plan
  assert.equal((2 * 3) / 2, 3);
  // flip it
  assert.ok(same(R(6, 15), R(2, 5)));
  assert.equal(6 + 5 + 2 + 1 + 1, 15);
  // the journal's example row: day 3, redone on day 10
  assert.equal(redoDay(3), 10);
});

test('the faded blanks are the values worked out here', () => {
  assert.deepEqual(fadedBlanks(), [
    [R(3 * 5), R(3 * 2 * 3), R(planQuestions([[2, 4, 1], [3, 5, 1], [3, 2, 3], [2, 1, 6]]))],
    [R(redoDay(9)), R(redoDay(20))],
  ]);
});
