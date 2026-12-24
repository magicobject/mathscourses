// Every answer, wrong-answer value, worked example and faded blank on the page is worked out again here.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { withoutPushIt } from './support/beyond-push-it.mjs';

const PAGE = 'step-approach-unseen';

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

const sumFrac = (terms) => terms.reduce((total, t) => add(total, t), R(0));
const squaresFor = (f, limit = 5000) => range(1, limit).filter((n) => isSquare(f(n)));
const gcdOf = (values) => values.reduce((g, v) => gcd(g, v));
const minOnGrid = (f) => Math.min(...range(1, 100000).map((i) => f(i / 1000)));
/** Solves f(x) + c f(1 - x) = a x + b for a linear f, and checks the solution at many x. */
function solveLinearFunctional(c, a, b) {
  // f(x) = p x + q: p x + q + c(p - p x + q) = (1 - c) p x + (c p + q + c q)
  const p = a / (1 - c);
  const q = (b - c * p) / (1 + c);
  const f = (x) => p * x + q;
  for (const x of range(-5, 5)) assert.ok(near(f(x) + c * f(1 - x), a * x + b));
  return f;
}

test('every typed key and wrong-answer value is worked out again here', () => {
  const h = (x) => solveLinearFunctional(-2, 3, -1)(x);
  const tailLower = sumFrac(range(2, 9).map((k) => sub(R(1, k), R(1, k + 1))));
  const fromPartOne = mul(R(1, 2), sumFrac([R(1), R(1, 2), R(-1, 3), R(-1, 4)]));
  checkCases([
    { raw: 'What is the value of {m:n^3-n} when {m:n=2}', key: 2 ** 3 - 2, slips: [2 ** 2 - 2] },
    { raw: 'frac(1, 9*10)}. Give the answer as a fraction', key: sumFrac(range(1, 9).map((r) => R(1, r * (r + 1)))), slips: [sumFrac(range(1, 10).map((r) => R(1, r * (r + 1))))] },
    { raw: 'The function h satisfies', key: h(0), slips: [-h(0)] },
    { raw: 'divides {m:4^n-1}', key: gcdOf(range(1, 12).map((n) => 4 ** n - 1)), slips: [4 ** 2 - 1] },
    { raw: 'Find {m:2*3+3*4+4*5}', key: sum(range(2, 10).map((r) => r * (r + 1))), slips: [sum(range(1, 10).map((r) => r * (r + 1)))] },
    { raw: 'for which {m:n^2+4n+25} is a perfect square', key: squaresFor((n) => n * n + 4 * n + 25)[0], slips: [0] },
    { raw: 'make {m:n^2+60} a perfect square', key: squaresFor((n) => n * n + 60).length, slips: [range(1, 60).filter((a) => 60 % a === 0 && a * a < 60).length] },
    { raw: 'is less than a bound of the form', key: sub(R(2), R(1, 5)), slips: [sub(R(2), R(1, 4))] },
    { raw: 'find a lower bound for', key: add(R(1), tailLower), slips: [sumFrac(range(1, 9).map((k) => R(1, k * (k + 1))))] },
    { raw: 'Given {m:x+y=5} and {m:x^3+y^3=35}', key: (125 - 35) / 15, slips: [-(125 - 35) / 15] },
    { raw: 'Given {m:x+y=4} and {m:xy=1}', key: 4 ** 3 - 3 * 1 * 4, slips: [4 ** 3] },
    { raw: 'least value of {m:x+frac(25, x)}', key: 2 * 5, slips: [5] },
    { raw: 'A setter wants part (i) to say', key: range(1, 100).find((n) => (n + 4) ** 2 > n * n + 6 * n + 20), slips: [2] },
    { raw: 'To prove {m:sum(k=1, n) frac(1, k^2)<frac(7, 4)}', key: add(R(1), fromPartOne), slips: [fromPartOne] },
    { raw: 'for which {m:n^2+2n+45} is a perfect square', key: squaresFor((n) => n * n + 2 * n + 45)[0], slips: [Math.sqrt(9 * 9 + 2 * 9 + 45)] },
    { raw: 'divides {m:n^5-n}', key: gcdOf(range(2, 40).map((n) => n ** 5 - n)), slips: [6] },
    { raw: 'Given {m:x+y=6} and {m:x^3+y^3=72}', key: (216 - 72) / 18, slips: [(216 - 72) / 9] },
    { raw: 'Hence find the only positive whole number', key: range(1, 60).filter((n) => isPrime(n ** 4 + 4))[0], slips: [1 ** 4 + 4] },
    { raw: 'Hence find the sum to infinity', key: mul(R(1, 4), add(R(1), R(1, 2))), slips: [R(1, 4), add(R(1), R(1, 2))] },
  ]);
  // the keys found by search are the only ones
  assert.deepEqual(squaresFor((n) => n * n + 4 * n + 25), [8]);
  assert.deepEqual(squaresFor((n) => n * n + 60), [2, 14]);
  assert.deepEqual(squaresFor((n) => n * n + 2 * n + 45), [9]);
  assert.deepEqual(range(1, 60).filter((n) => isPrime(n ** 4 + 4)), [1]);
  assert.equal(gcdOf(range(1, 12).map((n) => 4 ** n - 1)), 3);
  assert.ok(near(minOnGrid((x) => x + 25 / x), 10, 1e-6));
  // the bounds really are bounds
  const partial = (n) => sum(range(1, n).map((k) => 1 / (k * k)));
  assert.ok(partial(5) < 9 / 5 && partial(9) > 7 / 5 && partial(3) < 35 / 24);
  for (const k of range(2, 50)) assert.ok(1 / (k * k) < 1 / (k - 1) - 1 / k && 1 / (k * k) > 1 / k - 1 / (k + 1));
  // the exam question: the factorisation, the bracket identity, and the sum to infinity
  for (const n of range(1, 40)) {
    assert.equal((n * n - 2 * n + 2) * (n * n + 2 * n + 2), n ** 4 + 4);
    assert.ok(near(n / (n ** 4 + 4), (1 / 4) * (1 / (n * n - 2 * n + 2) - 1 / (n * n + 2 * n + 2))));
  }
  assert.ok(near(sum(range(1, 20000).map((n) => n / (n ** 4 + 4))), 3 / 8, 1e-8));
  // the n^2 + 60 slip counts the factor pairs of 60
  assert.equal(range(1, 60).filter((a) => 60 % a === 0 && a * a < 60).length, 6);
});

test('the page has its parts, its questions have ladders, and the exam adds up', () => {
  checkStructure({ mcCount: 7, examMarks: 10 });
});

test('the worked examples, faded examples and explanations say what is true', () => {
  for (const n of range(-50, 50)) assert.equal(Math.abs((n ** 3 - n) % 6), 0);
  assert.equal(solveLinearFunctional(2, 3, 0)(0), 2);
  assert.equal(sum(range(1, 20).map((r) => r * (r + 1))), (20 * 21 * 22) / 3);
  assert.equal(sum(range(1, 20).map((r) => r * (r + 1))), 3080);
  for (const r of range(1, 20)) assert.equal(r * (r + 1) * (r + 2) - (r - 1) * r * (r + 1), 3 * r * (r + 1));
  const g = solveLinearFunctional(3, 8, 0);
  assert.equal(g(0), 3);
  assert.equal(g(1), -1);
  // the squares question n^2 + 2n + 12
  assert.deepEqual(range(1, 6).map((n) => n * n + 2 * n + 12), [15, 20, 27, 36, 47, 60]);
  assert.deepEqual(squaresFor((n) => n * n + 2 * n + 12), [4]);
  for (const n of range(5, 2000)) assert.ok((n + 1) ** 2 < n * n + 2 * n + 12 && n * n + 2 * n + 12 < (n + 2) ** 2);
  assert.equal(2 * 2 - 4 * 12, -44);
  // the faded n^2 + 6n + 1
  assert.deepEqual(squaresFor((n) => n * n + 6 * n + 1), []);
  for (const n of range(2, 2000)) assert.ok((n + 2) ** 2 < n * n + 6 * n + 1 && n * n + 6 * n + 1 < (n + 3) ** 2);
  // the sum of 1/k^2 is below 2 - 1/n
  for (const n of range(1, 200)) assert.ok(sum(range(1, n).map((k) => 1 / (k * k))) < 2 - 1 / n + 1e-12);
  // ln(1 + x) < x gives (1 + 1/n)^n < e
  for (const n of range(1, 50)) assert.ok((1 + 1 / n) ** n < Math.E);
  // x + 9/x has least value 6 at x = 3
  assert.ok(near(minOnGrid((x) => x + 9 / x), 6, 1e-6));
  assert.equal(3 + 9 / 3, 6);
  // solutions of the check questions
  assert.deepEqual([2, 3, 4].map((n) => n ** 5 - n), [30, 240, 1020]);
  // the proof that 30 divides every n^5 - n
  for (const n of range(-30, 30)) {
    assert.ok(n ** 5 - n === (n - 1) * n * (n + 1) * (n * n + 1));
    assert.equal(n * n + 1, (n - 2) * (n + 2) + 5);
    assert.ok(n ** 5 - n === (n - 2) * (n - 1) * n * (n + 1) * (n + 2) + 5 * (n - 1) * n * (n + 1));
  }
  // the dead end: n^2 + 2n + 12 = m^2 gives n = -1 + sqrt(m^2 - 11)
  assert.equal(-1 + Math.sqrt(6 * 6 - 11), 4);
  assert.deepEqual([47, 60].map((v) => [Math.ceil(Math.sqrt(v)) ** 2 - v]), [[2], [4]]);
  // the exam marks per part
  assert.deepEqual(questions.filter((q) => q.marks > 0).map((q) => q.marks), [2, 2, 3, 3]);
  assert.equal(64 + 32 + 25, 11 ** 2);
  assert.equal(81 + 18 + 45, 12 ** 2);
});

test('the faded blanks are the values worked out here', () => {
  const g = solveLinearFunctional(3, 8, 0);
  assert.deepEqual(fadedBlanks(), [
    [R(g(0) / g(1)), R(g(1))],
    [R(range(1, 10).find((n) => 2 * n > 3)), R(1 + 6 + 1), R(squaresFor((n) => n * n + 6 * n + 1).length)],
    [R(2 * 3), R(3)],
  ]);
});
