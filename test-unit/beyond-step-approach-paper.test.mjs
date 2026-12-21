// Every answer, wrong-answer value, worked example and faded blank on the page is worked out again here.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const PAGE = 'step-approach-paper';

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

const bestSix = (marks) => sum([...marks].sort((a, b) => b - a).slice(0, 6));
const triageLetters = 'A, C, B, A, B, B, C, A, C, B, A, C'.split(', ');
const countOf = (letter) => triageLetters.filter((l) => l === letter).length;

test('every typed key and wrong-answer value is worked out again here', () => {
  checkCases([
    { raw: 'A paper lasts 3 hours', key: 3 * 60, slips: [3 * 100] },
    { raw: 'Six questions share 150 minutes', key: 150 / 6, slips: [180 / 6] },
    { raw: 'scores 18, 15, 13, 10, 9, 6, 4, 3 and 1', key: bestSix([18, 15, 13, 10, 9, 6, 4, 3, 1]), slips: [sum([18, 15, 13, 10, 9, 6, 4, 3, 1]), sum([18, 15, 13, 10, 9])] },
    { raw: 'Student R writes six answers', key: 6 * 13 - bestSix([12, 11, 10, 9, 9, 7, 6, 5, 3]), slips: [6 * 13 - sum([12, 11, 10, 9, 9, 7, 6, 5, 3])] },
    { raw: 'Your six counted marks are 16, 15, 11, 9, 8 and 5', key: bestSix([16, 15, 11, 9, 8, 5, 12]), slips: [sum([16, 15, 11, 9, 8, 5]) + 12] },
    { raw: 'Your six counted marks are 20, 20, 19', key: 6 * 20 - sum([20, 20, 19, 18, 18, 17]), slips: [sum([20, 20, 19, 18, 18, 17])] },
    { raw: 'You plan 14 minutes to read', key: 180 - 14 - 6 * 26, slips: [180 - 6 * 26] },
    { raw: 'With 15 minutes for reading and 27 minutes', key: 15 + 5 * 27, slips: [5 * 27] },
    { raw: 'triage of twelve questions', key: 6 - countOf('A'), slips: [countOf('B')] },
    { raw: 'A question has parts worth 4, 9 and 7 marks', key: 4 + 7, slips: [4 + 9, 4 + 9 + 7] },
    { raw: 'Staying on a question, you expect 2 more marks', key: 9 - (2 * 30) / 10, slips: [9 - 2] },
    { raw: 'Your six counted marks are 15, 12, 11, 8, 6 and 2', key: Math.max(9 - 2, 19 - 15), slips: [19 - 15] },
    { raw: 'Your target is 78', key: 78 - sum([17, 15, 12, 10]), slips: [(78 - sum([17, 15, 12, 10])) / 2] },
    { raw: 'Your target is 66', key: 66 / 6, slips: [66 / 5] },
    { raw: 'Your six counted marks are 14, 13, 13, 9, 7 and 3', key: bestSix([14, 13, 13, 9, 7, 3, 5]), slips: [sum([14, 13, 13, 9, 7, 3]) + 5] },
    { raw: 'You plan 15 minutes for reading and 24 minutes', key: 15 + 6 * 24, slips: [6 * 24] },
    { raw: 'Your target is 84', key: 84 - sum([18, 16, 14, 13, 12]), slips: [84 / 6] },
    { raw: 'You allow 16 minutes for reading', key: 180 - 16 - 6 * 24, slips: [180 - 6 * 24] },
    { raw: 'After 100 minutes you have finished three questions', key: 75 - sum([17, 14, 12]), slips: [sum([17, 14, 12])] },
  ]);
});

test('the page has its parts, its questions have ladders, and the exam adds up', () => {
  checkStructure({ mcCount: 8, examMarks: 8 });
});

test('the worked examples, faded examples and explanations say what is true', () => {
  assert.equal(bestSix([19, 14, 12, 11, 7, 5, 3, 2]), 68);
  assert.equal(6 * 15, 90);
  assert.equal(bestSix([11, 10, 9, 9, 8, 8, 7, 6, 4, 3]), 55);
  assert.equal(sum([17, 15, 13, 10, 8, 6]), 69);
  assert.equal(bestSix([17, 15, 13, 10, 8, 6, 9]), 72);
  assert.equal(sum([16, 14, 12, 9, 7, 4]), 62);
  assert.equal(sum([16, 14, 12, 10, 9, 7]), 68);
  // the made-up front page: the letters in question order
  const frontPage = 'AAABBBABBCAC'.split('');
  const numbersOf = (letter) => frontPage.map((l, i) => (l === letter ? i + 1 : 0)).filter(Boolean);
  assert.deepEqual(numbersOf('A'), [1, 2, 3, 7, 11]);
  assert.deepEqual(numbersOf('B'), [4, 5, 6, 8, 9]);
  assert.deepEqual(numbersOf('C'), [10, 12]);
  assert.equal(15 + 4 * 25, 115);
  assert.equal(10 + 162 + 8, 180);
  assert.equal(5 + 8, 13);
  assert.ok(near(2 / 10, 0.2) && near(10 / 25, 0.4));
  // the stay-or-move examples say the student has fewer than six answers, so a new question's marks all count
  assert.match(SOURCE, /You are on your fourth question, so every mark a new question earns will count/);
  assert.match(SOURCE, /You are on your third question, so a new question&rsquo;s marks all count/);
  assert.match(SOURCE, /Once you have six, count only the marks above your sixth best/);
  // no claim the syllabus does not make
  assert.doesNotMatch(SOURCE, /order on the paper means nothing|no penalty|Every answer is marked|realistic aim/);
  assert.equal(sum([16, 14, 13, 11]), 54);
  assert.equal((72 - 54) / 2, 9);
  // the 13.2 and 12 slips
  assert.equal(66 / 5, 13.2);
  assert.equal((78 - 54) / 2, 12);
  // the exam mark scheme's own example
  assert.equal(bestSix([17, 14, 12, 10, 8, 5, 9]) - sum([17, 14, 12, 10, 8, 5]), 4);
  assert.equal(bestSix([17, 14, 12, 10, 8, 5, 5]), sum([17, 14, 12, 10, 8, 5]));
});

test('the faded blanks are the values worked out here', () => {
  assert.deepEqual(fadedBlanks(), [
    [R(4), R(10 - 4), R(bestSix([16, 14, 12, 9, 7, 4, 10]))],
    [R(10 + 2 * 27), R(10 + 6 * 27), R(180 - 10 - 6 * 27)],
    [R(3, 15), R(8, 25)],
  ]);
});
