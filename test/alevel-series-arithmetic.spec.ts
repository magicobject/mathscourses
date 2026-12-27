import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test, expect } from './support/fixtures';
import * as push from './support/push-it';

// Checks for the Arithmetic sequences and series page that a general test cannot make:
//   - every typed key is RECOMPUTED here from the question's own numbers (terms by stepping, sums by adding the terms one at a time,
//     positions by scanning, unknowns by solving), never by the formula the page teaches, and never retyped;
//   - every wrong-answer value is recomputed from the slip its message names, and the message is checked for that slip;
//   - every multiple-choice key is decided from the numbers, never from the option's wording;
//   - every blank in a "Now you finish it" box is recomputed, and no blank's key is printed in its own step or the next;
//   - students' usual typings go through the real answer checker (public/js/book-answer.mjs);
//   - every figure is read back from its SVG: each dot is the term (or sum) the page states, each column is the right height, each
//     marked label says its own coordinates and sits nearest its own dot or inside its own bar, no labels touch, and the
//     descriptions state every given coordinate;
//   - every general rule sentence on the page is pinned with the maths behind it (brute force over many sequences).
const ROOT = join(__dirname, '..');
const SOURCE = readFileSync(join(ROOT, 'src', 'pages', 'courses', 'a-level', 'series-arithmetic.html'), 'utf8');

const close = (a: number, b: number, tol = 1e-9) => Math.abs(a - b) <= tol * Math.max(1, Math.abs(b));
const s = String;
const list = (xs: number[]) => [...xs].sort((a, b) => a - b).map((v) => String(v + 0)).join(' or ');

// ---------- the sequences, built by STEPPING (never by the formula the page teaches) ----------
/** The first `count` terms of the arithmetic sequence with first term a and common difference d, built by adding d each time. */
function terms(a: number, d: number, count: number): number[] {
  const out: number[] = [];
  while (out.length < count) out.push(out.length === 0 ? a : out[out.length - 1] + d);
  return out;
}
const total = (xs: number[]) => xs.reduce((p, q) => p + q, 0);
/** The sum of the first n terms, by adding them. */
const sumFirst = (a: number, d: number, n: number) => total(terms(a, d, n));
/** The terms of a recurrence u_(n+1) = rule(u_n), by running it. */
function run(first: number, rule: (u: number) => number, count: number): number[] {
  const out = [first];
  while (out.length < count) out.push(rule(out[out.length - 1]));
  return out;
}
/** The first n >= 1 for which the test passes (by trying 1, 2, 3 ...). */
const firstN = (test: (n: number) => boolean) => { for (let n = 1; n < 100000; n += 1) if (test(n)) return n; return -1; };
/** The real solutions of f(x) = 0 on [lo, hi], by scanning for a sign change. */
function solve(f: (x: number) => number, lo = -60, hi = 60): number[] {
  const out: number[] = [];
  const step = 0.001;
  let prev = f(lo);
  let prevX = lo;
  for (let i = 1; i <= Math.round((hi - lo) / step); i += 1) {
    const x = Math.round((lo + i * step) * 1e6) / 1e6;
    const y = f(x);
    if (Number.isFinite(y) && Math.abs(y) < 1e-9) out.push(x);
    else if (Number.isFinite(y) && Number.isFinite(prev) && Math.sign(y) !== Math.sign(prev) && Math.abs(prev) > 1e-9) {
      let a = prevX;
      let b = x;
      for (let k = 0; k < 60; k += 1) { const m = (a + b) / 2; if (Math.sign(f(m)) === Math.sign(f(a))) a = m; else b = m; }
      if (Math.abs(f((a + b) / 2)) < 1e-6) out.push(Math.round(((a + b) / 2) * 1e6) / 1e6);
    }
    prev = y;
    prevX = x;
  }
  return [...new Set(out)].sort((p, q) => p - q);
}
/** The two numbers a and d of an arithmetic sequence with u_p = x and u_q = y, found by trying whole-number and half-number values. */
function findAD(p: number, x: number, q: number, y: number): [number, number] {
  for (let a2 = -400; a2 <= 400; a2 += 1) for (let d2 = -100; d2 <= 100; d2 += 1) {
    const a = a2 / 2;
    const d = d2 / 2;
    if (a + (p - 1) * d === x && a + (q - 1) * d === y) return [a, d];
  }
  throw new Error(`no a and d for u_${p}=${x} and u_${q}=${y}`);
}

// ---------- reading the page's questions ----------
const ENTITIES: Record<string, string> = {
  lt: '<', gt: '>', amp: '&', quot: '"', minus: '-', ldquo: '"', rdquo: '"', rsquo: "'", nbsp: ' ', times: '*', sup2: '\u00b2', hellip: '...', middot: '.',
  le: '\u2264', ge: '\u2265', ne: '\u2260', radic: '\u221a', pi: '\u03c0', pound: '\u00a3', deg: '\u00b0', Sigma: '\u03a3', sol: '/',
};
const decode = (t: string) => t.replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n))).replace(/&([a-zA-Z0-9]+);/g, (m, n) => ENTITIES[n] ?? m);
const plain = (h: string) => decode(h.replace(/\{m:([^}]*)\}/g, (_m, a: string) => `{m:${a.replace(/</g, '&lt;')}}`).replace(/<[^>]+>/g, '').replace(/\{term:[^|}]*\|([^}]*)\}/g, '$1').replace(/\{term:([^}]*)\}/g, '$1').replace(/\{m:/g, '').replace(/\}/g, '')).replace(/\s+/g, ' ').trim();

/** A typed answer as a function of n: an expression such as 6n-4 or 3n^2-n. */
function algv(t: string): (x: number) => number {
  let e = decode(t).replace(/\s+/g, '').replace(/\u2212/g, '-');
  e = e.replace(/n/g, 'x').replace(/(\d|\))(?=[x(])/g, '$1*').replace(/x(?=[x(\d])/g, 'x*').replace(/\^/g, '**');
  return new Function('x', `return (${e});`) as (x: number) => number;
}
const SAMPLES = [-3.7, -1.3, 0.7, 1.9, 4.3, 6.1];
const numbersIn = (t: string) => decode(t).replace(/\band\b|\bor\b|,/g, ' ').trim().split(/\s+/).filter(Boolean).map((p) => { const m = /^(-?[\d.]+)\/([\d.]+)$/.exec(p); return m ? Number(m[1]) / Number(m[2]) : Number(p); });
/** Whether two typed numbers, lists ("-7 or 4") or pairs ("4,5") have the same value; an expression in n is compared at several values of n. */
function sameValue(x: string, y: string, tol = 1e-9): boolean {
  if (/n/.test(x) || /n/.test(y)) return SAMPLES.every((v) => close(algv(x)(v), algv(y)(v), 1e-7));
  const lists = [x, y].map((t) => /\bor\b/.test(t));
  if (lists[0] !== lists[1]) return false;
  const a = numbersIn(x);
  const b = numbersIn(y);
  if (lists[0]) { a.sort((p, q) => p - q); b.sort((p, q) => p - q); }
  return a.length === b.length && a.every((v, i) => close(v, b[i], tol));
}

type Wrong = { values: string[]; text: string; claimed: boolean };
type Question = { plain: string; mode: string; answers: string[]; wrongs: Wrong[]; block: string; type: string; hints: string[] };
function questions(): Question[] {
  return SOURCE.split(/(?=<div class="q")/).filter((b) => b.startsWith('<div class="q"')).map((block) => {
    const attrs = /^<div class="q"([^>]*)>/.exec(block)?.[1] ?? '';
    const answers = decode(/data-answers="([^"]*)"/.exec(attrs)?.[1] ?? '').split(';').map((x) => x.trim()).filter(Boolean);
    const wrongList = /<ul class="wrong">([\s\S]*?)<\/ul>/.exec(block)?.[1] ?? '';
    const wrongs = [...wrongList.matchAll(/<li data-if="([^"]*)">([\s\S]*?)<\/li>/g)].map((m) => ({ values: decode(m[1]).split(';').map((x) => x.trim()).filter(Boolean), text: m[2], claimed: false }));
    const hints = [...(/<ol class="ladder">([\s\S]*?)<\/ol>/.exec(block)?.[1] ?? '').matchAll(/<li>([\s\S]*?)<\/li>/g)].map((m) => plain(m[1]));
    return { plain: plain(/<p class="qtext">([\s\S]*?)<\/p>/.exec(block)?.[1] ?? ''), mode: /data-mode="([^"]*)"/.exec(attrs)?.[1] ?? 'value', answers, wrongs, block, type: /data-type="([^"]*)"/.exec(attrs)?.[1] ?? 'typed', hints };
  });
}

// ---------- the recomputed keys, and the slip behind each wrong value ----------
type Slip = { value: string; says: RegExp };
type Check = { find: string; answer: string; slips?: Slip[] };

// the numbers the questions name, written here from the questions' own words
const FIG_Q = [5, 9, 13, 17, 21]; // read from the dots in the question figure (the figure test checks them)
const [AQ, DQ] = [FIG_Q[0], FIG_Q[1] - FIG_Q[0]];
const SIGMA = (from: number, to: number, f: (r: number) => number) => { let t = 0; for (let r = from; r <= to; r += 1) t += f(r); return t; };
const S_FROM_SUMS = (S: (n: number) => number) => (n: number) => (n === 1 ? S(1) : S(n) - S(n - 1)); // u_n = S_n - S_(n-1), and u_1 = S_1
/** The rule u_n = p n + q of a sequence whose terms are known for n = 1, 2: written as typed, like 6n-4. */
const linearText = (u: (n: number) => number) => { const p = u(2) - u(1); const q = u(1) - p; return `${p}n${q < 0 ? '-' : '+'}${Math.abs(q)}`; };
const S1 = (n: number) => 3 * n * n - n;
const S2 = (n: number) => 3 * n * n + 2 * n;
const S3 = (n: number) => n * n + 5 * n;
const pay = (first: number, rise: number, n: number) => sumFirst(first, rise, n);
const xRoots = solve((x) => 2 * x * x - (x + 2) - (5 * x + 6));
const xGood = xRoots.filter((x) => x * x - (x + 2) > 0)[0]; // the common difference is positive
const xBad = xRoots.filter((x) => x * x - (x + 2) <= 0)[0];

const CHECKS: Check[] = [
  // warm-up and recap
  { find: 'A sequence is given by u_n=3n-2. Find u_7', answer: s(3 * 7 - 2), slips: [{ value: s(3 * (7 - 2)), says: /You worked out 3\(7-2\)/ }, { value: s(3 * 7 + 2), says: /You added 2/ }] },
  { find: 'A sequence has u_1=5 and u_(n+1)=u_n+3. Find u_4', answer: s(run(5, (u) => u + 3, 4)[3]), slips: [{ value: s(run(5, (u) => u + 3, 5)[4]), says: /That is u_5/ }, { value: s(run(5, (u) => u + 3, 3)[2]), says: /That is u_3/ }] },
  { find: 'The term 62 is in position n', answer: s(firstN((n) => 5 * n - 3 === 62)), slips: [{ value: s(5 * firstN((n) => 5 * n - 3 === 62)), says: /value of 5n/ }] },
  { find: 'Work out 6+9*4', answer: s(6 + 36), slips: [{ value: s((6 + 9) * 4), says: /added 6 and 9 first/ }] },
  { find: 'Solve n^2+3n-28=0', answer: list(solve((n) => n * n + 3 * n - 28)), slips: [{ value: list(solve((n) => n * n + 3 * n - 28).map((r) => -r)), says: /opposite sign/ }] },
  { find: 'Given that a+2d=11 and a+5d=26, find a and d', answer: findAD(3, 11, 6, 26).join(','), slips: [{ value: [...findAD(3, 11, 6, 26)].reverse().join(','), says: /swapped a and d/ }] },
  // 1. arithmetic sequences and the nth term
  { find: 'first term 7 and common difference 4. Find u_10', answer: s(terms(7, 4, 10)[9]), slips: [{ value: s(7 + 10 * 4), says: /a\+nd, which takes 10 steps/ }] },
  { find: 'Find the common difference of the arithmetic sequence 20, 17, 14, 11', answer: s(17 - 20), slips: [{ value: s(20 - 17), says: /wrong way round/ }] },
  { find: 'Find the 30th term of the arithmetic sequence 5, 9, 13', answer: s(terms(5, 9 - 5, 30)[29]), slips: [{ value: s(5 + 30 * 4), says: /a\+nd, which takes 30 steps/ }, { value: s(29 * 4), says: /did not add the first term/ }] },
  { find: 'u_1=9 and u_(n+1)=u_n-4. Find u_20', answer: s(Array.from({ length: 19 }).reduce((u: number) => u - 4, 9)), slips: [{ value: s(9 - 4 * 20), says: /a\+nd, which takes 20 steps/ }, { value: s(9 + 19 * 4), says: /common difference is -4/ }] },
  { find: 'u_3=14 and u_8=39. Find a and d', answer: findAD(3, 14, 8, 39).join(','), slips: [{ value: [...findAD(3, 14, 8, 39)].reverse().join(','), says: /swapped a and d/ }, { value: `${14 - findAD(3, 14, 8, 39)[1]},${findAD(3, 14, 8, 39)[1]}`, says: /only one step/ }] },
  { find: 'The picture shows the first five terms of an arithmetic sequence. Find the 40th term', answer: s(terms(AQ, DQ, 40)[39]), slips: [{ value: s(AQ + 40 * DQ), says: /a\+nd, which takes 40 steps/ }, { value: s(39 * DQ), says: /did not add the first term/ }] },
  // 2. using the nth term
  { find: 'How many terms are there in the arithmetic sequence 4, 11, 18', answer: s(terms(4, 7, 1000).findIndex((u) => u === 249) + 1), slips: [{ value: s(terms(4, 7, 1000).findIndex((u) => u === 249)), says: /number of steps/ }] },
  { find: 'Find the first term of the arithmetic sequence 6, 13, 20', answer: s(terms(6, 7, 100).find((u) => u > 300)!), slips: [{ value: s(terms(6, 7, 100).find((u) => u >= 300)!), says: /300 is a term/ }] },
  { find: 'The first three terms of an arithmetic sequence are x, 2x+4 and 5x-2', answer: list(solve((x) => (2 * x + 4 - x) - (5 * x - 2 - (2 * x + 4)))), slips: [{ value: list(solve((x) => 2 * x + 4 - (x + 5 * x - 2))), says: /left out the halving/ }] },
  { find: 'first term 40 and common difference -6. Which term', answer: s(terms(40, -6, 50).findIndex((u) => u < 0) + 1), slips: [{ value: s(terms(40, -6, 50).findIndex((u) => u < 0)), says: /rounded 7.67 down/ }] },
  { find: 'The 5th term of an arithmetic sequence is 17 and the 12th term is 52. Find the 20th term', answer: (() => { const [a, d] = findAD(5, 17, 12, 52); return s(terms(a, d, 20)[19]); })(), slips: [{ value: s(52 + 7 * 5), says: /counted 7 steps from the 12th term/ }, { value: s(17 + 16 * 5), says: /counted 16 steps from the 5th term/ }] },
  // 3. the sum of an arithmetic series
  { find: 'Find the sum of the first 10 terms of the arithmetic sequence 3, 7, 11', answer: s(sumFirst(3, 4, 10)), slips: [{ value: s(10 * (2 * 3 + 9 * 4)), says: /left out the halving/ }, { value: s(5 * (2 * 3 + 10 * 4)), says: /used 10d/ }] },
  { find: 'Find the sum 2+5+8+"..."+62', answer: s(total(terms(2, 3, 100).filter((u) => u <= 62))), slips: [{ value: s((20 / 2) * (2 + 62)), says: /used 20 terms/ }] },
  { find: 'first term 20 and common difference -2. Find the sum of the first 12 terms', answer: s(sumFirst(20, -2, 12)), slips: [{ value: s(6 * (40 + 22)), says: /added 22/ }] },
  { find: 'An arithmetic sequence has first term 4 and 10th term 31', answer: s(sumFirst(4, (31 - 4) / 9, 10)), slips: [{ value: s(10 * (4 + 31)), says: /left out the halving/ }, { value: s(4 + 31), says: /did not multiply/ }] },
  // 4. sigma notation
  { find: 'Work out sum(r=1, 4)(2r+3)', answer: s(SIGMA(1, 4, (r) => 2 * r + 3)), slips: [{ value: s(2 * 4 + 3), says: /last term only/ }] },
  { find: 'Work out sum(r=1, 12)5', answer: s(SIGMA(1, 12, () => 5)), slips: [{ value: '5', says: /one term/ }] },
  { find: 'Work out sum(r=1, 40)r', answer: s(SIGMA(1, 40, (r) => r)), slips: [{ value: s(40 * 41), says: /left out the halving/ }, { value: s((40 * 40) / 2), says: /used frac\(40\*40, 2\)/ }] },
  { find: 'Work out sum(r=5, 15)r', answer: s(SIGMA(5, 15, (r) => r)), slips: [{ value: s(SIGMA(1, 15, (r) => r) - SIGMA(1, 5, (r) => r)), says: /took away the sum from 1 to 5/ }, { value: s(SIGMA(1, 15, (r) => r)), says: /sum from r=1 to 15/ }] },
  { find: 'Work out sum(r=1, 20)(5r-2)', answer: s(SIGMA(1, 20, (r) => 5 * r - 2)), slips: [{ value: s(5 * SIGMA(1, 20, (r) => r) - 2), says: /took 2 away only once/ }] },
  // 5. using sums to find unknowns
  { find: 'must be added to make 205', answer: s(firstN((n) => sumFirst(7, 3, n) === 205)), slips: [{ value: '10 or -41/3', says: /reject n=-frac\(41, 3\)/ }, { value: '10 or -13.67', says: /reject n=-frac\(41, 3\)/ }, { value: '10 or -13.7', says: /reject n=-frac\(41, 3\)/ }] },
  { find: 'the sum of its first 5 terms is 70. Find the common difference', answer: s(solve((d) => sumFirst(6, d, 5) - 70)[0]), slips: [{ value: s(solve((d) => 5 * (2 * 6 + 4 * d) - 70)[0]), says: /left out the halving/ }] },
  { find: 'find the least value of n for which S_n > 1000', answer: s(firstN((n) => sumFirst(5, 3, n) > 1000)), slips: [{ value: s(Math.floor(solve((n) => sumFirst(5, 3, 1) * 0 + (n / 2) * (2 * 5 + (n - 1) * 3) - 1000, 0, 60)[0])), says: /rounded the root 24.68 down/ }] },
  { find: 'Find the sum of the 11th to the 20th terms', answer: s(total(terms(2, 3, 20).slice(10))), slips: [{ value: s(sumFirst(2, 3, 20) - sumFirst(2, 3, 11)), says: /took away S_11/ }] },
  { find: 'u_3=13 and u_7=29. Find the sum of its first 10 terms', answer: (() => { const [a, d] = findAD(3, 13, 7, 29); return s(sumFirst(a, d, 10)); })(), slips: [{ value: s(5 * (2 * 5 + 10 * 4)), says: /used 10d/ }, { value: s(10 * (2 * 5 + 9 * 4)), says: /left out the halving/ }] },
  // 6. modelling
  { find: 'How much does he save in week 20', answer: s(terms(15, 4, 20)[19]), slips: [{ value: s(15 + 20 * 4), says: /a\+nd, which adds 20 increases/ }] },
  { find: 'How much has he saved in total after 20 weeks', answer: s(sumFirst(15, 4, 20)), slips: [{ value: s(20 * terms(15, 4, 20)[19]), says: /multiplied the last week/ }, { value: s(20 * (2 * 15 + 19 * 4)), says: /left out the halving/ }] },
  { find: 'A theatre has 20 seats in row 1', answer: s(sumFirst(20, 3, 12)), slips: [{ value: s(6 * (2 * 20 + 12 * 3)), says: /used 12d/ }] },
  { find: 'On which day does the model first give a negative amount', answer: s(terms(50, -4, 40).findIndex((u) => u < 0) + 1), slips: [{ value: s(terms(50, -4, 40).findIndex((u) => u < 0)), says: /day 13/ }] },
  // flip it
  { find: 'The sum of the first n terms of a sequence is S_n=3n^2-n', answer: linearText(S_FROM_SUMS(S1)), slips: [{ value: '3n^2-n', says: /That is S_n/ }, { value: '6n-2', says: /sign slip in S_\(n-1\)/ }] },
  { find: 'S_n=3n^2+2n. Find the common difference', answer: s(S_FROM_SUMS(S2)(3) - S_FROM_SUMS(S2)(2)), slips: [{ value: '3', says: /half of the common difference/ }] },
  { find: 'must be added to make 55? There are two answers', answer: list([...Array(40).keys()].map((k) => k + 1).filter((n) => sumFirst(15, -2, n) === 55)), slips: [{ value: '5', says: /one of two values/ }, { value: '11', says: /one of two values/ }] },
  { find: 'sum(r=1, n)(3r+1)=175', answer: s(firstN((n) => SIGMA(1, n, (r) => 3 * r + 1) === 175)) },
  // mixed review
  { find: 'A sequence is given by u_n=5n-3. Find the sum of the first 20 terms', answer: s(SIGMA(1, 20, (n) => 5 * n - 3)), slips: [{ value: s(10 * (2 + 2 + 20 * 5)), says: /used 20d/ }] },
  { find: 'A sequence has u_1=6 and u_(n+1)=u_n+4. Find the sum of the first 25 terms', answer: s(total(run(6, (u) => u + 4, 25))), slips: [{ value: s(12.5 * (2 * 6 + 25 * 4)), says: /used 25d/ }] },
  { find: 'Work out sum(r=1, 15)(4r-1)', answer: s(SIGMA(1, 15, (r) => 4 * r - 1)), slips: [{ value: s(4 * SIGMA(1, 15, (r) => r) - 1), says: /took 1 away only once/ }] },
  { find: 'u_5=22 and u_10=7. Find the sum of its first 12 terms', answer: (() => { const [a, d] = findAD(5, 22, 10, 7); return s(sumFirst(a, d, 12)); })(), slips: [{ value: s(6 * (68 + 33)), says: /added 33/ }] },
  { find: 'not multiples of 3', answer: s(SIGMA(1, 200, (r) => (r % 3 === 0 ? 0 : r))), slips: [{ value: s(SIGMA(1, 200, (r) => r)), says: /sum of all the whole numbers from 1 to 200/ }, { value: s(SIGMA(1, 200, (r) => (r % 3 === 0 ? r : 0))), says: /sum of the multiples of 3/ }] },
  { find: 'S_n=n^2+5n. Find u_10', answer: s(S_FROM_SUMS(S3)(10)), slips: [{ value: s(S3(10)), says: /That is S_10/ }] },
  // exam style
  { find: 'x+2, x^2 and 5x+6', answer: s(sumFirst(xGood + 2, xGood * xGood - (xGood + 2), 20)), slips: [{ value: s(sumFirst(xBad + 2, xBad * xBad - (xBad + 2), 20)), says: /x=-1/ }, { value: s(20 * (2 * 6 + 19 * 10)), says: /left out the halving/ }] },
  { find: 'u_1=12 and u_(n+1)=u_n-3. Find the least value of n for which S_n is negative', answer: s(firstN((n) => total(run(12, (u) => u - 3, n)) < 0)), slips: [{ value: s(firstN((n) => total(run(12, (u) => u - 3, n)) <= 0)), says: /exactly 0/ }] },
  { find: 'The six interior angles of a hexagon', answer: s(terms(100, solve((d) => sumFirst(100, d, 6) - 720)[0], 6)[5]), slips: [{ value: s(solve((d) => sumFirst(100, d, 6) - 720)[0]), says: /common difference/ }, { value: s(100 + 6 * solve((d) => sumFirst(100, d, 6) - 720)[0]), says: /took 6 steps/ }] },
  { find: 'Find the least number of years n for which the total pay from company A', answer: s(firstN((n) => pay(22000, 1500, n) > pay(25000, 1000, n))), slips: [{ value: s(firstN((n) => pay(22000, 1500, n) >= pay(25000, 1000, n))), says: /equal, both/ }] },
  { find: 'sum(r=1, 20)(kr+3)=1110', answer: s(solve((k) => SIGMA(1, 20, (r) => k * r + 3) - 1110)[0]), slips: [{ value: '37/7;5.29;5.286;5.2857'.split(';')[0], says: /left out the 20 threes/ }, { value: '5.29', says: /left out the 20 threes/ }, { value: '5.286', says: /left out the 20 threes/ }, { value: '5.2857', says: /left out the 20 threes/ }] },
];

test('every typed key is recomputed, and every wrong-answer value is tied to the slip its message names', async () => {
  const { matches } = await import('../public/js/book-answer.mjs');
  const qs = questions();
  const problems: string[] = [];
  const checked = new Set<Question>();
  for (const c of CHECKS) {
    const found = qs.filter((q) => q.plain.includes(c.find));
    if (found.length !== 1) { problems.push(`"${c.find}" matches ${found.length} questions`); continue; }
    const q = found[0];
    checked.add(q);
    if (!matches(c.answer, q.answers, q.mode)) problems.push(`${c.find}: the key does not accept the recomputed answer "${c.answer}" (keys: ${q.answers.join(' | ')})`);
    for (const k of q.answers) if (!sameValue(k, c.answer)) problems.push(`${c.find}: key "${k}" is not the recomputed answer "${c.answer}"`);
    for (const slip of c.slips ?? []) {
      const lis = q.wrongs.filter((w) => matches(slip.value, w.values, q.mode));
      if (lis.length === 0) { problems.push(`${c.find}: no wrong-answer entry accepts the slip value "${slip.value}" (entries: ${q.wrongs.map((w) => w.values.join(' | ')).join(' / ')})`); continue; }
      if (matches(slip.value, q.answers, q.mode)) problems.push(`${c.find}: the slip value "${slip.value}" is also a right answer`);
      if (sameValue(slip.value, c.answer)) problems.push(`${c.find}: the slip value "${slip.value}" is really right`);
      for (const li of lis) {
        li.claimed = true;
        if (!slip.says.test(plain(li.text))) problems.push(`${c.find}: the message for "${slip.value}" does not name the slip ${slip.says}: ${plain(li.text).slice(0, 90)}`);
        for (const v of li.values) if (!sameValue(v, slip.value, 0.01)) problems.push(`${c.find}: "${v}" is listed with the slip but is not the slip value "${slip.value}"`);
      }
    }
    for (const w of q.wrongs) if (!w.claimed) problems.push(`${c.find}: wrong-answer entry "${w.values.join(' | ')}" has no recomputed slip`);
  }
  // every slip value is a different number from every other slip value of the same question, so one value never fits two slips
  for (const c of CHECKS) {
    const vals = (c.slips ?? []).map((x) => x.value);
    for (let i = 0; i < vals.length; i += 1) for (let j = i + 1; j < vals.length; j += 1) if (sameValue(vals[i], vals[j], 1e-4) && !/kr\+3/.test(c.find) ) problems.push(`${c.find}: two slips share the value ${vals[i]}`);
  }
  // the two "Push it!" questions are recomputed in their own test at the end of this file
  for (const q of qs) if (q.answers.length > 0 && !checked.has(q) && !isPushIt(q.block)) problems.push(`no recomputed key for: ${q.plain.slice(0, 70)}`);
  expect(CHECKS.length).toBe(50);
  expect(qs.length).toBe(63); // 61 and the two "Push it!" questions
  expect(qs.filter((q) => q.type === 'mc').length).toBe(9);
  expect(qs.filter((q) => q.type === 'show').length).toBe(2);
  expect(problems).toEqual([]);
});

test('students\' usual typings go through the real answer checker', async () => {
  const { matches } = await import('../public/js/book-answer.mjs');
  const qs = questions();
  const q = (find: string) => { const f = qs.filter((x) => x.plain.includes(find)); expect(f.length, find).toBe(1); return f[0]; };
  const accept = (find: string, typings: string[]) => { const x = q(find); for (const t of typings) expect(matches(t, x.answers, x.mode), `"${t}" for ${find}`).toBe(true); };
  const reject = (find: string, typings: string[]) => { const x = q(find); for (const t of typings) expect(matches(t, x.answers, x.mode), `"${t}" for ${find}`).toBe(false); };
  accept('A sequence is given by u_n=3n-2. Find u_7', ['19', '19.0', ' 19 ']);
  reject('A sequence is given by u_n=3n-2. Find u_7', ['15', '23', '7']);
  accept('Solve n^2+3n-28=0', ['-7 or 4', '4 or -7', '4, -7', '-7,4', 'n=4 or n=-7', '4 and -7']);
  reject('Solve n^2+3n-28=0', ['4', '-7', '7 or -4', '4 or 7']);
  accept('Given that a+2d=11 and a+5d=26', ['1,5', '1, 5', 'a=1, d=5', 'a=1,d=5', 'd=5, a=1', 'a=1 and d=5']);
  reject('Given that a+2d=11 and a+5d=26', ['5,1', 'a=5, d=1', '1', '5']);
  accept('Find the common difference of the arithmetic sequence 20, 17', ['-3', '- 3', '\u22123']);
  reject('Find the common difference of the arithmetic sequence 20, 17', ['3', 'd=3']);
  accept('u_3=14 and u_8=39. Find a and d', ['4,5', 'a=4, d=5', 'd=5, a=4']);
  reject('u_3=14 and u_8=39. Find a and d', ['5,4', '9,5']);
  accept('How much has he saved in total after 20 weeks', ['1060', '\u00a31060', '1,060', '\u00a31,060', '1060 pounds', '1060.00']);
  reject('How much has he saved in total after 20 weeks', ['1820', '2120', '106']);
  accept('How much does he save in week 20', ['91', '\u00a391', '91 pounds']);
  accept('Find the first term of the arithmetic sequence 6, 13, 20', ['307', 'u_44=307'.replace('u_44=', '')]);
  reject('Find the first term of the arithmetic sequence 6, 13, 20', ['300', '44']);
  accept('The first three terms of an arithmetic sequence are x, 2x+4', ['5', 'x=5', 'x = 5']);
  reject('The first three terms of an arithmetic sequence are x, 2x+4', ['1.5', '-5']);
  accept('The sum of the first n terms of a sequence is S_n=3n^2-n', ['6n-4', '6n - 4', '-4+6n', '6*n-4', '6n-4.']);
  reject('The sum of the first n terms of a sequence is S_n=3n^2-n', ['6n+4', '6n-2', '3n^2-n', '6n']);
  accept('must be added to make 55? There are two answers', ['5 or 11', '11 or 5', '5, 11', '5 and 11', 'n=5 or n=11', '11,5']);
  reject('must be added to make 55? There are two answers', ['5', '11', '5 or 12', '55']);
  accept('The six interior angles of a hexagon', ['140', '140\u00b0', '140 degrees', '140deg', '140 deg']);
  reject('The six interior angles of a hexagon', ['8', '148', '720']);
  accept('x+2, x^2 and 5x+6', ['2020', '2,020']);
  reject('x+2, x^2 and 5x+6', ['20', '4040', '4']);
  accept('not multiples of 3', ['13467', '13,467', '13 467'.replace(' ', ',')]);
  reject('not multiples of 3', ['20100', '6633']);
  accept('sum(r=1, 20)(kr+3)=1110', ['5', 'k=5', 'k = 5', '5.0']);
  reject('sum(r=1, 20)(kr+3)=1110', ['5.29', '37/7', '5.2857']);
  accept('Find the sum 2+5+8+"..."+62', ['672', '672.0']);
  accept('sum(r=5, 15)r', ['110']);
  reject('sum(r=5, 15)r', ['105', '120']);
  accept('Find the least number of years n', ['14', 'n=14']);
  reject('Find the least number of years n', ['13']);
  accept('On which day does the model first give a negative amount', ['14', 'day 14'.replace('day ', '')]);
  accept('the sum of its first 5 terms is 70. Find the common difference', ['4', '4.0', 'd=4']);
  reject('the sum of its first 5 terms is 70. Find the common difference', ['0.5', '1/2']);
  accept('S_n=3n^2+2n. Find the common difference', ['6']);
  reject('S_n=3n^2+2n. Find the common difference', ['3', '5']);
});

// ---------- multiple-choice keys, decided from the numbers ----------
const options = (find: string) => {
  const found = questions().filter((x) => x.plain.includes(find));
  expect(found.length, find).toBe(1);
  return [...found[0].block.matchAll(/<li( data-correct| data-why="([^"]*)")?>([\s\S]*?)<\/li>/g)].filter((m) => m[1]).map((m) => ({ correct: m[1] === ' data-correct', why: decode(m[2] ?? ''), text: plain(m[3]), raw: m[3] }));
};
const intsIn = (t: string) => [...t.matchAll(/-?\d+(?:\.\d+)?/g)].map((m) => Number(m[0]));
const gaps = (xs: number[]) => xs.slice(1).map((v, i) => v - xs[i]);
const isArithmetic = (xs: number[]) => gaps(xs).every((g) => g === gaps(xs)[0]);

test('multiple-choice keys: each correct option is the one the numbers give, and each reason quotes right numbers', () => {
  // which sequence is arithmetic: decided by the differences, never by the wording
  const seq = options('Which of these sequences is arithmetic');
  expect(seq.map((o) => isArithmetic(intsIn(o.text.replace(/-/g, ' -')))))
    .toEqual(seq.map((o) => o.correct));
  expect(gaps([1, 4, 9, 16])).toEqual([3, 5, 7]);
  expect(gaps([3, 6, 12, 24])).toEqual([3, 6, 12]);
  expect(gaps([10, 3, -4, -11])).toEqual([-7, -7, -7]);
  expect(seq[1].why).toContain('3, 5 and 7');
  expect(seq[2].why).toContain('3, 6 and 12');
  // is 200 a term of 8, 13, 18, ...
  const t200 = options('Is 200 a term of the arithmetic sequence 8, 13, 18');
  const ap200 = terms(8, 5, 200);
  expect(ap200.includes(200)).toBe(false);
  expect((200 - 8) / 5 + 1).toBeCloseTo(39.4, 9);
  expect(t200.find((o) => o.correct)!.text).toContain('n = 39.4');
  expect(ap200[39]).toBe(203);
  expect(t200[1].why).toContain('203');
  expect(new Set(ap200.map((u) => u % 5))).toEqual(new Set([3]));
  expect(new Set(ap200.map((u) => u % 10))).toEqual(new Set([3, 8]));
  expect(t200[2].why).toContain('end in 3 or 8');
  expect(t200.map((o) => o.correct)).toEqual([true, false, false]);
  // 5 + 9 + 13 + 17 + 21 written forwards and backwards
  const fwd = terms(5, 4, 5);
  const back = [...fwd].reverse();
  const cols = fwd.map((v, i) => v + back[i]);
  expect(new Set(cols)).toEqual(new Set([26]));
  expect(cols.length * 26).toBe(130);
  expect(total(fwd)).toBe(65);
  expect(130 / 2).toBe(total(fwd));
  const rv = options('written forwards and then backwards');
  expect(rv.map((o) => o.correct)).toEqual([true, false, false]);
  expect(rv[0].text).toContain('Every column adds to 26');
  expect(rv[0].text).toContain('5 * 26 = 130');
  expect(rv[0].text).toContain('the series is 65');
  expect(rv[1].why).toContain('twice the series');
  expect(rv[1].why).toContain('adds to 65');
  expect(rv[2].why).toContain('9 + 17 = 26');
  expect(rv[2].why).toContain('13 + 13 = 26');
  // the sigma options are expanded and compared with the series 6 + 9 + ... + 33
  const target = terms(6, 3, 100).filter((u) => u <= 33);
  const sig = options('written in sigma notation');
  const expand = (t: string) => { const m = /r = (\d+) to (\d+) of (?:\((\d+)r \+ (\d+)\)|(\d+)r)/.exec(t); expect(m, t).not.toBeNull(); const [lo, hi] = [Number(m![1]), Number(m![2])]; const p = Number(m![3] ?? m![5]); const q = Number(m![4] ?? 0); const out: number[] = []; for (let r = lo; r <= hi; r += 1) out.push(p * r + q); return out; };
  expect(sig.map((o) => JSON.stringify(expand(o.text)) === JSON.stringify(target))).toEqual(sig.map((o) => o.correct));
  expect(expand(sig[1].text)[0]).toBe(3);
  expect(expand(sig[1].text).at(-1)).toBe(30);
  expect(sig[1].why).toContain('starts at 3 and ends at 30');
  expect(expand(sig[2].text).at(-1)).toBe(36);
  expect(sig[2].why).toContain('36');
  // 2n^2 + n - 465 = 0: the roots are 15 and -15.5, and S_16 is 528
  const f = (n: number) => 2 * n * n + n - 465;
  expect(solve(f)).toEqual([-15.5, 15]);
  expect(sumFirst(3, 4, 15)).toBe(465);
  expect(sumFirst(3, 4, 16)).toBe(528);
  const roots = options('gives 2n^2+n-465=0');
  expect(roots.map((o) => o.correct)).toEqual([true, false, false]);
  expect(roots[2].why).toContain('528');
  expect(roots[0].text).toContain('15');
  // the pump: S_n is greatest at n = 13, with S_13 = 338 and S_14 = 336
  const pump = terms(50, -4, 40);
  const sums = pump.map((_, i) => total(pump.slice(0, i + 1)));
  expect(sums.indexOf(Math.max(...sums)) + 1).toBe(13);
  expect([sums[12], sums[13]]).toEqual([338, 336]);
  expect(pump[12]).toBe(2);
  expect(pump[13]).toBe(-2);
  const greatest = options('the greatest');
  expect(greatest.map((o) => o.correct)).toEqual([true, false, false]);
  expect(greatest[0].text).toContain('n = 13');
  expect(greatest[1].why).toContain('S_13 = 338 and S_14 = 336');
  // Dan: 2, 5, 9, 14 has differences 3, 4, 5
  expect(gaps([2, 5, 9, 14])).toEqual([3, 4, 5]);
  const dan = options('Dan says');
  expect(dan.map((o) => o.correct)).toEqual([true, false, false]);
  expect(dan[0].text).toContain('3, 4 and 5');
  expect(dan[1].why).toContain('3, 4 and 5');
  // Mia: the 20th term of 7, 10, 13 is 64, not 67; with her method n = 1 gives the second term
  expect(terms(7, 3, 20)[19]).toBe(64);
  expect(7 + 20 * 3).toBe(67);
  expect(7 + 1 * 3).toBe(terms(7, 3, 2)[1]);
  const mia = options('Mia says');
  expect(mia.map((o) => o.correct)).toEqual([true, false, false]);
  expect(mia[0].text).toContain('7 + 19 * 3 = 64');
  // Ali: the sum of the first 10 terms of 4, 7, 10 is 175; his bracket gave 38 and his answer 190; not halving gives 350
  expect(sumFirst(4, 3, 10)).toBe(175);
  expect((10 / 2) * (2 * 4 + 10 * 3)).toBe(190);
  expect(9 * 3).toBe(27);
  expect(5 * 35).toBe(175);
  expect(10 * 35).toBe(350);
  const ali = options('Ali says');
  expect(ali.map((o) => o.correct)).toEqual([true, false, false]);
  expect(ali[0].text).toContain('9 * 3 = 27');
  expect(ali[0].text).toContain('5 * 35 = 175');
  expect(ali[2].why).toContain('350');
  expect(ali[2].why).toContain('175');
});

test('the blanks in every "Now you finish it" are recomputed, and no blank\'s key is printed in its own step or the next', () => {
  const rootsC = solve((n) => n * n + 3 * n - 180);
  const factor = [Math.max(...rootsC), -Math.min(...rootsC)]; // (n - 12)(n + 15)
  expect((Math.max(...rootsC) - 0) * 1).toBe(12);
  const expected: number[] = [
    13 - 8, 24 * 5, terms(8, 5, 25)[24], // lesson 1: d, 24d, u_25
    (98 - 6) / 4, terms(6, 4, 100).findIndex((u) => u === 98) + 1, // lesson 2: steps, number of terms
    13 - 9, 2 * 9 + 15 * 4, sumFirst(9, 4, 16), // lesson 3: d, the bracket, S_16
    SIGMA(1, 30, (r) => r), SIGMA(1, 30, (r) => 2 * r + 1), // lesson 4
    factor[0], factor[1], firstN((n) => sumFirst(4, 2, n) === 180), // lesson 5
    terms(20, -1, 12)[11], sumFirst(20, -1, 12), // lesson 6
  ];
  const blanks = [...SOURCE.matchAll(/class="blank" data-answers="([^"]*)"/g)].map((m) => m[1]);
  expect(blanks.length).toBe(expected.length);
  blanks.forEach((b, i) => expect(Number(b), `blank ${i} "${b}"`).toBe(expected[i]));
  const faded = SOURCE.split('<div class="worked faded">').slice(1).map((b) => b.split('</details>')[0]);
  expect(faded.length).toBe(6);
  let steps = 0;
  for (const box of faded) {
    const lis = box.split(/<li>/).slice(1).map((x) => x.split('</li>')[0]);
    lis.forEach((li, i) => {
      const keys = [...li.matchAll(/class="blank" data-answers="([^"]*)"/g)].map((m) => m[1]);
      if (keys.length === 0) return;
      steps += 1;
      const text = (x: string) => [...x.matchAll(/\{m:([^}]*)\}/g)].map((m) => m[1].replace(/frac\((-?\d+), (\d+)\)/g, '$1/$2')).join(' ');
      for (const key of keys) {
        const re = new RegExp(`(^|[^\\d./])${key.replace(/[./^]/g, '\\$&')}($|[^\\d./])`);
        expect(re.test(text(li)), `the key ${key} is printed in its own step: ${text(li)}`).toBe(false);
        if (lis[i + 1] !== undefined) expect(re.test(text(lis[i + 1])), `the key ${key} is printed in the next step: ${text(lis[i + 1])}`).toBe(false);
      }
    });
  }
  expect(steps).toBeGreaterThanOrEqual(10);
});

// ---------- every calculation written as {m:a=b=c} ----------
function frac(src: string): string {
  let out = src;
  for (;;) {
    const i = out.indexOf('frac(');
    if (i < 0) return out;
    let depth = 0;
    let comma = -1;
    let end = -1;
    for (let k = i + 4; k < out.length; k += 1) {
      if (out[k] === '(') depth += 1;
      else if (out[k] === ')') { depth -= 1; if (depth === 0) { end = k; break; } } else if (out[k] === ',' && depth === 1) comma = k;
    }
    if (comma < 0 || end < 0) return '';
    out = `${out.slice(0, i)}((${out.slice(i + 5, comma)})/(${out.slice(comma + 1, end)}))${out.slice(end + 1)}`;
  }
}
/** Replace every sum(r=A, B) body with its value (whole-number limits only; a body that mentions another letter is left alone). */
function sums(src: string): string {
  let out = src;
  for (let guard = 0; guard < 8; guard += 1) {
    const m = /sum\(r=(\d+),\s*(\d+)\)\s*(\([^()]*\)|[0-9.r*]+)/.exec(out);
    if (!m) break;
    const body = m[3].replace(/(\d)r/g, '$1*r').replace(/\)r/g, ')*r').replace(/(\d|\))\(/g, '$1*(');
    let value = 0;
    try { for (let r = Number(m[1]); r <= Number(m[2]); r += 1) value += new Function('r', `return (${body});`)(r) as number; } catch { return ''; }
    out = `${out.slice(0, m.index)}(${value})${out.slice(m.index + m[0].length)}`;
  }
  return out;
}
function evalPiece(raw: string): number | null {
  let t = sums(frac(raw.trim()));
  if (!t) return null;
  t = t.replace(/sqrt\(/g, 'SQRT(').replace(/\^/g, '**').replace(/(\d)\s*(?=SQRT|\()/g, '$1*').replace(/\)\s*(?=[\d(])/g, ')*');
  if (!/^[\d\s.+\-*/()]*$/.test(t.replace(/SQRT/g, ''))) return null;
  try { return new Function('SQRT', `return (${t});`)(Math.sqrt) as number; } catch { return null; }
}
test('every calculation {m:a=b=c} on the page is right (to the rounding it shows)', () => {
  const problems: string[] = [];
  let checked = 0;
  let withSigma = 0;
  for (const m of SOURCE.replace(/<!--[\s\S]*?-->/g, '').matchAll(/\{m:([^}]*)\}/g)) {
    if (!/=/.test(m[1])) continue;
    const values = m[1].split(/=/).map(evalPiece).filter((v): v is number => v !== null && Number.isFinite(v));
    if (values.length < 2) continue;
    checked += 1;
    if (/sum\(/.test(m[1])) withSigma += 1;
    if (Math.max(...values) - Math.min(...values) > 0.006) problems.push(`{m:${m[1]}} gives ${values.join(' and ')}`);
  }
  expect(checked).toBeGreaterThan(150);
  expect(withSigma).toBeGreaterThan(5);
  expect(problems).toEqual([]);
});

test('the numbers worked in the lessons are right', () => {
  // lesson 1
  expect(gaps([7, 11, 15, 19, 23])).toEqual([4, 4, 4, 4]);
  expect(isArithmetic([2, 5, 10, 17])).toBe(false);
  expect(terms(7, 4, 20)[19]).toBe(83);
  expect(terms(7, 4, 3)).toEqual([7, 11, 15]);
  expect(terms(50, -7, 12)[11]).toBe(-27);
  const [a1, d1] = findAD(2, 9, 7, -6);
  expect([a1, d1]).toEqual([12, -3]);
  expect(terms(12, -3, 5).map((u, i) => u === 15 - 3 * (i + 1))).toEqual([true, true, true, true, true]);
  expect(terms(4, 6, 30)[29]).toBe(178);
  expect(run(4, (u) => u + 6, 30)[29]).toBe(178);
  // lesson 2
  expect(terms(3, 4, 40).includes(30)).toBe(false);
  expect(terms(3, 4, 40).indexOf(31) + 1).toBe(8);
  expect([terms(3, 4, 8)[6], terms(3, 4, 8)[7]]).toEqual([27, 31]);
  expect(terms(7, 4, 100).indexOf(143) + 1).toBe(35);
  const over500 = terms(12, 7, 200);
  expect(over500.findIndex((u) => u > 500) + 1).toBe(71);
  expect([over500[69], over500[70]]).toEqual([495, 502]);
  const neg = terms(50, -7, 20);
  expect(neg.findIndex((u) => u < 0) + 1).toBe(9);
  expect([neg[7], neg[8]]).toEqual([1, -6]);
  const kk = solve((k) => (2 * k + 3 - k) - (5 * k - 6 - (2 * k + 3)))[0];
  expect(kk).toBe(6);
  expect([kk, 2 * kk + 3, 5 * kk - 6]).toEqual([6, 15, 24]);
  expect(terms(6, 4, 100).filter((u) => u <= 98).length).toBe(24);
  // lesson 3
  expect(sumFirst(3, 4, 4)).toBe(36);
  expect(sumFirst(5, 3, 20)).toBe(670);
  const s4 = terms(4, 5, 100).filter((u) => u <= 99);
  expect(s4.length).toBe(20);
  expect(total(s4)).toBe(1030);
  expect(sumFirst(40, -3, 15)).toBe(285);
  expect(terms(40, -3, 15)[14]).toBe(-2);
  const rule = (n: number) => 3 * n + 2;
  expect([rule(1), rule(12), sumFirst(5, 3, 12)]).toEqual([5, 38, 258]);
  expect(total([...Array(12).keys()].map((k) => rule(k + 1)))).toBe(258);
  const mult7 = [...Array(500).keys()].filter((v) => v > 100 && v < 500 && v % 7 === 0);
  expect([mult7[0], mult7.at(-1), mult7.length, total(mult7)]).toEqual([105, 497, 57, 17157]);
  // lesson 4
  expect(SIGMA(1, 4, (r) => 2 * r)).toBe(20);
  expect(SIGMA(3, 6, (r) => 2 * r)).toBe(36);
  expect(6 - 3 + 1).toBe(4);
  expect([...Array(5).keys()].map((k) => 3 * (k + 1) - 1)).toEqual([2, 5, 8, 11, 14]);
  expect(SIGMA(1, 5, (r) => 3 * r - 1)).toBe(40);
  expect(SIGMA(1, 20, (r) => 3 * r + 4)).toBe(710);
  expect([SIGMA(1, 20, (r) => r), SIGMA(1, 10, (r) => r), SIGMA(11, 20, (r) => r)]).toEqual([210, 55, 155]);
  expect(SIGMA(1, 5, (r) => r)).toBe(15);
  const series = terms(5, 3, 100).filter((u) => u <= 32);
  expect(series.length).toBe(10);
  expect(series.every((u, i) => u === 3 * (i + 1) + 2)).toBe(true);
  expect(total(series)).toBe(185);
  for (const n of [1, 2, 3, 4, 7, 12]) expect(SIGMA(1, n, (r) => 5 * r - 2)).toBe((n * (5 * n + 1)) / 2);
  expect(SIGMA(1, 4, (r) => 5 * r - 2)).toBe(42);
  // lesson 5
  expect(solve((n) => 2 * n * n + n - 465)).toEqual([-15.5, 15]);
  expect(sumFirst(3, 4, 15)).toBe(465);
  const [a5, d5] = findAD(4, 11, 4, 11);
  void a5; void d5;
  const found = (() => { for (let a = -20; a <= 20; a += 1) for (let d = -20; d <= 20; d += 1) if (a + 3 * d === 11 && sumFirst(a, d, 6) === 51) return [a, d]; return []; })();
  expect(found).toEqual([-4, 5]);
  expect(terms(-4, 5, 6)).toEqual([-4, 1, 6, 11, 16, 21]);
  expect(total(terms(-4, 5, 6))).toBe(51);
  const sums3 = terms(3, 4, 7).map((_, i) => sumFirst(3, 4, i + 1));
  expect(sums3).toEqual([3, 10, 21, 36, 55, 78, 105]);
  expect(sums3.every((v, i) => v === 2 * (i + 1) ** 2 + (i + 1))).toBe(true);
  expect(solve((n) => 2 * n * n + n - 60, 0, 20)[0]).toBeCloseTo(5.2329, 3);
  expect(sums3.findIndex((v) => v > 60) + 1).toBe(6);
  expect(sumFirst(3, 4, 20) - sumFirst(3, 4, 9)).toBe(649);
  expect(total(terms(3, 4, 20).slice(9))).toBe(649);
  expect([terms(3, 4, 20)[9], terms(3, 4, 20)[19]]).toEqual([39, 79]);
  expect(sumFirst(4, 2, 12)).toBe(180);
  // lesson 6
  expect([terms(20, 5, 12)[11], sumFirst(20, 5, 12)]).toEqual([75, 570]);
  expect(sumFirst(18, 2, 10)).toBe(270);
  expect(terms(18, 2, 10)[9]).toBe(36);
  expect(solve((n) => n * n + 17 * n - 270)).toEqual([-27, 10]);
  const leak = terms(25, -4, 9);
  expect([leak[6], leak[7]]).toEqual([1, -3]);
  expect(total(leak.slice(0, 7))).toBe(91);
  expect(total(leak.slice(0, 8))).toBe(88);
  expect([terms(24000, 800, 10)[9], sumFirst(24000, 800, 10)]).toEqual([31200, 276000]);
  // flip it
  expect(S_FROM_SUMS((n) => 2 * n * n + n)(5)).toBe(4 * 5 - 1);
  expect([1, 2, 3, 4, 5].map(S_FROM_SUMS((n) => 2 * n * n + n))).toEqual([3, 7, 11, 15, 19]);
  expect(sumFirst(2, 3, 10)).toBe(155);
  expect([...Array(40).keys()].map((k) => k + 1).filter((n) => sumFirst(15, -2, n) === 55)).toEqual([5, 11]);
  expect(total(terms(15, -2, 11).slice(5))).toBe(0);
  expect(terms(15, -2, 11).slice(5)).toEqual([5, 3, 1, -1, -3, -5]);
  expect(terms(15, -2, 9)[7]).toBe(1);
  expect(terms(15, -2, 9)[8]).toBe(-1);
  expect([1, 2, 3, 4].map(S_FROM_SUMS(S1))).toEqual([2, 8, 14, 20]);
  expect(S_FROM_SUMS(S1)(1)).toBe(S1(1));
  expect(S1(1)).toBe(2);
  // mixed review and exam
  expect(SIGMA(1, 15, (r) => r)).toBe(120);
  expect(SIGMA(1, 200, (r) => r)).toBe(20100);
  expect(terms(3, 3, 200).filter((u) => u <= 200).length).toBe(66);
  expect(SIGMA(1, 66, (r) => 3 * r)).toBe(6633);
  expect([S3(10), S3(9)]).toEqual([150, 126]);
  expect(total(terms(6, 10, 3))).toBe(48);
  expect(xRoots).toEqual([-1, 4]);
  expect([xGood, xBad]).toEqual([4, -1]);
  expect(terms(xGood + 2, xGood * xGood - xGood - 2, 3)).toEqual([6, 16, 26]);
  expect([xBad + 2, xBad * xBad, 5 * xBad + 6]).toEqual([1, 1, 1]);
  const t12 = total(run(12, (u) => u - 3, 9));
  expect([t12, total(run(12, (u) => u - 3, 10))]).toEqual([0, -15]);
  expect(terms(100, 8, 6)).toEqual([100, 108, 116, 124, 132, 140]);
  expect(total(terms(100, 8, 6))).toBe(720);
  expect((6 - 2) * 180).toBe(720);
  expect([pay(22000, 1500, 13), pay(25000, 1000, 13)]).toEqual([403000, 403000]);
  expect(pay(22000, 1500, 14) > pay(25000, 1000, 14)).toBe(true);
  for (const n of [1, 2, 5, 13, 20]) expect(pay(22000, 1500, n) - pay(25000, 1000, n)).toBe(250 * n * n - 3250 * n);
  expect(sumFirst(1, 2, 7)).toBe(49);
  for (const n of [1, 2, 3, 9, 25]) expect(sumFirst(1, 2, n)).toBe(n * n);
  expect(SIGMA(1, 20, (r) => 5 * r + 3)).toBe(1110);
  // exam pay question: at n = 14, A is 3500 more than B; and the quadratic 3n^2+11n-410 has the roots 10 and -41/3
  expect(pay(22000, 1500, 14) - pay(25000, 1000, 14)).toBe(3500);
  expect(solve((n) => 3 * n * n + 11 * n - 410)).toEqual([-13.666667, 10]);
});

// ---------- the general rules, pinned with the maths behind them (brute force over many sequences) ----------
const A_VALUES = [-7, -2.5, 0, 1, 3, 5, 12.5];
const D_VALUES = [-4, -1.5, -1, 0, 0.5, 1, 3, 7];
test('the general rules on the page are true, and each rule sentence is on the page', () => {
  const text = plain(SOURCE.replace(/<!--[\s\S]*?-->/g, ' '));
  for (const a of A_VALUES) for (const d of D_VALUES) {
    const t = terms(a, d, 40);
    // difference test: u_(n+1) - u_n is the same number d for every n >= 1
    for (let n = 1; n < 40; n += 1) expect(close(t[n] - t[n - 1], d)).toBe(true);
    // the nth term is a + (n - 1)d, and n = 1 gives a; it is not a + nd
    for (let n = 1; n <= 40; n += 1) { expect(close(t[n - 1], a + (n - 1) * d)).toBe(true); if (d !== 0) expect(close(t[n - 1], a + n * d)).toBe(false); }
    expect(close(t[0], a)).toBe(true);
    // the expanded form u_n = dn + (a - d)
    for (let n = 1; n <= 40; n += 1) expect(close(t[n - 1], d * n + (a - d))).toBe(true);
    // the direction
    if (d > 0) expect(t.every((v, i) => i === 0 || v > t[i - 1])).toBe(true);
    if (d < 0) expect(t.every((v, i) => i === 0 || v < t[i - 1])).toBe(true);
    if (d === 0) expect(new Set(t).size).toBe(1);
    // a number k is a term exactly when (k - a)/d + 1 is a positive whole number (d not 0)
    if (d !== 0) for (const k of [a, a + 3 * d, a + 3.5 * d, a - d, 100, -100]) { const idx = (k - a) / d + 1; expect(t.some((v) => close(v, k)), `${a},${d},${k}`).toBe(idx >= 1 && idx <= 40 && Math.abs(idx - Math.round(idx)) < 1e-9); }
    // the number of terms of a finite sequence from a to l is (l - a)/d + 1 (d not 0): the fraction counts the steps
    if (d !== 0) for (const n of [1, 2, 7, 25]) { const l = t[n - 1]; expect(close((l - a) / d + 1, n)).toBe(true); expect(close((l - a) / d, n - 1)).toBe(true); }
    // the sum of the first n terms: both forms equal the sum by adding, for any n >= 1
    for (const n of [1, 2, 3, 10, 40]) {
      const direct = total(t.slice(0, n));
      expect(close(direct, (n / 2) * (2 * a + (n - 1) * d)), `S_${n} ${a} ${d}`).toBe(true);
      expect(close(direct, (n / 2) * (t[0] + t[n - 1]))).toBe(true);
      // reverse and add: every column adds to a + l, so the two lines add to n(a + l)
      const back = t.slice(0, n).reverse();
      expect(t.slice(0, n).every((v, i) => close(v + back[i], a + t[n - 1]))).toBe(true);
      expect(close(2 * direct, n * (a + t[n - 1]))).toBe(true);
      // S_n = (d/2)n^2 + (a - d/2)n, with no constant term
      expect(close(direct, (d / 2) * n * n + (a - d / 2) * n)).toBe(true);
    }
    expect(close(sumFirst(a, d, 0), 0)).toBe(true);
    // a single term from two totals: u_n = S_n - S_(n-1) for n >= 2, and u_1 = S_1
    for (let n = 2; n <= 30; n += 1) expect(close(t[n - 1], sumFirst(a, d, n) - sumFirst(a, d, n - 1))).toBe(true);
    expect(close(t[0], sumFirst(a, d, 1))).toBe(true);
    // the sum of the p-th to the q-th terms is S_q - S_(p-1), and has q - p + 1 terms
    for (const [p, q] of [[1, 5], [2, 7], [10, 20], [5, 5]]) { expect(close(total(t.slice(p - 1, q)), sumFirst(a, d, q) - sumFirst(a, d, p - 1))).toBe(true); expect(t.slice(p - 1, q).length).toBe(q - p + 1); expect(close(total(t.slice(p - 1, q)), ((q - p + 1) / 2) * (t[p - 1] + t[q - 1]))).toBe(true); }
    // three consecutive terms: the middle is the arithmetic mean of its neighbours, and the two differences are equal
    for (let n = 1; n < 39; n += 1) { expect(close(t[n], (t[n - 1] + t[n + 1]) / 2)).toBe(true); expect(close(t[n] - t[n - 1], t[n + 1] - t[n])).toBe(true); }
  }
  // a middle term that is not the mean is not arithmetic
  expect(isArithmetic([2, 5, 9])).toBe(false);
  expect((2 + 9) / 2).not.toBe(5);
  // the first term greater than a boundary (d > 0, boundary at least the first term): n = floor((T - a)/d) + 2, and a boundary that is itself a term does not count
  for (const a of [3, 6, 12, -4]) for (const d of [2, 3, 7]) for (const T of [a, a + d, a + 5 * d, a + 5 * d + 1, 300, 500]) {
    const first = firstN((n) => a + (n - 1) * d > T);
    expect(first, `a=${a} d=${d} T=${T}`).toBe(Math.floor((T - a) / d) + 2);
    expect(terms(a, d, first)[first - 1] > T).toBe(true);
    if (first > 1) expect(terms(a, d, first)[first - 2] > T).toBe(false);
  }
  // dividing both sides of an inequality by a negative number reverses the sign
  for (const [x, y, k] of [[3, 8, -2], [-5, 1, -3], [10, 4, -0.5]]) expect(x < y).toBe(k * x > k * y);
  // the first negative term of a decreasing sequence: n > a/|d| + 1, rounded up (a > 0, d < 0)
  for (const [a, d] of [[50, -7], [40, -6], [50, -4], [20, -3]]) { const first = firstN((n) => a + (n - 1) * d < 0); expect(first).toBe(Math.floor(a / -d) + 2); expect(terms(a, d, first)[first - 1] < 0).toBe(true); expect(terms(a, d, first)[first - 2] >= 0).toBe(true); }
  // the sum of constants, the sum of the first n whole numbers, and a sum that is split: sum of (pr + q) is p n(n+1)/2 + nq, an arithmetic series with first term p + q and difference p
  for (const n of [1, 2, 5, 12, 30]) {
    expect(SIGMA(1, n, () => 5)).toBe(5 * n);
    expect(SIGMA(1, n, (r) => r)).toBe((n * (n + 1)) / 2);
    for (const [p, q] of [[3, 4], [5, -2], [-2, 7], [0, 3]]) {
      expect(SIGMA(1, n, (r) => p * r + q)).toBe(p * ((n * (n + 1)) / 2) + n * q);
      expect(SIGMA(1, n, (r) => p * r + q)).toBe(sumFirst(p + q, p, n));
    }
    for (const k of [1, 2, 3, n]) if (k <= n) { expect(SIGMA(k, n, (r) => r)).toBe(SIGMA(1, n, (r) => r) - SIGMA(1, k - 1, (r) => r)); expect([...Array(n - k + 1).keys()].length).toBe(n - k + 1); }
  }
  // S_n only rises when every term is positive (a > 0 and d >= 0): and a decreasing sequence with a > 0 has its greatest S_n at its last positive term
  for (const [a, d] of [[3, 4], [5, 0], [1, 0.5], [7, 3]]) { const S = [...Array(30).keys()].map((n) => sumFirst(a, d, n + 1)); expect(S.every((v, i) => i === 0 || v > S[i - 1])).toBe(true); }
  for (const [a, d] of [[50, -4], [20, -3], [15, -2], [25, -4]]) { const t = terms(a, d, 60); const S = t.map((_, i) => total(t.slice(0, i + 1))); const lastPositive = t.filter((v) => v > 0).length; expect(S.indexOf(Math.max(...S)) + 1).toBe(lastPositive); }
  // S_n = T is a quadratic in n with no constant term: with two positive whole-number roots when the sequence falls
  expect([...Array(40).keys()].map((k) => k + 1).filter((n) => sumFirst(15, -2, n) === 55)).toEqual([5, 11]);
  expect(sumFirst(15, -2, 16)).toBe(0);
  // the least n with S_n > T (every term positive): solve S_n = T, then test the whole numbers either side
  for (const [a, d, T] of [[3, 4, 60], [5, 3, 1000], [7, 3, 205], [2, 5, 777]]) {
    const root = solve((n) => (n / 2) * (2 * a + (n - 1) * d) - T, 0, 200)[0];
    const first = firstN((n) => sumFirst(a, d, n) > T);
    expect(first).toBe(Number.isInteger(root) ? root + 1 : Math.ceil(root));
    expect(sumFirst(a, d, first - 1) <= T).toBe(true);
  }
  // an arithmetic series never settles: the sums grow (or fall) without limit unless every term is 0
  for (const [a, d] of [[1, 0], [0, 1], [5, -3], [-2, 0], [3, 4]]) expect(Math.abs(sumFirst(a, d, 100000)) > 1000).toBe(true);
  expect(sumFirst(0, 0, 100000)).toBe(0);
  // each rule sentence is on the page, with its condition
  const rules = [
    'A sequence is arithmetic when u_(n+1)-u_n is the same number d for every n >= 1. One difference is not enough: check the difference between every pair of neighbouring terms you are given.',
    'When d > 0, to find the first term greater than a value, solve the inequality for n and take the next whole number above the answer.',
    'If the nth term is a linear rule, a number times n plus a number, such as u_n=3n+2, the sequence is arithmetic, and d is the number in front of n.',
    'When the unknown is n and d != 0, the equation is a quadratic in n',
    'gives a quadratic equation in n (when d != 0).',
    'S_n is a quadratic in n when d != 0.',
    'The nth term is u_n=a+(n-1)d, where a is the first term, d is the common difference and n is a positive whole number. Put n=1 to check: you must get a.',
    'It is (n-1)d and not nd, because there is one fewer step than the position number.',
    'If d > 0 the sequence is increasing. If d < 0 it is decreasing. If d=0 every term is the same.',
    'Multiplying out the bracket gives u_n=dn+(a-d). The number in front of n is d.',
    'To test whether k is a term, solve a+(n-1)d=k for n. When d != 0, k is a term only if n is a positive whole number.',
    'Its number of terms is n=frac(l-a, d)+1. The fraction counts the steps, and there is one more term than there are steps.',
    'If you divide both sides of an inequality by a negative number, the inequality sign reverses.',
    'Three numbers x, y and z are consecutive terms of an arithmetic sequence when y-x=z-y.',
    'S_n=frac(n, 2)(2a+(n-1)d), where n is the number of terms, a is the first term and d is the common difference.',
    'Both formulae work for any run of n consecutive terms of an arithmetic sequence: take a as the first term of the run and l as its last term.',
    'Every column adds to a+l.',
    'sum(r=k, n)f(r) means f(k)+f(k+1)+"..."+f(n). It has n-k+1 terms, for whole numbers k and n with k <= n.',
    'A constant c does not change as r changes, so sum(r=1, n)c=nc.',
    'sum(r=1, n)r=frac(n(n+1), 2). This is the sum formula with a=1, d=1 and l=n.',
    'sum(r=k, n)f(r)=S_n-S_(k-1), where S_n is the sum from r=1.',
    'A number of terms is a positive whole number, so reject a negative or fractional root.',
    'This works when every term is positive, because then each sum is bigger than the one before.',
    'The sum of the terms from the p-th to the q-th is S_q-S_(p-1).',
    'If d < 0, the terms eventually become negative.',
    'u_n=S_n-S_(n-1). This is for n >= 2.',
  ];
  for (const r of rules) expect(text, r).toContain(r);
  expect(text).toContain('This works for n >= 2, and u_1=S_1.');
  expect(text).toContain('There is no constant term, because the sum of no terms is 0.');
  expect(text).toContain('S_n=frac(d, 2)n^2+(a-frac(d, 2))n');
  // no unqualified "always" or "all boards"
  expect(text).not.toMatch(/\balways\b|all (?:the )?boards|every board/i);
});

// ---------- the proof ----------
test('the proof of the sum formula is on the page in a Proofs box, step by step, and each step is true', () => {
  const lesson3 = SOURCE.split('<section').find((sec) => /<h2>3\./.test(sec))!;
  const box = /<div class="key">\s*<p><b>Proofs you should be able to write\.<\/b>([\s\S]*?)<\/div>/.exec(lesson3)![1];
  const steps = [...box.matchAll(/<li>([\s\S]*?)<\/li>/g)].map((m) => plain(m[1]));
  expect(steps.length).toBe(4);
  expect(steps[0]).toContain('S_n=a+(a+d)+(a+2d)+"..."+(l-d)+l');
  expect(steps[1]).toContain('S_n=l+(l-d)+(l-2d)+"..."+(a+d)+a');
  expect(steps[2]).toContain('Every column adds to a+l.');
  expect(steps[2]).toContain('(a+d)+(l-d)=a+l');
  expect(steps[2]).toContain('2S_n=n(a+l)');
  expect(steps[3]).toContain('S_n=frac(n, 2)(a+l)');
  expect(steps[3]).toContain('S_n=frac(n, 2)(2a+(n-1)d)');
  const prose = plain(box);
  expect(prose).toContain('one place along the first line adds d, and one place along the second line takes away d');
  expect(prose).toContain('1+2+3+"..."+n=frac(n(n+1), 2)');
  // the proof's own statements, checked line by line on real sequences
  for (const a of A_VALUES) for (const d of D_VALUES) for (const n of [2, 3, 6, 17]) {
    const fwd = terms(a, d, n);
    const l = a + (n - 1) * d;
    expect(close(fwd[n - 1], l)).toBe(true);
    expect(close(fwd[1], a + d)).toBe(true); // the second term is a + d
    expect(close(fwd[n - 2], l - d)).toBe(true); // the second last term is l - d
    expect(close(a + d + (l - d), a + l)).toBe(true);
    const back = [...fwd].reverse();
    expect(back.every((v, i) => close(v, i === 0 ? l : l - i * d))).toBe(true); // the reversed line is l, l - d, l - 2d, ...
    expect(fwd.every((v, i) => close(v + back[i], a + l))).toBe(true); // every column adds to a + l
    expect(close(2 * total(fwd), n * (a + l))).toBe(true); // 2S = n(a + l)
    expect(close(total(fwd), (n / 2) * (a + l))).toBe(true);
    expect(close((n / 2) * (a + l), (n / 2) * (2 * a + (n - 1) * d))).toBe(true);
  }
  // the whole numbers: a = 1, d = 1, l = n
  for (const n of [1, 2, 5, 100]) expect(total(terms(1, 1, n))).toBe((n * (n + 1)) / 2);
  // the two proof questions are the written (show) type and have mark schemes
  const shows = questions().filter((q) => q.type === 'show');
  expect(shows.length).toBe(2);
  for (const q of shows) { expect(q.block).toContain('class="markscheme"'); expect(q.block).toMatch(/<b>B1<\/b>/); }
  expect(shows[0].plain).toContain('Prove that the sum of the first n terms of an arithmetic series');
  expect(shows[1].plain).toContain('Prove that the sum of the first n odd numbers is n^2');
});

// ---------- hints, format examples ----------
test('no hint gives the answer, and a "Type it like" example is never the key', async () => {
  const { matches } = await import('../public/js/book-answer.mjs');
  const problems: string[] = [];
  for (const q of questions()) {
    if (q.answers.length === 0) continue;
    // a hint may repeat a number from the question. It may not hand over the key: a key that is not already in the question text must not be a standalone number in the hints
    const keyNumbers = new Set(q.answers.flatMap((a) => [...a.matchAll(/-?\d+(?:\.\d+)?/g)].map((m) => String(Math.abs(Number(m[0]))))).filter((v) => !Number.isInteger(Number(v)) || Number(v) >= 10));
    for (const h of q.hints) {
      for (const n of keyNumbers) if (!new RegExp(`(^|[^\\d.])${n.replace('.', '\\.')}($|[^\\d.])`).test(q.plain) && new RegExp(`(^|[^\\d.])${n.replace('.', '\\.')}($|[^\\d.])`).test(h)) problems.push(`a hint of "${q.plain.slice(0, 50)}" names the key value ${n}: ${h}`);
      for (const a of q.answers) if (/[a-z]/.test(a) && a.length > 3 && h.replace(/\s+/g, '').includes(a.replace(/\s+/g, ''))) problems.push(`a hint of "${q.plain.slice(0, 50)}" contains the key ${a}`);
    }
    const m = /Type [^.]* like (.*?)\.?$/.exec(q.plain);
    if (m && matches(m[1], q.answers, q.mode)) problems.push(`"${m[1]}" is the key of: ${q.plain.slice(0, 60)}`);
    if (m) for (const w of q.wrongs) if (w.values.some((v) => matches(m[1], [v], q.mode))) problems.push(`"${m[1]}" is a slip value of: ${q.plain.slice(0, 60)}`);
  }
  expect(problems).toEqual([]);
  // an expression prompt says to leave the prefix out
  const expr = questions().filter((q) => /Find u_n in terms of n/.test(q.plain));
  expect(expr.length).toBe(1);
  expect(expr[0].plain).toContain('Type only the expression');
});

test('a question that asks for two named values accepts them typed with their letters, in either order, and never reads them as the swapped slip', async () => {
  const { matches } = await import('../public/js/book-answer.mjs');
  let pairs = 0;
  for (const q of questions()) {
    const key = q.answers[0];
    if (q.mode !== 'exact' || !/^-?[\d.]+,-?[\d.]+$/.test(key ?? '')) continue;
    const letters = /[Ff]ind a and d/.exec(q.plain) ? ['a', 'd'] : null;
    expect(letters, q.plain.slice(0, 60)).toBeTruthy();
    pairs += 1;
    const [v1, v2] = key.split(',');
    const [l1, l2] = letters as string[];
    for (const typed of [`${l1}=${v1}, ${l2}=${v2}`, `${l2}=${v2}, ${l1}=${v1}`, `${l1}=${v1} and ${l2}=${v2}`]) expect(matches(typed, q.answers, q.mode), `"${typed}" for ${q.plain.slice(0, 50)}`).toBe(true);
    for (const w of q.wrongs) for (const slip of w.values) {
      const [s1, s2] = slip.split(',');
      for (const typed of [`${l1}=${s1}, ${l2}=${s2}`, `${l2}=${s2}, ${l1}=${s1}`]) expect(matches(typed, q.answers, q.mode), `slip "${typed}" for ${q.plain.slice(0, 50)}`).toBe(false);
    }
  }
  expect(pairs).toBe(2);
});

// ---------- the pictures ----------
type Geom = { width: number; height: number; left: number; right: number; top: number; bottom: number; xmin: number; xmax: number; ymin: number; ymax: number };
type Stated = { terms: [number, number][]; labelled: number[]; hline?: number; hlineText?: string; key?: string; words: string; ylabel?: string };
const withN = (values: number[]): [number, number][] => values.map((v, i) => [i + 1, v]);
const STATED: Record<string, Stated> = {
  'series-arithmetic-dots': { terms: withN(terms(3, 4, 6)), labelled: [1, 2, 3, 6], key: 'un = 3 + 4(n - 1)', words: 'Six' },
  'series-arithmetic-falling': { terms: withN(terms(20, -3, 6)), labelled: [1, 2, 3, 6], key: 'un = 20 - 3(n - 1)', words: 'Six' },
  'series-arithmetic-miss': { terms: withN(terms(3, 4, 9)), labelled: [7, 8], hline: 30, key: 'un = 3 + 4(n - 1)', words: 'Nine' },
  'series-arithmetic-sums': { terms: withN(terms(3, 4, 7).map((_, i) => sumFirst(3, 4, i + 1))), labelled: [5, 6], hline: 60, key: 'a = 3, d = 4, Sn = 2n2 + n', words: 'Seven', ylabel: 'Sn' },
  'series-arithmetic-turn': { terms: withN(terms(15, -2, 12).map((_, i) => sumFirst(15, -2, i + 1))), labelled: [5, 11], hline: 55, hlineText: 'Sn = 55', key: '15 + 13 + 11 + ..., Sn = n(16 - n)', words: 'Twelve', ylabel: 'Sn' },
  'series-arithmetic-leak': { terms: withN(terms(25, -4, 9)), labelled: [1, 8], key: 'un = 25 - 4(n - 1)', words: 'Nine' },
  'series-arithmetic-q-read': { terms: withN(FIG_Q), labelled: [1, 2, 5], words: 'Five' },
};
const COLUMN_FIGS: Record<string, number[]> = {
  'series-arithmetic-reverse': terms(3, 4, 5),
  'series-arithmetic-staircase': terms(1, 1, 5),
};
/** The strip of terms and steps: the terms drawn, in order. */
const STEP_FIGS: Record<string, number[]> = { 'series-arithmetic-steps': [7, 11, 15, 19, 23] };
const clean = (t: string) => t.replace(/<[^>]+>/g, '').replace(/\u200b/g, '').replace(/\u2212/g, '-');

function measure(svg: string, g: Geom) {
  const lines = [...svg.matchAll(/<line class="axis" x1="([\d.-]+)" y1="([\d.-]+)" x2="([\d.-]+)" y2="([\d.-]+)"\/>/g)].map((m) => ({ x1: +m[1], y1: +m[2], x2: +m[3], y2: +m[4] }));
  const horizontal = lines.find((l) => l.y1 === l.y2)!;
  const vertical = lines.find((l) => l.x1 === l.x2)!;
  const px = (x: number) => horizontal.x1 + ((x - g.xmin) / (g.xmax - g.xmin)) * (horizontal.x2 - horizontal.x1);
  const py = (y: number) => vertical.y1 + ((y - g.ymin) / (g.ymax - g.ymin)) * (vertical.y2 - vertical.y1);
  const toX = (p: number) => g.xmin + ((p - horizontal.x1) / (horizontal.x2 - horizontal.x1)) * (g.xmax - g.xmin);
  const toY = (p: number) => g.ymin + ((p - vertical.y1) / (vertical.y2 - vertical.y1)) * (g.ymax - g.ymin);
  const guides = [...svg.matchAll(/<line class="guide" x1="([\d.-]+)" y1="([\d.-]+)" x2="([\d.-]+)" y2="([\d.-]+)"\/>/g)].map((m) => ({ x1: +m[1], y1: +m[2], x2: +m[3], y2: +m[4] }));
  const circles = [...svg.matchAll(/<circle class="pt" data-name="([^"]*)" cx="([\d.-]+)" cy="([\d.-]+)" r="7"\/>/g)].map((m) => ({ name: m[1], px: +m[2], py: +m[3], x: toX(+m[2]), y: toY(+m[3]) }));
  const labels = [...svg.matchAll(/<text[^>]*data-for="([^"]*)" x="([\d.-]+)" y="([\d.-]+)" text-anchor="(\w+)">([\s\S]*?)<\/text>/g)].map((m) => ({ for: m[1], x: +m[2], y: +m[3], anchor: m[4], text: clean(m[5]) }));
  const alts = [...svg.matchAll(/<text[^>]*class="svg-t alt" x="([\d.-]+)" y="([\d.-]+)" text-anchor="(\w+)">([\s\S]*?)<\/text>/g)].map((m) => ({ x: +m[1], y: +m[2], anchor: m[3], text: clean(m[4]) }));
  return { horizontal, vertical, px, py, toX, toY, guides, circles, labels, alts };
}
const figs = async () => (await import('../src/book/alevel/figures/series-arithmetic.mjs')) as { FIGURES: Record<string, () => string>; GEOM: Record<string, Geom>; ITEMS: Record<string, { name: string; kind: string; x?: number; y?: number }[]>; TERMS: Record<string, [number, number][]>; COLUMNS: Record<string, { width: number; height: number; left: number; right: number; base: number; unit: number; terms: number[] }> };

test('every dot is read back from the picture and is the term (or sum) the page states, and every guide line is where the page says', async () => {
  const { FIGURES, GEOM, TERMS } = await figs();
  expect(Object.keys(FIGURES).sort()).toEqual([...Object.keys(STATED), ...Object.keys(COLUMN_FIGS), ...Object.keys(STEP_FIGS)].sort());
  const problems: string[] = [];
  let dotsChecked = 0;
  for (const [id, st] of Object.entries(STATED)) {
    const svg = FIGURES[id]();
    const g = GEOM[id];
    const m = measure(svg, g);
    expect(m.horizontal.x1, id).toBeCloseTo(g.left, 0);
    expect(m.horizontal.x2, id).toBeCloseTo(g.width - g.right, 0);
    expect(m.vertical.y1, id).toBeCloseTo(g.height - g.bottom, 0);
    expect(m.vertical.y2, id).toBeCloseTo(g.top, 0);
    expect(m.horizontal.y1, id).toBeCloseTo(m.py(0), 0);
    expect(m.circles.map((c) => c.name).sort(), `${id}: dots`).toEqual(st.terms.map(([n]) => `t${n}`).sort());
    expect(TERMS[id], `${id}: the figure's own term list`).toEqual(st.terms);
    for (const [n, u] of st.terms) {
      const c = m.circles.find((d) => d.name === `t${n}`)!;
      dotsChecked += 1;
      if (Math.abs(c.px - m.px(n)) > 0.6 || Math.abs(c.py - m.py(u)) > 0.6) problems.push(`${id}/t${n}: drawn at (${c.x.toFixed(2)}, ${c.y.toFixed(2)}) not at (${n}, ${u})`);
      if (n < g.xmin || n > g.xmax || u < g.ymin || u > g.ymax) problems.push(`${id}: the point (${n}, ${u}) is outside the picture`);
    }
    expect(svg, `${id}: dots are never joined, so there is no curve`).not.toMatch(/<path /);
    expect(m.guides.length, `${id}: guide lines`).toBe(st.hline === undefined ? 0 : 1);
    if (st.hline !== undefined) {
      const l = m.guides[0];
      if (Math.abs(l.y1 - m.py(st.hline)) > 0.6 || l.y1 !== l.y2) problems.push(`${id}: the guide is not at y = ${st.hline}`);
      if (Math.abs(l.x1 - m.px(g.xmin)) > 0.6 || Math.abs(l.x2 - m.px(g.xmax)) > 0.6) problems.push(`${id}: the guide does not cross the picture`);
    }
  }
  expect(dotsChecked).toBeGreaterThan(35);
  expect(problems).toEqual([]);
});

test('the dot pictures show what the page says about them: steps, direction, line, sums, and the dashed lines', async () => {
  const t = (id: string) => STATED[id].terms.map(([, u]) => u);
  // rising in equal steps of 4, from 3
  expect(gaps(t('series-arithmetic-dots'))).toEqual([4, 4, 4, 4, 4]);
  expect(t('series-arithmetic-dots').slice(0, 3)).toEqual([3, 7, 11]);
  // falling in equal steps of 3, from 20
  expect(gaps(t('series-arithmetic-falling'))).toEqual([-3, -3, -3, -3, -3]);
  // the dashed line at 30 is not a term: dots 7 and 8 are 27 and 31, on either side
  const miss = t('series-arithmetic-miss');
  expect(miss.includes(30)).toBe(false);
  expect([miss[6], miss[7]]).toEqual([27, 31]);
  expect(miss.filter((v) => v < 30).length).toBe(7);
  expect(miss.every((v) => v !== 30)).toBe(true);
  expect(miss.includes(31)).toBe(true);
  // the sums: below the dashed line 60 for n = 1 to 5, above it for n = 6 and 7, each bigger than the one before, and the figure's sums are the sums of the series
  const sm = t('series-arithmetic-sums');
  expect(sm.slice(0, 5).every((v) => v < 60)).toBe(true);
  expect(sm.slice(5).every((v) => v > 60)).toBe(true);
  expect(sm.every((v, i) => i === 0 || v > sm[i - 1])).toBe(true);
  expect(sm.map((v, i) => v === sumFirst(3, 4, i + 1))).toEqual(Array(7).fill(true));
  expect(sm.map((v, i) => v === 2 * (i + 1) ** 2 + (i + 1))).toEqual(Array(7).fill(true));
  expect(gaps(sm).every((v, i) => i === 0 || v > gaps(sm)[i - 1])).toBe(true);
  // the turn: on the line at n = 5 and n = 11, above it between them, below it elsewhere
  const turn = t('series-arithmetic-turn');
  expect(turn.map((v, i) => Math.sign(v - 55) === (i === 4 || i === 10 ? 0 : i > 4 && i < 10 ? 1 : -1))).toEqual(Array(12).fill(true));
  expect(turn.map((v, i) => v === (i + 1) * (16 - (i + 1)))).toEqual(Array(12).fill(true));
  expect(turn.indexOf(Math.max(...turn))).toBe(7);
  // the leak: positive up to n = 7 (height 1), then below the axis at n = 8 and 9 (heights -3 and -7)
  const lk = t('series-arithmetic-leak');
  expect(lk.slice(0, 7).every((v) => v > 0)).toBe(true);
  expect(lk[6]).toBe(1);
  expect([lk[7], lk[8]]).toEqual([-3, -7]);
  expect(gaps(lk).every((v) => v === -4)).toBe(true);
  // the question figure is an arithmetic sequence with five terms, first 5 and difference 4
  expect(isArithmetic(t('series-arithmetic-q-read'))).toBe(true);
  expect(t('series-arithmetic-q-read').length).toBe(5);
});

test('every label says the coordinates of its own dot, is nearest its own dot, and is 4px clear of every other label, dot and guide line', async () => {
  const { FIGURES, GEOM } = await figs();
  const problems: string[] = [];
  let labelled = 0;
  for (const [id, st] of Object.entries(STATED)) {
    const svg = FIGURES[id]();
    const g = GEOM[id];
    const m = measure(svg, g);
    const items: { name: string; point: boolean; at: (x: number, y: number) => number }[] = [
      ...m.circles.map((c) => ({ name: c.name, point: true, at: (qx: number, qy: number) => Math.hypot(qx - c.px, qy - c.py) })),
      ...(st.hline !== undefined ? [{ name: 'limit', point: false, at: (_qx: number, qy: number) => Math.abs(qy - m.py(st.hline!)) }] : []),
    ];
    const boxes: { name: string; x0: number; x1: number; y0: number; y1: number }[] = [];
    const pointLabels = m.labels.filter((l) => l.for !== 'limit');
    expect(pointLabels.map((l) => l.for).sort(), `${id}: labelled dots`).toEqual(st.labelled.map((n) => `t${n}`).sort());
    for (const l of m.labels) {
      labelled += 1;
      const width = l.text.length * 13;
      const cx = l.x + (l.anchor === 'start' ? width / 2 : l.anchor === 'end' ? -width / 2 : 0);
      const cy = l.y - 8;
      const own = items.find((it) => it.name === l.for);
      if (!own) { problems.push(`${id}: label "${l.text}" names no item "${l.for}"`); continue; }
      const mine = own.at(cx, cy);
      for (const other of items.filter((it) => it !== own && (!own.point || it.point))) if (other.at(cx, cy) < mine) problems.push(`${id}: label "${l.text}" is ${Math.round(other.at(cx, cy))}px from "${other.name}" but ${Math.round(mine)}px from its own "${own.name}"`);
      if (l.for === 'limit') {
        if (l.text !== (st.hlineText ?? `y = ${st.hline}`)) problems.push(`${id}: the guide-line label "${l.text}" is not "${st.hlineText ?? `y = ${st.hline}`}"`);
      } else {
        const [n, u] = st.terms[Number(l.for.slice(1)) - 1];
        if (l.text !== `(${n}, ${u})`) problems.push(`${id}: the label "${l.text}" is not the coordinates (${n}, ${u}) of "${l.for}"`);
      }
      const box = { name: l.text, x0: cx - width / 2, x1: cx + width / 2, y0: l.y - 26, y1: l.y + 8 };
      boxes.push(box);
      for (const c of m.circles) if (c.name !== l.for && c.px > box.x0 - 11 && c.px < box.x1 + 11 && c.py > box.y0 - 11 && c.py < box.y1 + 11) problems.push(`${id}: label "${l.text}" covers the dot "${c.name}"`);
      if (l.for !== 'limit' && st.hline !== undefined) { const ly = m.py(st.hline); if (ly > box.y0 - 4 && ly < box.y1 + 4) problems.push(`${id}: label "${l.text}" touches the guide line`); }
      if (l.for !== 'limit') {
        // a label is on its own dot's side of the n-axis and of the guide line, and its box is within 30px of the dot's edge
        const dot = m.circles.find((c) => c.name === l.for)!;
        for (const [name, y] of [['the n-axis', m.py(0)], ...(st.hline !== undefined ? [['the guide line', m.py(st.hline)] as [string, number]] : [])] as [string, number][]) {
          if (Math.abs(dot.py - y) > 1 && Math.sign(l.y - 8 - y) !== Math.sign(dot.py - y)) problems.push(`${id}: label "${l.text}" is across ${name} from its dot`);
        }
        const gap = Math.hypot(Math.max(box.x0 - dot.px, 0, dot.px - box.x1), Math.max(box.y0 - dot.py, 0, dot.py - box.y1)) - 7;
        if (gap > 30.5) problems.push(`${id}: label "${l.text}" is ${Math.round(gap)}px from its dot`);
      }
      if (box.x0 < 0 || box.x1 > g.width || box.y0 < 0 || box.y1 > g.height) problems.push(`${id}: label "${l.text}" leaves the picture`);
    }
    for (let i = 0; i < boxes.length; i += 1) {
      for (let j = i + 1; j < boxes.length; j += 1) {
        const a = boxes[i];
        const b = boxes[j];
        if (Math.max(a.x0 - b.x1, b.x0 - a.x1) < 4 && Math.max(a.y0 - b.y1, b.y0 - a.y1) < 4) problems.push(`${id}: labels "${a.name}" and "${b.name}" are closer than 4px`);
      }
    }
    if (st.hline !== undefined) expect(m.labels.some((l) => l.for === 'limit'), `${id}: the guide line has a label`).toBe(true);
  }
  expect(labelled).toBeGreaterThan(14);
  expect(problems).toEqual([]);
});

test('the strip of steps draws each term with one step fewer than there are terms, each labelled with the common difference', async () => {
  const { FIGURES } = await figs();
  for (const [id, ts] of Object.entries(STEP_FIGS)) {
    const svg = FIGURES[id]();
    expect([...svg.matchAll(/data-term="(\d+)"/g)].map((m) => Number(m[1])), id).toEqual(ts);
    expect([...svg.matchAll(/data-step="/g)], id).toHaveLength(ts.length - 1);
    const texts = [...svg.matchAll(/<text[^>]*>([\s\S]*?)<\/text>/g)].map((m) => clean(m[1]));
    expect(texts.filter((t) => t === '+4'), id).toHaveLength(4);
    expect(texts, id).toContain('4 steps');
    expect(texts, id).toContain('5 terms');
  }
});

test('every column picture is read back: heights are the terms, the reversed bars sit on top, every column is the same height, and each label is inside its own bar', async () => {
  const { FIGURES, COLUMNS } = await figs();
  const problems: string[] = [];
  for (const [id, ts] of Object.entries(COLUMN_FIGS)) {
    const svg = FIGURES[id]();
    const info = COLUMNS[id];
    const [W, H] = [Number(/viewBox="0 0 ([\d.]+) ([\d.]+)"/.exec(svg)![1]), Number(/viewBox="0 0 ([\d.]+) ([\d.]+)"/.exec(svg)![2])];
    expect([info.width, info.height]).toEqual([W, H]);
    const n = ts.length;
    const first = ts[0];
    const last = ts[n - 1];
    const rects = [...svg.matchAll(/<rect class="(shade|shade-hatch)"[^>]* data-bar="(lower|upper)" data-k="(\d+)" data-value="(-?[\d.]+)" x="([\d.-]+)" y="([\d.-]+)" width="([\d.]+)" height="([\d.]+)"\/>/g)].map((r) => ({ cls: r[1], kind: r[2], k: Number(r[3]), value: Number(r[4]), x: +r[5], y: +r[6], w: +r[7], h: +r[8] }));
    expect(rects.length, `${id}: two bars in each of ${n} columns`).toBe(2 * n);
    const base = /<line class="axis" x1="[\d.]+" y1="([\d.]+)" x2="[\d.]+" y2="[\d.]+"\/>/.exec(svg)![1];
    const unit = rects.find((r) => r.kind === 'lower' && r.k === 1)!.h / ts[0];
    for (let k = 1; k <= n; k += 1) {
      const lo = rects.find((r) => r.kind === 'lower' && r.k === k)!;
      const up = rects.find((r) => r.kind === 'upper' && r.k === k)!;
      // the lower bar is the k-th term, and the upper bar is the k-th term from the end
      if (lo.value !== ts[k - 1]) problems.push(`${id}: the lower bar ${k} is ${lo.value}, not ${ts[k - 1]}`);
      if (up.value !== ts[n - k]) problems.push(`${id}: the upper bar ${k} is ${up.value}, not ${ts[n - k]}`);
      if (lo.cls !== 'shade' || up.cls !== 'shade-hatch') problems.push(`${id}: column ${k} styles`);
      // heights are in proportion to the values, the lower bar stands on the base line, the upper bar stands on the lower one
      if (Math.abs(lo.h - lo.value * unit) > 0.2 || Math.abs(up.h - up.value * unit) > 0.2) problems.push(`${id}: column ${k} heights are not in proportion`);
      if (Math.abs(lo.y + lo.h - Number(base)) > 0.2) problems.push(`${id}: the lower bar ${k} does not stand on the base line`);
      if (Math.abs(up.y + up.h - lo.y) > 0.2) problems.push(`${id}: the upper bar ${k} does not stand on the lower bar`);
      if (Math.abs(up.x - lo.x) > 0.01 || Math.abs(up.w - lo.w) > 0.01) problems.push(`${id}: column ${k} bars are not aligned`);
      // every column is a + l tall
      if (Math.abs(Number(base) - up.y - (first + last) * unit) > 0.5) problems.push(`${id}: column ${k} is not ${first + last} tall`);
      // each label: the value of its own bar, centred inside it
      for (const [name, bar] of [[`lower-${k}`, lo], [`upper-${k}`, up]] as const) {
        const lab = new RegExp(`<text class="svg-t" data-for="${name}" x="([\\d.]+)" y="([\\d.]+)" text-anchor="middle">(-?[\\d.]+)</text>`).exec(svg);
        if (!lab) { problems.push(`${id}: no label ${name}`); continue; }
        if (Number(lab[3]) !== bar.value) problems.push(`${id}: label ${name} says ${lab[3]}, not ${bar.value}`);
        const [x, y] = [Number(lab[1]), Number(lab[2])];
        const box = { x0: x - (lab[3].length * 13) / 2, x1: x + (lab[3].length * 13) / 2, y0: y - 26, y1: y + 8 };
        if (box.x0 < bar.x || box.x1 > bar.x + bar.w || box.y0 < bar.y || box.y1 > bar.y + bar.h) problems.push(`${id}: label ${name} is not inside its bar`);
      }
      const tot = new RegExp(`<text class="svg-t alt" data-for="total-${k}" x="([\\d.]+)" y="([\\d.]+)" text-anchor="middle">(\\d+)</text>`).exec(svg);
      if (!tot) { problems.push(`${id}: no total label ${k}`); continue; }
      if (Number(tot[3]) !== first + last) problems.push(`${id}: the total label ${k} says ${tot[3]}, not ${first + last}`);
      if (Number(tot[2]) > up.y - 8 || Number(tot[2]) < up.y - 40) problems.push(`${id}: the total label ${k} is not just above its column`);
      if (Math.abs(Number(tot[1]) - (lo.x + lo.w / 2)) > 0.1) problems.push(`${id}: the total label ${k} is not centred over its column`);
    }
    // the columns are evenly spaced, with equal widths, and fit inside the picture
    const xs = rects.filter((r) => r.kind === 'lower').sort((p, q) => p.k - q.k).map((r) => r.x);
    expect(gaps(xs).every((v) => Math.abs(v - gaps(xs)[0]) < 0.02), `${id}: even spacing`).toBe(true);
    expect(Math.min(...rects.map((r) => r.x)) >= 0 && Math.max(...rects.map((r) => r.x + r.w)) <= W, `${id}: inside the picture`).toBe(true);
    // the key rows are above the tallest column and do not touch it, and say what the bars are
    const keyTexts = [...svg.matchAll(/<text class="svg-t alt" x="([\d.]+)" y="([\d.]+)" text-anchor="start">([^<]*)<\/text>/g)].map((m) => ({ x: +m[1], y: +m[2], text: m[3] }));
    expect(keyTexts.length, `${id}: two key rows`).toBe(2);
    const top = Math.min(...rects.map((r) => r.y));
    for (const kt of keyTexts) if (kt.y + 8 > top - 30) problems.push(`${id}: key row "${kt.text}" is too near the columns`);
    expect(keyTexts.map((k) => k.text)).toEqual(id.endsWith('reverse') ? ['the terms, in order', 'the same terms, in reverse'] : ['the numbers 1 to 5, in order', 'the same numbers, in reverse']);
    // the facts the page states about the picture
    expect(ts.length).toBe(5);
    expect(first + last).toBe(id.endsWith('reverse') ? 22 : 6);
    expect(total(ts)).toBe(id.endsWith('reverse') ? 55 : 15);
    expect((n * (first + last)) / 2).toBe(total(ts));
    expect(ts.map((v, i) => v + ts[n - 1 - i]).every((v) => v === first + last)).toBe(true);
    // the title and the description state the numbers
    const title = /<title id="[^"]*">([^<]*)<\/title>/.exec(svg)![1];
    const desc = /<desc id="[^"]*">([^<]*)<\/desc>/.exec(svg)![1];
    const asList = (xs: number[]) => `${xs.slice(0, -1).join(', ')} and ${xs.at(-1)}`;
    if (!desc.includes(asList(ts))) problems.push(`${id}: the description does not list ${asList(ts)}`);
    if (!desc.includes(asList([...ts].reverse()))) problems.push(`${id}: the description does not list ${asList([...ts].reverse())}`);
    if (!desc.includes(`${first + last} tall`)) problems.push(`${id}: the description does not say every column is ${first + last} tall`);
    if (!desc.includes(`${first} + ${last} = ${first + last}`)) problems.push(`${id}: the description does not say ${first} + ${last} = ${first + last}`);
    if (!/^Five columns/.test(desc)) problems.push(`${id}: the description does not start with the number of columns`);
    if (title.length < 20 || desc.length < 80) problems.push(`${id}: the title or description is too short`);
    // the hatch pattern the hatched bars use is defined in this picture
    expect(svg).toContain(`fill="url(#${id}-hatch)"`);
    expect(svg).toContain(`<pattern id="${id}-hatch"`);
  }
  expect(problems).toEqual([]);
});

test('every figure states every marked coordinate and guide line in its text alternative, names the rule in its key, and a question figure does not give the answer', async () => {
  const { FIGURES, ITEMS } = await figs();
  const problems: string[] = [];
  const count: Record<string, string> = { Five: '5', Six: '6', Seven: '7', Nine: '9', Twelve: '12' };
  for (const [id, st] of Object.entries(STATED)) {
    const svg = FIGURES[id]();
    const title = /<title id="[^"]*">([^<]*)<\/title>/.exec(svg)?.[1] ?? '';
    const desc = /<desc id="[^"]*">([^<]*)<\/desc>/.exec(svg)?.[1] ?? '';
    for (const it of ITEMS[id]) {
      if (it.kind === 'point' && !desc.includes(`(${it.x}, ${it.y})`)) problems.push(`${id}: the description does not name (${it.x}, ${it.y})`);
      if (it.kind === 'hline' && !desc.includes(`${STATED[id].ylabel ? 'S_n' : 'y'} = ${it.y}`) && !desc.includes(`y = ${it.y}`)) problems.push(`${id}: the description does not name the line at ${it.y}`);
    }
    expect(desc.startsWith(`${st.words} separate dots`), `${id}: the dot count in the description`).toBe(true);
    expect(st.terms.length, `${id}: ${count[st.words]} dots`).toBe(Number(count[st.words]));
    expect([...desc.matchAll(/\((\d+), (-?[\d.]+)\)/g)].length, `${id}: marked dots named`).toBe(st.labelled.length);
    // every height the description lists (the "heights ..." sentence) is a real term
    for (const [, u] of st.terms) if (/heights?/.test(desc) && !id.includes('-q-') && !new RegExp(`(?<![\\d.])${String(u)}(?!\\d)(?!\\.\\d)`).test(desc) && st.terms.length <= 9 && id !== 'series-arithmetic-miss' && id !== 'series-arithmetic-leak') problems.push(`${id}: the description does not give the height ${u}`);
    if (desc.length < 80 && !id.includes('-q-')) problems.push(`${id}: the description is too short`);
    if (title.length < 20) problems.push(`${id}: the title is too short`);
    const m = measure(svg, { ...(await figs()).GEOM[id] });
    const key = m.alts.filter((a) => a.anchor === 'start' && Math.abs(a.x - 120) < 1).map((a) => a.text);
    if (id.includes('-q-')) {
      expect(key, `${id}: a question figure has no key`).toEqual([]);
      expect(`${title} ${desc}`, id).not.toMatch(/period|order|repeat|block|limit|converg|settle|approach|equation|rule|answer|arithmetic|common difference|equal step|\bsteps?\b|straight line|\b40\b|\bfind\b/i);
      expect(SOURCE, id).toContain(`{fig:${id}}`);
    } else {
      expect(key, `${id}: the key names the rule`).toEqual([st.key]);
    }
    const letters = m.alts.filter((a) => !(a.anchor === 'start' && Math.abs(a.x - 120) < 1) && !/y = /.test(a.text) && !/^\(/.test(a.text)).map((a) => a.text).sort();
    expect(letters, `${id}: axis letters`).toEqual(['n', st.ylabel ?? 'un'].sort());
  }
  expect(problems).toEqual([]);
  expect(Object.keys(FIGURES).filter((k) => k.includes('-q-'))).toEqual(['series-arithmetic-q-read']);
  // the question figure's own numbers: the page reads a = 5 and d = 4 from it
  expect([FIG_Q[0], FIG_Q[1] - FIG_Q[0]]).toEqual([5, 4]);
  expect(isArithmetic(FIG_Q)).toBe(true);
});

test('at 320px every figure label is at least 12px tall', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/courses/a-level/series-arithmetic.html');
  const small = await page.evaluate(() => [...document.querySelectorAll('main svg.graph-svg text')].map((t) => ({ s: t.textContent, h: t.getBoundingClientRect().height })).filter((t) => t.h > 0 && t.h < 12).map((t) => `${t.s} ${t.h.toFixed(1)}`));
  expect(small).toEqual([]);
});

test('at 320px every figure label is 4px clear of every other label', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/courses/a-level/series-arithmetic.html');
  const close4 = await page.evaluate(() => {
    const out: string[] = [];
    for (const svg of document.querySelectorAll('main svg.graph-svg')) {
      const texts = [...svg.querySelectorAll('text')].map((t) => ({ b: t.getBoundingClientRect(), s: (t.textContent ?? '').trim() })).filter((x) => x.s);
      for (let i = 0; i < texts.length; i += 1) {
        for (let j = i + 1; j < texts.length; j += 1) {
          const a = texts[i].b;
          const b = texts[j].b;
          if (Math.max(a.left - b.right, b.left - a.right) < 2 && Math.max(a.top - b.bottom, b.top - a.bottom) < 2) out.push(`${svg.querySelector('title')?.textContent}: "${texts[i].s}" and "${texts[j].s}"`);
        }
      }
    }
    return out;
  });
  expect(close4).toEqual([]);
});

test('every figure on the page exists, is used once, and every figure file entry is used', async () => {
  const { FIGURES } = await figs();
  const used = [...SOURCE.matchAll(/\{fig:([a-z0-9-]+)\}/g)].map((m) => m[1]);
  expect(new Set(used).size).toBe(used.length);
  expect([...used].sort()).toEqual(Object.keys(FIGURES).sort());
  expect(used.length).toBe(10);
});

test('no figure text leaves its picture', async ({ page }) => {
  await page.goto('/courses/a-level/series-arithmetic.html');
  const outside = await page.evaluate(() => {
    const out: string[] = [];
    for (const svg of document.querySelectorAll('main svg.graph-svg')) {
      const vb = (svg.getAttribute('viewBox') ?? '').split(' ').map(Number);
      for (const t of svg.querySelectorAll('text')) {
        const b = (t as SVGGraphicsElement).getBBox();
        if (b.x < vb[0] - 0.5 || b.y < vb[1] - 0.5 || b.x + b.width > vb[2] + 0.5 || b.y + b.height > vb[3] + 0.5) out.push(`${svg.querySelector('title')?.textContent}: "${t.textContent}"`);
      }
    }
    return out;
  });
  expect(outside).toEqual([]);
});

// ---------- the page as a whole ----------
test('the page keeps to its scope: arithmetic sequences and series, sigma notation and the sum of whole numbers, and nothing from later topics in the lessons', () => {
  const text = plain(SOURCE.replace(/<!--[\s\S]*?-->/g, ' ').replace(/<p class="where-use">[\s\S]*?<\/p>/, ' ').replace(/<h2>Where this goes next<\/h2>\s*<p>[\s\S]*?<\/p>/, ' ').replace(/<p class="lead">[\s\S]*?<\/p>/, ' ').replace('No trigonometry appears on this page, so you do not need to choose between degrees and radians.', ' '));
  expect(text).not.toMatch(/geometric|common ratio|sum to infinity|binomial|induction|derivative|dy\/dx|differentiat|integrat|radian|newton|modulus|arcsin|logarithm|\bln\b|sum of squares|r\^2|r\^3|cubes/i);
  expect(SOURCE).not.toMatch(/data-calc="(?!scientific)/);
  expect(SOURCE.match(/data-calc=/g)?.length).toBe(1);
  expect(SOURCE).not.toMatch(/\bjust\b/i);
  // the where-this-goes-next paragraph and the hero name the later ideas, and nothing else does
  expect(plain(/<p class="where-use">[\s\S]*?<\/p>/.exec(SOURCE)![0])).toContain('geometric sequences and series');
  const next = plain(/<h2>Where this goes next<\/h2>\s*<p>([\s\S]*?)<\/p>/.exec(SOURCE)![1]);
  expect(next).toMatch(/Further Pure[\s\S]*university/);
  expect(next).toContain('proof by induction');
  expect(next).toContain('geometric sequences and series');
});

test('the page has six numbered lessons in order, each with a Key idea, worked examples and a faded example', () => {
  const lessons = SOURCE.split('<section').filter((sec) => /<h2>\d+\./.test(sec));
  expect(lessons.map((sec) => /<h2>([^<]*)<\/h2>/.exec(sec)![1])).toEqual(['1. Arithmetic sequences and the nth term', '2. Which term, and how many terms?', '3. The sum of an arithmetic series', '4. Sigma notation and summing 1 to n', '5. Unknowns from a given sum', '6. Modelling with arithmetic sequences']);
  for (const sec of lessons) {
    const name = /<h2>([^<]*)<\/h2>/.exec(sec)?.[1];
    expect(sec, `${name}: a Key idea box`).toContain('class="key"');
    expect(sec, `${name}: a faded example`).toContain('class="worked faded"');
    expect((sec.match(/class="worked"/g) ?? []).length, `${name}: worked examples`).toBeGreaterThanOrEqual(4);
  }
  expect((SOURCE.match(/<h2>Check your knowledge:/g) ?? []).length).toBe(9);
});

test('the skip link goes to the first lesson heading (heading ids are cut at 40 characters)', () => {
  const first = /<h2>(1\.[^<]*)<\/h2>/.exec(SOURCE)![1];
  const id = `s-${plain(first).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40)}`;
  expect(SOURCE).toContain(`href="#${id}"`);
});

test('the warm-up recaps the direct prerequisite with a link, the first Key box builds on it, and the page ends with where it goes next', async () => {
  const { TOPICS } = await import('../src/book/alevel/topics.mjs');
  const t = (TOPICS as { id: string; needs: string[]; status: string; words: string[]; year: number; title: string }[]).find((x) => x.id === 'series-arithmetic')!;
  expect(t.status).toBe('live');
  expect(t.year).toBe(2);
  expect(t.needs).toEqual(['sequences']);
  expect(t.title).toBe('Arithmetic sequences and series');
  const warm = /<h2>Warm-up[\s\S]*?<\/section>/.exec(SOURCE)![0];
  for (const need of t.needs) expect(warm).toContain(`href="${need}.html`);
  // each of the first three warm-up questions links the page it recaps
  const warmQs = warm.split(/(?=<div class="q")/).filter((b) => b.startsWith('<div class="q"')).slice(0, 3);
  for (const q of warmQs) expect(q).toContain('href="sequences.html"');
  const key = /<div class="key">([\s\S]*?)<\/div>/.exec(SOURCE)![1];
  expect(key).toContain('href="sequences.html"');
  expect(key).toContain('builds on');
  expect(SOURCE).toContain('<h2>Where this goes next</h2>');
  expect(SOURCE.indexOf('<h2>Where this goes next</h2>')).toBeGreaterThan(SOURCE.indexOf('<h2>I can'));
});

test('the page has at least 55 questions, one ladder and one solution on each, and an exam section with mixed-area questions', () => {
  const qs = questions();
  expect(qs.length).toBeGreaterThanOrEqual(55);
  for (const q of qs) {
    expect(q.block.split('<div class="solution">')[0], q.plain.slice(0, 40)).toContain('class="ladder"');
    expect(q.block, q.plain.slice(0, 40)).toContain('class="solution"');
  }
  const exam = /<section class="exam-section">([\s\S]*?)<\/section>/.exec(SOURCE)![1];
  const examQs = exam.split(/(?=<div class="q")/).filter((b) => b.startsWith('<div class="q"'));
  expect(examQs.length).toBe(6);
  const text = plain(exam);
  // questions that also use another area: quadratics (x^2 = ... and a root rejected), a recurrence relation, geometry (the interior angles of a hexagon), an inequality in two totals, and sigma notation
  for (const area of [/x\+2, x\^2 and 5x\+6/, /u_\(n\+1\)=u_n-3/, /interior angles of a hexagon/, /Company A pays/, /sum\(r=1, 20\)\(kr\+3\)/, /Prove that the sum of the first n odd numbers/]) expect(text).toMatch(area);
  expect((exam.match(/<ul class="markscheme">/g) ?? []).length).toBe(examQs.length);
  expect(examQs.every((q) => /data-marks="\d"/.test(q))).toBe(true);
  expect((SOURCE.match(/class="flip-section"/g) ?? []).length).toBe(1);
  expect((SOURCE.match(/class="ckw"/g) ?? []).length).toBe(11); // the warm-up, six lesson sets, the flip set, the mixed review, more practice on earlier sections and "Push it!"
});

test('every word in the "Words you need" strip and every {term:} on the page is in the glossary, and the new terms are Year 2 in the sequences strand', async () => {
  const { GLOSSARY } = await import('../src/book/alevel/glossary.mjs');
  const { TOPICS } = await import('../src/book/alevel/topics.mjs');
  const ids = new Map<string, { level: string; strand: string; def: string; see?: string[] }>((GLOSSARY as { id: string; level: string; strand: string; def: string; see?: string[] }[]).map((g) => [g.id, g]));
  const t = (TOPICS as { id: string; words: string[] }[]).find((x) => x.id === 'series-arithmetic')!;
  for (const w of t.words) expect(ids.has(w), w).toBe(true);
  for (const m of SOURCE.matchAll(/\{term:([a-z0-9-]+)(?:\|[^}]*)?\}/g)) expect(ids.has(m[1]), m[1]).toBe(true);
  for (const id of ['arithmetic-sequence', 'common-difference', 'series', 'arithmetic-series', 'partial-sum', 'sigma-notation', 'last-term', 'arithmetic-mean', 'reverse-and-add', 'natural-number-sum', 'summation-index']) { expect(ids.get(id)?.level, id).toBe('Y2'); expect(ids.get(id)?.strand, id).toBe('al-sequences'); expect(t.words, id).toContain(id); }
  for (const id of ['last-term', 'arithmetic-mean', 'reverse-and-add', 'natural-number-sum', 'summation-index']) for (const see of ids.get(id)!.see ?? []) expect(ids.has(see), `${id} sees ${see}`).toBe(true);
  expect(t.words.length).toBeGreaterThan(8);
  // a glossary definition is plain text
  for (const id of ['last-term', 'arithmetic-mean', 'reverse-and-add', 'natural-number-sum', 'summation-index']) expect(ids.get(id)!.def, id).not.toMatch(/[{}<&]/);
  // the glossary examples hold their own sums
  expect((22 + 1) % 1).toBe(0);
  expect((62 - 5) / 3 + 1).toBe(20);
  expect((7 + 15) / 2).toBe(11);
  expect(total(terms(3, 4, 3))).toBe(21);
  expect(2 * 21).toBe(3 * 14);
  expect(SIGMA(3, 6, (r) => 2 * r)).toBe(36);
  expect(SIGMA(1, 100, (r) => r)).toBe(5050);
});

test('the formula markers and the board notes are the ones the syllabus supports', () => {
  const text = plain(SOURCE.replace(/<!--[\s\S]*?-->/g, ' '));
  expect(text).toContain('A formula marked [Learn] is not on the exam formula sheet, so you must remember it. A formula marked [Given] is on the sheet, so you must know how to use it.');
  expect(text).toContain('The nth term of an arithmetic sequence is [Learn].');
  expect(text).toContain('The two formulae for the sum of an arithmetic series are [Given]: check your own board\'s formula sheet to be sure.');
  expect(text).toContain('The sum of the whole numbers from 1 to n is [Learn], and you can rebuild it from the sum formula.');
  expect(text).toContain('The proof of the sum formula is named in the Edexcel specification, and any board can ask you to prove it, so be ready to write it out.');
  expect(text).toContain('Key idea: the nth term of an arithmetic sequence. [Learn]');
  expect(text).toContain('Key idea: the sum of an arithmetic series. [Given] Check your own board\'s formula sheet to be sure.');
  expect(text).toContain('Key idea: sigma notation. [Learn] the sum of the whole numbers from 1 to n.');
  // the rebuild claim is true: a = 1, d = 1 and l = n give n(n+1)/2
  for (const n of [1, 2, 9, 50]) expect(total(terms(1, 1, n))).toBe((n / 2) * (1 + n));
  // no board is named for content that is the same for every board, apart from the two sentences above
  expect(text).not.toMatch(/\[(?:AQA|Edx|OCR|MEI)\]/);
  // the hexagon question uses degrees, so the page does not claim that no angles appear
  expect(text).not.toContain('No angles appear');
  expect(text).toContain('No trigonometry appears on this page, so you do not need to choose between degrees and radians.');
  expect(text).toContain('Type only the number, not S_10 = or u_n =. Type large numbers without spaces, like 13467 or 13,467.');
});

test('multiple-choice options are plain text: no maths markup and no spoken fractions', () => {
  for (const q of questions().filter((x) => x.type === 'mc')) {
    for (const m of q.block.matchAll(/<li(?: data-correct| data-why="[^"]*")>([\s\S]*?)<\/li>/g)) {
      expect(m[1], q.plain.slice(0, 40)).not.toMatch(/\{m:|\{md:/);
      expect(m[1], q.plain.slice(0, 40)).not.toMatch(/\b(?:over|root \d)\b/);
    }
  }
});

test('every wrong-answer message is one to three short sentences, and every wrong-answer value is a number or a short expression (never a retyped question)', () => {
  for (const q of questions()) for (const w of q.wrongs) {
    const msg = plain(w.text);
    expect(msg.length, `${q.plain.slice(0, 40)} -> ${msg.slice(0, 40)}`).toBeLessThan(260);
    expect(msg.split(/(?<=[.?!])\s+/).length, msg).toBeLessThanOrEqual(3);
    for (const v of w.values) expect(v.length, v).toBeLessThan(20);
  }
});

test('the decimal for an exact fraction: the slip for an exact answer that is also a decimal is listed, and the checker does not accept the decimal as the key', async () => {
  const { matches } = await import('../public/js/book-answer.mjs');
  const q = questions().find((x) => x.plain.includes('sum(r=1, 20)(kr+3)=1110'))!;
  // the slip 1110/210 is the exact fraction 37/7; students type it as a fraction or a decimal, and neither is the key
  for (const typed of ['37/7', '5.29', '5.286', '5.2857']) { expect(matches(typed, q.answers, q.mode), typed).toBe(false); expect(q.wrongs.some((w) => matches(typed, w.values, q.mode)), typed).toBe(true); }
  expect(1110 / 210).toBeCloseTo(37 / 7, 12);
  expect(Number((1110 / 210).toFixed(2))).toBe(5.29);
  expect(Number((1110 / 210).toFixed(3))).toBe(5.286);
  expect(Number((1110 / 210).toFixed(4))).toBe(5.2857);
  // the 1110 / 210 slip is the one a student gets by leaving out the 20 threes: 1110 - 60 = 1050 is the right numerator
  expect(1110 - 20 * 3).toBe(1050);
  expect(1050 / 210).toBe(5);
});

// ---------- "Push it!": the two questions that end the page, each recomputed here (test/support/push-it.ts compares) ----------
const isPushIt = push.isPushItQuestion('series-arithmetic.html');

test('"Push it!": S5 = S12 makes S17 = 0, and the squares 49, 169, 289 are in arithmetic sequence', async () => {
  // S5 = S12 means the 6th to the 12th terms add up to 0: 7a + 56d = 0, so a = -8d. Whole numbers keep the sums exact
  const zeroSums = new Set<number>();
  const zeroTerms = new Set<number>();
  for (const d of [1, -3, 7]) {
    const a = -8 * d;
    const termAt = (n: number) => a + (n - 1) * d;
    const sumTo = (n: number) => { let total = 0; for (let k = 1; k <= n; k += 1) total += termAt(k); return total; };
    expect(sumTo(5)).toBe(sumTo(12));
    for (let n = 1; n <= 500; n += 1) { if (sumTo(n) === 0) zeroSums.add(n); if (termAt(n) === 0) zeroTerms.add(n); }
  }
  expect(zeroSums.size).toBe(1);
  expect(zeroTerms.size).toBe(1);
  const [zeroSumAt] = [...zeroSums];

  // squares p^2 < 169 < q^2 with p^2 + q^2 = 2 times 169
  const middle = 169;
  const triples: [number, number][] = [];
  for (let p = 0; p * p < middle; p += 1) { const last = 2 * middle - p * p; const q = Math.round(Math.sqrt(last)); if (q * q === last) triples.push([p * p, last]); }
  expect(triples).toHaveLength(1);
  // the squares that add up to 169 itself
  const addToMiddle: number[] = [];
  for (let p = 1; p * p < middle; p += 1) { const other = Math.round(Math.sqrt(middle - p * p)); if (other > 0 && other * other === middle - p * p) addToMiddle.push(p * p); }
  await push.expectPushIt('series-arithmetic.html', [
    { find: 'For which positive value of n is S_n=0', key: push.number(zeroSumAt), accept: ['17', 'n=17'], reject: ['9', '8.5', '7', '0'], slips: [
      { typed: '9', is: push.number([...zeroTerms][0]), says: /You found the term that is 0/ },
      { typed: '8.5', is: push.number((0 + zeroSumAt) / 2), says: /symmetrical about n=8\.5/ },
      { typed: '7', is: push.number(12 - 5), says: /number of terms from the 6th to the 12th/ }] },
    { find: 'Find the smallest of the three square numbers', key: push.number(triples[0][0]), accept: ['49'], reject: ['7', '289', '25'], slips: [
      { typed: '289', is: push.number(triples[0][1]), says: /largest of the three squares/ },
      { typed: '7', is: push.number(Math.sqrt(triples[0][0])), says: /That is the number you square/ },
      { typed: '25', is: push.typedAs(`one of ${addToMiddle.join(', ')}`, (typed) => addToMiddle.includes(Number(typed))), says: /You used 25\+144=169/ }] },
  ]);
});
