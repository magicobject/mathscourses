import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test, expect } from './support/fixtures';
import * as push from './support/push-it';

// Checks for the Sequences and recurrence relations page that a general test cannot make:
//   - every typed key is RECOMPUTED here from the question's own numbers (a term by running the rule, a position by scanning, a limit by
//     iterating, a rule in n by solving for its constants, a sum by adding the terms), never retyped;
//   - every wrong-answer value is recomputed from the slip its message names, and the message is checked for that slip;
//   - every multiple-choice key is decided from the sequence, never from the option's wording;
//   - every blank in a "Now you finish it" box is recomputed;
//   - students' usual typings go through the real answer checker (public/js/book-answer.mjs);
//   - every figure is read back from its SVG: each dot is the term the rule gives, each marked dot's label says its own coordinates and is
//     nearest its own dot, each guide line is at the limit the page names, no labels touch, and a question figure does not give the answer;
//   - the general-rule sentences on the page are pinned with the maths behind them.
const ROOT = join(__dirname, '..');
const SOURCE = readFileSync(join(ROOT, 'src', 'pages', 'courses', 'a-level', 'sequences.html'), 'utf8');

const close = (a: number, b: number, tol = 1e-9) => Math.abs(a - b) <= tol * Math.max(1, Math.abs(b));
const typedList = (xs: number[]) => [...xs].sort((a, b) => a - b).map((v) => String(v + 0)).join(' or ');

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

// ---------- running a sequence ----------
/** The terms u_1 ... u_count of a recurrence: rule(u_n, n) gives u_(n+1). */
function run(first: number, rule: (u: number, n: number) => number, count: number): number[] {
  const out = [first];
  for (let n = 1; n < count; n += 1) out.push(rule(out[n - 1], n));
  return out;
}
const termOf = (first: number, rule: (u: number, n: number) => number, k: number) => run(first, rule, k)[k - 1];
/** The terms of a position-to-term rule u_n = fn(n), for n = 1 ... count. */
const positions = (fn: (n: number) => number, count: number) => Array.from({ length: count }, (_, i) => fn(i + 1));
/** The limit of a recurrence by iterating 400 times from the first term (only meaningful when the sequence converges). */
const limitOf = (first: number, rule: (u: number, n: number) => number) => Math.round(termOf(first, rule, 400) * 1e6) / 1e6;
/** The smallest period k with u_(n+k) = u_n for every n up to the length, or 0 when there is none. */
const orderOf = (terms: number[]) => { for (let k = 1; k <= terms.length / 2; k += 1) if (terms.every((v, i) => i + k >= terms.length || close(terms[i + k], v, 1e-9))) return k; return 0; };
/** The term of a periodic sequence with the given block: u_N from the remainder, by the rule on the page. */
const byBlock = (block: number[], N: number) => block[(N - 1) % block.length];
const gcd = (a: number, b: number): number => (b === 0 ? Math.abs(a) : gcd(b, a % b));
/** u_(n+1) = 1/(1 - u_n) in exact fractions [top, bottom], so that 99 steps cannot drift. */
const stepRecip = ([p, q]: [number, number]): [number, number] => [q, q - p];
function recipTerms(first: [number, number], count: number): [number, number][] {
  const out = [first];
  for (let n = 1; n < count; n += 1) out.push(stepRecip(out[n - 1]));
  return out;
}
const asFraction = ([p, q]: [number, number]) => { const g = gcd(p, q); const s = q < 0 ? -1 : 1; return q / g * s === 1 ? String((p / g) * s) : `${(p / g) * s}/${(q / g) * s}`; };

// ---------- reading the page's questions ----------
const ENTITIES: Record<string, string> = {
  lt: '<', gt: '>', amp: '&', quot: '"', minus: '-', ldquo: '"', rdquo: '"', rsquo: "'", nbsp: ' ', times: '*', sup2: '\u00b2', sup3: '\u00b3', sup1: '\u00b9', hellip: '...', middot: '.',
  le: '\u2264', ge: '\u2265', ne: '\u2260', radic: '\u221a', pi: '\u03c0', plusmn: '+-', pound: '\u00a3', deg: '\u00b0',
};
const decode = (t: string) => t.replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n))).replace(/&([a-z0-9]+);/gi, (m, n) => ENTITIES[n] ?? m);
const plain = (h: string) => decode(h.replace(/\{m:([^}]*)\}/g, (_m, a: string) => `{m:${a.replace(/</g, '&lt;')}}`).replace(/<[^>]+>/g, '').replace(/\{term:[^|}]*\|([^}]*)\}/g, '$1').replace(/\{term:([^}]*)\}/g, '$1').replace(/\{m:/g, '').replace(/\}/g, '')).replace(/\s+/g, ' ').trim();

/** A typed answer as a function of one variable: an expression such as 3n+1, 2n+3 or (n+1)^2. */
function algv(t: string, v = 'n'): (x: number) => number {
  let s = decode(t).replace(/\s+/g, '').replace(/\u2212/g, '-').replace(/^[a-z]{1,2}(?:\(n\))?=/, '');
  s = s.replace(new RegExp(v, 'g'), 'x');
  s = s.replace(/(\([^()]*\)|[\d.]+|x)\^(\d+)/g, 'Math.pow($1,$2)').replace(/(\d|\))(?=[xM(])/g, '$1*').replace(/x(?=[xM(\d])/g, 'x*');
  return new Function('x', `return (${s});`) as (x: number) => number;
}
const SAMPLES = [-3.7, -1.3, 0.7, 1.9, 4.3, 6.1];
const numbersIn = (t: string) => t.replace(/\band\b|\bor\b|[(),]/g, ' ').trim().split(/\s+/).filter(Boolean).map((p) => { const m = /^(-?[\d.]+)\/([\d.]+)$/.exec(p); return m ? Number(m[1]) / Number(m[2]) : Number(p); });
/** Whether two typed numbers, lists ("-2 or 5") or pairs ("2,1") have the same value. */
function sameValue(x: string, y: string, tol = 1e-9): boolean {
  const lists = [x, y].map((t) => /\bor\b/.test(t));
  if (lists[0] !== lists[1]) return false;
  const a = numbersIn(x);
  const b = numbersIn(y);
  if (lists[0]) { a.sort((p, q) => p - q); b.sort((p, q) => p - q); }
  return a.length === b.length && a.every((v, i) => close(v, b[i], tol));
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
type Slip = { value: string; says: RegExp; fn?: (x: number) => number };
type Check = { find: string; ref: string; truth: (typed: string) => boolean; same: (a: string, b: string) => boolean; slips?: Slip[]; fnSame?: (typed: string, fn: (x: number) => number) => boolean };
const val = (find: string, ref: string, slips: Slip[] = []): Check => ({ find, ref, slips, truth: (t) => sameValue(t, ref), same: (a, b) => sameValue(a, b) });
const alg = (find: string, ref: string, fn: (x: number) => number, slips: Slip[] = []): Check => ({
  find, ref, slips,
  truth: (t) => SAMPLES.every((s) => close(algv(t)(s), fn(s), 1e-7)),
  same: (a, b) => SAMPLES.every((s) => close(algv(a)(s), algv(b)(s), 1e-7)),
  fnSame: (t, g) => SAMPLES.every((s) => close(algv(t)(s), g(s), 1e-7)),
});
const s = String;

// the sequences the questions name, written here from the questions' own numbers
const fWarm = (x: number) => 3 * x - 2;
const fDouble1 = (x: number) => 2 * x + 1;
const tri = (n: number) => n * n + 3 * n;
const alt = (n: number) => (-1) ** n * (2 * n - 1);
const cycle3 = [4, 1, -2]; // read from the question figure in its own test
const cyc352 = [3, -1, 2];
const recip3 = recipTerms([3, 1], 6);
const recip2 = recipTerms([2, 1], 6);
const LIMIT_Q = [10, 7, 5.5, 4.75];
const cLimit = LIMIT_Q[1] - 0.5 * LIMIT_Q[0];
// a, b from u_3 = 10 and u_6 = 19 in u_n = an + b
const aRule = (19 - 10) / (6 - 3);
const bRule = 10 - aRule * 3;
// a, b from the terms 3, 7, 15, 31 in u_(n+1) = a u_n + b, found by search over small whole numbers
const abPair = (() => { const t = [3, 7, 15, 31]; for (let a = -9; a <= 9; a += 1) for (let b = -9; b <= 9; b += 1) if (t.slice(1).every((v, i) => a * t[i] + b === v)) return [a, b]; throw new Error('no a, b'); })();
const kExam = (11 - 5) / 2; // 2k + 5 = 11
const firstNegative = (first: number, rule: (u: number) => number) => run(first, rule, 60).findIndex((v) => v < 0) + 1;
const firstAbove = (first: number, rule: (u: number) => number, target: number) => run(first, rule, 200).findIndex((v) => v > target) + 1;
const firstN = (fn: (n: number) => boolean) => { for (let n = 1; n < 1000; n += 1) if (fn(n)) return n; return -1; };

const CHECKS: Check[] = [
  // ----- warm-up and recap -----
  val('Work out f(4)', s(fWarm(4)), [{ value: s(3 * (4 - 2)), says: /3\(4-2\)/ }, { value: s(3 * 4 + 2), says: /added 2/ }]),
  val('Work out ff(2)', s(fDouble1(fDouble1(2))), [{ value: s(fDouble1(2)), says: /That is f\(2\)/ }, { value: s(2 * fDouble1(2)), says: /did not add 1 the second time/ }]),
  val('Solve 3n-2=40', s(solve((n) => 3 * n - 2 - 40)[0]), [{ value: s(40 + 2), says: /did not divide by 3/ }]),
  val('Work out 2^5', s(2 ** 5), [{ value: s(2 * 5), says: /worked out 2\*5/ }]),
  val('goes up by 5%', s(Math.round(200 * 1.05 * 100) / 100), [{ value: s(200 + 5), says: /added 5 pounds/ }]),
  val('Solve n^2-3n-10=0', typedList(solve((n) => n * n - 3 * n - 10)), [{ value: typedList(solve((n) => n * n - 3 * n - 10).map((r) => -r)), says: /opposite sign to the number in its bracket/ }]),
  // ----- 1. position-to-term rules -----
  val('u_n=5n-3. Find u_8', s(5 * 8 - 3), [{ value: s(5 * (8 - 3)), says: /5\(8-3\)/ }, { value: s(5 * 8 + 3), says: /added 3/ }]),
  val('u_n=n^2-2n+3. Find u_6', s(6 * 6 - 2 * 6 + 3), [{ value: s(6 * 6 - 2 * 6 - 3), says: /subtracted 3/ }]),
  val('u_n=3n+4. The term 40', s(solve((n) => 3 * n + 4 - 40)[0]), [{ value: s(3 * solve((n) => 3 * n + 4 - 40)[0]), says: /value of 3n/ }]),
  val('u_n=n^2+3n. The term 54', s(solve((n) => tri(n) - 54).filter((n) => n > 0)[0]), [{ value: s(solve((n) => tri(n) - 54).filter((n) => n < 0)[0]), says: /other root/ }]),
  alg('Given that u_3=10 and u_6=19', '3n+1', (n) => aRule * n + bRule, [{ value: '3n', fn: (n) => aRule * n, says: /left out q/ }, { value: '3n-1', fn: (n) => aRule * n + (aRule * 3 - 10), says: /subtracted the wrong way round/ }]),
  val('u_n=(-1)^n(2n-1). Find u_5', s(alt(5)), [{ value: s(-alt(5)), says: /took \(-1\)\^5 as 1/ }]),
  // ----- 2. term-to-term rules -----
  val('u_(n+1)=3u_n-2 with u_1=4. Find u_3', s(termOf(4, (u) => 3 * u - 2, 3)), [{ value: s(termOf(4, (u) => 3 * u - 2, 2)), says: /That is u_2/ }, { value: s(termOf(4, (u) => 3 * (u - 2), 3)), says: /subtracted 2 before multiplying/ }]),
  val('u_(n+1)=u_n^2-1 with u_1=2. Find u_3', s(termOf(2, (u) => u * u - 1, 3)), [{ value: s(termOf(2, (u) => u * u - 1, 2)), says: /That is u_2/ }, { value: s(2 * termOf(2, (u) => u * u - 1, 2) - 1), says: /doubled 3/ }]),
  val('u_(n+1)=u_n+n with u_1=5. Find u_4', s(termOf(5, (u, n) => u + n, 4)), [{ value: s(termOf(5, (u, n) => u + n, 3) + 4), says: /added 4 to u_3/ }, { value: s(termOf(5, (u, n) => u + n + 1, 4)), says: /added the position of the new term/ }]),
  val('u_(n+1)=ku_n+1 with u_1=3', s(solve((k) => 3 * k + 1 - 13)[0]), [{ value: s(3 * solve((k) => 3 * k + 1 - 13)[0]), says: /value of 3k/ }]),
  val('Given that u_3=26', s((((26 - 2) / 3) - 2) / 3), [{ value: s((26 - 2) / 3), says: /That is u_2/ }, { value: s(3 * 26 + 2), says: /rule forwards/ }]),
  val('u_(n+1)=u_n^2-7', s(-Math.sqrt(29 + 7)), [{ value: s(Math.sqrt(29 + 7)), says: /u_1<0/ }, { value: s(29 + 7), says: /That is u_1\^2/ }]),
  val('A sequence has u_1=5 and u_(n+1)=f(u_n)', s(termOf(5, (u) => 2 * u - 3, 4)), [{ value: s(termOf(5, (u) => 2 * u - 3, 3)), says: /That is u_3/ }]),
  // ----- 3. increasing, decreasing, periodic -----
  alg('Simplify u_(n+1)-u_n', '2n+3', (n) => (n + 1) ** 2 + 2 * (n + 1) - n * n - 2 * n, [{ value: '3', fn: (n) => (n * n + 1) + 2 * (n + 1) - n * n - 2 * n, says: /\(n\+1\)\^2 as n\^2\+1/ }, { value: '2n+1', fn: (n) => (n + 1) ** 2 + 2 * n - n * n - 2 * n, says: /did not change the 2n/ }]),
  val('Find u_40', s(byBlock(cycle3, 40)), [{ value: s(cycle3[1]), says: /That is u_2/ }, { value: s(cycle3[2]), says: /That is u_3/ }]),
  val('Find u_99', asFraction(recip3[(99 - 1) % 3]), [{ value: s(recip3[0][0]), says: /remainder is 0/ }, { value: '-1/2', says: /That is u_2, not the term asked for/ }]),
  val('Find the sum of the first 30 terms', s(positions((n) => byBlock(cyc352, n), 30).reduce((a, b) => a + b, 0)), [{ value: s(cyc352.reduce((a, b) => a + b, 0)), says: /sum of one block/ }]),
  val('Find the smallest value of n for which u_(n+1) > u_n', s(firstN((n) => (n + 1) ** 2 - 8 * (n + 1) > n * n - 8 * n)), [{ value: s(3), says: /rounded 3\.5 down/ }]),
  // ----- 4. convergent and divergent -----
  val('u_n=5+frac(2, n). Find the limit', s(Math.round((5 + 2 / 1e8) * 1e4) / 1e4), [{ value: s(5 + 2 / 1), says: /That is u_1/ }]),
  val('u_(n+1)=0.5u_n+4. Given that it is convergent', s(limitOf(0, (u) => 0.5 * u + 4)), [{ value: s(4), says: /value of 0\.5L/ }]),
  val('u_n=frac(6n-1, 2n+3). Find the limit', s(Math.round(((6 * 1e8 - 1) / (2 * 1e8 + 3)) * 1e4) / 1e4), [{ value: s(6), says: /only the numerator, 6n/ }]),
  val('u_(n+1)=sqrt(2u_n+3)', s(limitOf(1, (u) => Math.sqrt(2 * u + 3))), [{ value: s(-1), says: /every term after u_1 is a square root/ }]),
  val('u_1=4 and u_(n+1)=2u_n-3', s(firstAbove(4, (u) => 2 * u - 3, 100)), [{ value: s(7), says: /seventh term is 67/ }, { value: s(termOf(4, (u) => 2 * u - 3, firstAbove(4, (u) => 2 * u - 3, 100))), says: /131 is the term/ }]),
  val('[Extra] A sequence has u_(n+1)=-0.5u_n+6', s(limitOf(0, (u) => -0.5 * u + 6)), [{ value: s(12), says: /without changing its sign/ }]),
  val('The graph shows the first four terms of a sequence with', s(limitOf(LIMIT_Q[0], (u) => 0.5 * u + cLimit)), [{ value: s(cLimit), says: /value of c/ }]),
  // ----- 5. modelling -----
  val('Find u_3 in pounds', s(Math.round(termOf(500, (u) => 1.04 * u, 3) * 100) / 100), [{ value: s(500 + 2 * 0.04 * 500), says: /twice/ }]),
  val('u_1=400. Find u_3', s(termOf(400, (u) => 0.9 * u + 50, 3)), [{ value: s(termOf(400, (u) => 0.9 * (u + 50), 3)), says: /added 50 before multiplying by 0\.9/ }]),
  val('u_(n+1)=0.75u_n+30. Given that the terms settle', s(limitOf(0, (u) => 0.75 * u + 30)), [{ value: s(30 / 0.75), says: /divided 30 by 0\.75/ }]),
  val('Find the first week in which the pay is more than', s(firstN((n) => 45 + 5 * n > 120)), [{ value: s(firstN((n) => 45 + 5 * n >= 120)), says: /exactly \u00a3120/ }]),
  val('The second fish farm', s(firstNegative(150, (u) => 1.2 * u - 40)), [{ value: s(firstNegative(150, (u) => 1.2 * u - 40) - 1), says: /8th term is about 20\.8/ }]),
  // ----- flip it -----
  alg('begins 4, 9, 14, 19', '5n-1', (n) => 4 + 5 * (n - 1), [{ value: '5n+4', fn: (n) => 5 * n + 4, says: /first term in as the constant/ }, { value: '5n', fn: (n) => 5 * n, says: /left out the constant/ }]),
  val('begins 3, 7, 15, 31', `${abPair[0]},${abPair[1]}`, [{ value: `${abPair[1]},${abPair[0]}`, says: /swapped a and b/ }]),
  alg('u_(n+1)=u_n+6 with u_1=2. Find u_n', '6n-4', (n) => 2 + 6 * (n - 1), [{ value: '6n+2', fn: (n) => 6 * n + 2, says: /first term in as the constant/ }]),
  val('u_n=4n+3. It can also be written', `${4 * 1 + 3},${(4 * 2 + 3) - (4 * 1 + 3)}`, [{ value: `${(4 * 2 + 3) - (4 * 1 + 3)},${4 * 1 + 3}`, says: /swapped the two numbers/ }]),
  // ----- mixed review -----
  val('u_n=3*2^n', s(3 * 2 ** 5), [{ value: s((3 * 2) ** 5), says: /raised 6 to the power 5/ }]),
  val('u_n=n^2-10n+30. Find the smallest term', s(Math.min(...Array.from({ length: 4001 }, (_, i) => { const n = -20 + i * 0.01; return n * n - 10 * n + 30; }).map((v) => Math.round(v * 1e6) / 1e6))), [{ value: s(25 + 30), says: /added 25 instead of subtracting it/ }]),
  val('A sequence has u_1=2 and u_(n+1)=f(u_n)', s(termOf(2, (u) => u * u - 3, 3)), [{ value: s(termOf(2, (u) => u * u - 3, 2)), says: /That is u_2/ }]),
  val('u_n=3n^2-100. Find the smallest value of n', s(firstN((n) => 3 * n * n - 100 > 0)), [{ value: s(5), says: /5\.77/ }]),
  val('u_n=(-1)^nn. Find the sum of the first 10 terms', s(positions((n) => (-1) ** n * n, 10).reduce((a, b) => a + b, 0)), [{ value: s(positions((n) => n, 10).reduce((a, b) => a + b, 0)), says: /ignored the signs/ }]),
  // ----- exam style -----
  val('and u_(n+1)=ku_n+5', s(kExam * 11 + 5), [{ value: s(11 + 5), says: /added only 5 to u_2/ }, { value: s(kExam * 11), says: /did not add 5/ }]),
  val('Find the sum of the first 100 terms', s(positions((n) => recip2[(n - 1) % 3][0] / recip2[(n - 1) % 3][1], 100).reduce((a, b) => a + b, 0)), [{ value: s(33 * 1.5), says: /left out the extra term/ }, { value: s(100 * 1.5), says: /multiplied the sum of one block by 100/ }]),
  val('u_n=5*3^n. Find the smallest value of n', s(firstN((n) => 5 * 3 ** n > 10000)), [{ value: s(6), says: /rounded 6\.92 down/ }]),
  val('u_n=2sin(90n deg)+1. Find u_101', s(Math.round(2 * Math.sin((90 * 101 * Math.PI) / 180) + 1)), [{ value: s(Math.round(2 * Math.sin((90 * 102 * Math.PI) / 180) + 1)), says: /That is u_2 and u_4/ }]),
  val('u_(n+1)=sqrt(2u_n+8)', s(limitOf(1, (u) => Math.sqrt(2 * u + 8))), [{ value: s(-2), says: /every term after u_1 is a square root/ }]),
  val('Given that u_2=95, find the limit', s(limitOf(100, (u) => 0.9 * u + (95 - 0.9 * 100))), [{ value: s(95 - 0.9 * 100), says: /value of k/ }]),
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
  expect(CHECKS.length).toBe(51);
  expect(qs.length).toBe(64); // 62 and the two "Push it!" questions
  expect(qs.filter((q) => q.type === 'mc').length).toBe(11);
  expect(problems).toEqual([]);
});

test('students\' usual typings go through the real answer checker', async () => {
  const { matches } = await import('../public/js/book-answer.mjs');
  const qs = questions();
  const q = (find: string) => { const f = qs.filter((x) => x.plain.includes(find)); expect(f.length, find).toBe(1); return f[0]; };
  const accept = (find: string, typings: string[]) => { const x = q(find); for (const t of typings) expect(matches(t, x.answers, x.mode), `"${t}" for ${find}`).toBe(true); };
  const reject = (find: string, typings: string[]) => { const x = q(find); for (const t of typings) expect(matches(t, x.answers, x.mode), `"${t}" for ${find}`).toBe(false); };
  accept('Work out f(4)', ['10', '10.0', ' 10 ']);
  reject('Work out f(4)', ['6', '14', '12']);
  accept('Solve n^2-3n-10=0', ['-2 or 5', '5 or -2', '-2, 5', 'n=-2 or n=5', '-2 and 5', '5,-2']);
  reject('Solve n^2-3n-10=0', ['2 or -5', '5', '-2']);
  accept('goes up by 5%', ['210', '210.00', '\u00a3210']);
  accept('Given that u_3=10 and u_6=19', ['3n+1', '1+3n', 'n*3+1', '3*n+1', '3n + 1']);
  reject('Given that u_3=10 and u_6=19', ['3n', '3n-1', 'u_n=3n+1']);
  accept('u_n=(-1)^n(2n-1). Find u_5', ['-9', '- 9', '\u22129']);
  reject('u_n=(-1)^n(2n-1). Find u_5', ['9']);
  accept('Find u_99', ['2/3', '4/6', '2 / 3']);
  reject('Find u_99', ['3', '0.67', '-1/2']);
  accept('Simplify u_(n+1)-u_n', ['2n+3', '3+2n', 'n*2+3', '2n + 3']);
  reject('Simplify u_(n+1)-u_n', ['3', '2n+1', 'n^2+3']);
  accept('Find u_40', ['4', '4.0']);
  accept('Find the sum of the first 100 terms', ['51.5', '51.50', '103/2']);
  reject('Find the sum of the first 100 terms', ['49.5', '150', '51']);
  accept('Find u_101', ['3', '3.0']);
  accept('Find u_3 in pounds', ['540.8', '540.80', '\u00a3540.80']);
  reject('Find u_3 in pounds', ['540', '540.9', '541']);
  accept('The graph shows the first four terms of a sequence with', ['4', '4.0']);
  accept('begins 3, 7, 15, 31', ['2,1', '(2,1)', '2, 1', '2 1', '2 and 1', 'a=2, b=1']);
  reject('begins 3, 7, 15, 31', ['1,2', '2', '1', '2,2']);
  accept('u_n=4n+3. It can also be written', ['7,4', '(7,4)', '7, 4', '7 and 4', 'a=7, d=4', 'd=4, a=7']);
  reject('u_n=4n+3. It can also be written', ['4,7', '7', '4']);
  accept('begins 4, 9, 14, 19', ['5n-1', '-1+5n', '5*n-1', '5n - 1']);
  reject('begins 4, 9, 14, 19', ['5n', '5n+1', '4n+5']);
  accept('u_(n+1)=u_n+6 with u_1=2. Find u_n', ['6n-4', '-4+6n', '6n - 4']);
  accept('u_(n+1)=sqrt(2u_n+8)', ['4', '4.0']);
  reject('u_(n+1)=sqrt(2u_n+8)', ['-2', '4 or -2']);
  accept('Given that u_3=26', ['2', '2.0']);
});

// ---------- multiple-choice keys, decided from the sequence ----------
const options = (find: string) => {
  const found = questions().filter((x) => x.plain.includes(find));
  expect(found.length, find).toBe(1);
  return [...found[0].block.matchAll(/<li( data-correct| data-why="([^"]*)")?>([\s\S]*?)<\/li>/g)].filter((m) => m[1]).map((m) => ({ correct: m[1] === ' data-correct', why: decode(m[2] ?? ''), text: plain(m[3]) }));
};
const correctText = (find: string) => options(find).find((o) => o.correct)?.text;

test('multiple-choice keys: each correct option is the one the maths gives, and each reason quotes right numbers', () => {
  const u74 = (n: number) => 7 * n - 4;
  // is 100 a term of 7n - 4: n = 104/7 is not a whole number, and the neighbours are 94 and 101
  expect(solve((n) => u74(n) - 100)[0]).toBeCloseTo(104 / 7, 6);
  expect(Number.isInteger(104 / 7)).toBe(false);
  expect([u74(14), u74(15)]).toEqual([94, 101]);
  expect(correctText('Is 100 a term of the sequence')).toContain('104/7');
  const t74 = options('Is 100 a term of the sequence');
  expect(t74[1].why).toContain('u_14 = 94 while u_15 = 101');
  expect(t74[2].why).toContain('u_15 = 7 * 15 - 4 = 101, not 100');
  expect(t74[2].text).toBe('Yes, because it is the 15th term');
  expect(t74[2].correct).toBe(false);
  expect(100 + 4).toBe(104);
  // u_(n+1) is the next term: tested on u_1 = 2 and u_(n+1) = u_n + 3
  const seq = run(2, (u) => u + 3, 5);
  expect(seq[1]).toBe(5); // u_2 is the term after u_1
  expect(seq[0] + 1).not.toBe(seq[1]); // "u_n plus 1" is not the next term
  expect(seq[0] * (1 + 1)).not.toBe(seq[1]); // "u_n times n + 1" is not the next term
  expect(correctText('What does u_(n+1) mean')).toBe('The term that comes straight after u_n');
  // n^2 - 4n: u_2 < u_1 (a fall), u_3 > u_2 (a rise), and an increasing sequence can have negative terms
  const q4 = (n: number) => n * n - 4 * n;
  expect([q4(1), q4(2), q4(3)]).toEqual([-3, -4, -3]);
  const inc = positions((n) => 2 * n - 7, 6); // -5, -3, -1, 1, 3, 5
  expect(inc.every((v, i) => i === 0 || v > inc[i - 1]) && inc.some((v) => v < 0)).toBe(true);
  expect(correctText('Which fact shows that the sequence is not increasing')).toContain('u_2 = -4');
  expect(options('Which fact shows that the sequence is not increasing')[2].why).toContain('-5, -3, -1');
  // (-1)^n: -1, 1, -1, 1: order 2, neither increasing nor decreasing
  const alt4 = positions((n) => (-1) ** n, 12);
  expect(orderOf(alt4)).toBe(2);
  expect(alt4.every((v, i) => i === 0 || v > alt4[i - 1])).toBe(false);
  expect(alt4.every((v, i) => i === 0 || v < alt4[i - 1])).toBe(false);
  expect(correctText('A sequence is given by u_n=(-1)^n. Which statement is true')).toContain('periodic with order 2');
  // which sequence converges: halves converge; alternating and doubling do not (the gap between neighbouring terms at n = 60 and 61)
  const settles = (terms: number[]) => Math.abs(terms[60] - terms[59]) < 1e-6 && Math.abs(terms[59]) < 1e6;
  expect([run(1, (u) => u / 2, 62), run(1, (u) => -u, 62), run(1, (u) => 2 * u, 62)].map(settles)).toEqual([true, false, false]);
  const conv = options('Which of these sequences is convergent');
  expect(conv[0].correct).toBe(true);
  expect(conv[0].text).toContain('half the one before');
  expect(conv[1].text).toContain('the same two numbers in turn');
  expect(conv[2].text).toContain('double the one before');
  // 3 - 1/n: increasing, and tends to 3 (no term reaches 3)
  const t3 = positions((n) => 3 - 1 / n, 2000);
  expect(t3.every((v, i) => i === 0 || v > t3[i - 1])).toBe(true);
  expect(Math.abs(t3[1999] - 3)).toBeLessThan(1e-3);
  expect(t3.every((v) => v < 3)).toBe(true);
  expect([t3[0], t3[1], Math.round(t3[2] * 100) / 100]).toEqual([2, 2.5, 2.67]);
  expect(correctText('u_n=3-frac(1, n). Which statement is true')).toBe('It is increasing and convergent, with limit 3');
  expect(options('u_n=3-frac(1, n). Which statement is true')[1].why).toContain('2, 2.5, 2.67');
  // the fish farm 1.2u - 40 with u_1 = 150: falls, goes negative, and 200 would be unchanged
  const fish = run(150, (u) => 1.2 * u - 40, 30);
  expect(fish.every((v, i) => i === 0 || v < fish[i - 1] || fish[i - 1] < 0)).toBe(true);
  expect(fish.some((v) => v < 0)).toBe(true);
  expect(1.2 * 200 - 40).toBe(200);
  expect(fish.slice(0, 3)).toEqual([150, 140, 128]);
  expect(correctText('in a different farm')).toContain('falls every year and eventually becomes negative');
  expect(options('in a different farm')[1].why).toContain('1.2 times 200 minus 40 is 200');
  expect(options('in a different farm')[2].why).toContain('1.2 times 150 minus 40, which is 140');
  // u_1 = 10, u_(n+1) = u_n - 3: decreasing, and with no limit
  const d3 = run(10, (u) => u - 3, 1000);
  expect(d3.every((v, i) => i === 0 || v < d3[i - 1])).toBe(true);
  expect(d3[999]).toBe(10 - 3 * 999);
  expect(d3.slice(0, 5)).toEqual([10, 7, 4, 1, -2]);
  expect(correctText('u_1=10 and u_(n+1)=u_n-3. Which statement is true')).toContain('decreasing and divergent');
  // Priya: 3n - 1 = 100 gives n = 101/3, and the neighbours are 98 and 101
  expect(solve((n) => 3 * n - 1 - 100, 0, 60)[0]).toBeCloseTo(101 / 3, 6);
  expect([3 * 33 - 1, 3 * 34 - 1]).toEqual([98, 101]);
  expect(correctText('Priya says')).toContain('n = 101/3');
  expect(options('Priya says')[1].why).toContain('u_33 = 98 and u_34 = 101');
  expect(100 / 3).toBeCloseTo(33.33, 2);
  // Sam: 1, -1, 1, -1 jumps between two numbers and so never gets close to one
  const sam = positions((n) => (-1) ** (n + 1), 10);
  expect(sam).toEqual([1, -1, 1, -1, 1, -1, 1, -1, 1, -1]);
  expect(new Set(sam).size).toBe(2);
  expect(correctText('Sam says')).toContain('jumping between 1 and -1');
  // Ali: L = 2L - 1 gives L = 1, but 3, 5, 9, 17 move away from 1
  expect(solve((L) => L - (2 * L - 1))[0]).toBe(1);
  const ali = run(3, (u) => 2 * u - 1, 8);
  expect(ali.slice(0, 4)).toEqual([3, 5, 9, 17]);
  expect(ali.every((v, i) => i === 0 || Math.abs(v - 1) > Math.abs(ali[i - 1] - 1))).toBe(true);
  expect(correctText('Ali says')).toContain('3, 5, 9, 17');
  expect(options('Ali says')[1].why).toContain('2 times 1 minus 1 is 1');
});

test('the blanks in every "Now you finish it" are recomputed', () => {
  const lessonRule = (n: number) => 4 * n - 5;
  const rule3 = (u: number) => 3 * u - 4;
  const block = [4, 1, 7];
  const remainder = 20 - 3 * Math.floor(20 / 3);
  const expected = [
    4 * solve((n) => lessonRule(n) - 31)[0], solve((n) => lessonRule(n) - 31)[0], // 4n = 36 and n = 9
    termOf(3, rule3, 2), termOf(3, rule3, 3), // 5 and 11
    remainder, byBlock(block, 20), // 2 and 1
    Math.round((1 - 0.6) * 10) / 10, 8 / 0.4, // 0.4 and 20
    0.9, termOf(400, (u) => 0.9 * u + 50, 2), // 0.9 and 410
  ].map(String);
  const blanks = [...SOURCE.matchAll(/class="blank" data-answers="([^"]*)"/g)].map((m) => m[1]);
  expect(blanks).toEqual(expected);
  // the limit blank: 0.6L + 8 = L has the solution 20, and the fixed point is unchanged by the rule
  expect(0.6 * 20 + 8).toBe(20);
  expect(limitOf(0, (u) => 0.6 * u + 8)).toBe(20);
  // no blank repeats a number already written in its own step
  const problems: string[] = [];
  const faded = SOURCE.split('<div class="worked faded">').slice(1).map((b) => b.split('</details>')[0]);
  expect(faded.length).toBe(5);
  for (const box of faded) {
    for (const li of box.matchAll(/<li>([\s\S]*?)<\/li>/g)) {
      const parts = li[1].split(/<span class="blank" data-answers="([^"]*)">___<\/span>/);
      for (let i = 1; i < parts.length; i += 2) {
        const before = plain(parts.slice(0, i).filter((_, k) => k % 2 === 0).join(' '));
        const nums = [...before.matchAll(/(?<![\d.])\d+(?:\.\d+)?(?![\d.])/g)].map((m) => Number(m[0]));
        if (nums.includes(Math.abs(Number(parts[i])))) problems.push(`the blank "${parts[i]}" repeats a number already in: ${before.slice(0, 90)}`);
      }
    }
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
  expect(checked).toBeGreaterThan(80);
  expect(problems).toEqual([]);
});

test('the numbers worked in the lessons are right', () => {
  // lesson 1
  const q1 = (n: number) => n * n + 1;
  expect([...positions(q1, 4), q1(10)]).toEqual([2, 5, 10, 17, 101]);
  const l3 = (n: number) => 3 * n - 2;
  expect(solve((n) => l3(n) - 40)).toEqual([14]);
  expect(solve((n) => l3(n) - 50)[0]).toBeCloseTo(52 / 3, 6);
  expect([l3(17), l3(18)]).toEqual([49, 52]);
  const quad = (n: number) => n * n + 2 * n;
  expect(solve((n) => quad(n) - 99)).toEqual([-11, 9]);
  expect(solve((n) => quad(n) - 50).every((r) => !Number.isInteger(r))).toBe(true);
  expect(-1 + Math.sqrt(51)).toBeCloseTo(solve((n) => quad(n) - 50)[1], 5);
  expect(aRule === 3).toBe(true);
  const a2 = (19 - 7) / (5 - 2);
  const b2 = 7 - a2 * 2;
  expect([a2, b2]).toEqual([4, -1]);
  expect(positions((n) => (-1) ** n * (2 * n + 1), 4)).toEqual([-3, 5, -7, 9]);
  expect(positions((n) => 4 * n - 5, 20).indexOf(31) + 1).toBe(9);
  // lesson 2
  expect(run(3, (u) => 2 * u + 1, 5)).toEqual([3, 7, 15, 31, 63]);
  expect(run(1, (u, n) => u + 2 * n, 4)).toEqual([1, 3, 7, 13]);
  expect(solve((k) => 2 * k + 4 - 10)[0]).toBe(3);
  expect(termOf(2, (u) => 3 * u + 4, 3)).toBe(34);
  expect(((25 - 3) / 2 - 3) / 2).toBe(4);
  expect(run(4, (u) => 2 * u + 3, 3)).toEqual([4, 11, 25]);
  expect(Math.sqrt(13 + 3)).toBe(4);
  expect(4 * 4 - 3).toBe(13);
  expect(run(1, (u) => 2 * u + 1, 5)).toEqual([1, 3, 7, 15, 31]); // the picture of lesson 2
  // lesson 3
  const sn = (n: number) => n * n + n;
  for (let n = 1; n <= 50; n += 1) expect(sn(n + 1) - sn(n)).toBe(2 * n + 2);
  for (let n = 1; n <= 50; n += 1) expect(close(1 / (n + 1) - 1 / n, -1 / (n * (n + 1)))).toBe(true);
  expect(positions((n) => 1 / n, 40).every((v, i, a) => i === 0 || v < a[i - 1])).toBe(true);
  expect(positions((n) => n * n - 4 * n, 6)).toEqual([-3, -4, -3, 0, 5, 12]);
  expect(recip2.slice(0, 4).map(([p, q]) => p / q)).toEqual([2, -1, 0.5, 2]);
  expect(orderOf(recip2.map(([p, q]) => p / q))).toBe(3);
  expect(byBlock([2, -1, 0.5], 100)).toBe(2);
  expect(positions((n) => byBlock(cyc352, n), 50).reduce((a, b) => a + b, 0)).toBe(66);
  expect(16 * 4 + (3 - 1)).toBe(66);
  expect(termOf(0, () => 0, 1)).toBe(0);
  expect(positions((n) => byBlock([4, 1, 7], n), 20)[19]).toBe(1);
  // lesson 4
  expect(positions((n) => 4 + 3 / n, 4)).toEqual([7, 5.5, 5, 4.75]);
  expect(positions((n) => (2 * n + 1) / (n + 1), 100)[99]).toBeCloseTo(201 / 101, 12);
  expect(201 / 101).toBeCloseTo(1.99, 2);
  expect(Math.abs((2 * 1e7 + 1) / (1e7 + 1) - 2)).toBeLessThan(1e-6);
  expect(run(1, (u) => 0.5 * u + 3, 4)).toEqual([1, 3.5, 4.75, 5.375]);
  expect(limitOf(1, (u) => 0.5 * u + 3)).toBe(6);
  expect(run(3, (u) => 2 * u - 1, 4)).toEqual([3, 5, 9, 17]);
  const sq = run(1, (u) => Math.sqrt(u + 6), 4).map((v) => Math.round(v * 100) / 100);
  expect(sq).toEqual([1, 2.65, 2.94, 2.99]);
  expect(limitOf(1, (u) => Math.sqrt(u + 6))).toBe(3);
  expect(solve((L) => L * L - L - 6)).toEqual([-2, 3]);
  expect(run(0, (u) => -0.5 * u + 6, 5)).toEqual([0, 6, 3, 4.5, 3.75]);
  expect(limitOf(0, (u) => -0.5 * u + 6)).toBe(4);
  expect(positions((n) => (-2) ** n, 4)).toEqual([-2, 4, -8, 16]);
  // lesson 5
  const sav = run(1000, (u) => 1.05 * u + 100, 8);
  expect(sav.slice(0, 4)).toEqual([1000, 1150, 1307.5, 1472.875].map((v) => v));
  expect(sav.slice(4, 7).map((v) => Math.round(v * 100) / 100)).toEqual([1646.52, 1828.84, 2020.29]);
  expect(firstAbove(1000, (u) => 1.05 * u + 100, 2000)).toBe(7);
  expect(sav[5] < 2000 && sav[6] > 2000).toBe(true);
  const med = run(50, (u) => 0.8 * u + 50, 100);
  expect(med.slice(0, 4).map((v) => Math.round(v * 10) / 10)).toEqual([50, 90, 122, 147.6]);
  expect(med.every((v) => v < 250)).toBe(true);
  expect(limitOf(50, (u) => 0.8 * u + 50)).toBe(250);
  expect(firstN((n) => 45 + 5 * n > 120)).toBe(16);
  expect([45 + 5 * 15, 45 + 5 * 16]).toEqual([120, 125]);
  const farm = run(200, (u) => 1.1 * u - 30, 14);
  expect(farm.slice(0, 4).map((v) => Math.round(v * 10) / 10)).toEqual([200, 190, 179, 166.9]);
  expect(1.1 * 300 - 30).toBeCloseTo(300, 9);
  expect(farm.every((v, i) => i === 0 || v < farm[i - 1])).toBe(true);
  expect(farm.some((v) => v < 0)).toBe(true);
  const farm2 = run(150, (u) => 1.2 * u - 40, 10).map((v) => Math.round(v * 10) / 10);
  expect(farm2).toEqual([150, 140, 128, 113.6, 96.3, 75.6, 50.7, 20.8, -15, -58]);
  expect(0.9 * 400 + 50).toBe(410);
  expect(termOf(500, (u) => 1.04 * u, 2)).toBeCloseTo(520, 9);
  expect(0.9 * 410 + 50).toBe(419);
  // the check-my-answer lines
  expect(run(3, (u) => 3 * u - 4, 3)).toEqual([3, 5, 11]);
  expect(0.6 * 20 + 8).toBe(20);
  // flip it
  expect(positions((n) => 3 * n + 4, 4)).toEqual([7, 10, 13, 16]);
  expect(run(2, (u) => 2 * u + 1, 2).concat([2 * 5 + 1]).slice(0, 2)).toEqual([2, 5]);
  expect([5, 11, 23].every((v, i) => v === 2 * [2, 5, 11][i] + 1)).toBe(true);
  expect(run(3, (u) => u + 4, 4)).toEqual(positions((n) => 4 * n - 1, 4));
  // the exam answers quoted in the working
  expect(2 - 1 + 0.5).toBe(1.5);
  expect(33 * 1.5 + 2).toBe(51.5);
  expect(positions((n) => 2 * Math.sin((90 * n * Math.PI) / 180) + 1, 5).map((v) => Math.round(v))).toEqual([3, 1, -1, 1, 3]);
  expect(Math.log(2000) / Math.log(3)).toBeCloseTo(6.92, 2);
  expect([5 * 3 ** 6, 5 * 3 ** 7]).toEqual([3645, 10935]);
  expect(solve((L) => L * L - 2 * L - 8)).toEqual([-2, 4]);
  expect(run(100, (u) => 0.9 * u + 5, 4).map((v) => Math.round(v * 10) / 10)).toEqual([100, 95, 90.5, 86.5]);
  expect([3 * 25 - 100, 3 * 36 - 100]).toEqual([-25, 8]);
  expect(Math.sqrt(100 / 3)).toBeCloseTo(5.77, 2);
  expect(positions((n) => n * n - 8 * n, 5)).toEqual([-7, -12, -15, -16, -15]);
});

test('the general rules on the page are pinned with the maths behind them', () => {
  const text = plain(SOURCE);
  // a position-to-term rule pn + q: each term is p more than the one before
  for (const [a, b] of [[3, -2], [4, -1], [-2, 9], [0.5, 1]]) {
    const t = positions((n) => a * n + b, 12);
    expect(t.every((v, i) => i === 0 || close(v - t[i - 1], a, 1e-9))).toBe(true);
  }
  expect(text).toContain('If u_n=pn+q, each term is p more than the one before, because u_(n+1)-u_n=p(n+1)+q-(pn+q)=p.');
  expect(text).toContain('A number is a term of the sequence only if it sits in a whole-number position.');
  expect(text).toContain('To test whether a number k is a term, solve u_n=k. It is a term only if n is a positive whole number.');
  expect(text).toContain('(-1)^n is -1 when n is odd and 1 when n is even.');
  expect([(-1) ** 7, (-1) ** 8]).toEqual([-1, 1]);
  // u_(n+1) is the next term, not u_n + 1
  expect(text).toContain('It is not u_n+1, which is one more than u_n.');
  // increasing and decreasing: the sign of the difference decides, checked on sequences of each kind
  const kinds: [string, (n: number) => number, 'up' | 'down' | 'neither'][] = [['n^2+n', (n) => n * n + n, 'up'], ['1/n', (n) => 1 / n, 'down'], ['20-3n', (n) => 20 - 3 * n, 'down'], ['n^2-4n', (n) => n * n - 4 * n, 'neither'], ['(-1)^n', (n) => (-1) ** n, 'neither'], ['3-1/n', (n) => 3 - 1 / n, 'up']];
  for (const [name, fn, kind] of kinds) {
    const t = positions(fn, 60);
    const diffs = t.slice(1).map((v, i) => v - t[i]);
    expect(diffs.every((d) => d > 0), name).toBe(kind === 'up');
    expect(diffs.every((d) => d < 0), name).toBe(kind === 'down');
  }
  expect(text).toContain('To prove a sequence is increasing, simplify u_(n+1)-u_n and show that it is positive for every n >= 1.');
  expect(text).toContain('To show a sequence is not increasing, one pair is enough: find one n with u_(n+1) <= u_n.');
  expect(text).toContain('Increasing means u_(n+1) > u_n for every n >= 1. Decreasing means u_(n+1) < u_n for every n >= 1. A sequence can be neither.');
  // periodic: the order k, and u_N from the remainder (checked for orders 2 to 6 and positions 1 to 120)
  expect(text).toContain('If the remainder r is not 0, u_N=u_r. If the remainder is 0, u_N=u_k.');
  for (let k = 2; k <= 6; k += 1) {
    const block = Array.from({ length: k }, (_, i) => (i + 1) * 10 + i);
    const t = positions((n) => block[(n - 1) % k], 120);
    expect(orderOf(t)).toBe(k);
    for (let N = 1; N <= 120; N += 1) {
      const r = N % k;
      expect(t[N - 1], `k=${k} N=${N}`).toBe(r !== 0 ? t[r - 1] : t[k - 1]);
    }
  }
  expect(text).toContain('A periodic sequence has order k when u_(n+k)=u_n for every n >= 1, where k is the smallest positive whole number for which this is true.');
  // a periodic sequence is divergent unless every term is the same number: no non-constant block settles
  for (const block of [[1, -1], [2, -1, 0.5], [4, 1, -2], [1, 1, 2]]) {
    const t = positions((n) => block[(n - 1) % block.length], 300);
    expect(Math.abs(t[299] - t[298]) > 0.4 || Math.abs(t[298] - t[297]) > 0.4 || Math.abs(t[297] - t[296]) > 0.4).toBe(true);
  }
  expect(text).toContain('A periodic sequence is divergent unless every term is the same number.');
  // the limit equation: if u_(n+1) = f(u_n) settles on L then L = f(L); checked for rules that do settle
  const settling: [string, (u: number) => number, number][] = [['0.5u+3', (u) => 0.5 * u + 3, 6], ['0.8u+50', (u) => 0.8 * u + 50, 250], ['sqrt(u+6)', (u) => Math.sqrt(u + 6), 3], ['-0.5u+6', (u) => -0.5 * u + 6, 4], ['sqrt(2u+3)', (u) => Math.sqrt(2 * u + 3), 3]];
  for (const [name, f, L] of settling) {
    for (const start of [0, 1, 7, 40]) {
      const lim = termOf(start, f, 500);
      expect(close(lim, L, 1e-9), `${name} from ${start}`).toBe(true);
      expect(close(f(lim), lim, 1e-9), name).toBe(true);
    }
  }
  expect(text).toContain('If u_(n+1)=f(u_n) converges to L, then u_n and u_(n+1) are both close to L. So L satisfies L=f(L).');
  expect(text).toContain('This equation only helps when the sequence does converge.');
  // L = f(L) can have a solution that is not a limit: 2u - 1 from 3, and the negative root of sqrt(L+6)
  expect(solve((L) => 2 * L - 1 - L)).toEqual([1]);
  expect(run(3, (u) => 2 * u - 1, 20)[19]).toBeGreaterThan(1e5);
  expect(solve((L) => L * L - (L + 6))).toEqual([-2, 3]);
  expect(run(1, (u) => Math.sqrt(u + 6), 40).every((v) => v > 0)).toBe(true);
  // the Extra: u_(n+1) = a u_n + b converges to b/(1 - a) from any start when -1 < a < 1, and does not otherwise unless it starts at L
  expect(text).toContain('If -1 < a < 1, the distance shrinks, and the sequence converges to L from any starting value.');
  for (const a of [0.9, 0.5, 0, -0.5, -0.9]) {
    for (const b of [-3, 2, 6]) {
      const L = b / (1 - a);
      for (const start of [-50, 0, L, 17]) {
        const t = run(start, (u) => a * u + b, 4000);
        expect(close(t[3999], L, 1e-6), `a=${a} b=${b} start=${start}`).toBe(true);
        // u_(n+1) - L = a (u_n - L)
        for (let n = 0; n < 5; n += 1) expect(close(t[n + 1] - L, a * (t[n] - L), 1e-9)).toBe(true);
      }
    }
  }
  for (const a of [1.2, 2, -1, -1.5, -3]) {
    const b = 3;
    const L = b / (1 - a);
    const t = run(L + 1, (u) => a * u + b, 60);
    expect(Math.abs(t[59] - L) >= Math.abs(t[0] - L) - 1e-9, `a=${a}`).toBe(true); // the distance never shrinks
    expect(close(run(L, (u) => a * u + b, 3)[2], L, 1e-9), `a=${a} starting at L`).toBe(true); // starting at L stays at L
  }
  expect(text).toContain('If a is bigger than 1, equal to -1, or less than -1, the distance does not shrink, so the sequence diverges unless u_1=L.');
  // percentage as a multiplier
  expect(1 + 5 / 100).toBe(1.05);
  expect(1 - 20 / 100).toBe(0.8);
  expect(text).toContain('An increase of p% multiplies by 1+frac(p, 100). A decrease of p% multiplies by 1-frac(p, 100).');
  // the formula-sheet note, scope note and "where this goes next" paragraph
  expect(text).toContain('Formula sheet. Nothing in this topic is on the formula sheet.');
  expect(text).toMatch(/Where this goes next Everything on this page prepares for Further Pure and for university/);
  expect(text).toContain('[Extra] No board asks for this in the sequences topic. OCR A states a similar condition in iterative methods.');
});

// ---------- the pictures ----------
type Geom = { width: number; height: number; left: number; right: number; top: number; bottom: number; xmin: number; xmax: number; ymin: number; ymax: number };
type Stated = { terms: [number, number][]; labelled: number[]; hline?: number; hlineText?: string; key?: string; words: string };
const withN = (values: number[]): [number, number][] => values.map((v, i) => [i + 1, v]);
const STATED: Record<string, Stated> = {
  'sequences-linear': { terms: withN(positions((n) => 3 * n - 2, 6)), labelled: [1, 2, 3, 6], key: 'un = 3n - 2', words: 'Six' },
  'sequences-doubling': { terms: withN(run(1, (u) => 2 * u + 1, 5)), labelled: [1, 2, 3, 4, 5], key: 'un+1 = 2un + 1, u1 = 1', words: 'Five' },
  'sequences-neither': { terms: withN(positions((n) => n * n - 4 * n, 6)), labelled: [1, 2, 3, 6], key: 'un = n2 - 4n', words: 'Six' },
  'sequences-periodic': { terms: withN(recipTerms([2, 1], 9).map(([p, q]) => p / q)), labelled: [1, 2, 3], key: 'u1 = 2, un+1 = 1/(1 - un)', words: 'Nine' },
  'sequences-converge': { terms: withN(run(1, (u) => 0.5 * u + 3, 8)), labelled: [1, 2, 3], hline: 6, key: 'u1 = 1, un+1 = 0.5un + 3', words: 'Eight' },
  'sequences-alternate': { terms: withN([0, 9, 4.5, 6.75, 5.625, 6.1875, 5.90625]), labelled: [1, 2, 3], hline: 6, key: 'u1 = 0, un+1 = -0.5un + 9', words: 'Seven' },
  'sequences-diverge': { terms: withN(run(1, (u) => -2 * u, 5)), labelled: [1, 2, 3, 4, 5], key: 'u1 = 1, un+1 = -2un', words: 'Five' },
  'sequences-medicine': { terms: withN(run(50, (u) => 0.8 * u + 50, 8)), labelled: [1, 2, 3], hline: 250, key: 'u1 = 50, un+1 = 0.8un + 50', words: 'Eight' },
  'sequences-breakdown': { terms: withN(run(200, (u) => 1.1 * u - 30, 13).map((u) => Math.round(u * 10) / 10)), labelled: [1, 13], hline: 300, hlineText: 'stays the same at 300', key: 'u1 = 200, un+1 = 1.1un - 30', words: 'Thirteen' },
  'sequences-q-periodic': { terms: withN([4, 1, -2, 4, 1, -2]), labelled: [1, 2, 3, 4, 5, 6], words: 'Six' },
  'sequences-q-limit': { terms: withN(LIMIT_Q), labelled: [1, 2, 3, 4], words: 'Four' },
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
const figs = async () => (await import('../src/book/alevel/figures/sequences.mjs')) as { FIGURES: Record<string, () => string>; GEOM: Record<string, Geom>; ITEMS: Record<string, { name: string; kind: string; x?: number; y?: number }[]>; TERMS: Record<string, [number, number][]> };

test('every dot is read back from the picture and is the term the rule gives, and every guide line is where the page says', async () => {
  const { FIGURES, GEOM, TERMS } = await figs();
  expect(Object.keys(FIGURES).sort()).toEqual(Object.keys(STATED).sort());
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

test('the pictures show what the page says about them: heights, limits, order, direction', async () => {
  const { STATED_CHECK } = { STATED_CHECK: STATED };
  const t = (id: string) => STATED_CHECK[id].terms.map(([, u]) => u);
  // linear: equal steps of 3
  expect(t('sequences-linear').map((v, i, a) => (i ? v - a[i - 1] : 3))).toEqual([3, 3, 3, 3, 3, 3]);
  // doubling: each dot is twice the one before, plus 1
  expect(t('sequences-doubling').every((v, i, a) => i === 0 || v === 2 * a[i - 1] + 1)).toBe(true);
  // neither: second below first, third above second
  expect(t('sequences-neither')[1] < t('sequences-neither')[0]).toBe(true);
  expect(t('sequences-neither')[2] > t('sequences-neither')[1]).toBe(true);
  // periodic: order 3, and the picture's first block is the block of the lesson (2, -1, 0.5)
  expect(orderOf(t('sequences-periodic'))).toBe(3);
  expect(t('sequences-periodic').slice(0, 3)).toEqual([2, -1, 0.5]);
  // convergent: every dot below 6, each closer than the one before, rising
  const c = t('sequences-converge');
  expect(c.every((v) => v < 6)).toBe(true);
  expect(c.every((v, i) => i === 0 || (6 - v < 6 - c[i - 1] && v > c[i - 1]))).toBe(true);
  // alternating and convergent: each term is -0.5 times the one before plus 9, on the other side of 6 and closer to it
  const j = t('sequences-alternate');
  expect(j.every((v, i) => i === 0 || (v === -0.5 * j[i - 1] + 9 && Math.sign(v - 6) !== Math.sign(j[i - 1] - 6) && Math.abs(v - 6) < Math.abs(j[i - 1] - 6)))).toBe(true);
  // diverging: alternate sides of the axis, further each time
  const d = t('sequences-diverge');
  expect(d.every((v, i) => i === 0 || (Math.sign(v) !== Math.sign(d[i - 1]) && Math.abs(v) > Math.abs(d[i - 1])))).toBe(true);
  // medicine: below 250 and rising
  const med = t('sequences-medicine');
  expect(med.every((v, i) => v < 250 && (i === 0 || v > med[i - 1]))).toBe(true);
  // the fish farm: below 300, each fall bigger than the one before, and only the last term drawn is negative
  const fish = t('sequences-breakdown');
  expect(fish.every((v, i) => v < 300 && (i < 2 || fish[i - 1] - v > fish[i - 2] - fish[i - 1]))).toBe(true);
  expect(fish.findIndex((v) => v < 0)).toBe(fish.length - 1);
  // the question figures: the first is periodic with order 3 and u_40 comes from its own block; the second fits u_(n+1) = 0.5u_n + c with one c
  expect(orderOf(t('sequences-q-periodic'))).toBe(3);
  expect(t('sequences-q-periodic').slice(0, 3)).toEqual(cycle3);
  const q = t('sequences-q-limit');
  expect(q.slice(1).every((v, i) => close(v, 0.5 * q[i] + cLimit))).toBe(true);
  expect(cLimit).toBe(2);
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
        const wanted = st.hlineText ?? `y = ${st.hline}`;
        if (l.text !== wanted) problems.push(`${id}: the guide-line label "${l.text}" is not "${wanted}"`);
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
  const { FIGURES, ITEMS } = await figs();
  const problems: string[] = [];
  const count: Record<string, string> = { Four: '4', Five: '5', Six: '6', Seven: '7', Eight: '8', Nine: '9', Thirteen: '13' };
  for (const [id, make] of Object.entries(FIGURES)) {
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
    const m = measure(svg, { ...(await figs()).GEOM[id] });
    const key = m.alts.filter((a) => a.anchor === 'start' && Math.abs(a.x - 120) < 1).map((a) => a.text);
    if (id.includes('-q-')) {
      expect(key, `${id}: a question figure has no key`).toEqual([]);
      expect(`${title} ${desc}`, id).not.toMatch(/period|order|repeat|block|limit|converg|settle|approach|equation|rule|answer|\bc\b|u_40|\b40\b|\bfind\b/i);
      expect(SOURCE, id).toContain(`{fig:${id}}`);
    } else {
      expect(key, `${id}: the key names the rule`).toEqual([st.key]);
    }
    // the axis letters are n and u_n
    const letters = m.alts.filter((a) => !(a.anchor === 'start' && Math.abs(a.x - 120) < 1) && !/y = /.test(a.text) && a.text !== st.hlineText && !/^\(/.test(a.text)).map((a) => a.text).sort();
    expect(letters, `${id}: axis letters`).toEqual(['n', 'un']);
  }
  expect(problems).toEqual([]);
  expect(Object.keys(FIGURES).filter((k) => k.includes('-q-')).sort()).toEqual(['sequences-q-limit', 'sequences-q-periodic']);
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
  expect(hints).toBeGreaterThanOrEqual(8);
  expect(problems).toEqual([]);
  const expr = questions().filter((q) => /find u_n in terms of n|Simplify u_\(n\+1\)-u_n/i.test(q.plain));
  expect(expr.length).toBe(4);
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

test('at 320px every figure label is at least 12px tall', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/courses/a-level/sequences.html');
  const small = await page.evaluate(() => [...document.querySelectorAll('main svg.graph-svg text')].map((t) => ({ s: t.textContent, h: t.getBoundingClientRect().height })).filter((t) => t.h > 0 && t.h < 12).map((t) => `${t.s} ${t.h.toFixed(1)}`));
  expect(small).toEqual([]);
});

test('at 320px every figure label is 4px clear of every other label', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/courses/a-level/sequences.html');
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

test('every figure on the page exists, is used once, and every figure file entry is used', async () => {
  const { FIGURES } = await figs();
  const used = [...SOURCE.matchAll(/\{fig:([a-z0-9-]+)\}/g)].map((m) => m[1]);
  expect(new Set(used).size).toBe(used.length);
  expect([...used].sort()).toEqual(Object.keys(FIGURES).sort());
  expect(used.length).toBe(11);
});

test('no figure text leaves its picture', async ({ page }) => {
  await page.goto('/courses/a-level/sequences.html');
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
test('the page keeps to its scope: no sigma, arithmetic or geometric series formulas, binomial, calculus, radians or modulus', () => {
  const text = plain(SOURCE.replace(/<!--[\s\S]*?-->/g, ' ').replace('Angles are in degrees, and radians are not needed.', ' ').replace(/<p class="where-use">[\s\S]*?<\/p>/, ' ').replace(/<h2>Where this goes next<\/h2>\s*<p>[\s\S]*?<\/p>/, ' '));
  expect(text).not.toMatch(/sigma|\u03a3|sum\(|common difference|common ratio|sum to infinity|binomial|arcsin|modulus|derivative|dy\/dx|differentiat|integrat|radian|newton/i);
  expect(SOURCE).not.toMatch(/data-calc="(?!scientific)/);
  expect(SOURCE.match(/data-calc=/g)?.length).toBe(1);
  expect(SOURCE).not.toMatch(/\bjust\b/i);
});

test('the page has five numbered lessons in order, each with a Key idea, worked examples and a faded example', () => {
  const lessons = SOURCE.split('<section').filter((sec) => /<h2>\d+\./.test(sec));
  expect(lessons.map((sec) => /<h2>([^<]*)<\/h2>/.exec(sec)![1])).toEqual(['1. Sequences and position-to-term rules', '2. Term-to-term rules and recurrence relations', '3. Increasing, decreasing and periodic sequences', '4. Convergent and divergent sequences', '5. Sequences in modelling']);
  for (const sec of lessons) {
    const name = /<h2>([^<]*)<\/h2>/.exec(sec)?.[1];
    expect(sec, `${name}: a Key idea box`).toContain('class="key"');
    expect(sec, `${name}: a faded example`).toContain('class="worked faded"');
    expect((sec.match(/class="worked"/g) ?? []).length, `${name}: worked examples`).toBeGreaterThanOrEqual(3);
  }
  // every lesson has a Check-your-knowledge set after it, and there is one for flip-it and one for the mixed review
  expect((SOURCE.match(/<h2>Check your knowledge:/g) ?? []).length).toBe(8);
});

test('the skip link goes to the first lesson heading (heading ids are cut at 40 characters)', () => {
  const first = /<h2>(1\.[^<]*)<\/h2>/.exec(SOURCE)![1];
  const id = `s-${plain(first).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40)}`;
  expect(SOURCE).toContain(`href="#${id}"`);
});

test('the warm-up recaps the direct prerequisite with a link, the first Key box names it, and the page ends with where it goes next', async () => {
  const { TOPICS } = await import('../src/book/alevel/topics.mjs');
  const t = (TOPICS as { id: string; needs: string[]; status: string; words: string[]; year: number }[]).find((x) => x.id === 'sequences')!;
  expect(t.status).toBe('live');
  expect(t.year).toBe(2);
  expect(t.needs).toEqual(['functions']);
  const warm = /<h2>Warm-up[\s\S]*?<\/section>/.exec(SOURCE)![0];
  for (const need of t.needs) expect(warm).toContain(`href="${need}.html`);
  const key = /<div class="key">([\s\S]*?)<\/div>/.exec(SOURCE)![1];
  expect(key).toContain('href="functions.html"');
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
  // questions that also use another area: a constant found by algebra, fractions, logarithms, trigonometry, surds and quadratics, percentages
  for (const area of [/ku_n\+5/, /frac\(1, 1-u_n\)/, /5\*3\^n/, /sin\(90n deg\)/, /sqrt\(2u_n\+8\)/, /0\.9u_n\+k/]) expect(text).toMatch(area);
  expect((exam.match(/<ul class="markscheme">/g) ?? []).length).toBe(examQs.length);
  expect((SOURCE.match(/class="flip-section"/g) ?? []).length).toBe(1);
  expect((SOURCE.match(/class="ckw"/g) ?? []).length).toBe(10); // the warm-up, eight check sets (one is more practice on earlier sections) and "Push it!"
});

test('every word in the "Words you need" strip and every {term:} on the page is in the glossary', async () => {
  const { GLOSSARY } = await import('../src/book/alevel/glossary.mjs');
  const { TOPICS } = await import('../src/book/alevel/topics.mjs');
  const ids = new Map<string, { level: string; strand: string }>((GLOSSARY as { id: string; level: string; strand: string }[]).map((g) => [g.id, g]));
  const t = (TOPICS as { id: string; words: string[] }[]).find((x) => x.id === 'sequences')!;
  for (const w of t.words) expect(ids.has(w), w).toBe(true);
  for (const m of SOURCE.matchAll(/\{term:([a-z0-9-]+)(?:\|[^}]*)?\}/g)) expect(ids.has(m[1]), m[1]).toBe(true);
  for (const id of ['sequence', 'recurrence-relation', 'increasing-sequence', 'periodic-sequence', 'convergent', 'divergent', 'initial-term']) { expect(ids.get(id)?.level, id).toBe('Y2'); expect(ids.get(id)?.strand, id).toBe('al-sequences'); expect(t.words, id).toContain(id); }
  expect(t.words.length).toBeGreaterThan(8);
});

test('a hint never claims "always" or "every" for a rule that has a condition the page leaves out', () => {
  // Every sentence of the Key idea boxes that says "every" or "always" carries its range (n >= 1) or condition.
  const keys = [...SOURCE.matchAll(/<div class="key">([\s\S]*?)<\/div>/g)].map((m) => plain(m[1]));
  const loose = keys.flatMap((k) => k.split(/(?<=\.)\s/)).filter((sent) => /\balways\b/i.test(sent));
  expect(loose).toEqual([]);
  for (const k of keys) for (const sent of k.split(/(?<=\.)\s/).filter((x) => /for every|every n/.test(x))) expect(sent, sent).toMatch(/n >= 1|every n\b|every position/);
});

test('a question that asks for two named values accepts them typed with their letters, in either order, and never reads them as the swapped slip', async () => {
  const { matches } = await import('../public/js/book-answer.mjs');
  let pairs = 0;
  for (const q of questions()) {
    const key = q.answers[0];
    if (q.mode !== 'exact' || !/^-?[\d.]+,-?[\d.]+$/.test(key ?? '')) continue;
    const letters = /Find (\w) and (\w)\./.exec(q.plain)?.slice(1, 3);
    expect(letters, q.plain.slice(0, 60)).toBeTruthy();
    pairs += 1;
    const [v1, v2] = key.split(',');
    const [l1, l2] = letters as string[];
    for (const typed of [`${l1}=${v1}, ${l2}=${v2}`, `${l2}=${v2}, ${l1}=${v1}`, `${l1}=${v1} and ${l2}=${v2}`]) expect(matches(typed, q.answers, q.mode), `"${typed}" for ${q.plain.slice(0, 50)}`).toBe(true);
    for (const w of q.wrongs) {
      for (const slip of w.values) {
        const [s1, s2] = slip.split(',');
        for (const typed of [`${l1}=${s1}, ${l2}=${s2}`, `${l2}=${s2}, ${l1}=${s1}`]) expect(matches(typed, q.answers, q.mode), `slip "${typed}" for ${q.plain.slice(0, 50)}`).toBe(false);
      }
    }
  }
  expect(pairs).toBe(2);
});

// ---------- "Push it!": the two questions that end the page, each recomputed here (test/support/push-it.ts compares) ----------
const isPushIt = push.isPushItQuestion('sequences.html');

test('"Push it!": u(n) = n^2 - cn is increasing for c < 3, and u(n+1) = u(n)^2 - 13 alternates between -4 and 3', async () => {
  const term = (c: number, n: number) => n * n - c * n;
  const isIncreasing = (c: number) => { for (let n = 1; n <= 400; n += 1) if (!(term(c, n + 1) > term(c, n))) return false; return true; };
  const neverFalls = (c: number) => { for (let n = 1; n <= 400; n += 1) if (term(c, n + 1) < term(c, n)) return false; return true; };
  const samples = [-6, 0, 1.9, 2, 2.1, 2.5, 2.99, 3, 3.01, 4, 11];
  expect(isIncreasing(2.5)).toBe(true); // "Test c = 2.5"
  expect([term(3, 1), term(3, 2)]).toEqual([-2, -2]); // "With c = 3, u1 = -2 and u2 = -2"
  // the lowest point of y = x^2 - cx is at x = c/2: kept at or to the left of x = 1 (the end value typed either way)
  const vertexNotRightOfOne = push.typedAs('c/2 at most 1', (typed) => samples.filter((c) => c !== 2).every((c) => push.typedInequalityHolds(typed, 'c', c) === c / 2 <= 1));

  const next = (u: number) => u * u - 13;
  const returnsAfterTwo: number[] = [];
  for (let u = -10.0005; u < 10; u += 0.001) {
    const gap = (v: number) => next(next(v)) - v;
    if (gap(u) * gap(u + 0.001) >= 0) continue;
    let low = u; let high = u + 0.001;
    for (let i = 0; i < 60; i += 1) { const middle = (low + high) / 2; if (gap(low) * gap(middle) <= 0) high = middle; else low = middle; }
    returnsAfterTwo.push(Math.round(((low + high) / 2) * 1e9) / 1e9 + 0);
  }
  expect(returnsAfterTwo).toHaveLength(4); // a polynomial of degree 4: these are all of them
  const neverChange = returnsAfterTwo.filter((u) => Math.abs(next(u) - u) < 1e-6);
  const alternating = returnsAfterTwo.filter((u) => Math.abs(next(u) - u) >= 1e-6);
  expect(neverChange).toHaveLength(2);
  const roundedPair = (values: number[]) => push.typedAs(`${values.join(' or ')} rounded`, (typed) => { const got = typed.split(/\s+or\s+/).map(Number).sort((a, b) => a - b); return got.length === values.length && got.every((v, i) => Math.abs(v - [...values].sort((a, b) => a - b)[i]) <= 0.005); });
  const oneOf = (values: number[]) => push.typedAs(`one of ${values.join(', ')}`, (typed) => values.includes(Number(typed)));
  await push.expectPushIt('sequences.html', [
    { find: 'Find every value of c for which the sequence is increasing', key: push.inequality(isIncreasing, 'c', samples), accept: ['c<3', '3>c', 'c < 3'], reject: ['c<=3', 'c<2', 'c>3', 'c<=2'], slips: [
      { typed: 'c<=2', is: vertexNotRightOfOne, says: /lowest point of the curve y=x\^2-cx/ },
      { typed: 'c<=3', is: push.inequality(neverFalls, 'c', samples), says: /the second term is not bigger than the first/ }] },
    { find: 'Its terms alternate for ever between two different values', key: push.numbersInAnyOrder(alternating), accept: ['-4 or 3', '3 or -4'], reject: ['3', '-4', '-3 or 4', '4.14 or -3.14'], slips: [
      { typed: '4.14 or -3.14', is: roundedPair(neverChange), says: /first terms that never change/ },
      { typed: '-3 or 4', is: push.numbersInAnyOrder(alternating.map((u) => -u)), says: /Look at the signs in your factors/ },
      { typed: '3', is: oneOf(alternating), says: /That is one of the two values/ }] },
  ]);
});
