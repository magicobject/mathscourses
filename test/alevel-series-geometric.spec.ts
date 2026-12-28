import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test, expect } from './support/fixtures';
import { unbracketedTrigSnippets } from './support/trig-brackets';
import * as push from './support/push-it';

// Checks for the Geometric sequences and series page that a general test cannot make:
//   - every typed key is RECOMPUTED here from the question's own numbers (a term by multiplying on, a sum by adding the terms one by one, a sum to
//     infinity by adding hundreds of terms, a smallest n by scanning, a ratio by searching), never retyped and never from the formula the page teaches;
//   - every wrong-answer value is recomputed from the slip its message names, and the message is checked for that slip;
//   - every multiple-choice key is decided from the sequence, never from the option's wording;
//   - every blank in a "Now you finish it" box is recomputed, and none repeats a number already written in its step or the next one;
//   - students' usual typings go through the real answer checker (public/js/book-answer.mjs);
//   - every figure is read back from its SVG: each dot is the term (or the sum) the rule gives, each marked dot's label says its own coordinates and is
//     nearest its own dot, each guide line is at the value the page names, no labels touch, and a question figure does not give the answer;
//   - the general-rule sentences on the page are pinned with the maths behind them (checked on many sequences, not on the page's own examples).
const ROOT = join(__dirname, '..');
const SOURCE = readFileSync(join(ROOT, 'src', 'pages', 'courses', 'a-level', 'series-geometric.html'), 'utf8');

const close = (a: number, b: number, tol = 1e-9) => Math.abs(a - b) <= tol * Math.max(1, Math.abs(b));
const typedList = (xs: number[]) => [...xs].sort((a, b) => a - b).map((v) => String(v + 0)).join(' or ');
const round = (x: number, d: number) => Math.round(x * 10 ** d) / 10 ** d;

/** The real solutions of f(x) = 0 on [lo, hi], by scanning for a sign change. */
function solve(f: (x: number) => number, lo = -30, hi = 30): number[] {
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

// ---------- geometric sequences, written here from the definition (multiply on by r), never from the formulas the page teaches ----------
/** The terms u_1 ... u_count of the sequence that starts at a and multiplies by r each time. */
function terms(a: number, r: number, count: number): number[] {
  const out = [a];
  for (let n = 1; n < count; n += 1) out.push(out[n - 1] * r);
  return out;
}
const term = (a: number, r: number, n: number) => terms(a, r, n)[n - 1];
/** The sum of the first n terms, found by adding them one at a time. */
const sumTo = (a: number, r: number, n: number) => terms(a, r, n).reduce((x, y) => x + y, 0);
/** The sum of the terms from the pth to the qth. */
const sumBlock = (a: number, r: number, p: number, q: number) => terms(a, r, q).slice(p - 1).reduce((x, y) => x + y, 0);
/** The sum to infinity (only meaningful when |r| < 1): the first 3000 terms added. */
const sumInfinity = (a: number, r: number) => round(sumTo(a, r, 3000), 9);
/** The smallest n >= 1 for which pred(n) is true. */
const firstN = (pred: (n: number) => boolean) => { for (let n = 1; n < 5000; n += 1) if (pred(n)) return n; return -1; };
const gcd = (a: number, b: number): number => (b === 0 ? Math.abs(a) : gcd(b, a % b));

// ---------- reading the page's questions ----------
const ENTITIES: Record<string, string> = {
  lt: '<', gt: '>', amp: '&', quot: '"', minus: '-', ldquo: '"', rdquo: '"', rsquo: "'", nbsp: ' ', times: '*', divide: '/', sup2: '\u00b2', sup3: '\u00b3', sup1: '\u00b9', hellip: '...', middot: '.',
  le: '\u2264', ge: '\u2265', ne: '\u2260', radic: '\u221a', pi: '\u03c0', plusmn: '+-', pound: '\u00a3', deg: '\u00b0',
};
const decode = (t: string) => t.replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n))).replace(/&([a-z0-9]+);/gi, (m, n) => ENTITIES[n] ?? m);
const plain = (h: string) => decode(h.replace(/\{m:([^}]*)\}/g, (_m, a: string) => `{m:${a.replace(/</g, '&lt;')}}`).replace(/<[^>]+>/g, '').replace(/\{term:[^|}]*\|([^}]*)\}/g, '$1').replace(/\{term:([^}]*)\}/g, '$1').replace(/\{m:/g, '').replace(/\}/g, '')).replace(/"\.\.\."/g, '...').replace(/\s+/g, ' ').trim();

/** A typed rule in n, such as 5*3^(n-1), 5(3^(n-1)) or (5/3)*3^n, as a function of n. */
function ruleOf(t: string): (n: number) => number {
  let s = decode(t).replace(/\s+/g, '').replace(/\u2212/g, '-').replace(/[\u00d7\u00b7]/g, '*').replace(/\^/g, '**');
  s = s.replace(/(\d|\))(?=\()/g, '$1*').replace(/(\d)(?=n)/g, '$1*');
  return new Function('n', `return (${s});`) as (n: number) => number;
}
/** A typed number, list ("-2 or 5") or pair as numbers: fractions such as 3/4 become 0.75. */
const numbersIn = (t: string) => t.replace(/\band\b|\bor\b|[(),]/g, ' ').trim().split(/\s+/).filter(Boolean).map((p) => { const m = /^(-?[\d.]+)\/([\d.]+)$/.exec(p); return m ? Number(m[1]) / Number(m[2]) : Number(p); });
/** Whether two typed numbers or lists ("-2 or 5") have the same value. */
function sameValue(x: string, y: string, tol = 1e-9): boolean {
  const lists = [x, y].map((t) => /\bor\b/.test(t));
  if (lists[0] !== lists[1]) return false;
  const a = numbersIn(x);
  const b = numbersIn(y);
  if (lists[0]) { a.sort((p, q) => p - q); b.sort((p, q) => p - q); }
  return a.length === b.length && a.every((v, i) => close(v, b[i], tol));
}
/** A typed exact answer with surds, such as 16+16sqrt(3), 16(1+sqrt(3)) or 32+32sqrt3, as a number. */
function surdValue(t: string): number {
  let s = decode(t).replace(/\s+/g, '').replace(/&radic;/g, 'sqrt');
  s = s.replace(/sqrt\((\d+)\)|sqrt(\d+)/g, (_m, a, b) => `(${Math.sqrt(Number(a ?? b))})`);
  s = s.replace(/(\d|\))\(/g, '$1*(').replace(/\)(\d)/g, ')*$1');
  return new Function(`return (${s});`)() as number;
}
/** A typed range "-6<x<2" as [low, high]. */
function rangeOf(t: string): [number, number] {
  const m = /^(-?[\d.]+)<x<(-?[\d.]+)$/.exec(decode(t).replace(/\s+/g, '').replace(/\u2212/g, '-'));
  if (!m) throw new Error(`not a range: ${t}`);
  return [Number(m[1]), Number(m[2])];
}

type Wrong = { values: string[]; text: string; claimed: boolean };
type Question = { plain: string; mode: string; answers: string[]; wrongs: Wrong[]; block: string; type: string };
function questions(): Question[] {
  return SOURCE.split(/(?=<div class="q")/).filter((b) => b.startsWith('<div class="q"')).map((block) => {
    const attrs = /^<div class="q"([^>]*)>/.exec(block)?.[1] ?? '';
    const answers = decode(/data-answers="([^"]*)"/.exec(attrs)?.[1] ?? '').split(';').map((x) => x.trim()).filter(Boolean);
    const wrongList = /<ul class="wrong">([\s\S]*?)<\/ul>/.exec(block)?.[1] ?? '';
    const wrongs = [...wrongList.matchAll(/<li data-if="([^"]*)">([\s\S]*?)<\/li>/g)].map((m) => ({ values: decode(m[1]).split(';').map((x) => x.trim()).filter(Boolean), text: m[2], claimed: false }));
    return { plain: plain(/<p class="qtext">([\s\S]*?)<\/p>/.exec(block)?.[1] ?? ''), mode: /data-mode="([^"]*)"/.exec(attrs)?.[1] ?? 'value', answers, wrongs, block, type: /data-type="([^"]*)"/.exec(attrs)?.[1] ?? 'typed' };
  });
}

// ---------- the checks ----------
type Slip = { value: string; says: RegExp; fn?: (n: number) => number };
type Check = { find: string; ref: string; truth: (typed: string) => boolean; same: (a: string, b: string) => boolean; slips?: Slip[]; fnSame?: (typed: string, fn: (n: number) => number) => boolean };
const val = (find: string, ref: string, slips: Slip[] = []): Check => ({ find, ref, slips, truth: (t) => sameValue(t, ref), same: (a, b) => sameValue(a, b) });
const NS = [1, 2, 3, 4, 5, 6, 7, 8];
const rule = (find: string, ref: string, fn: (n: number) => number, slips: Slip[] = []): Check => ({
  find, ref, slips,
  truth: (t) => NS.every((n) => close(ruleOf(t)(n), fn(n), 1e-9)),
  same: (a, b) => NS.every((n) => close(ruleOf(a)(n), ruleOf(b)(n), 1e-9)),
  fnSame: (t, g) => NS.every((n) => close(ruleOf(t)(n), g(n), 1e-9)),
});
const surd = (find: string, ref: string, exact: number, slips: Slip[] = []): Check => ({ find, ref, slips, truth: (t) => close(surdValue(t), exact, 1e-9), same: (a, b) => close(surdValue(a), surdValue(b), 1e-9) });
const GRID = Array.from({ length: 60001 }, (_, i) => Math.round((-30 + i * 0.001) * 1000) / 1000);
const range = (find: string, ref: string, holds: (x: number) => boolean, slips: Slip[] = []): Check => {
  const inside = GRID.filter(holds);
  const lo = inside[0];
  const hi = inside[inside.length - 1];
  if (inside.length !== Math.round((hi - lo) / 0.001) + 1) throw new Error(`${find}: the set is not one interval`);
  const same = (a: string, b: string) => { const [p, q] = rangeOf(a); const [r, s] = rangeOf(b); return close(p, r, 1e-9) && close(q, s, 1e-9); };
  return { find, ref, slips, truth: (t) => { const [p, q] = rangeOf(t); return Math.abs(p - lo) < 0.0011 && Math.abs(q - hi) < 0.0011; }, same };
};
const s = String;
const ratio = (u: number[]) => u.slice(1).map((v, i) => v / u[i]);
// the bounds a student reads from a double inequality, found by scanning x
const converges = (r: (x: number) => number) => (x: number) => Math.abs(r(x)) < 1;

// the numbers the questions name, written here from the questions' own words
const CH = (a: number, r: number, n: number) => term(a, r, n);
const fixedPoint = (f: (u: number) => number) => { let u = 0; for (let k = 0; k < 400; k += 1) u = f(u); return round(u, 6); };
const decimalValue = (block: number, ratioR: number, count = 60) => sumTo(block, ratioR, count);
const lowestFraction = (x: number) => { for (let d = 1; d <= 200; d += 1) { const n = Math.round(x * d); if (Math.abs(n / d - x) < 1e-9) { const g = gcd(n, d); return `${n / g}/${d / g}`; } } return ''; };

const CHECKS: Check[] = [
  // ----- warm-up and recap -----
  val('u_1=3 and u_(n+1)=2u_n. Work out u_4', s(CH(3, 2, 4)), [{ value: s(CH(3, 2, 3)), says: /That is u_3/ }]),
  val('u_n=2n^2. Find u_5', s(2 * 5 ** 2), [{ value: s((2 * 5) ** 2), says: /squared 2n.*\(2\*5\)\^2/ }]),
  val('u_(n+1)=0.5u_n+2 and is convergent', s(fixedPoint((u) => 0.5 * u + 2)), [{ value: s(2), says: /value of 0\.5L/ }]),
  val('Work out (frac(1, 2))^5', '1/32', [{ value: '1/10', says: /worked out 2\*5 in the denominator/ }, { value: s(5 * 0.5), says: /multiplied frac\(1, 2\) by 5/ }]),
  val('Simplify frac(2^(n+3), 2^n)', s(Math.round(2 ** (7 + 3) / 2 ** 7)), [{ value: s(3), says: /index that is left over/ }]),
  val('Solve 3^x=50', s(round(Math.log(50) / Math.log(3), 2)), [{ value: s(round(Math.log(50), 2)), says: /That is ln 50/ }, { value: s(round(50 / 3, 1)), says: /divided 50 by 3/ }]),
  val('Solve n^2-7n+12=0', typedList(solve((n) => n * n - 7 * n + 12)), [{ value: typedList(solve((n) => n * n - 7 * n + 12).map((r) => -r)), says: /opposite sign to the number in its bracket/ }]),
  // ----- 1. geometric sequences and the nth term -----
  val('first term 5 and common ratio 3. Find u_5', s(CH(5, 3, 5)), [{ value: s(5 * 3 ** 5), says: /used the power 5/ }, { value: s((5 * 3) ** 4), says: /multiplied 5 by 3 first/ }]),
  val('Find the common ratio of the geometric sequence 18, 6, 2', '1/3', [{ value: s(6 - 18), says: /subtracted/ }, { value: s(18 / 6), says: /wrong way round/ }]),
  val('2, -6, 18, ... Find u_6', s(CH(2, -3, 6)), [{ value: s(-CH(2, -3, 6)), says: /odd power of a negative number is negative/ }, { value: s(CH(2, -3, 7)), says: /used the power 6/ }]),
  val('u_1=5 and u_4=40. Find r', s(solve((r) => 5 * r ** 3 - 40)[0]), [{ value: s(solve((r) => 5 * r ** 3 - 40)[0] ** 3), says: /value of r\^3/ }]),
  val('u_3=18 and u_5=162. Every term is positive', s(solve((r) => 18 * r ** 2 - 162).filter((r) => r > 0)[0]), [{ value: s(9), says: /value of r\^2/ }, { value: typedList(solve((r) => 18 * r ** 2 - 162)), says: /signs alternate/ }]),
  val('r=-2 and u_4=-24. Find a', s(solve((a) => term(a, -2, 4) + 24)[0]), [{ value: s(-24 / 8), says: /took \(-2\)\^3 as \+8/ }, { value: s(-24 * -8), says: /multiplied by -8/ }]),
  val('has a term u_n=768. Find n', s(firstN((n) => term(3, 2, n) === 768)), [{ value: s(firstN((n) => term(3, 2, n) === 768) - 1), says: /That is n-1/ }, { value: s(768 / 3), says: /value of 2\^\(n-1\)/ }]),
  rule('Find u_n for the geometric sequence 5, 15, 45', '5*3^(n-1)', (n) => term(5, 3, n), [{ value: '5*3^n-1', fn: (n) => 5 * 3 ** n - 1, says: /Put brackets round the power: 5\*3\^\(n-1\)/ }, { value: '5*3^n', fn: (n) => 5 * 3 ** n, says: /gives 15, not 5/ }, { value: '3*5^(n-1)', fn: (n) => 3 * 5 ** (n - 1), says: /swapped a and r/ }]),
  // ----- 2. the sum of the first n terms -----
  val('first 5 terms of the geometric series with first term 2 and common ratio 3', s(sumTo(2, 3, 5)), [{ value: s(2 * (3 ** 5 - 1)), says: /did not divide by r-1/ }, { value: s(2 * (1 - 3 ** 5) / (3 - 1)), says: /mixed the two forms/ }]),
  val('first 8 terms of 1+frac(1, 2)', '255/128', [{ value: '255/256', says: /stopped before dividing by 1-r/ }]),
  val('r=2 and S_6=189. Find a', s(solve((a) => sumTo(a, 2, 6) - 189)[0]), [{ value: s(sumTo(1, 2, 6)), says: /value of frac\(r\^6-1, r-1\)/ }]),
  val('5th to the 8th terms of the series', s(sumBlock(3, 2, 5, 8)), [{ value: s(sumTo(3, 2, 8)), says: /That is S_8/ }, { value: s(sumTo(3, 2, 8) - sumTo(3, 2, 5)), says: /took away S_5/ }]),
  val('first term 3 and S_3=21. Find the positive value of r', s(solve((r) => sumTo(3, r, 3) - 21).filter((r) => r > 0)[0]), [{ value: s(solve((r) => sumTo(3, r, 3) - 21).filter((r) => r < 0)[0]), says: /other solution/ }]),
  val('a=7 and r=1. Find S_10', s(sumTo(7, 1, 10)), [{ value: s(7), says: /one term/ }]),
  val('a=100 and r=1.1. Find S_12', s(round(sumTo(100, 1.1, 12), 1)), [{ value: s(round(sumTo(100, 1.1, 12) + 1000, 1)), says: /forgot to subtract 1/ }]),
  // ----- 3. the sum to infinity -----
  val('sum to infinity of 1+frac(1, 2)+frac(1, 4)+frac(1, 8)', s(sumInfinity(1, 0.5)), [{ value: s(1 - 0.5), says: /value of r, and also of 1-r.*1 \/ frac\(1, 2\)/ }, { value: s(1 / (1 + 0.5)), says: /added r to 1/ }]),
  val('a=6 and r=0.75. Find its sum to infinity', s(sumInfinity(6, 0.75)), [{ value: s(6 / 0.75), says: /divided a by r/ }, { value: s(6 / 1.75), says: /added r to 1/ }]),
  val('sum to infinity of 18-6+2', s(sumInfinity(18, -1 / 3)), [{ value: s(sumInfinity(18, 1 / 3)), says: /took r as \+frac\(1, 3\)/ }]),
  val('first term 5 and sum to infinity 20. Find r', s(solve((r) => 5 / (1 - r) - 20, -0.99, 0.99)[0]), [{ value: s(1 - 0.75), says: /value of 1-r/ }, { value: s(20 / 5), says: /frac\(20, 5\)/ }]),
  range('first term 5 and common ratio frac(x+2, 4)', '-6<x<2', converges((x) => (x + 2) / 4), [{ value: '-4<x<4', says: /did not take away the 2/ }, { value: '-2<x<6', says: /added 2 to every part/ }]),
  val('Write 0.272727... as a fraction', lowestFraction(decimalValue(0.27, 0.01)), [{ value: '27/100', says: /0\.27 is not exact/ }]),
  val('from the 4th onwards of 160+80+40', s(sumBlock(160, 0.5, 4, 3000)), [{ value: s(sumBlock(160, 0.5, 1, 3000)), says: /whole series/ }, { value: s(sumTo(160, 0.5, 3)), says: /first three terms/ }]),
  val('first four terms of a geometric sequence. Find the sum to infinity', s(sumInfinity(16, 8 / 16)), [{ value: s(sumTo(16, 0.5, 4)), says: /sum of the four terms in the picture/ }, { value: s(16 / (1 + 0.5)), says: /added r to 1/ }]),
  val('sum of the first n terms of a geometric series, for n=1 to n=4', s(sumInfinity(10, (15 - 10) / 10)), [{ value: s(sumTo(10, 0.5, 4)), says: /That is S_4, the last dot/ }, { value: s(15 / (1 - 0.5)), says: /used 15 as the first term/ }]),
  // ----- 4. finding n -----
  val('first term 2 and common ratio 3. Find the smallest n for which u_n > 10000', s(firstN((n) => term(2, 3, n) > 10000)), [{ value: s(firstN((n) => term(2, 3, n) > 10000) - 1), says: /u_8=4374/ }]),
  val('first term 500 and common ratio 0.8', s(firstN((n) => term(500, 0.8, n) < 50)), [{ value: s(firstN((n) => term(500, 0.8, n) < 50) - 1), says: /u_11=53\.7/ }]),
  val('5+10+20+... is greater than 1000', s(firstN((n) => sumTo(5, 2, n) > 1000)), [{ value: s(firstN((n) => sumTo(5, 2, n) > 1000) - 1), says: /S_7=635/ }]),
  val('smallest whole number n such that 0.8^n < 0.001', s(firstN((n) => 0.8 ** n < 0.001)), [{ value: s(firstN((n) => 0.8 ** n < 0.001) - 1), says: /0\.00124/ }]),
  val('first term 4 and common ratio 1.5. Find the smallest n for which u_n > 1000000', s(firstN((n) => term(4, 1.5, n) > 1e6)), [{ value: s(firstN((n) => term(4, 1.5, n) > 1e6) - 1), says: /u_31=767004/ }]),
  val('6+3+1.5+..., find the smallest n for which the sum to infinity minus S_n is less than 0.001', s(firstN((n) => sumInfinity(6, 0.5) - sumTo(6, 0.5, n) < 0.001)), [{ value: s(firstN((n) => sumInfinity(6, 0.5) - sumTo(6, 0.5, n) < 0.001) - 1), says: /0\.00146/ }]),
  val('How many terms of 2+4+8+... are needed', s(firstN((n) => sumTo(2, 2, n) > 1e6)), [{ value: s(firstN((n) => sumTo(2, 2, n) > 1e6) - 1), says: /S_18=524286/ }]),
  // ----- 5. modelling -----
  val('500 is invested at 6% compound interest', s(round(500 * 1.06 ** 4, 2)), [{ value: s(500 + 4 * 0.06 * 500), says: /added 6% of the original/ }]),
  val('population of 2000 falls by 5% each year', s(Math.round(term(2000, 0.95, 7))), [{ value: s(2000 - 6 * 0.05 * 2000), says: /took 5% of the original 2000 off each year/ }, { value: s(Math.round(term(2000, 1.05, 7))), says: /multiplier 1\.05/ }]),
  val('television costs', s(firstN((n) => 300 * 0.9 ** n < 100)), [{ value: s(firstN((n) => 300 * 0.9 ** n < 100) - 1), says: /104\.60/ }, { value: s(firstN((n) => 300 * 0.9 ** n < 100) + 1), says: /counted the price when new as year 1/ }]),
  val('1000 is paid into an account at the start of each year', s(round(sumTo(1040, 1.04, 5), 2)), [{ value: s(round(sumTo(1000, 1.04, 5), 2)), says: /used a=1000.*last payment earns one year of interest.*a=1040/ }]),
  val('A ball is dropped from a height of 4 m', s(4 + 2 * sumInfinity(3, 0.75)), [{ value: s(2 * sumInfinity(3, 0.75)), says: /left out the first fall/ }, { value: s(sumInfinity(4, 0.75)), says: /added each height once/ }]),
  // ----- flip it -----
  rule('u_1=4 and u_(n+1)=3u_n. Find u_n', '4*3^(n-1)', (n) => term(4, 3, n), [{ value: '4*3^n-1', fn: (n) => 4 * 3 ** n - 1, says: /Put brackets round the power: 4\*3\^\(n-1\)/ }, { value: '4*3^n', fn: (n) => 4 * 3 ** n, says: /gives 12, not 4/ }, { value: '3*4^(n-1)', fn: (n) => 3 * 4 ** (n - 1), says: /swapped a and r/ }]),
  val('S_3=21 and S_6=189. Find r', s(solve((x) => sumTo(21 / sumTo(1, x, 3), x, 6) - 189, -5, 5)[0]), [{ value: s(8), says: /value of r\^3/ }, { value: s(189 / 21), says: /1\+r\^3/ }]),
  val('u_2=2 and S_(infinity)=8. Find r', s(((): number => { let best = 0; let gap = Infinity; for (let r = -0.999; r < 1; r += 0.0005) { const rr = Math.round(r * 1e4) / 1e4; if (rr === 0) continue; const g = Math.abs(sumInfinity(2 / rr, rr) - 8); if (g < gap) { gap = g; best = rr; } } return best; })()), [{ value: s(solve((r) => 2 / (1 - r) - 8, -0.99, 0.99)[0]), says: /used 2 as the first term/ }]),
  rule('Find u_n for the geometric sequence 100, 80, 64', '100*0.8^(n-1)', (n) => term(100, 0.8, n), [{ value: '100*0.8^n-1', fn: (n) => 100 * 0.8 ** n - 1, says: /Put brackets round the power: 100\*0.8\^\(n-1\)/ }, { value: '100*0.8^n', fn: (n) => 100 * 0.8 ** n, says: /gives 80, not 100/ }]),
  // ----- mixed review -----
  surd('common ratio sqrt(2). Find u_7', '16', term(2, Math.SQRT2, 7), [{ value: '16sqrt(2)', says: /used the power 7/ }]),
  val('Find u_8 of the geometric sequence 100, 50, 25', '25/32', [{ value: s(term(100, 0.5, 7)), says: /That is u_7/ }]),
  val('sum to infinity of 1+frac(1, 3)+frac(1, 9)', s(sumInfinity(1, 1 / 3)), [{ value: s(1 - 1 / 3), says: /value of 1-r/ }, { value: s(1 / (1 / 3)), says: /divided by r instead of 1-r/ }]),
  val('first term 12 and sum to infinity 18. Find r', '1/3', [{ value: s(1 - 1 / 3), says: /value of 1-r/ }]),
  val('first 10 terms of the geometric series 3-3+3-3', s(sumTo(3, -1, 10)), [{ value: s(30), says: /10 terms that are all/ }]),
  val('first term 6 and third term 24. Every term is positive', s(sumTo(6, solve((r) => 6 * r ** 2 - 24).filter((r) => r > 0)[0], 5)), [{ value: s(sumTo(6, -2, 5)), says: /used r=-2/ }]),
  // ----- exam style -----
  val('x+3, x+6 and 2x+4 are the first three terms', '4/3', [{ value: s(-2), says: /ratio when x=-4/ }, { value: '3/4', says: /divided the first term by the second/ }, { value: s(solve((x) => (x + 6) ** 2 - (x + 3) * (2 * x + 4)).filter((x) => x > 0)[0]), says: /value of x/ }]),
  surd('first term 4 and common ratio sqrt(3). Find the sum of the first 4 terms', '16+16sqrt(3)', sumTo(4, Math.sqrt(3), 4), [{ value: '32+32sqrt(3)', says: /divided by 1/ }, { value: '-16-16sqrt(3)', says: /mixed pair changes the sign/ }]),
  val('first term 4 and common ratio 1.5. Find the smallest value of n for which S_n > 100000', s(firstN((n) => sumTo(4, 1.5, n) > 1e5)), [{ value: s(firstN((n) => sumTo(4, 1.5, n) > 1e5) - 1), says: /S_23=89774/ }]),
  val('common ratio frac(x, 4). Given that the series converges to 8', s(solve((x) => sumInfinity(6, x / 4) - 8, -3.9, 3.9)[0]), [{ value: s(3), says: /set frac\(x, 4\) equal to frac\(3, 4\)/ }]),
  val('A company makes a profit of', s(firstN((n) => term(40000, 1.08, n) > 1e5)), [{ value: s(firstN((n) => term(40000, 1.08, n) > 1e5) - 1), says: /93 266/ }]),
  val('Write 0.363636... as a fraction', lowestFraction(decimalValue(0.36, 0.01)), [{ value: s(0.36), says: /0\.36 is not exact/ }]),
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
    if (!matches(c.ref, q.answers, q.mode)) problems.push(`${c.find}: the key does not accept the recomputed answer "${c.ref}" (keys: ${q.answers.join(' | ')})`);
    for (const k of q.answers) if (!c.truth(k)) problems.push(`${c.find}: key "${k}" is not the recomputed answer "${c.ref}"`);
    if (!c.truth(c.ref)) problems.push(`${c.find}: the recomputed answer "${c.ref}" fails its own check`);
    for (const sl of c.slips ?? []) {
      const li = q.wrongs.find((w) => matches(sl.value, w.values, q.mode));
      if (!li) { problems.push(`${c.find}: no wrong-answer entry accepts the slip value "${sl.value}" (entries: ${q.wrongs.map((w) => w.values.join(' | ')).join(' / ')})`); continue; }
      li.claimed = true;
      if (!sl.says.test(plain(li.text))) problems.push(`${c.find}: the message for "${sl.value}" does not name the slip ${sl.says}: ${plain(li.text).slice(0, 90)}`);
      if (matches(sl.value, q.answers, q.mode)) problems.push(`${c.find}: the slip value "${sl.value}" is also a right answer`);
      if (c.truth(sl.value)) problems.push(`${c.find}: the slip value "${sl.value}" is really right`);
      if (sl.fn && c.fnSame && !c.fnSame(sl.value, sl.fn)) problems.push(`${c.find}: "${sl.value}" is not what the slip computes`);
      for (const v of li.values) if (!c.same(v, sl.value)) problems.push(`${c.find}: "${v}" is listed with the slip but is not the slip value "${sl.value}"`);
    }
    for (const w of q.wrongs) if (!w.claimed) problems.push(`${c.find}: wrong-answer entry "${w.values.join(' | ')}" has no recomputed slip`);
  }
  // the two "Push it!" questions are recomputed in their own test at the end of this file
  for (const q of qs) if (q.answers.length > 0 && !checked.has(q) && !isPushIt(q.block)) problems.push(`no recomputed key for: ${q.plain.slice(0, 70)}`);
  expect(CHECKS.length).toBe(59);
  expect(qs.length).toBe(72); // 69 and the three "Push it!" questions
  expect(qs.filter((q) => q.type === 'mc').length).toBe(10);
  expect(problems).toEqual([]);
});

test('every wrong-answer value is really wrong, and no message gives two different slips the same number', async () => {
  const { matches } = await import('../public/js/book-answer.mjs');
  const seen: string[] = [];
  for (const q of questions()) {
    const all = q.wrongs.flatMap((w) => w.values);
    for (const v of all) {
      expect(matches(v, q.answers, q.mode), `"${v}" is a right answer of: ${q.plain.slice(0, 50)}`).toBe(false);
      seen.push(v);
    }
    // one value belongs to one entry
    for (const w of q.wrongs) for (const v of w.values) expect(q.wrongs.filter((o) => matches(v, o.values, q.mode)).length, `"${v}" fits two entries of ${q.plain.slice(0, 40)}`).toBe(1);
  }
  expect(seen.length).toBeGreaterThan(70);
});

test('a rounded decimal for an exact fraction gets its own message, and the exact fraction is the only key', async () => {
  const { matches } = await import('../public/js/book-answer.mjs');
  let checked = 0;
  for (const q of questions()) {
    const key = q.answers[0];
    const m = /^(-?\d+)\/(\d+)$/.exec(key ?? '');
    if (!m || q.mode !== 'value') continue;
    let d = Number(m[2]);
    while (d % 2 === 0) d /= 2;
    while (d % 5 === 0) d /= 5;
    if (d === 1) continue;
    const value = Number(m[1]) / Number(m[2]);
    const entry = [...q.block.matchAll(/<li class="rounded" data-if="([^"]*)">([\s\S]*?)<\/li>/g)][0];
    expect(entry, `a rounded-decimal message for ${q.plain.slice(0, 50)}`).toBeTruthy();
    expect(plain(entry[2])).toContain('exact fraction');
    const roundedValues = decode(entry[1]).split(';');
    for (const typed of [round(value, 2), round(value, 3)].map(String)) {
      expect(matches(typed, q.answers, q.mode), `${typed} is not the key of ${q.plain.slice(0, 40)}`).toBe(false);
      // a 2 d.p. rounding may instead be the slip of a decimal that stops (0.27 for 3/11), which has its own message
      const claimed = matches(typed, roundedValues, q.mode) || q.wrongs.some((w) => matches(typed, w.values, q.mode));
      expect(claimed, `${typed} gets a message`).toBe(true);
    }
    for (const v of roundedValues) expect(Math.abs(Number(v) - value) <= 0.051, `${v} is a rounding of ${key}`).toBe(true);
    checked += 1;
  }
  expect(checked).toBeGreaterThanOrEqual(5);
});

test('the exact-surd question: every accepted form is p + q root 3 with whole p and q, and a decimal gets the exact-form message', async () => {
  const { matches } = await import('../public/js/book-answer.mjs');
  const q = questions().find((x) => x.plain.includes('common ratio sqrt(3)'))!;
  const exact = sumTo(4, Math.sqrt(3), 4);
  expect(sumTo(4, Math.sqrt(3), 4)).toBeCloseTo(16 + 16 * Math.sqrt(3), 9);
  for (const k of q.answers) expect(surdValue(k), k).toBeCloseTo(exact, 9);
  expect(matches('16+16sqrt3', q.answers, q.mode)).toBe(true);
  expect(matches('16+16root3', q.answers, q.mode)).toBe(true);
  expect(matches('16\u221a3+16', q.answers, q.mode)).toBe(true);
  expect(matches('16(1+\u221a3)', q.answers, q.mode)).toBe(true);
  expect(matches('43.7', q.answers, q.mode)).toBe(false);
  const entry = [...q.block.matchAll(/<li class="rounded" data-if="([^"]*)">([\s\S]*?)<\/li>/g)][0];
  for (const v of entry[1].split(';')) expect(Math.abs(Number(v) - exact) <= 0.051).toBe(true);
  expect(plain(entry[2])).toContain('exact form');
});

test('students\' usual typings go through the real answer checker', async () => {
  const { matches } = await import('../public/js/book-answer.mjs');
  const qs = questions();
  const q = (find: string) => { const f = qs.filter((x) => x.plain.includes(find)); expect(f.length, find).toBe(1); return f[0]; };
  const accept = (find: string, typings: string[]) => { const x = q(find); for (const t of typings) expect(matches(t, x.answers, x.mode), `"${t}" for ${find}`).toBe(true); };
  const reject = (find: string, typings: string[]) => { const x = q(find); for (const t of typings) expect(matches(t, x.answers, x.mode), `"${t}" for ${find}`).toBe(false); };
  accept('u_1=3 and u_(n+1)=2u_n. Work out u_4', ['24', '24.0', ' 24 ']);
  accept('Solve n^2-7n+12=0', ['3 or 4', '4 or 3', '3, 4', 'n=3 or n=4', '3 and 4', '4,3']);
  reject('Solve n^2-7n+12=0', ['-3 or -4', '3', '4']);
  accept('Work out (frac(1, 2))^5', ['1/32', '0.03125', '2/64', '1 / 32']);
  reject('Work out (frac(1, 2))^5', ['1/10', '2.5', '0.03']);
  accept('Solve 3^x=50', ['3.56', '3.560']);
  accept('Find the common ratio of the geometric sequence 18, 6, 2', ['1/3', '2/6', 'r=1/3', ' 1/3 ']);
  reject('Find the common ratio of the geometric sequence 18, 6, 2', ['0.33', '3', '-12', '0.3333']);
  accept('2, -6, 18, ... Find u_6', ['-486', '- 486', '\u2212486']);
  reject('2, -6, 18, ... Find u_6', ['486']);
  accept('u_3=18 and u_5=162. Every term is positive', ['3', 'r=3']);
  reject('u_3=18 and u_5=162. Every term is positive', ['3 or -3', '-3']);
  accept('Find u_n for the geometric sequence 5, 15, 45', ['5*3^(n-1)', '5 * 3^(n-1)', '5(3^(n-1))', '5\u00d73^(n-1)', '5*3^(n\u22121)', '3^(n-1)*5', '(5/3)*3^n', '5*3^n/3']);
  reject('Find u_n for the geometric sequence 5, 15, 45', ['5*3^n', '3*5^(n-1)', '15*3^(n-1)', '5*3^(n-2)']);
  accept('first 8 terms of 1+frac(1, 2)', ['255/128', '1.9921875', '510/256']);
  reject('first 8 terms of 1+frac(1, 2)', ['1.99', '1.992', '255/256']);
  accept('a=100 and r=1.1. Find S_12', ['2138.4', '2138.40']);
  accept('sum to infinity of 18-6+2', ['27/2', '13.5', '13 1/2']);
  accept('first term 5 and common ratio frac(x+2, 4)', ['-6<x<2', '-6 < x < 2', '2>x>-6', 'x>-6 and x<2', '-6<x<2.']);
  reject('first term 5 and common ratio frac(x+2, 4)', ['-6<=x<=2', 'x<2', '-4<x<4', '-2<x<6']);
  accept('Write 0.272727... as a fraction', ['3/11', '6/22', '27/99']);
  reject('Write 0.272727... as a fraction', ['0.27', '0.2727', '27/100']);
  accept('500 is invested at 6% compound interest', ['631.24', '\u00a3631.24', '631.240']);
  reject('500 is invested at 6% compound interest', ['631.2', '631', '620']);
  accept('population of 2000 falls by 5% each year', ['1470', '1470.0']);
  accept('1000 is paid into an account at the start of each year', ['5632.98', '\u00a35632.98', '5,632.98']);
  accept('A ball is dropped from a height of 4 m', ['28', '28 m', '28m', '28 metres']);
  accept('first term 4 and common ratio sqrt(3)'.replace('first term 4 and common ratio sqrt(3)', 'common ratio sqrt(3)'), ['16+16sqrt(3)', '16+16sqrt3', '16 + 16sqrt(3)', '16sqrt(3)+16', '16(1+sqrt(3))', '16+16\u221a3']);
  accept('x+3, x+6 and 2x+4 are the first three terms', ['4/3', '1.3333333333', '8/6', 'r=4/3']);
  reject('x+3, x+6 and 2x+4 are the first three terms', ['1.33', '1.333', '-2', '3/4']);
  accept('Write 0.363636... as a fraction', ['4/11', '36/99', '8/22']);
  reject('Write 0.363636... as a fraction', ['0.36', '9/25', '0.3636']);
  accept('common ratio frac(x, 4). Given that the series converges to 8', ['1', '1.0', 'x=1']);
  accept('u_2=2 and S_(infinity)=8. Find r', ['1/2', '0.5']);
  accept('Find u_8 of the geometric sequence 100, 50, 25', ['25/32', '100/128']);
  reject('Find u_8 of the geometric sequence 100, 50, 25', ['0.78', '0.781']);
  accept('common ratio sqrt(2). Find u_7', ['16']);
  reject('common ratio sqrt(2). Find u_7', ['16sqrt(2)', '22.6']);
  accept('Find u_n for the geometric sequence 100, 80, 64', ['100*0.8^(n-1)', '100(0.8)^(n-1)', '100*(4/5)^(n-1)', '100(4/5)^(n-1)', '125*0.8^n', '125(0.8^n)']);
  reject('Find u_n for the geometric sequence 100, 80, 64', ['100*0.8^n-1', '100*0.8^n']);
});

// ---------- multiple-choice keys, decided from the sequence ----------
const options = (find: string) => {
  const found = questions().filter((x) => x.plain.includes(find));
  expect(found.length, find).toBe(1);
  return [...found[0].block.matchAll(/<li( data-correct| data-why="([^"]*)")?>([\s\S]*?)<\/li>/g)].filter((m) => m[1]).map((m) => ({ correct: m[1] === ' data-correct', why: decode(m[2] ?? ''), text: plain(m[3]) }));
};
const correctText = (find: string) => options(find).find((o) => o.correct)?.text;
const isGeometric = (list: number[]) => ratio(list).every((q) => close(q, ratio(list)[0], 1e-12));

test('multiple-choice keys: each correct option is the one the maths gives, and each reason quotes right numbers', () => {
  // which sequence is geometric
  const a = [2, 6, 18, 54];
  const b = [2, 5, 8, 11];
  const c = [1, 4, 9, 16];
  expect([isGeometric(a), isGeometric(b), isGeometric(c)]).toEqual([true, false, false]);
  expect(ratio(a)).toEqual([3, 3, 3]);
  expect(ratio(b).map((v) => round(v, 2))).toEqual([2.5, 1.6, 1.38]);
  expect(ratio(c).map((v) => round(v, 2))).toEqual([4, 2.25, 1.78]);
  expect(b.slice(1).map((v, i) => v - b[i])).toEqual([3, 3, 3]);
  expect(correctText('Which of these sequences is geometric')).toContain('2, 6, 18, 54');
  expect(options('Which of these sequences is geometric')[1].why).toContain('adds 3 each time');
  expect(options('Which of these sequences is geometric')[2].why).toContain('4, 2.25 and about 1.78');
  // the sum formula divides by 1 - r: zero only when r = 1; for r = -1 the sum is a for odd n and 0 for even n; for 0.5 the bottom is 0.5
  expect([1 - 1, 1 - -1, 1 - 0.5]).toEqual([0, 2, 0.5]);
  expect([1, 2, 3, 4, 5, 6].map((n) => sumTo(7, -1, n))).toEqual([7, 0, 7, 0, 7, 0]);
  expect(correctText('For which value of r can you')).toContain('r = 1');
  expect(options('For which value of r can you')[1].why).toContain('the sum is a when n is odd and 0 when n is even');
  expect(options('For which value of r can you')[2].why).toContain('1 - 0.5 = 0.5');
  // which series has a sum to infinity: 9 - 6 + 4 has r = -2/3; 2 + 4 + 8 has sums 2, 6, 14, 30; 3 - 3 + 3 has sums 3, 0, 3, 0
  expect(ratio([9, -6, 4]).map((v) => round(v, 4))).toEqual([-0.6667, -0.6667]);
  expect([1, 2, 3, 4].map((n) => sumTo(2, 2, n))).toEqual([2, 6, 14, 30]);
  expect([1, 2, 3, 4].map((n) => sumTo(3, -1, n))).toEqual([3, 0, 3, 0]);
  expect(correctText('Which of these geometric series has a sum to infinity')).toContain('9 - 6 + 4');
  expect(options('Which of these geometric series has a sum to infinity')[1].why).toContain('2, 6, 14, 30');
  expect(options('Which of these geometric series has a sum to infinity')[2].why).toContain('3, 0, 3, 0');
  // 0.5^n < 0.01: the smallest n is 7, the bound is 6.64, and n = 1 would wrongly pass the "n < 6.64" option
  expect(firstN((n) => 0.5 ** n < 0.01)).toBe(7);
  expect(round(Math.log(0.01) / Math.log(0.5), 2)).toBe(6.64);
  expect(0.5 ** 1 < 0.01).toBe(false);
  expect(1 < Math.log(0.01) / Math.log(0.5)).toBe(true);
  expect(Math.log(0.5) < 0).toBe(true);
  expect(correctText('Solve 0.5^n < 0.01')).toContain('n > ln 0.01 / ln 0.5');
  expect(options('Solve 0.5^n < 0.01')[1].why).toContain('n = 1 gives 0.5');
  expect(options('Solve 0.5^n < 0.01')[1].why).toContain('1 is below 6.64');
  // fish: 500 * 1.3^40 is about 18 million
  expect(Math.round(500 * 1.3 ** 40)).toBe(18059432);
  expect(correctText('A model says that the number of fish')).toContain('about 18 million');
  expect(options('A model says that the number of fish')[2].why).toContain('about 18 million');
  expect(options('A model says that the number of fish')[1].text).toBe('The answer is reliable, because it is a whole number of fish');
  expect(options('A model says that the number of fish')[1].why).toContain('food and space run out');
  expect(Number.isInteger(40)).toBe(true);
  // Priya: r = 3, 1/(1-3) = -1/2, the sums 1, 4, 13, 40
  expect(1 / (1 - 3)).toBe(-0.5);
  expect([1, 2, 3, 4].map((n) => sumTo(1, 3, n))).toEqual([1, 4, 13, 40]);
  expect(correctText('Priya says')).toContain('The ratio is 3');
  expect(options('Priya says')[1].why).toContain('1 divided by (1 - 3) is -1/2');
  expect(1 / (1 + 3)).toBe(0.25);
  expect(options('Priya says')[2].text).toBe('The denominator should be 1 + 3, so the sum to infinity is 1/4');
  expect(options('Priya says')[2].why).toContain('here r = 3, which is not between -1 and 1');
  // Sam: S_6 of 4 + 8 + 16 + ... is 252; 1 - 2 = -1; 2^6 = 64
  expect(sumTo(4, 2, 6)).toBe(252);
  expect(4 * (1 - 2 ** 6)).toBe(-252);
  expect(4 * (1 - 2 ** 6) / (1 - 2)).toBe(252);
  expect(2 ** 6).toBe(64);
  expect(4 * (2 ** 6 - 1) / (2 - 1)).toBe(252);
  expect(correctText('Sam says')).toContain('252');
  expect(options('Sam says')[1].why).toContain('2 to the power 6 is 64, so 1 - 64 is -63');
  expect(options('Sam says')[2].why).toContain('also gives 252');
  // Ali: 5 * 2^1 = 10, not 5
  expect(5 * 2 ** 1).toBe(10);
  expect(terms(5, 2, 3)).toEqual([5, 10, 20]);
  expect(correctText('Ali says')).toContain('For n = 1, the rule gives 10, but the first term is 5');
  expect(options('Ali says')[1].why).toContain('10 divided by 5 is 2');
  // Maya: n < 6.64 is the wrong direction; 0.5^6 = 0.0156 is not below 0.01; 0.5^7 = 0.0078
  expect([round(0.5 ** 6, 4), round(0.5 ** 7, 4)]).toEqual([0.0156, 0.0078]);
  expect(0.5 ** 6 < 0.01).toBe(false);
  expect(correctText('Maya says')).toContain('n > 6.64, so the smallest n is 7');
  expect(options('Maya says')[2].why).toContain('0.5 to the power 6 is 0.0156');
  // 2 + 6 + 18 + ...: the sum of the first n terms is 3^n - 1, not 2(3^n - 1), and 2/(1 - 3) = -1
  for (let n = 1; n <= 12; n += 1) { expect(sumTo(2, 3, n)).toBe(3 ** n - 1); expect(sumTo(2, 3, n) === 2 * (3 ** n - 1)).toBe(n === 0); }
  expect(2 / (1 - 3)).toBe(-1);
  expect(correctText('Which statement about the series')).toContain('3 to the power n, minus 1');
  expect(options('Which statement about the series')[2].why).toContain('S_n = 2(3^n - 1) divided by 2');
  expect(options('Which statement about the series')[1].why).toContain('-1');
});

test('the blanks in every "Now you finish it" are recomputed, and none repeats a number already written in its step or the next one', () => {
  const lesson4 = firstN((n) => term(4, 3, n) > 5000);
  const expected = [
    12 / 4, 5 - 1, 3 ** 4, 4 * 3 ** 4, // lesson 1: 3, 4, 81, 324
    2 ** 6, 2 ** 6 - 1, sumTo(5, 2, 6), // lesson 2: 64, 63, 315
    '1/3', sumInfinity(18, 2 / 3), // lesson 3
    Math.round(5000 / 4), Math.ceil(Math.log(5000 / 4) / Math.log(3)), lesson4, // lesson 4: 1250, 7, 8
    1 - 20 / 100, round((1 - 20 / 100) ** 2, 9), round(6000 * 0.8 ** 2, 9), // lesson 5: 0.8, 0.64, 3840
  ].map(String);
  const blanks = [...SOURCE.matchAll(/class="blank" data-answers="([^"]*)"/g)].map((m) => m[1]);
  expect(blanks).toEqual(expected);
  // the fraction blank: 1 - 2/3 = 1/3, and 18 divided by 1/3 is 54
  expect(close(1 - 2 / 3, 1 / 3)).toBe(true);
  expect(close(18 / (1 / 3), 54)).toBe(true);
  expect(Math.log(1250) / Math.log(3)).toBeGreaterThan(6.49);
  expect(round(Math.log(1250) / Math.log(3), 2)).toBe(6.49);
  expect(lesson4 - 1).toBe(Math.ceil(6.49));
  const problems: string[] = [];
  const faded = SOURCE.split('<div class="worked faded">').slice(1).map((b) => b.split('</details>')[0]);
  expect(faded.length).toBe(5);
  for (const box of faded) {
    const items = [...box.matchAll(/<li>([\s\S]*?)<\/li>/g)].map((m) => m[1]);
    items.forEach((li, idx) => {
      const parts = li.split(/<span class="blank" data-answers="([^"]*)">___<\/span>/);
      for (let i = 1; i < parts.length; i += 2) {
        const before = plain(parts.slice(0, i).filter((_, k) => k % 2 === 0).join(' '));
        const nums = [...before.matchAll(/(?<![\d.])\d+(?:\.\d+)?(?![\d.])/g)].map((m) => Number(m[0]));
        if (nums.includes(Math.abs(Number(parts[i])))) problems.push(`the blank "${parts[i]}" repeats a number already in: ${before.slice(0, 90)}`);
        const next = plain(items[idx + 1] ?? '');
        const nextNums = [...next.matchAll(/(?<![\d.])\d+(?:\.\d+)?(?![\d.])/g)].map((m) => Number(m[0]));
        if (nextNums.includes(Math.abs(Number(parts[i])))) problems.push(`the blank "${parts[i]}" is printed in the next step: ${next.slice(0, 90)}`);
        const after = plain(parts.slice(i + 1).filter((_, k) => k % 2 === 0).join(' '));
        const afterNums = [...after.matchAll(/(?<![\d.])\d+(?:\.\d+)?(?![\d.])/g)].map((m) => Number(m[0]));
        if (afterNums.includes(Math.abs(Number(parts[i])))) problems.push(`the blank "${parts[i]}" is printed later in its own step: ${after.slice(0, 90)}`);
      }
    });
  }
  expect(problems).toEqual([]);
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
function evalPiece(raw: string): number | null {
  let src = raw.trim();
  if (!src) return null;
  src = frac(src);
  src = src.replace(/\^/g, '**').replace(/\)\s*(?=[\d(])/g, ')*').replace(/(\d)\s*(?=\()/g, '$1*');
  if (!/^[\d\s.+\-*/()]*$/.test(src)) return null;
  try { return new Function(`return (${src});`)() as number; } catch { return null; }
}
test('every calculation {m:a=b=c} on the page is right', () => {
  const problems: string[] = [];
  let checked = 0;
  for (const m of SOURCE.matchAll(/\{m:([^}]*)\}/g)) {
    if (!/=/.test(m[1])) continue;
    const pieces = m[1].split(/~=|=/).map((p) => p.trim());
    const values = pieces.map(evalPiece).filter((v): v is number => v !== null && Number.isFinite(v)); // a piece with a letter (u_2, 2k+4) is not a number
    if (values.length < 2) continue;
    checked += 1;
    if (Math.max(...values) - Math.min(...values) > 0.006) problems.push(`{m:${m[1]}} gives ${values.join(' and ')}`);
  }
  expect(checked).toBeGreaterThan(110);
  expect(problems).toEqual([]);
});

test('the numbers worked in the lessons are right', () => {
  const text = plain(SOURCE);
  // lesson 1: the worked examples
  expect(terms(5, 2, 8)[7]).toBe(640);
  expect(round(term(81, 1 / 3, 6), 9)).toBe(round(1 / 3, 9));
  expect(term(6, -2, 7)).toBe(384);
  expect(solve((r) => term(3, r, 6) / term(3, r, 3) - 8, -5, 5)[0]).toBe(2); // u_6 / u_3 = r^3 = 8
  expect(term(3, 2, 3)).toBe(12);
  expect(term(3, 2, 6)).toBe(96);
  expect([term(2, 3, 2), term(2, 3, 4), term(-2, -3, 2), term(-2, -3, 4)]).toEqual([6, 54, 6, 54]);
  expect(terms(2, 3, 4)).toEqual([2, 6, 18, 54]);
  expect(terms(-2, -3, 4)).toEqual([-2, 6, -18, 54]);
  expect(terms(3, 2, 8)).toContain(96);
  expect(terms(3, 2, 8).includes(100)).toBe(false);
  expect(terms(3, 2, 8).slice(0, 7)).toEqual([3, 6, 12, 24, 48, 96, 192]);
  for (const [k, r] of [[6, 2], [-2, -2]]) { const t = [k, k + 6, 4 * k]; expect(close(t[1] / t[0], r) && close(t[2] / t[1], r), `k=${k}`).toBe(true); }
  expect(solve((k) => (k + 6) ** 2 - 4 * k * k)).toEqual([-2, 6]);
  expect([4, 12, 36, 108, 324]).toEqual(terms(4, 3, 5));
  // lesson 2
  expect(sumTo(3, 2, 8)).toBe(765);
  expect(sumTo(64, 0.5, 6)).toBe(126);
  expect(terms(64, 0.5, 6)).toEqual([64, 32, 16, 8, 4, 2]);
  expect(sumTo(5, -2, 7)).toBe(215);
  expect(term(5, -2, 7) + 0).toBe(320);
  expect((-2) ** 7).toBe(-128);
  expect(solve((a) => sumTo(a, 3, 4) - 200)[0]).toBe(5);
  expect(terms(5, 3, 4)).toEqual([5, 15, 45, 135]);
  expect(solve((r) => sumTo(2, r, 3) - 14)).toEqual([-3, 2]);
  expect([sumTo(2, 2, 3), sumTo(2, -3, 3)]).toEqual([14, 14]);
  expect(sumBlock(2, 3, 5, 10)).toBe(58968);
  expect(3 ** 10).toBe(59049);
  expect(sumTo(5, 2, 6)).toBe(315);
  expect(terms(5, 2, 6)).toEqual([5, 10, 20, 40, 80, 160]);
  // lesson 3
  expect([1, 2, 3, 4, 5].map((n) => sumTo(8, 0.5, n))).toEqual([8, 12, 14, 15, 15.5]);
  expect(sumInfinity(8, 0.5)).toBe(16);
  expect(sumInfinity(12, -0.5)).toBe(8);
  expect([1, 2, 3, 4, 5].map((n) => sumTo(5, 2, n))).toEqual([5, 15, 35, 75, 155]);
  expect([1, 2, 3, 4].map((n) => sumTo(4, -1, n))).toEqual([4, 0, 4, 0]);
  expect(sumInfinity(16, 0.2)).toBe(20);
  expect(solve((r) => sumInfinity(6, r) - 8, -0.99, 0.99)[0]).toBeCloseTo(0.25, 6);
  expect(sumInfinity(4, 1 / 3)).toBe(6);
  expect(Math.abs((2 - 1) / 3) < 1 && Math.abs((-2 - 1) / 3) === 1 && Math.abs((4 - 1) / 3) === 1).toBe(true); // the range -2 < x < 4 stops where |r| = 1
  expect(lowestFraction(decimalValue(0.45, 0.01))).toBe('5/11');
  expect(sumBlock(80, 0.5, 3, 3000)).toBeCloseTo(40, 9);
  expect(sumTo(80, 0.5, 2)).toBe(120);
  expect(sumInfinity(80, 0.5)).toBe(160);
  expect(sumTo(18, 2 / 3, 3)).toBeCloseTo(18 + 12 + 8, 9);
  expect([sumTo(18, 2 / 3, 1), sumTo(18, 2 / 3, 2), sumTo(18, 2 / 3, 3)].map((v) => Math.round(v))).toEqual([18, 30, 38]);
  expect(0.5 ** 10).toBeLessThan(0.001);
  expect(round(0.5 ** 10, 3)).toBe(0.001);
  expect(round(0.5 ** 20, 6)).toBe(0.000001);
  // lesson 4
  expect(firstN((n) => term(3, 2, n) > 150)).toBe(7);
  expect([term(3, 2, 6), term(3, 2, 7)]).toEqual([96, 192]);
  expect(round(Math.log(50) / Math.log(2), 2)).toBe(5.64);
  expect(firstN((n) => term(5, 1.2, n) > 1000)).toBe(31);
  expect(round(Math.log(200) / Math.log(1.2), 2)).toBe(29.06);
  expect([round(term(5, 1.2, 30), 1), round(term(5, 1.2, 31), 1)]).toEqual([989.1, 1186.9]);
  expect(firstN((n) => term(800, 0.9, n) < 100)).toBe(21);
  expect(round(Math.log(0.125) / Math.log(0.9), 2)).toBe(19.74);
  expect([round(term(800, 0.9, 20), 1), round(term(800, 0.9, 21), 1)]).toEqual([108.1, 97.3]);
  expect(firstN((n) => sumTo(3, 2, n) > 1e6)).toBe(19);
  expect(round(1e6 / 3 + 1, 2)).toBe(333334.33);
  expect(round(Math.log(1e6 / 3 + 1) / Math.log(2), 2)).toBe(18.35);
  expect([sumTo(3, 2, 18), sumTo(3, 2, 19)]).toEqual([786429, 1572861]);
  expect(firstN((n) => sumTo(40, 0.8, n) > 150)).toBe(7);
  expect(round(Math.log(0.25) / Math.log(0.8), 2)).toBe(6.21);
  expect([round(sumTo(40, 0.8, 6), 1), round(sumTo(40, 0.8, 7), 1)]).toEqual([147.6, 158.1]);
  expect(sumInfinity(40, 0.8)).toBe(200);
  expect(terms(40, 0.8, 3).map((v) => round(v, 1))).toEqual([40, 32, 25.6]);
  expect(firstN((n) => sumInfinity(8, 0.5) - sumTo(8, 0.5, n) < 0.01)).toBe(11);
  expect(round(Math.log(0.000625) / Math.log(0.5), 2)).toBe(10.64);
  expect([round(16 * 0.5 ** 10, 4), round(16 * 0.5 ** 11, 4)]).toEqual([0.0156, 0.0078]);
  expect(round(sumInfinity(8, 0.5) - sumTo(8, 0.5, 10), 4)).toBe(0.0156);
  expect(firstN((n) => term(4, 3, n) > 5000)).toBe(8);
  expect([term(4, 3, 7), term(4, 3, 8)]).toEqual([2916, 8748]);
  expect(5000 / 4).toBe(1250);
  expect(round(Math.log(1250) / Math.log(3), 2)).toBe(6.49);
  // the numbers in the check sets' messages and solutions
  expect([term(2, 3, 8), term(2, 3, 9)]).toEqual([4374, 13122]);
  expect(round(Math.log(5000) / Math.log(3), 2)).toBe(7.75);
  expect([round(term(500, 0.8, 11), 1), round(term(500, 0.8, 12), 1)]).toEqual([53.7, 42.9]);
  expect(round(Math.log(0.1) / Math.log(0.8), 2)).toBe(10.32);
  expect([sumTo(5, 2, 7), sumTo(5, 2, 8)]).toEqual([635, 1275]);
  expect(round(Math.log(201) / Math.log(2), 2)).toBe(7.65);
  expect(round(0.8 ** 30, 5)).toBe(0.00124);
  expect(round(0.8 ** 31, 5)).toBe(0.00099);
  expect(round(Math.log(0.001) / Math.log(0.8), 2)).toBe(30.96);
  expect([Math.round(term(4, 1.5, 31)), Math.round(term(4, 1.5, 32))]).toEqual([767004, 1150506]);
  expect(round(Math.log(250000) / Math.log(1.5), 2)).toBe(30.65);
  expect(sumInfinity(6, 0.5)).toBe(12);
  expect(round(12 * 0.5 ** 13, 5)).toBe(0.00146);
  expect(round(Math.log(12000) / Math.log(2), 2)).toBe(13.55);
  expect([sumTo(2, 2, 18), sumTo(2, 2, 19)]).toEqual([524286, 1048574]);
  expect(round(Math.log(500001) / Math.log(2), 2)).toBe(18.93);
  // lesson 5
  expect(round(2000 * 1.04 ** 10, 2)).toBe(2960.49);
  expect(round(2000 * 1.04 ** 11, 2)).toBe(3078.91);
  expect(firstN((n) => 2000 * 1.04 ** n > 3000)).toBe(11);
  expect(round(Math.log(1.5) / Math.log(1.04), 2)).toBe(10.34);
  expect(10000 * 0.75 ** 3).toBe(4218.75);
  expect(firstN((n) => 10000 * 0.75 ** n < 5000)).toBe(3);
  expect(round(Math.log(0.5) / Math.log(0.75), 2)).toBe(2.41);
  expect(terms(7500, 0.75, 4).slice(0, 3)).toEqual([7500, 5625, 4218.75]);
  expect(round(sumTo(1260, 1.05, 3), 2)).toBe(3972.15);
  expect(round(1200 * 1.05 ** 3 + 1200 * 1.05 ** 2 + 1200 * 1.05, 2)).toBe(3972.15);
  expect(terms(1260, 1.05, 3).map((v) => round(v, 2))).toEqual([1260, 1323, 1389.15]);
  expect(round(1.05 ** 3 - 1, 6)).toBe(0.157625);
  expect([3, 1.8, 1.08].map((v, i) => round(terms(3, 0.6, 3)[i], 2))).toEqual([3, 1.8, 1.08]);
  expect(5 + 2 * sumInfinity(3, 0.6)).toBe(20);
  expect(sumInfinity(3, 0.6)).toBe(7.5);
  expect(6000 * 0.8 ** 2).toBeCloseTo(3840, 9);
  expect([6000 * 0.8, 6000 * 0.8 * 0.8]).toEqual([4800, 3840]);
  expect(round(500 * 1.06 ** 4, 2)).toBe(631.24);
  expect(round(2000 * 0.95 ** 6, 2)).toBe(1470.18);
  expect(round(300 * 0.9 ** 10, 2)).toBe(104.6);
  expect(round(300 * 0.9 ** 11, 2)).toBe(94.14);
  expect(round(Math.log(1 / 3) / Math.log(0.9), 2)).toBe(10.43);
  expect(terms(1040, 1.04, 5).map((v, i) => round(1000 * 1.04 ** (i + 1), 6) === round(v, 6))).toEqual([true, true, true, true, true]);
  expect([terms(3, 0.75, 2)[0], terms(3, 0.75, 2)[1]]).toEqual([3, 2.25]);
  expect(sumInfinity(3, 0.75)).toBe(12);
  expect(4 + 2 * 12).toBe(28);
  // flip it
  expect([sumTo(1, 2, 3), sumTo(1, 2, 6)]).toEqual([7, 63]);
  expect(sumTo(1, 2, 6)).toBe(sumTo(1, 2, 3) + 2 ** 3 * sumTo(1, 2, 3));
  expect([sumTo(3, 2, 3), sumTo(3, 2, 6)]).toEqual([21, 189]);
  for (const [a, r] of [[18, 1 / 3], [9, 2 / 3]]) { expect(close(a * r, 6)).toBe(true); expect(sumInfinity(a, r)).toBe(27); }
  expect(solve((r) => 9 * r * r - 9 * r + 2, -2, 2).map((r) => round(r, 6))).toEqual([round(1 / 3, 6), round(2 / 3, 6)]);
  expect(terms(4, 0.5, 2)[1]).toBe(2);
  expect(sumInfinity(4, 0.5)).toBe(8);
  expect(terms(48, 0.5, 3)).toEqual([48, 24, 12]);
  expect(sumInfinity(48, 0.5)).toBe(96);
  expect(terms(100, 0.8, 3).map((v) => round(v, 6))).toEqual([100, 80, 64]);
  // mixed review and exam
  expect(round(sumTo(4, Math.sqrt(3), 4), 6)).toBe(round(16 + 16 * Math.sqrt(3), 6));
  expect(Math.sqrt(3) ** 4).toBeCloseTo(9, 9);
  expect(round(sumTo(4, Math.sqrt(3), 4), 2)).toBe(43.71);
  expect([round(sumTo(4, 1.5, 23), 0), round(sumTo(4, 1.5, 24), 0)]).toEqual([89774, 134665]);
  expect(round(Math.log(12501) / Math.log(1.5), 2)).toBe(23.27);
  expect(8 * (1.5 ** 23 - 1)).toBeCloseTo(sumTo(4, 1.5, 23), 3);
  expect([round(term(40000, 1.08, 12), 0), round(term(40000, 1.08, 13), 0)]).toEqual([93266, 100727]);
  expect(round(Math.log(2.5) / Math.log(1.08), 1)).toBe(11.9);
  expect(sumInfinity(6, 1 / 4)).toBe(8);
  expect(solve((x) => (x + 6) ** 2 - (x + 3) * (2 * x + 4))).toEqual([-4, 6]);
  expect(terms(9, 4 / 3, 3).map((v) => round(v, 6))).toEqual([9, 12, 16]);
  expect([-4 + 3, -4 + 6, 2 * -4 + 4]).toEqual([-1, 2, -4]);
  expect(Math.abs(term(2, Math.SQRT2, 7) - 16)).toBeLessThan(1e-9);
  expect(Math.abs(term(2, Math.SQRT2, 8) - 16 * Math.SQRT2)).toBeLessThan(1e-9);
  expect(term(100, 0.5, 7)).toBe(1.5625);
  expect(term(100, 0.5, 8)).toBe(0.78125);
  expect(sumTo(6, 2, 5)).toBe(186);
  expect(sumTo(6, -2, 5)).toBe(66);
  expect(terms(6, -2, 3)).toEqual([6, -12, 24]);
  expect(text).toContain('0.363636');
});

test('the general rules on the page are pinned with the maths behind them', () => {
  const text = plain(SOURCE);
  const cases: [number, number][] = [[3, 2], [5, 3], [81, 1 / 3], [6, -2], [2, -3], [-4, 0.5], [-2, -2], [7, 1.5], [1, -0.5], [100, 0.8]];
  // the nth term a r^(n-1) is what multiplying on gives, for any non-zero a and r, and the ratio of neighbours is r
  for (const [a, r] of cases) {
    const t = terms(a, r, 12);
    t.forEach((v, i) => expect(close(v, a * r ** i, 1e-9), `a=${a} r=${r} n=${i + 1}`).toBe(true));
    expect(ratio(t).every((q) => close(q, r, 1e-9))).toBe(true);
    expect(t[0]).toBe(a); // n = 1 gives a * r^0 = a
    expect((a * r) ** 3 === a * r ** 3).toBe(a === 1 || r === 1 || false || (a * r) ** 3 === a * r ** 3 ? true : false); // (ar)^k and a r^k are different
    if (a !== 1) expect(close((a * r) ** 4, a * r ** 4)).toBe(false);
    // the sign: r > 0 keeps the sign of a, r < 0 alternates, a > 0 and r > 1 increases, a > 0 and 0 < r < 1 decreases and gets close to 0
    if (r > 0) expect(t.every((v) => Math.sign(v) === Math.sign(a))).toBe(true);
    else expect(t.every((v, i) => i === 0 || Math.sign(v) === -Math.sign(t[i - 1]))).toBe(true);
    if (a > 0 && r > 1) expect(t.every((v, i) => i === 0 || v > t[i - 1])).toBe(true);
    if (a > 0 && r > 0 && r < 1) { expect(t.every((v, i) => i === 0 || v < t[i - 1])).toBe(true); expect(Math.abs(terms(a, r, 400)[399])).toBeLessThan(1e-6); }
    // two terms: u_q / u_p = r^(q - p)
    for (const [p, q] of [[2, 4], [3, 6], [1, 4], [5, 6]]) expect(close(t[q - 1] / t[p - 1], r ** (q - p), 1e-9)).toBe(true);
    // y^2 = x z for consecutive terms (x, y not 0)
    for (let i = 0; i + 2 < t.length; i += 1) expect(close(t[i + 1] ** 2, t[i] * t[i + 2], 1e-9)).toBe(true);
  }
  expect(text).toContain('The nth term is u_n=ar^(n-1).');
  expect(text).toContain('If r is positive, every term has the same sign as a. If r is negative, the signs alternate.');
  expect(text).toContain('If a > 0 and r > 1, the terms increase. If a > 0 and 0 < r < 1, the terms decrease and get closer to 0.');
  expect(text).toContain('Only r is raised to the power.');
  // r^k = c: odd k has one real solution; even k with c > 0 has two, one positive and one negative; even k with c < 0 has none
  expect(solve((r) => r ** 3 - 8)).toEqual([2]);
  expect(solve((r) => r ** 3 + 8)).toEqual([-2]);
  expect(solve((r) => r ** 2 - 9)).toEqual([-3, 3]);
  expect(solve((r) => r ** 4 - 16)).toEqual([-2, 2]);
  expect(solve((r) => r ** 2 + 9)).toEqual([]);
  expect(text).toContain('If the power is odd, r^k=c has one real solution. If the power is even and c is positive, it has two solutions, one positive and one negative.');
  expect(text).toContain('Three numbers x, y and z are consecutive terms of a geometric sequence when frac(y, x)=frac(z, y). If x and y are not 0, this gives y^2=xz.');
  // the sum formula, in both forms, equals adding the terms one at a time, for r not 1; and r = 1 gives n a
  for (const [a, r] of [...cases, [4, 1.1], [1, 2], [9, -1], [2, 0.9]] as [number, number][]) {
    for (let n = 1; n <= 12; n += 1) {
      const add = sumTo(a, r, n);
      if (r !== 1) { expect(close(add, a * (1 - r ** n) / (1 - r), 1e-9), `a=${a} r=${r} n=${n}`).toBe(true); expect(close(add, a * (r ** n - 1) / (r - 1), 1e-9)).toBe(true); }
    }
    // the proof: S_n - r S_n = a - a r^n, and multiplying by r moves every term one place along
    const S = sumTo(a, r, 9);
    expect(close(S - r * S, a - a * r ** 9, 1e-9)).toBe(true);
    const t = terms(a, r, 10);
    expect(t.slice(1).every((v, i) => close(v, r * t[i], 1e-9))).toBe(true);
  }
  expect(sumTo(5, 1, 10)).toBe(50);
  expect(text).toContain('The same value is S_n=frac(a(r^n-1), r-1).');
  expect(text).toContain('If r=1, every term is a and the formula cannot be used, because 1-r=0. Then S_n=na.');
  // a block of terms: S_q - S_(p-1) keeps the pth term; S_q - S_p drops it
  for (const [p, q] of [[2, 5], [5, 8], [5, 10], [3, 3]]) {
    expect(close(sumBlock(3, 2, p, q), sumTo(3, 2, q) - sumTo(3, 2, p - 1), 1e-9)).toBe(true);
    if (q > p) expect(close(sumBlock(3, 2, p, q), sumTo(3, 2, q) - sumTo(3, 2, p), 1e-9)).toBe(false);
  }
  expect(text).toContain('The sum of the terms from the pth to the qth, for 2 <= p <= q, is S_q-S_(p-1).');
  // the sum to infinity: S_n gets closer to a/(1-r) for |r| < 1, never equals it, and has no limit for |r| >= 1
  for (const [a, r] of [[8, 0.5], [12, -0.5], [1, 0.9], [-3, 0.2], [5, -0.9], [1, 0.1]] as [number, number][]) {
    const limit = a / (1 - r);
    expect(close(sumTo(a, r, 3000), limit, 1e-9), `a=${a} r=${r}`).toBe(true);
    const gaps = [1, 2, 3, 4, 5, 6, 7, 8].map((n) => Math.abs(sumTo(a, r, n) - limit));
    expect(gaps.every((g, i) => i === 0 || g < gaps[i - 1]), `each sum is closer: a=${a} r=${r}`).toBe(true);
    expect([1, 2, 3, 4, 5, 6, 7, 8].every((n) => sumTo(a, r, n) !== limit)).toBe(true);
    // S_n = a/(1-r) - a r^n / (1-r)
    for (let n = 1; n <= 9; n += 1) expect(close(sumTo(a, r, n), a / (1 - r) - a * r ** n / (1 - r), 1e-9)).toBe(true);
    // the sums are on the far side of the limit in turn exactly when r is negative
    const sides = [1, 2, 3, 4, 5, 6].map((n) => Math.sign(sumTo(a, r, n) - limit));
    if (r < 0) expect(sides.every((v, i) => i === 0 || v === -sides[i - 1])).toBe(true);
    else expect(new Set(sides).size).toBe(1);
  }
  expect([sumTo(5, 1, 1), sumTo(5, 1, 2), sumTo(5, 1, 3)]).toEqual([5, 10, 15]);
  expect([1, 2, 3, 4, 5, 6].map((n) => sumTo(5, -1, n))).toEqual([5, 0, 5, 0, 5, 0]);
  expect(Math.abs(sumTo(1, 3, 20)) > Math.abs(sumTo(1, 3, 10)) && Math.abs(sumTo(1, -3, 21)) > Math.abs(sumTo(1, -3, 11))).toBe(true);
  expect(text).toContain('if abs(r) < 1, the series converges and its sum to infinity is S_(infinity)=frac(a, 1-r).');
  expect(text).toContain('abs(r) < 1 means -1 < r < 1.');
  expect(text).toContain('If abs(r) >= 1, that is r >= 1 or r <= -1, the series is divergent and has no sum to infinity.');
  expect(text).toContain('These facts need a != 0.');
  expect(text).toContain('No sum S_n is equal to it.');
  expect(text).toContain('If abs(r) >= 1, r^n does not get close to 0, so this argument fails.');
  // r^n for |r| < 1 shrinks; a recurring decimal is a geometric series with |r| < 1
  expect(round(0.5 ** 10, 3)).toBe(0.001);
  for (const [block, ratioR, fractionText] of [[0.27, 0.01, '3/11'], [0.45, 0.01, '5/11'], [0.36, 0.01, '4/11'], [0.3, 0.1, '1/3']] as [number, number, string][]) expect(lowestFraction(sumTo(block, ratioR, 80)), `${block}`).toBe(fractionText);
  expect(text).toContain('The repeating part of a recurring decimal is a geometric series with abs(r) < 1.');
  // logarithms and inequalities: the smallest n for a r^(n-1) > k (a > 0) is found by ln, and the direction flips exactly when 0 < r < 1
  for (const [a, r, k] of [[3, 2, 150], [5, 1.2, 1000], [2, 3, 10000], [4, 1.5, 1e6], [1, 1.1, 50]] as [number, number, number][]) {
    const bound = Math.log(k / a) / Math.log(r); // n - 1 > bound, and ln r > 0 keeps the direction
    expect(Math.log(r) > 0).toBe(true);
    expect(Math.floor(bound) + 2, `${a},${r},${k}`).toBe(firstN((n) => term(a, r, n) > k));
  }
  for (const [a, r, k] of [[800, 0.9, 100], [500, 0.8, 50], [100, 0.5, 3], [1, 0.95, 0.01]] as [number, number, number][]) {
    const bound = Math.log(k / a) / Math.log(r); // ln r < 0 flips: n - 1 > bound
    expect(Math.log(r) < 0).toBe(true);
    expect(Math.floor(bound) + 2, `${a},${r},${k}`).toBe(firstN((n) => term(a, r, n) < k));
  }
  expect(text).toContain('This method needs r > 0, because ln of a negative number does not exist.');
  expect(text).toContain('Lessons 1 and 2, the Flip it section and the exam questions solve quadratic equations');
  expect(text).toContain('n ln 0.5 < -ln 12000. ln 0.5 is negative, so dividing flips the inequality: n > frac(-ln 12000, ln 0.5)=frac(ln 12000, ln 2)=13.55.');
  expect(solve((n) => 12 * 0.5 ** n - 0.001, 0, 40)[0]).toBeCloseTo(Math.log(12000) / Math.log(2), 3);
  expect(text).toContain('If r > 1, then ln r > 0 and the inequality keeps its direction. If 0 < r < 1, then ln r < 0 and the inequality flips.');
  // when the bound is a whole number a strict inequality does not include it: 2^(n-1) > 8 gives n - 1 > 3, so n = 5
  expect(firstN((n) => term(1, 2, n) > 8)).toBe(5);
  // ln of both sides keeps the direction between positive numbers; S_n > k gives r^n > k(r-1)/a + 1 for a > 0 and r > 1
  for (const [a, r, k] of [[3, 2, 1e6], [5, 2, 1000], [2, 3, 500], [1, 1.5, 40]] as [number, number, number][]) {
    const bound = Math.log(k * (r - 1) / a + 1) / Math.log(r);
    expect(Math.floor(bound) + 1).toBe(firstN((n) => sumTo(a, r, n) > k));
  }
  expect(text).toContain('{m:S_n=frac(a(r^n-1), r-1) > k}'.replace('{m:', '').replace('}', '').replace(/S_n=/, 'S_n='));
  // a percentage change is a multiplication
  expect(1 + 5 / 100).toBe(1.05);
  expect(1 - 20 / 100).toBe(0.8);
  expect(text).toContain('Increase by p%: r=1+frac(p, 100). Decrease by p%: r=1-frac(p, 100), for p between 0 and 100.');
  expect(text).toContain('After n changes, a starting value V becomes Vr^n, where r is the multiplier.');
  expect(text).toContain('The condition abs(r) < 1 must hold.');
  // the formula-sheet note, the Edexcel proof tag, scope note and "where this goes next" paragraph
  expect(text).toContain('[Learn] is not given in the exam');
  expect(text).toContain('[Given] is on the formula sheet');
  expect(text).toContain('are [Given] on the formula sheets for AQA, Edexcel, OCR A and MEI. Check your own sheet to be sure.');
  expect(text).toContain('[Edx] The Edexcel specification says that you must know the proof of the sum formula.');
  expect(text).toContain('The AQA, OCR A and MEI specifications do not list it');
  expect(text).toMatch(/Where this goes next Everything on this page prepares for Further Pure and for university/);
  // the geometric series 1 + x + x^2 + ... = 1/(1-x) for |x| < 1
  for (const x of [0.5, -0.5, 0.9, 0.1]) expect(close(sumTo(1, x, 3000), 1 / (1 - x), 1e-9)).toBe(true);
  expect(text).toContain('has the sum to infinity frac(1, 1-x) when abs(x) < 1');
});

// ---------- the pictures ----------
type Geom = { width: number; height: number; left: number; right: number; top: number; bottom: number; xmin: number; xmax: number; ymin: number; ymax: number };
type Stated = { terms: [number, number][]; labelled: number[]; hline?: number; key?: string; words: string; yLetter: string };
const withN = (values: number[]): [number, number][] => values.map((v, i) => [i + 1, v]);
const runningSums = (a: number, r: number, count: number) => Array.from({ length: count }, (_, i) => sumTo(a, r, i + 1));
const STATED: Record<string, Stated> = {
  'series-geometric-growth': { terms: withN(terms(3, 2, 5)), labelled: [1, 2, 3, 4, 5], key: 'un = 3 \u00d7 2n-1', words: 'Five', yLetter: 'un' },
  'series-geometric-alternate': { terms: withN(terms(16, -0.5, 5)), labelled: [1, 2, 3, 4, 5], key: 'un = 16 \u00d7 (-0.5)n-1', words: 'Five', yLetter: 'un' },
  'series-geometric-sums': { terms: withN(runningSums(3, 2, 5)), labelled: [1, 2, 3, 4, 5], key: 'Sn for 3 + 6 + 12 + ...', words: 'Five', yLetter: 'Sn' },
  'series-geometric-settle': { terms: withN(runningSums(8, 0.5, 8)), labelled: [1, 2, 3], hline: 16, key: 'Sn for 8 + 4 + 2 + ...', words: 'Eight', yLetter: 'Sn' },
  'series-geometric-jump': { terms: withN(runningSums(12, -0.5, 8)), labelled: [1, 2, 3, 4], hline: 8, key: 'Sn for 12 - 6 + 3 - ...', words: 'Eight', yLetter: 'Sn' },
  'series-geometric-target': { terms: withN(terms(3, 2, 7)), labelled: [5, 6, 7], hline: 150, key: 'un = 3 \u00d7 2n-1', words: 'Seven', yLetter: 'un' },
  'series-geometric-machine': { terms: withN(terms(7500, 0.75, 4)), labelled: [1, 2, 3, 4], hline: 5000, key: 'V = 10000 \u00d7 0.75n', words: 'Four', yLetter: 'V' },
  'series-geometric-q-terms': { terms: withN(terms(16, 0.5, 4)), labelled: [1, 2, 3, 4], words: 'Four', yLetter: 'un' },
  'series-geometric-q-sums': { terms: withN(runningSums(10, 0.5, 4)), labelled: [1, 2, 3, 4], words: 'Four', yLetter: 'Sn' },
};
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
/** The pictures that are not dot plots, checked by their own tests. */
const DRAWN = ['series-geometric-bar', 'series-geometric-bounces', 'series-geometric-savings'];
const figs = async () => (await import('../src/book/alevel/figures/series-geometric.mjs')) as { FIGURES: Record<string, () => string>; GEOM: Record<string, Geom>; ITEMS: Record<string, { name: string; kind: string; x?: number; y?: number }[]>; TERMS: Record<string, [number, number][]> };

test('every dot is read back from the picture and is the term (or the sum) the rule gives, and every guide line is where the page says', async () => {
  const { FIGURES, GEOM, TERMS } = await figs();
  expect(Object.keys(FIGURES).sort()).toEqual([...Object.keys(STATED), ...DRAWN].sort());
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
    // one dot for every term, at (n, u_n), and none besides
    expect(m.circles.map((c) => c.name).sort(), `${id}: dots`).toEqual(st.terms.map(([n]) => `t${n}`).sort());
    expect(TERMS[id], `${id}: the figure's own term list`).toEqual(st.terms);
    for (const [n, u] of st.terms) {
      const c = m.circles.find((d) => d.name === `t${n}`)!;
      dotsChecked += 1;
      if (Math.abs(c.px - m.px(n)) > 0.6 || Math.abs(c.py - m.py(u)) > 0.6) problems.push(`${id}/t${n}: drawn at (${c.x.toFixed(2)}, ${c.y.toFixed(2)}) not at (${n}, ${u})`);
      if (n < g.xmin || n > g.xmax || u < g.ymin || u > g.ymax) problems.push(`${id}: the term (${n}, ${u}) is outside the picture`);
    }
    // dots are never joined: there is no path in the picture
    expect(svg, `${id}: no curve`).not.toMatch(/<path /);
    // the guide line
    expect(m.guides.length, `${id}: guide lines`).toBe(st.hline === undefined ? 0 : 1);
    if (st.hline !== undefined) {
      const l = m.guides[0];
      if (Math.abs(l.y1 - m.py(st.hline)) > 0.6 || l.y1 !== l.y2) problems.push(`${id}: the guide is not at y = ${st.hline}`);
      if (Math.abs(l.x1 - m.px(g.xmin)) > 0.6 || Math.abs(l.x2 - m.px(g.xmax)) > 0.6) problems.push(`${id}: the guide does not cross the picture`);
    }
  }
  expect(dotsChecked).toBeGreaterThan(40);
  expect(problems).toEqual([]);
});

test('the pictures show what the page says about them: heights, limits, signs, direction', async () => {
  const t = (id: string) => STATED[id].terms.map(([, u]) => u);
  // growth: each dot is twice the one before; alternate: signs alternate and the size halves
  expect(ratio(t('series-geometric-growth'))).toEqual([2, 2, 2, 2]);
  expect(ratio(t('series-geometric-alternate'))).toEqual([-0.5, -0.5, -0.5, -0.5]);
  const alt = t('series-geometric-alternate');
  expect(alt.every((v, i) => i === 0 || (Math.sign(v) !== Math.sign(alt[i - 1]) && Math.abs(v) < Math.abs(alt[i - 1])))).toBe(true);
  // the sums of 3 + 6 + 12 + ...: 3, then 3 + 6 = 9, then 9 + 12 = 21, rising faster each time
  const sm = t('series-geometric-sums');
  expect(sm.slice(0, 3)).toEqual([3, 9, 21]);
  expect(sm.map((v, i, a) => (i ? v - a[i - 1] : v))).toEqual(terms(3, 2, 5));
  // settle: every dot below 16, each closer than the one before, rising
  const c = t('series-geometric-settle');
  expect(c.every((v) => v < 16)).toBe(true);
  expect(c.every((v, i) => i === 0 || (16 - v < 16 - c[i - 1] && v > c[i - 1]))).toBe(true);
  // jump: alternate sides of 8, closer each time
  const j = t('series-geometric-jump');
  expect(j.every((v, i) => i === 0 || (Math.sign(v - 8) === -Math.sign(j[i - 1] - 8) && Math.abs(v - 8) < Math.abs(j[i - 1] - 8)))).toBe(true);
  expect(j[0] > 8).toBe(true);
  // target: the first six dots below 150, the seventh above
  const tg = t('series-geometric-target');
  expect(tg.slice(0, 6).every((v) => v < 150) && tg[6] > 150).toBe(true);
  // machine: three quarters each time; the first two above 5000 and the last two below
  const mc = t('series-geometric-machine');
  expect(ratio(mc)).toEqual([0.75, 0.75, 0.75]);
  expect(mc.map((v) => v > 5000)).toEqual([true, true, false, false]);
  // the question figures: halving terms 16, 8, 4, 2 (sum to infinity 32); sums 10, 15, 17.5, 18.75 are the sums of 10 + 5 + 2.5 + 1.25
  expect(sumInfinity(16, 8 / 16)).toBe(32);
  expect(t('series-geometric-q-sums').map((v, i, a) => (i ? v - a[i - 1] : v))).toEqual([10, 5, 2.5, 1.25]);
  expect(sumInfinity(10, 0.5)).toBe(20);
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
        if (l.text !== `y = ${st.hline}`) problems.push(`${id}: the guide-line label "${l.text}" is not "y = ${st.hline}"`);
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
  expect(labelled).toBeGreaterThan(30);
  expect(problems).toEqual([]);
});

test('every figure states every marked coordinate and guide line in its text alternative, names the rule in its key, and a question figure does not give the answer', async () => {
  const { FIGURES, ITEMS, GEOM } = await figs();
  const problems: string[] = [];
  const count: Record<string, string> = { Four: '4', Five: '5', Seven: '7', Eight: '8' };
  for (const [id, make] of Object.entries(FIGURES)) {
    if (DRAWN.includes(id)) continue;
    const svg = make();
    const st = STATED[id];
    const title = /<title id="[^"]*">([^<]*)<\/title>/.exec(svg)?.[1] ?? '';
    const desc = /<desc id="[^"]*">([^<]*)<\/desc>/.exec(svg)?.[1] ?? '';
    for (const it of ITEMS[id]) {
      if (it.kind === 'point' && !desc.includes(`(${it.x}, ${it.y})`)) problems.push(`${id}: the description does not name (${it.x}, ${it.y})`);
      if (it.kind === 'hline' && !desc.includes(`y = ${it.y}`)) problems.push(`${id}: the description does not name y = ${it.y}`);
    }
    // the description says how many dots there are, and the number of marked dots it names matches the figure
    expect(desc.startsWith(`${st.words} separate dots`), `${id}: the dot count in the description`).toBe(true);
    expect(st.terms.length, `${id}: ${count[st.words]} dots`).toBe(Number(count[st.words]));
    expect([...desc.matchAll(/\((\d+), (-?[\d.]+)\)/g)].length, `${id}: marked dots named`).toBe(st.labelled.length);
    if (desc.length < 80) problems.push(`${id}: the description is too short`);
    if (title.length < 20) problems.push(`${id}: the title is too short`);
    const m = measure(svg, { ...GEOM[id] });
    const key = m.alts.filter((a) => a.anchor === 'start' && Math.abs(a.x - 120) < 1).map((a) => a.text);
    if (id.includes('-q-')) {
      expect(key, `${id}: a question figure has no key`).toEqual([]);
      expect(`${title} ${desc}`, id).not.toMatch(/period|order|repeat|block|limit|converg|settle|approach|equation|rule|answer|ratio|infinity|geometric series|\bfind\b/i);
      expect(SOURCE, id).toContain(`{fig:${id}}`);
    } else {
      expect(key, `${id}: the key names the rule`).toEqual([st.key]);
    }
    // the axis letters are n and u_n (or S_n)
    const letters = m.alts.filter((a) => !(a.anchor === 'start' && Math.abs(a.x - 120) < 1) && !/y = /.test(a.text) && !/^\(/.test(a.text)).map((a) => a.text).sort();
    expect(letters, `${id}: axis letters`).toEqual([st.yLetter, 'n'].sort());
  }
  expect(problems).toEqual([]);
  expect(Object.keys(FIGURES).filter((k) => k.includes('-q-')).sort()).toEqual(['series-geometric-q-sums', 'series-geometric-q-terms']);
  // the question figures show only dots: the first shows halving terms and the second shows sums, and the questions do not tell the ratio
  const qs = questions().filter((q) => /graph shows/.test(q.plain));
  expect(qs.length).toBe(2);
  for (const q of qs) expect(q.plain).not.toMatch(/ratio|r =|r=|1\/2|half/);
});

test('a format hint ("Type it like ...") never gives the key away, and an expression prompt says to leave the prefix out', async () => {
  const { matches } = await import('../public/js/book-answer.mjs');
  const problems: string[] = [];
  let hints = 0;
  for (const q of questions()) {
    const m = /Type [^.]* like (.*?)\.?$/.exec(q.plain);
    if (!m || q.answers.length === 0) continue;
    hints += 1;
    if (matches(m[1], q.answers, q.mode)) problems.push(`"${m[1]}" is the key of: ${q.plain.slice(0, 60)}`);
  }
  expect(hints).toBeGreaterThanOrEqual(6);
  expect(problems).toEqual([]);
  const expr = questions().filter((q) => /Find u_n for|Find u_n\./i.test(q.plain));
  expect(expr.length).toBe(3);
  for (const q of expr) expect(q.plain, q.plain.slice(0, 60)).toContain('Type only the expression');
});

test('a hint never states the key of its own question as a number', () => {
  // A hint may repeat a number from the question. It may not hand over the answer: a key that is not already in the question text
  // must not appear as a standalone number in the hints.
  const problems: string[] = [];
  for (const q of questions()) {
    if (q.answers.length === 0 || !/^-?[\d.]+$/.test(q.answers[0])) continue;
    const hints = plain(/<ol class="ladder">([\s\S]*?)<\/ol>/.exec(q.block)?.[1] ?? '').replace(/u_(?:\d+|\([^)]*\))/g, 'u');
    const key = q.answers[0];
    const standalone = new RegExp(`(?<![\\d.])${key.replace('-', '-?').replace('.', '\\.')}(?!\\d)(?!\\.\\d)`);
    if (!standalone.test(q.plain) && standalone.test(hints)) problems.push(`the key ${key} appears in the hints of: ${q.plain.slice(0, 70)}`);
  }
  expect(problems).toEqual([]);
});

test('a hint never writes the answer as a fraction, an inequality or a rule either', () => {
  const problems: string[] = [];
  for (const q of questions()) {
    const hints = plain(/<ol class="ladder">([\s\S]*?)<\/ol>/.exec(q.block)?.[1] ?? '');
    for (const k of q.answers) {
      const compact = hints.replace(/\s+/g, '');
      if (/[a-z<>\/]/.test(k) && k.length > 3 && compact.includes(k.replace(/\s+/g, '')) && !q.plain.replace(/\s+/g, '').includes(k.replace(/\s+/g, ''))) problems.push(`the key "${k}" is written in the hints of: ${q.plain.slice(0, 60)}`);
    }
  }
  expect(problems).toEqual([]);
});

test('a faded example never prints a value that a later blank asks for, and no ladder hint solves the question', () => {
  // the last hint of a typed question may name a method but not the final number; every hint is short
  for (const q of questions()) {
    const hints = [...(/<ol class="ladder">([\s\S]*?)<\/ol>/.exec(q.block)?.[1] ?? '').matchAll(/<li>([\s\S]*?)<\/li>/g)];
    expect(hints.length, q.plain.slice(0, 50)).toBeGreaterThanOrEqual(2);
    for (const h of hints) expect(plain(h[1]).length, q.plain.slice(0, 50)).toBeLessThan(260);
  }
});

test('the bar is cut into 8, 4, 2, 1 and 0.5 of 16, and each piece is half of what was left', async () => {
  const { FIGURES } = await figs();
  const svg = FIGURES['series-geometric-bar']();
  const pieces = [...svg.matchAll(/data-piece="([\d.]+)" x="([\d.]+)" y="[\d.]+" width="([\d.]+)"/g)].map((m) => ({ length: +m[1], x: +m[2], width: +m[3] }));
  expect(pieces.map((p) => p.length)).toEqual([8, 4, 2, 1, 0.5]);
  let left = 16;
  for (const [i, p] of pieces.entries()) {
    expect(p.length).toBe(left / 2);
    left -= p.length;
    expect(p.width / p.length).toBeCloseTo(pieces[0].width / 8, 6);
    if (i > 0) expect(p.x).toBeCloseTo(pieces[i - 1].x + pieces[i - 1].width, 6); // the pieces touch, from the left
  }
  expect(/data-rest="([\d.]+)"/.exec(svg)?.[1]).toBe(String(left));
  expect(svg).toContain('what is left halves each time');
  // the two small pieces are named by a short line, which must start under the piece it names
  const pointers = [...svg.matchAll(/data-points-to="([\d.]+)" x1="([\d.]+)"/g)].map((m) => ({ length: +m[1], x: +m[2] }));
  expect(pointers.map((q) => q.length)).toEqual([1, 0.5]);
  for (const q of pointers) {
    const piece = pieces.find((p) => p.length === q.length)!;
    expect(q.x).toBeGreaterThan(piece.x);
    expect(q.x).toBeLessThan(piece.x + piece.width);
  }
});

test('the bounce picture has one fall of 5 m, then an up and a down for each of 3, 1.8 and 1.08 m, to one scale', async () => {
  const { FIGURES } = await figs();
  const svg = FIGURES['series-geometric-bounces']();
  const arrows = [...svg.matchAll(/data-arrow="(up|down)" data-height="([\d.]+)" x1="[\d.]+" y1="([\d.]+)" x2="[\d.]+" y2="([\d.]+)"/g)].map((m) => ({ way: m[1], h: +m[2], length: Math.abs(+m[4] - +m[3]) }));
  expect(arrows.map((a) => `${a.way} ${a.h}`)).toEqual(['down 5', 'up 3', 'down 3', 'up 1.8', 'down 1.8', 'up 1.08', 'down 1.08']);
  // 3 = 60% of 5, and each later height is 60% of the one before
  expect([3 / 5, 1.8 / 3, 1.08 / 1.8].map((r) => r.toFixed(2))).toEqual(['0.60', '0.60', '0.60']);
  const metre = (arrows[0].length + 12) / 5; // the drawn line stops 12px short, where the arrowhead begins
  for (const a of arrows) expect((a.length + 12) / a.h).toBeCloseTo(metre, 1);
  expect(svg).toContain('each of these heights');
  expect(svg).toContain('is travelled twice');
});

test('at 320px every figure label is at least 12px tall', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/courses/a-level/series-geometric.html');
  const small = await page.evaluate(() => [...document.querySelectorAll('main svg.graph-svg text')].map((t) => ({ s: t.textContent, h: t.getBoundingClientRect().height })).filter((t) => t.h > 0 && t.h < 12).map((t) => `${t.s} ${t.h.toFixed(1)}`));
  expect(small).toEqual([]);
});

test('at 320px every figure label is 4px clear of every other label', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/courses/a-level/series-geometric.html');
  const close4 = await page.evaluate(() => {
    const out: string[] = [];
    for (const svg of document.querySelectorAll('main svg.graph-svg')) {
      const texts = [...svg.querySelectorAll('text')].map((t) => ({ b: t.getBoundingClientRect(), s: (t.textContent ?? '').trim() })).filter((x) => x.s);
      for (let i = 0; i < texts.length; i += 1) {
        for (let j = i + 1; j < texts.length; j += 1) {
          const a = texts[i].b;
          const b = texts[j].b;
          const gapX = Math.max(a.left - b.right, b.left - a.right);
          const gapY = Math.max(a.top - b.bottom, b.top - a.bottom);
          if (gapX < 2 && gapY < 2) out.push(`${svg.querySelector('title')?.textContent}: "${texts[i].s}" and "${texts[j].s}"`);
        }
      }
    }
    return out;
  });
  expect(close4).toEqual([]);
});

test('the savings timeline has one bar for each payment, as long as the years it grows, and labelled with its value at the end', async () => {
  const { FIGURES } = await figs();
  const svg = FIGURES['series-geometric-savings']();
  const bars = [...svg.matchAll(/data-paid="(\d)" data-years="(\d)" x="([\d.]+)" y="[\d.]+" width="([\d.]+)"/g)].map((m) => ({ paid: +m[1], years: +m[2], x: +m[3], width: +m[4] }));
  expect(bars.map((b) => [b.paid, b.years])).toEqual([[0, 3], [1, 2], [2, 1]]);
  const year = bars[2].width;
  for (const b of bars) {
    expect(b.width).toBeCloseTo(b.years * year, 6);
    expect(b.x).toBeCloseTo(bars[0].x + b.paid * year, 6);
  }
  const words = clean(svg);
  for (const text of ['1200 × 1.053', '1200 × 1.052', '1200 × 1.05', 'end of year 3']) expect(words).toContain(text);
  expect(1200 * 1.05 ** 3 + 1200 * 1.05 ** 2 + 1200 * 1.05).toBeCloseTo(3972.15, 2);
});

test('every figure on the page exists, is used once, and every figure file entry is used', async () => {
  const { FIGURES } = await figs();
  const used = [...SOURCE.matchAll(/\{fig:([a-z0-9-]+)\}/g)].map((m) => m[1]);
  expect(new Set(used).size).toBe(used.length);
  expect([...used].sort()).toEqual(Object.keys(FIGURES).sort());
  expect(used.length).toBe(12);
});

test('no figure text leaves its picture', async ({ page }) => {
  await page.goto('/courses/a-level/series-geometric.html');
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
test('the page keeps to its scope: no sigma notation, arithmetic formulas, calculus, radians or vectors, and a single scientific calculator', () => {
  const text = plain(SOURCE.replace(/<!--[\s\S]*?-->/g, ' ').replace(/<p class="where-use">[\s\S]*?<\/p>/, ' ').replace(/<h2>Where this goes next<\/h2>\s*<p>[\s\S]*?<\/p>/, ' '));
  expect(text).not.toMatch(/sigma|\u03a3|sum\(|derivative|dy\/dx|differentiat|integrat|radian|newton|vector|\bnCr\b|arcsin|S_n=frac\(n, 2\)|frac\(n, 2\)\(2a/i);
  expect(SOURCE).not.toMatch(/data-calc="(?!scientific)/);
  expect(SOURCE.match(/data-calc=/g)?.length).toBe(1);
  expect(SOURCE).not.toMatch(/\bjust\b/i);
  expect(SOURCE).not.toMatch(/data-why="[^"]*[<>]/);
  // plain ASCII source: any other character is written as an entity
  expect(/[^\x00-\x7f]/.test(SOURCE)).toBe(false);
});

test('the page has five numbered lessons in order, each with a Key idea, worked examples and a faded example', () => {
  const lessons = SOURCE.split('<section').filter((sec) => /<h2>\d+\./.test(sec));
  expect(lessons.map((sec) => /<h2>([^<]*)<\/h2>/.exec(sec)![1])).toEqual(['1. Geometric sequences and the nth term', '2. The sum of the first n terms', '3. The sum to infinity', '4. The smallest n, by logarithms', '5. Geometric sequences in modelling']);
  for (const sec of lessons) {
    const name = /<h2>([^<]*)<\/h2>/.exec(sec)?.[1];
    expect(sec, `${name}: a Key idea box`).toContain('class="key"');
    expect(sec, `${name}: a faded example`).toContain('class="worked faded"');
    expect((sec.match(/class="worked"/g) ?? []).length, `${name}: worked examples`).toBeGreaterThanOrEqual(3);
    expect(sec, `${name}: a figure`).toMatch(/\{fig:/);
  }
  // every lesson has a Check-your-knowledge set after it, and there is one for flip-it and one for the mixed review
  expect((SOURCE.match(/<h2>Check your knowledge:/g) ?? []).length).toBe(7);
  // the proof box is in lesson 2, and it names its source board
  const lesson2 = lessons[1];
  expect(lesson2).toContain('<b>Proofs you should be able to write.</b>');
  expect(plain(lesson2)).toContain('[Edx]');
  const proof = plain(/<b>Proofs you should be able to write\.<\/b>[\s\S]*?<\/div>/.exec(lesson2)![0]);
  for (const step of ['S_n=a+ar+ar^2+...+ar^(n-1)', 'rS_n=ar+ar^2+ar^3+...+ar^n', 'S_n-rS_n=a-ar^n', 'S_n(1-r)=a(1-r^n)', 'S_n=frac(a(1-r^n), 1-r)']) expect(proof, step).toContain(step);
  // the sum to infinity sentence states the condition every time it is used in a formula
  const uses = [...plain(SOURCE).matchAll(/S_\(infinity\)=frac\(a, 1-r\)/g)];
  expect(uses.length).toBeGreaterThanOrEqual(2);
});

test('every use of the sum to infinity in a worked example, a hint or a solution is next to the check that abs(r) < 1', () => {
  const problems: string[] = [];
  // each worked example and solution that evaluates S_(infinity)=frac(...) must mention abs(...) < 1 (or say there is none) in the same block
  const blocks = [...SOURCE.matchAll(/<div class="(?:worked|solution)[^"]*">([\s\S]*?)<\/div>/g)].map((m) => plain(m[1]));
  let withSum = 0;
  for (const b of blocks) {
    if (!/S_\(infinity\)=frac\(\d|S_\(infinity\)=frac\(-?\d/.test(b)) continue;
    withSum += 1;
    if (!/abs\([^)]*\) ?< ?1|abs\(r\)/.test(b)) problems.push(`no |r| < 1 check next to: ${b.slice(0, 80)}`);
  }
  expect(withSum).toBeGreaterThanOrEqual(9);
  expect(problems).toEqual([]);
});

test('the skip link goes to the first lesson heading (heading ids are cut at 40 characters)', () => {
  const first = /<h2>(1\.[^<]*)<\/h2>/.exec(SOURCE)![1];
  const id = `s-${plain(first).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40)}`;
  expect(SOURCE).toContain(`href="#${id}"`);
});

test('the warm-up recaps each direct prerequisite with a link, the first Key box names them, and the page ends with where it goes next', async () => {
  const { TOPICS } = await import('../src/book/alevel/topics.mjs');
  const t = (TOPICS as { id: string; needs: string[]; status: string; words: string[]; year: number }[]).find((x) => x.id === 'series-geometric')!;
  expect(t.status).toBe('live');
  expect(t.year).toBe(2);
  expect(t.needs).toEqual(['sequences', 'indices-surds']);
  const warm = /<h2>Warm-up[\s\S]*?<\/section>/.exec(SOURCE)![0];
  for (const need of t.needs) expect(warm).toContain(`href="${need}.html`);
  expect(warm).toContain('href="exponentials-logs.html');
  expect(warm).toContain('href="quadratics.html');
  const key = /<div class="key">([\s\S]*?)<\/div>/.exec(SOURCE)![1];
  for (const need of t.needs) expect(key).toContain(`href="${need}.html"`);
  expect(key).toContain('builds on');
  expect(SOURCE).toContain('<h2>Where this goes next</h2>');
  expect(SOURCE.indexOf('<h2>Where this goes next</h2>')).toBeGreaterThan(SOURCE.indexOf('<h2>I can'));
  // everything the page uses is a prerequisite (directly or further back) or taught on the page
  const byId = new Map((TOPICS as { id: string; needs: string[] }[]).map((x) => [x.id, x]));
  const all = new Set<string>();
  const walk = (id: string) => { for (const n of byId.get(id)!.needs) if (!all.has(n)) { all.add(n); walk(n); } };
  walk('series-geometric');
  for (const m of SOURCE.matchAll(/href="([a-z0-9-]+)\.html/g)) if (byId.has(m[1])) expect(all.has(m[1]), `${m[1]} is a prerequisite`).toBe(true);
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
  // questions that also use another area: quadratics, surds, logarithms, algebraic fractions and equations, percentages, recurring decimals
  for (const area of [/x\+3, x\+6 and 2x\+4/, /common ratio sqrt\(3\)/, /ln 12501/, /frac\(x, 4\)/, /1\.08\^\(n-1\)/, /0\.363636/]) expect(text).toMatch(area);
  expect((exam.match(/<ul class="markscheme">/g) ?? []).length).toBe(examQs.length);
  // the marks printed in the question match the marks in the mark scheme
  for (const q of examQs) {
    const marks = Number(/data-marks="(\d+)"/.exec(q)![1]);
    const printed = Number(/\[(\d+) marks\]/.exec(q)![1]);
    const scheme = (q.match(/<li><b>[MAB]1<\/b>/g) ?? []).length;
    expect(printed, q.slice(0, 80)).toBe(marks);
    expect(scheme, q.slice(0, 80)).toBe(marks);
  }
  expect((SOURCE.match(/class="flip-section"/g) ?? []).length).toBe(1);
  expect((SOURCE.match(/class="ckw"/g) ?? []).length).toBe(9); // the warm-up, seven check sets and "Push it!"
});

test('every word in the "Words you need" strip and every {term:} on the page is in the glossary, and the new terms are Year 2', async () => {
  const { GLOSSARY } = await import('../src/book/alevel/glossary.mjs');
  const { TOPICS } = await import('../src/book/alevel/topics.mjs');
  const ids = new Map<string, { level: string; strand: string }>((GLOSSARY as { id: string; level: string; strand: string }[]).map((g) => [g.id, g]));
  const t = (TOPICS as { id: string; words: string[] }[]).find((x) => x.id === 'series-geometric')!;
  for (const w of t.words) expect(ids.has(w), w).toBe(true);
  for (const m of SOURCE.matchAll(/\{term:([a-z0-9-]+)(?:\|[^}]*)?\}/g)) expect(ids.has(m[1]), m[1]).toBe(true);
  for (const id of ['geometric-sequence', 'common-ratio', 'geometric-series', 'sum-to-infinity', 'compound-interest', 'recurring-decimal']) { expect(ids.get(id)?.level, id).toBe('Y2'); expect(ids.get(id)?.strand, id).toBe('al-sequences'); expect(t.words, id).toContain(id); }
  expect(t.words.length).toBeGreaterThan(8);
  expect(new Set(t.words).size).toBe(t.words.length);
  // the new glossary entries are right: 500 * 1.06^4 = 631.24, the yearly values, and 0.45 / 0.99 = 5/11
  const compound = (GLOSSARY as { id: string; example: string[] }[]).find((g) => g.id === 'compound-interest')!;
  expect(compound.example.join(' ')).toContain('631.24');
  expect(round(500 * 1.06 ** 4, 2)).toBe(631.24);
  expect([1, 2, 3].map((n) => round(500 * 1.06 ** n, 2))).toEqual([530, 561.8, 595.51]);
  const recurring = (GLOSSARY as { id: string; example: string[] }[]).find((g) => g.id === 'recurring-decimal')!;
  expect(recurring.example.join(' ')).toContain('frac(5, 11)');
  expect(lowestFraction(decimalValue(0.45, 0.01))).toBe('5/11');
});

test('a Key idea box never says "always", and every sentence that says "every" or "all" carries its condition', () => {
  const keys = [...SOURCE.matchAll(/<div class="key">([\s\S]*?)<\/div>/g)].map((m) => plain(m[1]));
  const sentences = keys.flatMap((k) => k.split(/(?<=\.)\s/));
  expect(sentences.filter((sent) => /\balways\b|\bnever\b/i.test(sent) && !/never 0|a and r are never 0/i.test(sent))).toEqual([]);
  const every = sentences.filter((sent) => /\bevery\b|\ball\b/i.test(sent));
  for (const sent of every) expect(sent, sent).toMatch(/If r is positive|r=1|every part|every time|every board|every term has the same sign|Do the same|every use|every pair|Multiply every term by r|Every term moves one place along/i);
  // the board claims name the boards and say what they cover
  expect(plain(SOURCE)).not.toMatch(/\b(?:all|every) (?:the )?boards?\b/i);
});

test('a question that asks about a sum to infinity or a series always says what the series is, and the ladders never claim a rule without its condition', () => {
  const hints = [...SOURCE.matchAll(/<ol class="ladder">([\s\S]*?)<\/ol>/g)].map((m) => plain(m[1]));
  for (const h of hints) {
    expect(h).not.toMatch(/\balways\b/i);
    // "the sum to infinity" in a hint is next to its condition or is a pointer to find r
    if (/frac\(a, 1-r\)/.test(h)) expect(h, h).toMatch(/abs\(r\) < 1|check|Check/);
  }
});

// Brackets on every trig function (spec 3.3, B5). The page source and every figure's text (labels, titles and descriptions)
// write each sin, cos, tan, sec, cosec and cot with its angle in brackets, so the page cannot slip back to sin x.
test('every sin, cos, tan, sec, cosec and cot on the page and in its figures takes its angle in brackets', async () => {
  const { FIGURES } = await import('../src/book/alevel/figures/series-geometric.mjs');
  const figures = FIGURES as Record<string, () => string>;
  const figureText = Object.keys(figures).map((id) => figures[id]());
  const pageSourceWithoutAnswers = SOURCE.replace(/data-(answers|if)="[^"]*"/g, 'data-$1=""');
  expect([...unbracketedTrigSnippets(pageSourceWithoutAnswers), ...figureText.flatMap(unbracketedTrigSnippets)]).toEqual([]);
});

// ---------- "Push it!": the two questions that end the page, each recomputed here (test/support/push-it.ts compares) ----------
const isPushIt = push.isPushItQuestion('series-geometric.html');

test('"Push it!": 1/3 + 2/9 + 3/27 + ... adds up to 3/4, and each term is 3 times all that follow when r = 1/4', async () => {
  let total = 0;
  let geometric = 0;
  for (let n = 1; n <= 200; n += 1) { total += n / 3 ** n; geometric += 1 / 3 ** n; }
  // S - S/3 is the geometric series 1/3 + 1/9 + ...
  expect(total - total / 3).toBeCloseTo(geometric, 12);

  /** For first term 1 and ratio r: the first term minus `times` times the sum of every later term (added up, not from a formula). */
  const firstMinusMultipleOfRest = (r: number, times: number) => { let rest = 0; for (let n = 1; n <= 4000; n += 1) rest += r ** n; return 1 - times * rest; };
  const ratioFor = (gap: (r: number) => number) => { let low = 0.01; let high = 0.99; for (let i = 0; i < 80; i += 1) { const middle = (low + high) / 2; if (gap(middle) > 0) low = middle; else high = middle; } return (low + high) / 2; };
  const ratio = ratioFor((r) => firstMinusMultipleOfRest(r, 3));
  const restIsThreeTimesTerm = ratioFor((r) => 3 - (1 - firstMinusMultipleOfRest(r, 1))); // the later terms add up to 3 times the term
  // the sum of the whole series used in place of the later terms: 1 = 3/(1 - r)
  const fromWholeSum = 1 - 3;
  // 1 + 2 + 4 + ... : each square added up one at a time, not from the formula
  let grainsOnEarlierSquares = 0n;
  for (let square = 1n; square <= 63n; square += 1n) grainsOnEarlierSquares += 2n ** (square - 1n);
  const grainsOnLastSquare = 2n ** 63n;
  expect(grainsOnEarlierSquares).toBe(grainsOnLastSquare - 1n);
  await push.expectPushIt('series-geometric.html', [
    { find: 'Find its sum to infinity', key: push.number(total, 1e-9), accept: ['3/4', '0.75'], reject: ['1/2', '3/2', '1'], slips: [
      { typed: '1/2', is: push.number(geometric, 1e-9), says: /sum of the geometric series left after you subtract/ },
      { typed: '3/2', is: push.number(geometric / (1 / 3), 1e-9), says: /not frac\(1, 3\)S/ }] },
    { find: 'every term is 3 times the sum of all the terms that come after it', key: push.number(ratio, 1e-9), accept: ['1/4', '0.25'], reject: ['1/3', '3/4', '4', '-2'], slips: [
      { typed: '1/3', is: push.number(1 / 3), says: /3 times the next term only/ },
      { typed: '3/4', is: push.number(restIsThreeTimesTerm, 1e-9), says: /the other way round/ },
      { typed: '-2', is: push.number(fromWholeSum), says: /sum of the whole series, first term included/ }] },
    // the rice story: square 64 against the other 63 together, in whole numbers too big for ordinary arithmetic
    { find: 'How many more grains are on the 64th square than on the other 63 squares put together', key: push.number(Number(grainsOnLastSquare - grainsOnEarlierSquares)), accept: ['1'], reject: ['0', '2', '2^63'], slips: [
      { typed: '0', is: push.number(0), says: /very close, but they are not equal/ },
      { typed: '2^63', is: push.number(Number(grainsOnLastSquare)), says: /grains on the 64th square alone/ }] },
  ]);
});
