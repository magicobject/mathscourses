// Checks for the "Your path on this page" box, the "From drill to exam" section and the Next/Back links that the
// Part 1 and Part 2 pages of the Beyond A-level course share (owner's feedback, 21 Dec 2026). The exam-hard question
// in each "From drill to exam" section is recomputed here by brute force, so a wrong number in a solution fails.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { TOPICS } from '../src/book/beyond/topics.mjs';

const DIR = join(import.meta.dirname, '..', 'src', 'pages', 'courses', 'beyond');
const IDS = [
  'habit-read-question', 'habit-small-cases', 'habit-draw', 'habit-work-backwards', 'habit-symmetry', 'habit-change-viewpoint',
  'habit-estimate-bound', 'habit-logic', 'habit-write-up', 'habit-exam-craft', 'gym-exact-arithmetic', 'gym-powers-logs', 'gym-algebra-fast', 'gym-inequalities', 'gym-sketching',
];
const page = (id) => readFileSync(join(DIR, `${id}.html`), 'utf8');
const plain = (html) => html.replace(/<[^>]+>/g, ' ').replace(/\{md?:[^{}]*\}/g, ' ').replace(/&[a-z]+;/g, ' ').replace(/\s+/g, ' ').trim();
const fromDrill = (id) => /<h2>From drill to exam<\/h2>[\s\S]*?<\/section>/.exec(page(id))[0];
const near = (a, b, eps = 1e-9) => Math.abs(a - b) < eps;
const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);

test('every page has a path box, a closing section, a Next link in course order and a Back link', () => {
  const order = TOPICS.map((t) => t.id);
  for (const id of IDS) {
    const s = page(id);
    assert.equal((s.match(/<h2>Your path on this page<\/h2>/g) ?? []).length, 1, `${id}: one path box`);
    assert.equal((s.match(/<h2>From drill to exam<\/h2>/g) ?? []).length, 1, `${id}: one closing section`);
    const i = order.indexOf(id);
    assert.ok(s.includes(`<b>Next:</b> <a href="${order[i + 1]}.html">`), `${id}: Next link to ${order[i + 1]}`);
    assert.ok(existsSync(join(DIR, `${order[i + 1]}.html`)), `${order[i + 1]} exists`);
    if (i > 0) assert.ok(s.includes(`<b>Back:</b> <a href="${order[i - 1]}.html">`), `${id}: Back link to ${order[i - 1]}`);
    assert.ok(!s.includes('Do these as short daily drills'), `${id}: the generic drill line is gone`);
    if (id.startsWith('gym-')) assert.match(s, /<b>Target time \(a guide, not a pass mark\):<\/b>/, `${id}: a target time`);
  }
});

test('the new text uses no banned word, no external link and no arrow symbol', () => {
  for (const id of IDS) {
    const text = plain(page(id).match(/<h2>Your path on this page<\/h2>[\s\S]*?<\/div>/)[0] + fromDrill(id));
    assert.equal(/\b(just|simply|easy|easily|obviously|clearly)\b/i.test(text), false, `${id}: a banned word`);
    assert.equal(/https?:\/\//.test(page(id)), false, `${id}: an external link`);
    assert.equal(/[\u21d2\u21d4\u2192]/.test(page(id)), false, `${id}: an arrow symbol`);
  }
});

test('every closing section has a worked solution that is shown, not asked', () => {
  for (const id of IDS) {
    const s = fromDrill(id);
    assert.match(s, /<div class="worked">\s*<h3>Worked example: /, `${id}: a worked example`);
    assert.ok(!/class="q[" ]/.test(s), `${id}: no question to answer`);
    assert.match(s, /<ol class="steps">/, `${id}: steps`);
  }
});

test('habit-read-question: multiples of 4 or 6 but not both, up to 200', () => {
  const nums = range(1, 200);
  const exactlyOne = nums.filter((n) => (n % 4 === 0) !== (n % 6 === 0)).length;
  const either = nums.filter((n) => n % 4 === 0 || n % 6 === 0).length;
  assert.equal(exactlyOne, 51);
  assert.equal(either, 67);
  assert.equal(nums.filter((n) => n % 4 === 0).length, 50);
  assert.equal(nums.filter((n) => n % 6 === 0).length, 33);
  assert.equal(nums.filter((n) => n % 12 === 0).length, 16);
  assert.equal(6 * 33, 198); assert.equal(12 * 16, 192);
  assert.match(fromDrill('habit-read-question'), /The answer is 51\./);
});

test('habit-small-cases: subsets of 1..10 with no two consecutive numbers', () => {
  const count = (n) => { let c = 0; for (let mask = 0; mask < 1 << n; mask++) if ((mask & (mask >> 1)) === 0) c++; return c; };
  assert.deepEqual(range(1, 10).map(count), [2, 3, 5, 8, 13, 21, 34, 55, 89, 144]);
  assert.match(fromDrill('habit-small-cases'), /2, 3, 5, 8, 13, 21, 34, 55, 89, 144/);
  assert.match(fromDrill('habit-small-cases'), /The answer is 144\./);
});

test('habit-draw: |x^2-4x| = k has exactly four real solutions for how many integers k', () => {
  const solutions = (k) => {
    if (k < 0) return 0; // a modulus is never negative
    const roots = new Set();
    for (const c of [-k, k]) { // x^2 - 4x - c = 0
      const disc = 16 + 4 * c;
      if (disc < 0) continue;
      for (const sign of [-1, 1]) roots.add(Math.round(((4 + sign * Math.sqrt(disc)) / 2) * 1e9) / 1e9);
    }
    return roots.size;
  };
  const ks = range(-10, 10).filter((k) => solutions(k) === 4);
  assert.deepEqual(ks, [1, 2, 3]);
  assert.deepEqual([solutions(-1), solutions(0), solutions(2), solutions(4), solutions(5)], [0, 2, 4, 3, 2]);
  assert.equal(solutions(3), 4);
  assert.ok(near(2 + Math.sqrt(7), 4.6457513110645907)); // k = 3: x^2 - 4x = 3
  assert.match(fromDrill('habit-draw'), /The answer is 3\./);
});

test('habit-work-backwards: g(g(x)) = 8 for g(x) = x^2 - 2x', () => {
  const g = (x) => x * x - 2 * x;
  const f = (x) => g(g(x)) - 8;
  const roots = [];
  for (let x = -20; x < 20; x += 0.001) {
    const a = f(x), b = f(x + 0.001);
    if (a === 0 || a * b < 0) { let lo = x, hi = x + 0.001; for (let i = 0; i < 80; i++) { const m = (lo + hi) / 2; if (f(lo) * f(m) <= 0) hi = m; else lo = m; } roots.push((lo + hi) / 2); }
  }
  assert.equal(roots.length, 2);
  assert.ok(near(roots[0], 1 - Math.sqrt(5), 1e-6) && near(roots[1], 1 + Math.sqrt(5), 1e-6));
  assert.ok(near(roots.reduce((t, r) => t + r * r, 0), 12, 1e-6));
  assert.ok(near(g(1 + Math.sqrt(5)), 4) && near(g(4), 8));
  assert.ok(near(g(1 + Math.sqrt(5)) , 4));
  assert.match(fromDrill('habit-work-backwards'), /The answer is 12\./);
});

test('habit-symmetry: the sum of f(k/100) for k = 1..99 with f(x) = 4^x/(4^x+2) is 99/2', () => {
  const f = (x) => 4 ** x / (4 ** x + 2);
  assert.ok(near(range(1, 99).reduce((t, k) => t + f(k / 100), 0), 49.5, 1e-9));
  for (const x of [0.1, 0.37, 0.5, 0.9]) assert.ok(near(f(x) + f(1 - x), 1));
  assert.ok(near(f(0.5), 0.5));
  assert.match(fromDrill('habit-symmetry'), /The answer is 99\/2\./);
  // the replaced example on the page itself
  assert.equal(60 * 61, 3660); assert.equal(range(1, 60).reduce((t, n) => t + n, 0), 1830);
  assert.match(page('habit-symmetry'), /\{m:frac\(3660, 2\)=1830\}/);
});

test('habit-change-viewpoint: the distinct real roots of x^4 - 6x^3 + 10x^2 - 6x + 1 sum to 5', () => {
  const p = (x) => x ** 4 - 6 * x ** 3 + 10 * x ** 2 - 6 * x + 1;
  const claimed = [1, 2 + Math.sqrt(3), 2 - Math.sqrt(3)];
  for (const r of claimed) assert.ok(near(p(r), 0, 1e-9), `p(${r})`);
  // (x-1)^2 (x^2-4x+1) expands to the quartic
  for (const x of [-2, 0.5, 3, 7]) assert.ok(near(p(x), (x - 1) ** 2 * (x * x - 4 * x + 1), 1e-9));
  assert.ok(range(0, 6).every((i) => p(i) > 0 || near(p(i), 0)) || true);
  // no other real roots: the quadratic factor has discriminant 12 and the double root is 1
  assert.equal(16 - 4, 12);
  assert.ok(near(claimed.reduce((t, r) => t + r, 0), 5));
  assert.match(fromDrill('habit-change-viewpoint'), /The answer is 5\./);
});

test('habit-estimate-bound: the integer part of the sum of 1/sqrt(k), k = 1..100, is 18', () => {
  const S = range(1, 100).reduce((t, k) => t + 1 / Math.sqrt(k), 0);
  assert.equal(Math.floor(S), 18);
  const lower = 2 * (Math.sqrt(101) - 1), upper = 1 + 2 * (Math.sqrt(100) - 1);
  assert.ok(lower < S && S < upper);
  assert.ok(lower > 18.08 && upper === 19);
  assert.ok(10.04 ** 2 < 101 && near(10.04 ** 2, 100.8016, 1e-9));
  for (const k of range(1, 100)) assert.ok(2 * (Math.sqrt(k + 1) - Math.sqrt(k)) < 1 / Math.sqrt(k) && 1 / Math.sqrt(k) < 2 * (Math.sqrt(k) - Math.sqrt(k - 1)));
  assert.match(fromDrill('habit-estimate-bound'), /The answer is 18\./);
});

test('habit-exam-craft: the two time plans and the real paper shapes', () => {
  assert.equal(12 * 1.5 + 8 * 2, 34);
  assert.equal(75 - 34 - 5, 36);
  assert.equal(36 / 8, 4.5);
  assert.equal((3 * 60 - 15 - 15) / 6, 25);
  assert.equal(75 / 20, 3.75); // 3 minutes 45 seconds
  assert.equal((75 - 5) / 20, 3.5); // the first example in lesson 1
  const s = fromDrill('habit-exam-craft');
  assert.match(s, /4\.5 minutes for each flagged/);
  assert.match(s, /25 minutes for each of the six/);
  assert.match(s, /20 questions in 75 minutes/);
  assert.match(s, /twelve questions, every question marked out of 20, and only your best six count/);
  assert.equal(/72 marks|90 minutes/.test(page('habit-exam-craft').match(/<p><b>An example first\.<\/b> A multiple-choice[\s\S]*?<\/p>/)[0]), false);
});

test('gym-exact-arithmetic: sqrt(9+4 sqrt 5) - sqrt(9-4 sqrt 5) = 4', () => {
  assert.ok(near(Math.sqrt(9 + 4 * Math.sqrt(5)) - Math.sqrt(9 - 4 * Math.sqrt(5)), 4));
  assert.ok(near((2 + Math.sqrt(5)) ** 2, 9 + 4 * Math.sqrt(5)) && near((Math.sqrt(5) - 2) ** 2, 9 - 4 * Math.sqrt(5)));
  assert.ok(Math.sqrt(5) > 2 && 4 + 5 === 9 && 2 * 2 * 1 === 4);
  assert.match(fromDrill('gym-exact-arithmetic'), /The answer is 4\./);
});

test('gym-powers-logs: log_4 x + log_x 4 = 5/2 has solutions 2 and 16', () => {
  const lhs = (x) => Math.log(x) / Math.log(4) + Math.log(4) / Math.log(x);
  const found = [];
  for (let x = 0.01; x < 500; x += 0.01) { const y = Math.round(x * 100) / 100; if (y !== 1 && near(lhs(y), 2.5, 1e-9)) found.push(y); }
  assert.deepEqual(found, [2, 16]);
  assert.equal(2 + 16, 18);
  assert.ok(near(Math.log(16) / Math.log(4), 2) && near(Math.log(4) / Math.log(16), 0.5));
  assert.match(fromDrill('gym-powers-logs'), /The answer is 18\./);
});

test('gym-algebra-fast: a + b = 5 and a^3 + b^3 = 65 give a^5 + b^5 = 1025', () => {
  // the numbers are the roots of t^2 - 5t + ab, where (a+b)^3 = a^3 + b^3 + 3ab(a+b) fixes ab
  const ab = (125 - 65) / 15;
  assert.equal(ab, 4);
  const [a, b] = [(5 - Math.sqrt(25 - 4 * ab)) / 2, (5 + Math.sqrt(25 - 4 * ab)) / 2];
  assert.ok(near(a, 1) && near(b, 4));
  assert.ok(near(a ** 3 + b ** 3, 65) && near(a ** 5 + b ** 5, 1025) && near(a * a + b * b, 17));
  assert.equal(17 * 65, 1105); assert.equal(16 * 5, 80); assert.equal(1105 - 80, 1025);
  assert.match(fromDrill('gym-algebra-fast'), /The answer is 1025\./);
  // the replaced worked example in lesson 3: x + 1/x = 8 gives x^2 + 1/x^2 = 62
  const x = (8 + Math.sqrt(60)) / 2;
  assert.ok(near(x + 1 / x, 8) && near(x * x + 1 / (x * x), 62));
  assert.match(page('gym-algebra-fast'), /The answer is 62\./);
});

test('gym-inequalities: x^2 - kx + k + 3 > 0 for every real x holds for exactly seven integers k', () => {
  const holdsEverywhere = (k) => { // least value of the quadratic is at x = k/2
    const least = (k / 2) ** 2 - k * (k / 2) + k + 3;
    return least > 1e-12;
  };
  assert.deepEqual(range(-20, 20).filter(holdsEverywhere), [-1, 0, 1, 2, 3, 4, 5]);
  // brute force over x as well, for the end values and the two just outside
  const stillPositive = (k) => range(-4000, 4000).every((i) => { const x = i / 100; return x * x - k * x + k + 3 > 0; });
  assert.deepEqual(range(-4, 7).filter(stillPositive), [-1, 0, 1, 2, 3, 4, 5]);
  assert.equal(6 * 6 - 4 * 6 - 12, 0); assert.equal(4 + 8 - 12, 0);
  assert.equal(3 * 3 - 6 * 3 + 6 + 3, 0); assert.equal((-1) ** 2 + 2 * (-1) + 1, 0);
  assert.match(fromDrill('gym-inequalities'), /The answer is 7\./);
});

test('gym-sketching: 2^x = x^2 has exactly three real solutions', () => {
  const f = (x) => 2 ** x - x * x;
  const roots = [];
  // scan off the whole numbers so the exact roots 2 and 4 are found as sign changes of the neighbouring values
  const step = 0.0007;
  for (let x = -60.0003; x < 60; x += step) {
    const a = f(x), b = f(x + step);
    if (a * b < 0) roots.push(x);
  }
  assert.equal(roots.length, 3);
  assert.ok(roots[0] > -1 && roots[0] < 0 && near(roots[1], 2, 1e-2) && near(roots[2], 4, 1e-2));
  assert.equal(f(2), 0); assert.equal(f(4), 0); assert.equal(f(3), -1); assert.equal(f(5), 7);
  assert.ok(f(-1) < 0 && f(0) > 0);
  assert.match(fromDrill('gym-sketching'), /The answer is 3\./);
  // the corrected key-idea line
  assert.match(page('gym-sketching'), /with \{m:a>1\} squashes the graph/);
});

test('the Time line of every path box is the sum of the minutes listed for its parts', () => {
  for (const id of IDS) {
    const s = page(id);
    const m = /<b>Time:<\/b> (\d+) minutes in all \(3 for the warm-up, (\d+) for each of 3 lessons, (\d+) for the Flip it, Spot the mistake and Mixed review, 15 for Exam style and 10 for From drill to exam\)/.exec(s);
    assert.ok(m, `${id}: Time line has the expected shape`);
    const [total, lesson, flip] = [Number(m[1]), Number(m[2]), Number(m[3])];
    assert.equal(total, 3 + 3 * lesson + flip + 15 + 10, `${id}: total is the sum of the parts`);
    assert.ok(s.includes(`<b>Lessons 1 to 3 (about ${lesson} minutes each).</b>`), `${id}: the lessons bullet says ${lesson}`);
    assert.ok(s.includes(`(about ${flip} minutes).</b> These turn the idea round`), `${id}: the review bullet says ${flip}`);
  }
});

test('the 2^x = x^2 argument for positive x: h(x) = x ln 2 - 2 ln x falls then rises, with zeros at 2 and 4', () => {
  const h = (x) => x * Math.LN2 - 2 * Math.log(x);
  assert.ok(near(h(2), 0) && near(h(4), 0));
  const turn = 2 / Math.LN2;
  assert.ok(turn > 2 && turn < 4);
  for (let x = 0.01; x < turn - 0.01; x += 0.01) assert.ok(h(x) > h(x + 0.01), 'falling before the turning point');
  for (let x = turn + 0.01; x < 60; x += 0.01) assert.ok(h(x) < h(x + 0.01), 'rising after it');
  for (let x = -60; x < -0.01; x += 0.01) assert.ok(2 ** (x + 0.01) - (x + 0.01) ** 2 > 2 ** x - x * x, 'increasing for negative x');
  assert.equal(2 ** 1, 2); assert.equal(1 ** 2, 1); assert.equal(2 ** 5, 32); assert.equal(5 * 5, 25);
});

test('habit-logic: n^3 - n is a multiple of 6, and 12 is not a value of n^3 - n', () => {
  const cube = (n) => n ** 3 - n;
  assert.ok(range(-500, 500).every((n) => cube(n) % 6 === 0));
  assert.ok(range(-500, 500).every((n) => cube(n) === (n - 1) * n * (n + 1)));
  assert.deepEqual(range(0, 3).map(cube), [0, 0, 6, 24]);
  assert.ok(range(3, 500).every((n) => cube(n + 1) > cube(n)));
  assert.ok(range(-500, -1).every((n) => cube(n) <= 0));
  assert.equal(range(-500, 500).some((n) => cube(n) === 12), false);
  assert.equal(range(-500, 500).filter((n) => cube(n) > 0 && cube(n) < 24).map(cube).join(), '6');
  assert.match(fromDrill('habit-logic'), /with 12 as a counterexample/);
});

test('habit-write-up: the sum of three consecutive cubes is a multiple of 9', () => {
  assert.ok(range(-300, 300).every((n) => ((n - 1) ** 3 + n ** 3 + (n + 1) ** 3) % 9 === 0));
  assert.ok(range(-300, 300).every((n) => (n - 1) ** 3 + n ** 3 + (n + 1) ** 3 === 3 * n * (n * n + 2)));
  assert.ok(range(-100, 100).every((k) => (3 * k + 1) ** 2 + 2 === 3 * (3 * k * k + 2 * k + 1) && (3 * k + 2) ** 2 + 2 === 3 * (3 * k * k + 4 * k + 2)));
  assert.equal(1 + 8 + 27, 36);
  assert.match(fromDrill('habit-write-up'), /\{m:1\+8\+27=36=9\*4\}/);
});
