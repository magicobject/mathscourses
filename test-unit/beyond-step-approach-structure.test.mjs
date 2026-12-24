// Every answer, wrong-answer value, worked example and faded blank on the page is worked out again here.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { withoutPushIt } from './support/beyond-push-it.mjs';

const PAGE = 'step-approach-structure';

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
// J_n = integral of sin^n x from 0 to pi/2, as a multiple of pi (even n) or a rational (odd n), from the reduction formula
const jEven = (n) => (n === 0 ? R(1, 2) : mul(R(n - 1, n), jEven(n - 2)));
const jOdd = (n) => (n === 1 ? R(1) : mul(R(n - 1, n), jOdd(n - 2)));
// K_n = integral of (1 - x^2)^n from 0 to 1: by the reduction formula, and directly from the binomial expansion
const kByFormula = (n) => (n === 0 ? R(1) : mul(R(2 * n, 2 * n + 1), kByFormula(n - 1)));
const binom = (n, k) => (k === 0 ? 1 : (binom(n, k - 1) * (n - k + 1)) / k);
const kDirect = (n) => sumFrac(range(0, n).map((k) => R((-1) ** k * binom(n, k), 2 * k + 1)));
const realRootsOfQuarticInSquare = (b, c) => range(-1000, 1000).map((i) => i / 10).filter((x) => near(x ** 4 + b * x * x + c, 0, 1e-9));
const simpson = (f, a, b, n = 2000) => { const h = (b - a) / n; let s = f(a) + f(b); for (let i = 1; i < n; i++) s += f(a + i * h) * (i % 2 ? 4 : 2); return (s * h) / 3; };

test('every typed key and wrong-answer value is worked out again here', () => {
  // 8^t - 7(2^t) + 6 = 0: the roots of the cubic in x = 2^t, then the t with 2^t = x > 0
  const cubicRoots = range(-10, 10).filter((x) => x ** 3 - 7 * x + 6 === 0);
  assert.deepEqual(cubicRoots, [-3, 1, 2]);
  const tValues = cubicRoots.filter((x) => x > 0).map((x) => Math.log2(x));
  // the invariant lines of mat(2, 1; 3, 4): m with 3 + 4m = m(2 + m)
  const gradients = range(-20, 20).filter((m) => 3 + 4 * m === m * (2 + m));
  // |z - 6| = 2|z|: (x - 6)^2 + y^2 = 4x^2 + 4y^2 becomes (x + 2)^2 + y^2 = 16; check points on that circle satisfy the locus
  for (const angle of range(0, 11).map((i) => (i * Math.PI) / 6)) {
    const x = -2 + 4 * Math.cos(angle);
    const y = 4 * Math.sin(angle);
    assert.ok(near(Math.hypot(x - 6, y), 2 * Math.hypot(x, y), 1e-9));
  }
  // the die game won by a five or a six: w = 1/3 + (2/3)^2 w
  const win = R(1, 3);
  const bothMiss = mul(R(2, 3), R(2, 3));
  const w = div(win, sub(R(1), bothMiss));
  // y = x^2 + kx - 3k: the same y for k = 0 and k = 1 fixes x, then y
  const fixedPointX = range(-20, 20).find((x) => x * x + x - 3 === x * x);
  const fixedPointY = fixedPointX ** 2;
  for (const k of range(-5, 5)) assert.equal(fixedPointX ** 2 + k * fixedPointX - 3 * k, fixedPointY);
  checkCases([
    { raw: 'Work out {m:2^3-4*2^2+5*2-2}', key: 2 ** 3 - 4 * 2 ** 2 + 5 * 2 - 2, slips: [2 ** 3 - (4 * 2) ** 2 + 5 * 2 - 2] },
    { raw: 'Type that limit as a fraction', key: R(1, 2), slips: [sumFrac([1, 3, 5].map((r) => mul(R(1, 2), sub(R(1, r), R(1, r + 2)))))] },
    { raw: 'Deduce the sum of the real solutions {m:t}', key: sum(tValues), slips: [sum(cubicRoots), sum(cubicRoots.filter((x) => x > 0))] },
    { raw: 'Find all real {m:x} with {m:x^4-5x^2+4=0}', key: realRootsOfQuarticInSquare(-5, 4).length, slips: [2] },
    { raw: 'find {m:J_6}', key: div(jEven(6), R(1)), slips: [jEven(4)] },
    { raw: 'find {m:J_5}', key: jOdd(5), slips: [jOdd(3)] },
    { raw: 'find {m:sum(r=1, 8) r(r+1)(r+2)}', key: sum(range(1, 8).map((r) => r * (r + 1) * (r + 2))), slips: [sum(range(1, 8).map((r) => r * (r + 1)))] },
    { raw: 'Find {m:sum(r=1, infinity) frac(1, r(r+3))}', key: mul(R(1, 3), sumFrac([R(1), R(1, 2), R(1, 3)])), slips: [sumFrac([R(1), R(1, 2), R(1, 3)])] },
    { raw: 'find the least value of {m:(a+b)(frac(1, a)+frac(1, b))}', key: 4, slips: [2] },
    { raw: 'find {m:sum(r=1, infinity) frac(1, r(r+1)(r+2)(r+3))}', key: mul(R(1, 3), R(1, 6)), slips: [R(1, 6)] },
    { raw: 'find {m:K_3}', key: kByFormula(3), slips: [kByFormula(2)] },
    { raw: 'a curve has equation {m:y=x^2+kx-3k}', key: fixedPointY, slips: [fixedPointX] },
    { raw: 'Find {m:A} when {m:y=frac(1, 3)}', key: 1 / (1 / 3) - (0 + 1), slips: [1 / (1 / 3)] },
    { raw: 'Find its radius', key: Math.sqrt(36 / 3 + 2 ** 2), slips: [36 / 3 + 2 ** 2] },
    { raw: 'invariant under {m:mat(2, 1; 3, 4)}', key: either(...gradients), slips: [either(...gradients.map((m) => -m))] },
    { raw: 'Its range is {m:frac(sqrt(3), 2)} of the greatest range', key: Math.min(...[60, 120].map((d) => d / 2)), slips: [Math.max(...[60, 120].map((d) => d / 2))] },
    { raw: 'The first to throw a five or a six wins', key: w, slips: [win] },
    { raw: 'A setter wants part (i) to read', key: R(1, 4), slips: [4] },
    { raw: 'The setter&rsquo;s last part asks', key: mul(R(1, 4), sumFrac([R(1), R(1, 2), R(1, 3), R(1, 4)])), slips: [sumFrac([R(1), R(1, 2), R(1, 3), R(1, 4)])] },
    { raw: 'satisfy {m:y^6-7y^2+6=0}', key: 2 * cubicRoots.filter((x) => x > 0).length, slips: [cubicRoots.length, cubicRoots.filter((x) => isSquare(x)).length * 2] },
    { raw: 'Find {m:sum(r=1, 4) r(r+1)(r+2)(r+3)}', key: sum(range(1, 4).map((r) => r * (r + 1) * (r + 2) * (r + 3))), slips: [4 * 5 * 6 * 7] },
    { raw: 'touches {m:Q_3}', key: R(2 * 3 + 1, 2), slips: [3] },
    { raw: 'passes through the point {m:(3, 5)}', key: either(...range(-20, 20).filter((k) => (3 - k) ** 2 + k === 5)), slips: [either(...range(-20, 20).filter((k) => (3 - k) ** 2 + k === 5).map((k) => -k))] },
  ]);
  // y^6 - 7y^2 + 6 = 0: y = 1 and -1 are found on the grid; +-sqrt(2) are checked here (the grid misses them)
  assert.ok(near(Math.SQRT2 ** 6 - 7 * 2 + 6, 0, 1e-9));
  assert.deepEqual(range(-300, 300).map((i) => i / 100).filter((y) => near(y ** 6 - 7 * y * y + 6, 0, 1e-9)), [-1, 1]);
  // the reduction formulas agree with direct values
  assert.ok(near(simpson((x) => Math.sin(x) ** 6, 0, Math.PI / 2), (5 / 32) * Math.PI, 1e-9));
  assert.ok(near(simpson((x) => Math.sin(x) ** 5, 0, Math.PI / 2), 8 / 15, 1e-9));
  for (const n of range(0, 6)) assert.ok(same(kByFormula(n), kDirect(n)), `K_${n}`);
  // the infinite sums: partial sums approach the keys
  assert.ok(near(sum(range(1, 200000).map((r) => 1 / (r * (r + 3)))), 11 / 18, 1e-5));
  assert.ok(near(sum(range(1, 20000).map((r) => 1 / (r * (r + 1) * (r + 2) * (r + 3)))), 1 / 18, 1e-10));
  assert.ok(near(sum(range(1, 200000).map((r) => 1 / (r * (r + 4)))), 25 / 48, 1e-5));
  // (a + b)(1/a + 1/b) is never below 4, and is 4 at a = b
  for (const a of range(1, 20)) for (const b of range(1, 20)) assert.ok((a + b) * (1 / a + 1 / b) >= 4 - 1e-12);
  // the DE solution 1/y = x + 1 + 2e^x satisfies dy/dx + y = x y^2
  const y = (x) => 1 / (x + 1 + 2 * Math.exp(x));
  for (const x of [0, 0.5, 1, 2]) { const d = (y(x + 1e-6) - y(x - 1e-6)) / 2e-6; assert.ok(near(d + y(x), x * y(x) ** 2, 1e-6)); }
  // the projectile angles: sin 2theta = sqrt(3)/2
  for (const deg of [30, 60]) assert.ok(near(Math.sin((2 * deg * Math.PI) / 180), Math.sqrt(3) / 2));
});

test('the page has its parts, its questions have ladders, and the exam adds up', () => {
  checkStructure({ mcCount: 7, examMarks: 9 });
});

test('the worked examples, faded examples and the nine shapes say what is true', () => {
  // lesson 1
  assert.deepEqual(range(-10, 10).filter((x) => x ** 3 - 6 * x * x + 11 * x - 6 === 0), [1, 2, 3]);
  for (const v of [1, 2, 3]) { const t = Math.log(v); assert.ok(near(Math.exp(3 * t) - 6 * Math.exp(2 * t) + 11 * Math.exp(t) - 6, 0)); }
  assert.deepEqual(range(-10, 10).filter((x) => x ** 4 === 16), [-2, 2]);
  assert.equal(27 - 18 - 9, 0);
  // lesson 2: the sums of products, I_n = integral of x^n e^x, J_2 and J_4
  for (const n of range(1, 15)) {
    assert.equal(sum(range(1, n).map((r) => r * (r + 1))), (n * (n + 1) * (n + 2)) / 3);
    assert.equal(sum(range(1, n).map((r) => r * (r + 1) * (r + 2))), (n * (n + 1) * (n + 2) * (n + 3)) / 4);
    assert.equal(sum(range(1, n).map((r) => r * (r + 1) * (r + 2) * (r + 3))), (n * (n + 1) * (n + 2) * (n + 3) * (n + 4)) / 5);
  }
  assert.equal((10 * 11 * 12 * 13) / 4, 4290);
  const iDirect = (n) => simpson((x) => x ** n * Math.exp(x), 0, 1);
  assert.ok(near(iDirect(0), Math.E - 1, 1e-9));
  assert.ok(near(iDirect(1), 1, 1e-9));
  assert.ok(near(iDirect(2), Math.E - 2, 1e-9));
  assert.ok(near(iDirect(3), 6 - 2 * Math.E, 1e-9));
  // the nine shapes
  for (const [a, b, c] of [[1, 2, 3], [2, 2, 2], [1, 5, 9]]) assert.ok((a + b + c) * (1 / a + 1 / b + 1 / c) >= 9 - 1e-12);
  assert.ok(near((2 + 2 + 2) * (3 / 2), 9));
  assert.ok(near(sum(range(1, 20000).map((r) => 1 / (r * (r + 1) * (r + 2)))), 1 / 4, 1e-8));
  assert.ok(same(kByFormula(1), R(2, 3)));
  for (const k of range(-5, 5)) {
    assert.equal(1 - 2 * k * 1 + 2 * k, 1); // (1, 1) is on y = x^2 - 2kx + 2k
    assert.equal(2 * k - k * k, 2 * k - k ** 2); // the vertex (k, 2k - k^2) is on y = 2x - x^2
    assert.equal(k * k - 2 * k * k + 2 * k, 2 * k - k ** 2);
  }
  const yShape = (x) => 1 / (x + 1 + Math.exp(x));
  assert.equal(yShape(0), 1 / 2);
  for (const x of [0, 1, 2]) { const d = (yShape(x + 1e-6) - yShape(x - 1e-6)) / 2e-6; assert.ok(near(d + yShape(x), x * yShape(x) ** 2, 1e-6)); }
  for (const angle of range(0, 11).map((i) => (i * Math.PI) / 6)) {
    const x = -1 + 2 * Math.cos(angle);
    const y = 2 * Math.sin(angle);
    assert.ok(near(Math.hypot(x - 3, y), 2 * Math.hypot(x, y), 1e-9));
    const modulus = Math.hypot(x, y);
    assert.ok(modulus >= 1 - 1e-9 && modulus <= 3 + 1e-9);
  }
  assert.deepEqual(range(-10, 10).filter((m) => 2 + 2 * m === m * (3 + m)), [-2, 1]);
  // the vertical line x = 0 is not invariant under either matrix: (0, 1) goes to the second column
  const image = ([[p, q], [r, s]], [x, y]) => [p * x + q * y, r * x + s * y];
  assert.deepEqual(image([[3, 1], [2, 2]], [0, 1]), [1, 2]);
  assert.deepEqual(image([[2, 1], [3, 4]], [0, 1]), [1, 4]);
  for (const [matrix, gradients] of [[[[3, 1], [2, 2]], [1, -2]], [[[2, 1], [3, 4]], [3, -1]]]) {
    for (const m of gradients) { const [x, y] = image(matrix, [1, m]); assert.equal(y, m * x); }
  }
  assert.match(SOURCE, /\(0, 1\)\} goes to \{m:\(1, 2\)\}/);
  assert.match(SOURCE, /\(0, 1\)\} goes to \{m:\(1, 4\)\}/);
  assert.match(SOURCE, /Leo is asked to show that \{m:frac\(a, b\)\+frac\(b, a\)>=2\} for positive/);
  assert.doesNotMatch(SOURCE, /data-why="[^"]*K_5|commonest|reading time|usually the hard/);
  for (const deg of [15, 75]) assert.ok(near(Math.sin((2 * deg * Math.PI) / 180), 1 / 2));
  assert.ok(same(div(R(1, 6), sub(R(1), R(25, 36))), R(6, 11)));
  // flip it: 1/(r(r+2)) sums to 3/4
  assert.ok(same(mul(R(1, 2), add(R(1), R(1, 2))), R(3, 4)));
  assert.ok(near(sum(range(1, 200000).map((r) => 1 / (r * (r + 2)))), 3 / 4, 1e-5));
  // the exam: the line y = x - 1/4 touches every curve (the discriminant is 0)
  for (const k of range(-10, 10)) assert.equal((2 * k + 1) ** 2 - 4 * (k * k + k + 1 / 4), 0);
  assert.deepEqual([1, 4].map((k) => (3 - k) ** 2 + k), [5, 5]);
});

test('the faded blanks are the values worked out here', () => {
  assert.deepEqual(fadedBlanks(), [
    [R(2 ** 3 - 3 * 2 - 2), R(range(-10, 10).find((x) => x !== 2 && x ** 3 - 3 * x - 2 === 0))],
    [jEven(2), jEven(4)],
  ]);
});
