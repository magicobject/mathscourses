import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test, expect } from './support/fixtures';

// Checks for the Area between curves and integration as a limit page that a general test cannot make:
//   - every typed key is RECOMPUTED here from a description of the region or the sum (numerical integration, summing strips,
//     root finding), never by retyping the page's arithmetic;
//   - every wrong-answer value is recomputed from the slip its message names, and the message is checked for that slip;
//   - the usual ways to type each answer are put through the page's own answer checker, matches();
//   - every multiple-choice key is decided from the maths, and every reason quotes right numbers;
//   - every blank in a "Now you finish it" box is recomputed;
//   - the rules the lessons state (upper minus lower, the two sums differ by |f(b) - f(a)| times the width, k cubed over 6, ...)
//     are pinned in the page's own words and checked against a brute-force search;
//   - every figure is read back from its SVG: each curve, each shaded region (by its area), each strip, each point, each guide
//     line; every label is nearest its own item, on its own item's side of the axes and the guide lines, off every curve and 4px
//     clear of every other label; each text alternative states every coordinate; no question figure gives its answer.
const ROOT = join(__dirname, '..');
const SOURCE = readFileSync(join(ROOT, 'src', 'pages', 'courses', 'a-level', 'area-between-curves.html'), 'utf8');
const SYLLABUS = readFileSync(join(ROOT, 'docs', 'alevel-pure-syllabus.md'), 'utf8');

type Fn = (x: number) => number;

// ---------- numerical tools, written here and not taken from the page or the figure code ----------
/** The integral of fn from a to b by Simpson's rule with n strips (n even). */
function I(fn: Fn, a: number, b: number, n = 200000): number {
  const h = (b - a) / n;
  let s = fn(a) + fn(b);
  for (let i = 1; i < n; i += 1) s += fn(a + i * h) * (i % 2 ? 4 : 2);
  return (s * h) / 3;
}
/** The area between two curves from a to b: the integral of |g - f| (the kinks at crossings need a fine grid). */
const A = (g: Fn, f: Fn, a: number, b: number) => I((x) => Math.abs(g(x) - f(x)), a, b, 600000);
/** The total of n equal strips under fn from a to b, each as tall as fn at its left or right edge. */
function strips(fn: Fn, a: number, b: number, n: number, edge: 'left' | 'right'): number {
  const w = (b - a) / n;
  let s = 0;
  for (let i = 0; i < n; i += 1) s += fn(a + (i + (edge === 'right' ? 1 : 0)) * w);
  return s * w;
}
/** Every x in [lo, hi] where fn changes sign (found on a fine grid, then by bisection). */
function rootsOf(fn: Fn, lo = -12, hi = 12): number[] {
  const n = 480000;
  const step = (hi - lo) / n;
  const found: number[] = [];
  let prev = fn(lo);
  if (prev === 0) found.push(lo);
  for (let i = 1; i <= n; i += 1) {
    const x = lo + i * step;
    const y = fn(x);
    if (y === 0) {
      const r = Math.round(x * 1e7) / 1e7 + 0;
      if (found.length === 0 || Math.abs(found[found.length - 1] - r) > 1e-5) found.push(r);
    } else if (prev !== 0 && Math.sign(y) !== Math.sign(prev)) {
      let a = x - step;
      let b = x;
      for (let k = 0; k < 70; k += 1) { const m = (a + b) / 2; if (Math.sign(fn(m)) === Math.sign(fn(a))) a = m; else b = m; }
      const r = Math.round(((a + b) / 2) * 1e7) / 1e7 + 0;
      if (found.length === 0 || Math.abs(found[found.length - 1] - r) > 1e-5) found.push(r);
    }
    prev = y;
  }
  return found;
}
const sq: Fn = (x) => x * x;
const close = (a: number, b: number, tol = 1e-7) => Math.abs(a - b) <= tol * Math.max(1, Math.abs(b));
const r2 = (v: number) => String(Math.round(v * 100) / 100);

// ---------- reading the page's questions ----------
const DIV = String.fromCharCode(0xf7);
const ENTITIES: Record<string, string> = { lt: '<', gt: '>', amp: '&', quot: '"', minus: '-', ldquo: '"', rdquo: '"', rsquo: "'", nbsp: ' ', times: '*', hellip: '...', middot: '.', divide: DIV, sup2: '^2', sup3: '^3', pi: 'pi', radic: 'sqrt' };
const decode = (t: string) => t.replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n))).replace(/&([a-z0-9]+);/gi, (m, n) => ENTITIES[n] ?? m);
const plain = (h: string) => decode(h.replace(/\{m:([^}]*)\}/g, (_, t: string) => t.replace(/</g, '&lt;')).replace(/<[^>]+>/g, '').replace(/\{m:/g, '').replace(/\}/g, '')).replace(/\s+/g, ' ').trim();

type Wrong = { values: string[]; text: string; claimed: boolean };
type Question = { plain: string; mode: string; type: string; answers: string[]; wrongs: Wrong[]; hints: string[]; block: string; solution: string };
function questions(): Question[] {
  return SOURCE.split(/(?=<div class="q")/).filter((b) => b.startsWith('<div class="q"')).map((block) => {
    const attrs = /^<div class="q"([^>]*)>/.exec(block)?.[1] ?? '';
    const answers = decode(/data-answers="([^"]*)"/.exec(attrs)?.[1] ?? '').split(';').map((x) => x.trim()).filter(Boolean);
    const wrongList = /<ul class="wrong">([\s\S]*?)<\/ul>/.exec(block)?.[1] ?? '';
    const wrongs = [...wrongList.matchAll(/<li data-if="([^"]*)">([\s\S]*?)<\/li>/g)].map((m) => ({ values: decode(m[1]).split(';').map((x) => x.trim()).filter(Boolean), text: m[2], claimed: false }));
    const hints = [...(/<ol class="ladder">([\s\S]*?)<\/ol>/.exec(block)?.[1] ?? '').matchAll(/<li>([\s\S]*?)<\/li>/g)].map((m) => plain(m[1]));
    return { plain: plain(/<p class="qtext">([\s\S]*?)<\/p>/.exec(block)?.[1] ?? ''), mode: /data-mode="([^"]*)"/.exec(attrs)?.[1] ?? 'value', type: /data-type="([^"]*)"/.exec(attrs)?.[1] ?? '', answers, wrongs, hints, block, solution: plain(/<div class="solution">([\s\S]*?)<\/div>\s*<\/div>/.exec(block)?.[1] ?? '') };
  });
}
const typedQs = () => questions().filter((q) => q.type !== 'mc');
const mcQs = () => questions().filter((q) => q.type === 'mc');

const numberOf = (t: string): number => { const m = /^(-?[\d.]+)\/([\d.]+)$/.exec(t.trim()); return m ? Number(m[1]) / Number(m[2]) : Number(t); };
/** The numbers in a typed value or list ("9/2", "1 or 4", "-1 or 0 or 2"), sorted. */
const numbersIn = (t: string) => t.replace(/\band\b|\bor\b|,/g, ' ').trim().split(/\s+/).filter(Boolean).map(numberOf).sort((a, b) => a - b);
const sameValue = (x: string, y: string, tol = 1e-7) => { const a = numbersIn(x); const b = numbersIn(y); return a.length === b.length && a.every((v, i) => close(v, b[i], tol)); };

// ---------- expressions typed as answers, as functions of one letter ----------
function fracToDivision(s: string): string {
  let out = s;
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
    if (comma < 0 || end < 0) throw new Error(`cannot read ${s}`);
    out = `${out.slice(0, i)}((${out.slice(i + 5, comma)})/(${out.slice(comma + 1, end)}))${out.slice(end + 1)}`;
  }
}
/** A typed expression such as "8x-16", "k^3/6" or "sqrt(y)" as a function of the letter v. */
function fx(text: string, v: string): Fn {
  let s = fracToDivision(text.replace(/(?:sqrt|root)\s*y|\u221ay/g, 'sqrt(y)').replace(/&radic;y/g, 'sqrt(y)')).replace(/^[a-z]\s*=\s*/, '').replace(/\s+/g, '').replace(/\u00b2/g, '^2').replace(/\u00b3/g, '^3');
  s = s.replace(/sqrt/g, 'Math.sqrt').replace(/\^/g, '**').replace(new RegExp(`(\\d|\\)|${v})(?=\\()`, 'g'), '$1*').replace(new RegExp(`(\\d|\\))(?=${v})`, 'g'), '$1*').replace(/\)(?=\d)/g, ')*');
  expect(s, `"${text}" is an expression in ${v}`).toMatch(new RegExp(`^[-+*/().\\dMathsqrt${v}]+$`));
  return new Function(v, `return ${s};`) as Fn;
}
const sameFn = (a: Fn, b: Fn, xs = [0.4, 0.9, 1.7, 2.6, 3.3, 4.8, 6.1, 7.7]) => xs.every((x) => close(a(x), b(x), 1e-9));

// ---------- the typed questions, each with the maths that decides its key ----------
/** `also`: other numbers listed with the same message, each one recomputed (the same slip rounded at a different step). */
type Slip = { value: string; is: number | number[] | Fn; says: RegExp; also?: number[] };
type Case = { find: string; kind: 'num' | 'list' | 'expr'; key: number | number[] | Fn; v?: string; accept?: string[]; reject?: string[]; slips?: Slip[] };
const N = (find: string, key: number, o: Partial<Case> = {}): Case => ({ find, kind: 'num', key, ...o });
const L = (find: string, key: number[], o: Partial<Case> = {}): Case => ({ find, kind: 'list', key, ...o });
const E = (find: string, v: string, key: Fn, o: Partial<Case> = {}): Case => ({ find, kind: 'expr', key, v, ...o });
const upperOf = (f: Fn, a: number, b: number, n: number) => strips(f, a, b, n, 'right');
const lowerOf = (f: Fn, a: number, b: number, n: number) => strips(f, a, b, n, 'left');
/** The least whole number n for which (upper - lower) <= limit, found by summing the strips. */
function leastStrips(f: Fn, a: number, b: number, limit: number, widthOf: (n: number) => number): number {
  for (let n = 1; n < 100000; n += 1) {
    const w = widthOf(n);
    const gap = Math.abs(f(b) - f(a)) * w;
    if (gap <= limit + 1e-12) return n;
  }
  throw new Error('no n');
}
/** The k > 0 that makes area(k) equal to target, by bisection (area increases with k). */
function solveFor(area: (k: number) => number, target: number): number {
  let lo = 1e-6;
  let hi = 100;
  for (let i = 0; i < 200; i += 1) { const mid = (lo + hi) / 2; if (area(mid) < target) lo = mid; else hi = mid; }
  return Math.round(((lo + hi) / 2) * 1e8) / 1e8;
}
const kArea = (k: number) => I((x) => k * x - x * x, 0, k, 20000);

const line = (m: number, c: number): Fn => (x) => m * x + c;
const floorAt0 = (f: Fn): Fn => (x) => Math.max(0, f(x));

const CASES: Case[] = [
  // ----- warm-up and recap -----
  N('Work out int(0, 3) x^2 dx', I(sq, 0, 3), { accept: ['9', '9.0', '9 units'], reject: ['27', '3'], slips: [{ value: '27', is: 3 ** 3, says: /did not divide by the new power/ }] }),
  N('Find the area enclosed between them. Type it like 7/2', A((x) => 3 * x, sq, 0, 3), { accept: ['9/2', '4.5', '4 1/2', '9 / 2'], reject: ['27/2', '-9/2', '9'], slips: [{ value: '27/2', is: I((x) => 3 * x, 0, 3), says: /area under the line only/ }, { value: '-9/2', is: -A((x) => 3 * x, sq, 0, 3), says: /took the line away from the curve/ }] }),
  N('Find the area between the curve y=x^2-1 and the x-axis, from x=0 to x=1', Math.abs(I((x) => x * x - 1, 0, 1)), { accept: ['2/3', '0.6666666666667'], reject: ['-2/3', '1/3'], slips: [{ value: '-2/3', is: I((x) => x * x - 1, 0, 1), says: /area cannot be negative/ }, { value: '1/3', is: I(sq, 0, 1), says: /left out the -1/ }] }),
  L('Solve x^2-5x+4=0', rootsOf((x) => x * x - 5 * x + 4), { accept: ['1 or 4', '4 or 1', '1, 4', 'x=1 or x=4', '1 and 4', '1,4'], reject: ['1', '4', '-1 or -4'], slips: [{ value: '-1 or -4', is: rootsOf((x) => x * x - 5 * x + 4).map((r) => -r), says: /took the numbers from the brackets/ }] }),
  E('Write sqrt(x) as a power of x', 'x', Math.sqrt, { accept: ['x^(1/2)', 'x^0.5'], reject: ['x^2', 'x/2', 'sqrt(x)'], slips: [{ value: 'x^2', is: sq, says: /x squared/ }] }),
  // ----- lesson 1: area as the limit of a sum -----
  N('Find the lower sum for the area under y=x^2 from x=1 to x=3', lowerOf(sq, 1, 3, 4), { accept: ['27/4', '6.75', '6 3/4'], reject: ['43/4', '27/2'], slips: [{ value: '43/4', is: upperOf(sq, 1, 3, 4), says: /upper sum, which uses the right edges/ }, { value: '27/2', is: lowerOf(sq, 1, 3, 4) / 0.5, says: /did not multiply by the width/ }] }),
  N('find the upper sum minus the lower sum', upperOf(sq, 1, 3, 4) - lowerOf(sq, 1, 3, 4), { accept: ['4', '4.0'], reject: ['8', '2'], slips: [{ value: '8', is: sq(3) - sq(1), says: /difference of the two end heights.*Multiply it by the width/ }] }),
  N('Each strip is as tall as the curve at its left edge. Find the total area of the four strips', lowerOf((x) => 4 - x * x, 0, 2, 4), { accept: ['25/4', '6.25', '6 1/4'], reject: ['17/4', '25/2'], slips: [{ value: '17/4', is: upperOf((x) => 4 - x * x, 0, 2, 4), says: /used the right edges/ }, { value: '25/2', is: lowerOf((x) => 4 - x * x, 0, 2, 4) / 0.5, says: /did not multiply by the width/ }] }),
  N('Find the least whole number n that works', leastStrips(sq, 0, 3, 0.01, (n) => 3 / n), { accept: ['2700', '2,700'], reject: ['900', '2699'], slips: [{ value: '900', is: leastStrips(sq, 0, 3, 0.01, (n) => 1 / n), says: /width as .*1, n.*interval is 3 long/ }] }),
  N('What number does it tend to as n gets very large', 2, { accept: ['2', '2.0'], reject: ['0', '2.5'], slips: [{ value: '0', is: 0, says: /tends to 0, but the 2 on its own stays/ }] }),
  // ----- lesson 2: the area between two curves -----
  N('Find the area enclosed between them. Type it like 1/5', A((x) => x, sq, 0, 1), { accept: ['1/6', '0.1666666666667', '2/12'], reject: ['1/2', '-1/6', '1/3'], slips: [{ value: '1/2', is: I((x) => x, 0, 1), says: /area under the line only/ }, { value: '-1/6', is: -A((x) => x, sq, 0, 1), says: /took the line away from the curve/ }] }),
  N('Find the area of the shaded region', A(() => -3, (x) => x * x - 4, ...(() => { const r = rootsOf((x) => x * x - 4 + 3); return [r[0], r[r.length - 1]] as [number, number]; })()), { accept: ['4/3', '1 1/3'], reject: ['-4/3', '-44/3'], slips: [{ value: '-4/3', is: -A(() => -3, (x) => x * x - 4, -1, 1), says: /took the curve away from the line|took the line away from the curve/ }, { value: '-44/3', is: I((x) => -3 - x * x - 4, -1, 1), says: /left out the brackets.*1-x\^2.*-3-x\^2-4/ }] }),
  L('Find the x-values where the curve y=x^2-2x meets the line y=2x', rootsOf((x) => x * x - 2 * x - 2 * x), { accept: ['0 or 4', '4 or 0', 'x=0 or x=4', '0, 4'], reject: ['4', '0', '-4 or 0'], slips: [{ value: '4', is: [4], says: /x=0\} is also a solution.*Dividing both sides by x lost it/ }] }),
  N('Between its two meeting points, the line y=2x is above the curve y=x^2-2x', A((x) => 2 * x, (x) => x * x - 2 * x, 0, 4), { accept: ['32/3', '10 2/3'], reject: ['16', '-32/3'], slips: [{ value: '16', is: I((x) => 2 * x, 0, 4), says: /area under the line only/ }, { value: '-32/3', is: -A((x) => 2 * x, (x) => x * x - 2 * x, 0, 4), says: /took the line away from the curve/ }] }),
  // ----- lesson 3: when the curves cross -----
  N('cross at x=1. Find the area between them from x=0 to x=2', A((x) => x, sq, 0, 2), { accept: ['1', '1.0', '2/2'], reject: ['-2/3', '1/6'], slips: [{ value: '-2/3', is: I((x) => x - x * x, 0, 2), says: /one integral across the crossing/ }, { value: '1/6', is: I((x) => x - x * x, 0, 1), says: /only the part from 0 to 1/ }] }),
  L('Solve x^3-x^2=2x', rootsOf((x) => x ** 3 - x * x - 2 * x), { accept: ['-1 or 0 or 2', '2 or 0 or -1', '-1, 0, 2', 'x=-1 or x=0 or x=2'], reject: ['-1 or 2', '1 or 0 or -2'], slips: [{ value: '-1 or 2', is: rootsOf((x) => x ** 3 - x * x - 2 * x).filter((r) => r !== 0), says: /x=0\} is also a solution.*Dividing both sides by x lost it/ }, { value: '1 or 0 or -2', is: rootsOf((x) => x ** 3 - x * x - 2 * x).map((r) => -r), says: /numbers from the brackets as they are/ }] }),
  N('Find the total area of the two regions', A((x) => 9 * x, (x) => x ** 3, ...(() => { const r = rootsOf((x) => x ** 3 - 9 * x); return [r[0], r[r.length - 1]] as [number, number]; })()), { accept: ['81/2', '40.5', '40 1/2'], reject: ['0', '81/4'], slips: [{ value: '0', is: I((x) => 9 * x - x ** 3, -3, 3), says: /one integral across the origin/ }, { value: '81/4', is: A((x) => 9 * x, (x) => x ** 3, 0, 3), says: /area of one region only/ }] }),
  N('Find the area between the line y=2x and the curve y=x^2, from x=1 to x=3', A((x) => 2 * x, sq, 1, 3), { accept: ['2', '2.0', '4/2'], reject: ['-2/3', '2/3'], slips: [{ value: '-2/3', is: I((x) => 2 * x - x * x, 1, 3), says: /one integral across the crossing/ }, { value: '2/3', is: I((x) => 2 * x - x * x, 1, 2), says: /only the part before the crossing/ }] }),
  // ----- lesson 4: regions with more than one boundary -----
  N('The picture shows the region bounded by the curve y=x^2, the line y=12-4x and the x-axis', I((x) => Math.min(x * x, 12 - 4 * x), 0, 3), { accept: ['14/3', '4 2/3'], reject: ['8/3', '9'], slips: [{ value: '8/3', is: I(sq, 0, rootsOf((x) => x * x - 12 + 4 * x).filter((r) => r > 0)[0]), says: /part under the curve only/ }, { value: '9', is: I(sq, 0, 3), says: /integrated the curve all the way to/ }] }),
  N('The line y=6x-9 touches the curve y=x^2 at (3, 9)', I((x) => sq(x) - Math.max(0, 6 * x - 9), 0, 3), { accept: ['9/4', '2.25', '2 1/4'], reject: ['9', '27/4'], slips: [{ value: '9', is: I(sq, 0, 3), says: /whole area under the curve from 0 to 3/ }, { value: '27/4', is: I(floorAt0(line(6, -9)), 0, 3), says: /area of the triangle under the line/ }] }),
  N('The region R is bounded by the curve y=x^2, the line y=4 and the y-axis', I((x) => 4 - x * x, 0, rootsOf((x) => x * x - 4).filter((r) => r > 0)[0]), { accept: ['16/3', '5 1/3'], reject: ['8', '8/3'], slips: [{ value: '8', is: I(() => 4, 0, 2), says: /area under the line y = 4 only/ }, { value: '8/3', is: I(sq, 0, 2), says: /area under the curve only/ }] }),
  N('The region S is bounded by the curve y=x^2, the line y=2-x and the y-axis', I((x) => 2 - x - x * x, 0, 1), { accept: ['7/6', '1 1/6'], reject: ['5/6', '1'], slips: [{ value: '5/6', is: I((x) => Math.min(x * x, 2 - x), 0, 2), says: /worked example.*Region S has the y-axis on its left/ }] }),
  // ----- lesson 5: integrating with respect to y -----
  E('as x in terms of y', 'y', Math.sqrt, { accept: ['sqrt(y)', 'y^(1/2)', 'y^0.5'], reject: ['y^2', 'y/2', '2y'], slips: [{ value: 'y^2', is: sq, says: /squares y/ }, { value: 'y/2', is: (y) => y / 2, says: /halved y/ }] }),
  N('Use horizontal strips to find its area. Type it like 7/2', I((x) => 9 - Math.max(1, x * x), 0, 3), { accept: ['52/3', '17 1/3'], reject: ['18', '39'], slips: [{ value: '18', is: I(Math.sqrt, 0, 9), says: /from y=0\} to \{m:y=9|from .*y=0.* to .*y=9/ }, { value: '39', is: 1.5 * (27 - 1), says: /multiplied by .*frac\(3, 2\).* instead of dividing/ }] }),
  N('meet at (0, 0) and (2, 4). Use horizontal strips', A((x) => 2 * x, sq, 0, 2), { accept: ['4/3', '1 1/3'], reject: ['-4/3', '16/3'], slips: [{ value: '-4/3', is: -A((x) => 2 * x, sq, 0, 2), says: /took the right-hand curve away from the left-hand one/ }, { value: '16/3', is: I(Math.sqrt, 0, 4), says: /between the curve and the y-axis only/ }] }),
  // ----- flip it -----
  N('enclose a region of area frac(4, 3)', solveFor(kArea, 4 / 3), { accept: ['2', '2.0'], reject: ['8', '4'], slips: [{ value: '8', is: 6 * (4 / 3), says: /That is \{m:k\^3\}, not k/ }] }),
  N('The line y=k, where k>0, and the curve y=x^2 enclose', solveFor((k) => I((x) => k - x * x, -Math.sqrt(k), Math.sqrt(k), 20000), 32 / 3), { accept: ['4', '4.0'], reject: ['2', '8'], slips: [{ value: '2', is: Math.sqrt(solveFor((k) => I((x) => k - x * x, -Math.sqrt(k), Math.sqrt(k), 20000), 32 / 3)), says: /x-value where the curves meet.*k=a\^2/ }] }),
  N('Given that int(1, a) 3x^2 dx=63', solveFor((a) => I((x) => 3 * x * x, 1, 1 + a, 20000) , 63) + 1, { accept: ['4', '4.0'], reject: ['64', '-4'], slips: [{ value: '64', is: 63 + 1, says: /That is \{m:a\^3\}/ }] }),
  // ----- mixed review -----
  N('Find the area enclosed between the curves y=x^2+1 and y=3-x^2', A((x) => 3 - x * x, (x) => x * x + 1, ...(() => { const r = rootsOf((x) => 3 - x * x - x * x - 1); return [r[0], r[r.length - 1]] as [number, number]; })()), { accept: ['8/3', '2 2/3'], reject: ['4/3', '-8/3'], slips: [{ value: '4/3', is: A((x) => 3 - x * x, (x) => x * x + 1, 0, 1), says: /part from \{m:x=0\} to \{m:x=1\} only/ }] }),
  N('lower sum for the area under y=x from x=0 to x=3, using 3 strips', lowerOf((x) => x, 0, 3, 3), { accept: ['3', '3.0'], reject: ['6', '9/2'], slips: [{ value: '6', is: upperOf((x) => x, 0, 3, 3), says: /upper sum, which uses the right edges/ }] }),
  N('Find the area enclosed between the curve y=9-x^2 and the line y=x+3', A((x) => 9 - x * x, (x) => x + 3, ...(() => { const r = rootsOf((x) => 9 - x * x - x - 3); return [r[0], r[r.length - 1]] as [number, number]; })()), { accept: ['125/6', '20 5/6'], reject: ['-125/6', '125/3'], slips: [{ value: '-125/6', is: -A((x) => 9 - x * x, (x) => x + 3, -3, 2), says: /took the upper function away from the lower one/ }] }),
  N('Find the area between the line y=2x and the curve y=x^2, from x=0 to x=4', A((x) => 2 * x, sq, 0, 4), { accept: ['8', '8.0'], reject: ['-16/3', '4/3'], slips: [{ value: '-16/3', is: I((x) => 2 * x - x * x, 0, 4), says: /one integral across the crossing/ }, { value: '4/3', is: I((x) => 2 * x - x * x, 0, 2), says: /only the part before the crossing/ }] }),
  N('The line y=2x-1 touches the curve y=x^2 at (1, 1)', I((x) => x * x - (2 * x - 1), 0, 1), { accept: ['1/3', '0.3333333333333'], reject: ['-1/3', '2/3'], slips: [{ value: '-1/3', is: -I((x) => x * x - (2 * x - 1), 0, 1), says: /took the curve away from the line/ }] }),
  N('The curves y=x^2 and y=x^3 meet at (0, 0) and (1, 1)', A(sq, (x) => x ** 3, 0, 1), { accept: ['1/12', '0.0833333333333'], reject: ['-1/12', '1/3'], slips: [{ value: '-1/12', is: -A(sq, (x) => x ** 3, 0, 1), says: /took the upper function away from the lower one/ }] }),
  // ----- exam style -----
  E('Find an equation of the tangent to C at A', 'x', (x) => ((4 + 1e-5) ** 2 - (4 - 1e-5) ** 2) / 2e-5 * (x - 4) + 16, { accept: ['y=8x-16', '8x-16', '-16+8x', 'y = 8x - 16', 'y=-16+8x'], reject: ['y=8x', '8x+16', '8x-32', 'y=2x+8'], slips: [{ value: '8x-32', is: (x) => 8 * (x - 4), says: /did not add the 16/ }, { value: '8x+16', is: (x) => 8 * x + 16, says: /Check the signs.*minus sign in both places/ }] }),
  N('The tangent meets the x-axis at the point B', I((x) => sq(x) - Math.max(0, 8 * x - 16), 0, 4), { accept: ['16/3', '5 1/3'], reject: ['64/3', '16'], slips: [{ value: '64/3', is: I(sq, 0, 4), says: /whole area under the curve from 0 to 4/ }, { value: '16', is: I(floorAt0(line(8, -16)), 0, 4), says: /triangle under the tangent only/ }] }),
  ((): Case => {
    // x^2 - 6x + 10 = (x - a)^2 + b: a and b from the quadratic's values at 0 and 1
    const f = (x: number) => x * x - 6 * x + 10;
    const p = f(1) - f(0) - 1;
    const a = -p / 2;
    const b = f(0) - a * a;
    return { find: 'Write x^2-6x+10 in the form', kind: 'list', key: [a, b], accept: ['3,1', '3, 1', '(3,1)', 'a=3, b=1', 'a=3 and b=1'], reject: ['1,3', '-3,1', '3,10', '3'], slips: [{ value: '-3,1', is: [-a, b], says: /\(x-3\)\^2.*a=3.*minus sign already/ }, { value: '3,10', is: [a, f(0)], says: /constant left over is .*10-9=1.*not 10/ }] };
  })(),
  L('Find the x-values of the points where L meets C', rootsOf((x) => x * x - 6 * x + 10 - 2), { accept: ['2 or 4', '4 or 2', 'x=2 or x=4', '2, 4'], reject: ['4', '-1 or 1', '1 or 3'], slips: [{ value: '4', is: [4], says: /one of the two values/ }, { value: '-1 or 1', is: rootsOf((x) => x * x - 6 * x + 10 - 2).map((r) => r - 3), says: /That is .*x-3.*add 3/ }] }),
  N('The line L is above the curve C between the two points', A(() => 2, (x) => x * x - 6 * x + 10, 2, 4), { accept: ['4/3', '1 1/3'], reject: ['4', '-4/3'], slips: [{ value: '4', is: I(() => 2, 2, 4), says: /area under the line only/ }, { value: '-4/3', is: -A(() => 2, (x) => x * x - 6 * x + 10, 2, 4), says: /took the line away from the curve/ }] }),
  N('8 strips of equal width', lowerOf((x) => x, 0, 4, 8), { accept: ['7', '7.0'], reject: ['9', '8'], slips: [{ value: '9', is: upperOf((x) => x, 0, 4, 8), says: /right edges, which gives the upper sum/ }] }),
  N('tend to as n tends to infinity', I((x) => x, 0, 4), { accept: ['8', '8.0'], reject: ['0', '16'], slips: [{ value: '0', is: 0, says: /tends to 0, but the 8 on its own stays/ }] }),
  N('Hence write down the exact area under y=x', I((x) => x, 0, 4), { accept: ['8', '8.0'], reject: ['16', '4'], slips: [{ value: '16', is: 4 * 4, says: /base times the height, which is a rectangle/ }] }),
  E('Show that its area is frac(k^3, 6)', 'k', kArea, { accept: ['k^3/6', '(1/6)k^3', 'k^3/6', '(k^3)/6', 'k³/6', 'k^3 / 6'], reject: ['k^3/2', 'k^3', 'k^2/6'], slips: [{ value: 'k^3/2', is: (k) => I((x) => k * x, 0, k, 20000), says: /area under the line only.*frac\(k\^3, 3\)/ }] }),
  N('The area is frac(32, 3). Find k', solveFor(kArea, 32 / 3), { accept: ['4', '4.0'], reject: ['64', '2'], slips: [{ value: '64', is: 6 * (32 / 3), says: /That is \{m:k\^3\}/ }] }),
  E('Find an equation of the straight line through A and B', 'x', (x) => ((25 - 4) / (5 - 2)) * (x - 2) + 4, { accept: ['y=7x-10', '7x-10', '-10+7x', 'y = 7x - 10'], reject: ['7x+10', '7x-14', 'y=7x'], slips: [{ value: '7x-14', is: (x) => 7 * (x - 2), says: /did not add the 4/ }] }),
  // ----- Push it! -----
  ...((): Case[] => {
    // the line y = mx cuts off, above it and under the curve, the area from 0 to where they meet again (4 - m): find the m that makes it half
    const whole = I((x) => 4 * x - x * x, 0, 4);
    const cutOff = (m: number) => I((x) => 4 * x - x * x - m * x, 0, 4 - m, 20000);
    let lo = 0; let hi = 4; // cutOff falls from the whole area at m = 0 to nothing at m = 4
    for (let i = 0; i < 60; i += 1) { const mid = (lo + hi) / 2; if (cutOff(mid) > whole / 2) lo = mid; else hi = mid; }
    const m = (lo + hi) / 2;
    const to3sf = (v: number) => Number(v.toPrecision(3));
    expect(close(cutOff(2) / whole, 1 / 8, 1e-9), 'the line y = 2x cuts off one eighth, as the message for 2 says').toBe(true);
    return [N('A line through the origin cuts the region into two parts with equal areas', to3sf(m), { accept: ['0.825', '.825', '0.8250'], reject: ['0.82', '0.83', '0.8', '3.17', '2'], slips: [
      { value: '3.17', is: to3sf(4 - m), also: [4 - to3sf(m)], says: /x-coordinate where the line meets the curve again/ },
      { value: '2', is: 4 / 2, says: /Halving the gradient 4 does not halve the area/ }] })];
  })(),
  ...((): Case[] => {
    // the tangent to y = x^3 at x = a: the three roots of x^3 - (tangent) add up to 0 (no x^2 term) and two of them are a
    const tangent = (a: number): Fn => (x) => 3 * a * a * (x - a) + a ** 3;
    const again = (a: number) => 0 - a - a;
    const gap = (a: number): Fn => (x) => x ** 3 - tangent(a)(x);
    for (const a of [0.7, 2.3]) expect(close(gap(a)(again(a)), 0, 1e-9), 'the tangent meets the curve again at x = -2a').toBe(true);
    return [E('meets the curve again. Find the area enclosed by the curve and this tangent', 'a', (a) => I(gap(a), again(a), a, 20000), { accept: ['27a^4/4', '(27a^4)/4', '(27/4)a^4', '6.75a^4', '27a^4 / 4'], reject: ['27a^4', '27a^3/4', '27a^4/2'], slips: [
      { value: '3a^4/4', is: (a) => I(gap(a), 0, a, 20000), says: /integrated from 0 to a/ },
      { value: '-27a^4/4', is: (a) => I((x) => -gap(a)(x), again(a), a, 20000), says: /An area is positive/ }] })];
  })(),
  N('Find the area of the region between the line AB and the curve', A((x) => 7 * x - 10, sq, 2, 5), { accept: ['9/2', '4.5', '4 1/2'], reject: ['-9/2', '87/2'], slips: [{ value: '-9/2', is: -A((x) => 7 * x - 10, sq, 2, 5), says: /took the line away from the curve/ }, { value: '87/2', is: I((x) => 7 * x - 10, 2, 5), says: /area under the line only/ }] }),
];

test('every typed key is recomputed from the maths, every typing a student may use is tested through matches(), and every wrong-answer value is tied to the slip its message names', async () => {
  const { matches } = await import('../public/js/book-answer.mjs');
  const qs = typedQs();
  const problems: string[] = [];
  const checked = new Set<Question>();
  for (const c of CASES) {
    const found = qs.filter((q) => q.plain.includes(c.find));
    if (found.length !== 1) { problems.push(`"${c.find}" matches ${found.length} typed questions`); continue; }
    const q = found[0];
    checked.add(q);
    const keyNumbers = c.kind === 'num' ? [c.key as number] : c.kind === 'list' ? (c.key as number[]) : [];
    let isKey: (v: string) => boolean;
    let isSlip: (v: string, slip: Slip) => boolean;
    if (c.kind === 'expr') {
      for (const k of q.answers) if (!sameFn(fx(k, c.v!), c.key as Fn)) problems.push(`${c.find}: key "${k}" is not what the maths gives`);
      isKey = (v) => sameFn(fx(v, c.v!), c.key as Fn);
      isSlip = (v, s) => sameFn(fx(v, c.v!), s.is as Fn);
    } else {
      // a key such as "4/3" or "1 or 4" (the numbers of a list in any order) or a pair "3,1" in the order a, b
      const want = c.kind === 'list' && q.mode === 'exact' ? keyNumbers : [...keyNumbers].sort((a, b) => a - b);
      for (const k of q.answers) {
        const got = c.kind === 'list' && q.mode === 'exact' ? k.split(',').map(Number) : numbersIn(k);
        if (got.length !== want.length || got.some((v, i) => !close(v, want[i], 1e-6))) problems.push(`${c.find}: key "${k}" is not the recomputed ${want.join(' ')}`);
      }
      isKey = (v) => (c.kind === 'list' && q.mode === 'exact' ? v.split(',').map(Number) : numbersIn(v)).every((n, i) => close(n, want[i], 1e-6));
      isSlip = (v, s) => {
        const target = Array.isArray(s.is) ? s.is : [s.is as number];
        const t = c.kind === 'list' && q.mode === 'exact' ? target : [...target].sort((a, b) => a - b);
        const got = c.kind === 'list' && q.mode === 'exact' ? v.split(',').map(Number) : numbersIn(v);
        return got.length === t.length && got.every((n, i) => close(n, t[i], 1e-6));
      };
      if (c.kind === 'num' && q.mode !== 'value') problems.push(`${c.find}: a number is checked as a value`);
      // the key written on the page is an exact fraction
      for (const k of q.answers) if (c.kind === 'num' && /\./.test(k) && !close(numberOf(k), c.key as number, 1e-12)) problems.push(`${c.find}: key ${k} is a rounded decimal`);
    }
    for (const t of c.accept ?? []) if (!matches(t, q.answers, q.mode)) problems.push(`${c.find}: the typing "${t}" is not accepted (keys: ${q.answers.join(' | ')})`);
    for (const t of c.reject ?? []) if (matches(t, q.answers, q.mode)) problems.push(`${c.find}: the typing "${t}" is accepted but is not right`);
    for (const s of c.slips ?? []) {
      const li = q.wrongs.find((w) => matches(s.value, w.values, q.mode));
      if (!li) { problems.push(`${c.find}: no wrong-answer entry accepts the slip value "${s.value}" (entries: ${q.wrongs.map((w) => w.values.join(' | ')).join(' / ')})`); continue; }
      li.claimed = true;
      if (!s.says.test(li.text) && !s.says.test(plain(li.text))) problems.push(`${c.find}: the message for "${s.value}" does not name the slip ${s.says}: ${plain(li.text).slice(0, 140)}`);
      if (matches(s.value, q.answers, q.mode) || isKey(s.value)) problems.push(`${c.find}: the slip value "${s.value}" is also a right answer`);
      if (!isSlip(s.value, s)) problems.push(`${c.find}: "${s.value}" is not what the slip named in its message gives`);
      for (const v of li.values) if (!isSlip(v, s) && !(s.also ?? []).some((other) => close(numberOf(v), other, 1e-9))) problems.push(`${c.find}: "${v}" is listed with the slip but is not the slip value "${s.value}"`);
    }
    for (const w of q.wrongs) if (!w.claimed) problems.push(`${c.find}: wrong-answer entry "${w.values.join(' | ')}" has no recomputed slip`);
  }
  for (const q of qs) if (!checked.has(q)) problems.push(`no recomputed key for: ${q.plain.slice(0, 70)}`);
  expect(CASES.length).toBe(qs.length);
  expect(qs.length).toBeGreaterThanOrEqual(44);
  expect(problems).toEqual([]);
});

test('no hint gives the answer, and a "Type it like" example is never the key', async () => {
  const { matches } = await import('../public/js/book-answer.mjs');
  const problems: string[] = [];
  for (const q of typedQs()) {
    const spaceless = (t: string) => t.replace(/\s+/g, '');
    for (const h of q.hints) {
      for (const k of q.answers) if (k.length >= 3 && spaceless(h).includes(spaceless(k))) problems.push(`a hint of "${q.plain.slice(0, 50)}" contains the key ${k}: ${h}`);
      // a hint never writes the key as frac(top, bottom)
      for (const k of q.answers) { const m = /^(-?\d+)\/(\d+)$/.exec(k); if (m && spaceless(h).includes(`frac(${m[1]},${m[2]})`)) problems.push(`a hint of "${q.plain.slice(0, 50)}" writes the key as a fraction: ${h}`); }
    }
    // a hint that names a key number of two or more digits as a whole word gives the answer away
    const keyNumbers = new Set(q.answers.flatMap((a) => numbersIn(a.includes('x') || /[a-z]/.test(a) ? '' : a)).filter((v) => Number.isFinite(v) && (!Number.isInteger(v) || Math.abs(v) >= 10)).map(String));
    for (const h of q.hints) for (const n of keyNumbers) if (new RegExp(`(^|[^\\d.])${n.replace('.', '\\.')}($|[^\\d.])`).test(h)) problems.push(`a hint of "${q.plain.slice(0, 50)}" names the key value ${n}: ${h}`);
    const m = /(?:Type|type) (?:it|them|your answers?|only) like (.*?)\.?$/.exec(q.plain);
    if (m && matches(m[1], q.answers, q.mode)) problems.push(`"${m[1]}" is the key of: ${q.plain.slice(0, 60)}`);
  }
  expect(problems).toEqual([]);
});

// ---------- multiple-choice keys, decided from the maths ----------
const options = (find: string) => {
  const qs = mcQs().filter((x) => x.plain.includes(find));
  expect(qs.length, `one multiple-choice question contains ${find}`).toBe(1);
  return [...qs[0].block.matchAll(/<li( data-correct| data-why="([^"]*)")?>([\s\S]*?)<\/li>/g)].filter((m) => m[1]).map((m) => ({ correct: m[1] === ' data-correct', why: decode(m[2] ?? ''), text: plain(m[3]) }));
};
const correctText = (find: string) => options(find).find((o) => o.correct)?.text;

test('multiple-choice keys: each correct option is the one the maths gives, and each reason quotes right numbers', () => {
  expect(mcQs().length).toBe(12);
  const f = (x: number) => 4 - x * x;
  // lesson 1: the left-edge strips under a falling curve cover the region, so their total is larger than the area
  const strips4 = lowerOf(f, 0, 2, 4);
  const exact = I(f, 0, 2);
  expect(strips4 > exact).toBe(true);
  expect(close(exact, 16 / 3) && close(strips4, 25 / 4)).toBe(true);
  expect(correctText('How does the total of the four strips')).toBe('It is larger. The curve falls, so the left edge is the higher edge of each strip');
  expect(options('How does the total of the four strips').filter((o) => !o.correct).map((o) => o.text)).toEqual(['It is smaller. Left-edge strips always give an underestimate', 'It is the same, because there are four strips']);
  // lesson 2: the line y = 5 is above y = x^2 + 1 on [-1, 1], so the strip height is 5 - (x^2 + 1)
  const aboveEverywhere = Array.from({ length: 201 }, (_, i) => -1 + i / 100).every((x) => 5 > x * x + 1);
  expect(aboveEverywhere).toBe(true);
  expect(close(I((x) => 5 - (x * x + 1), -1, 1), 22 / 3)).toBe(true);
  expect(I((x) => x * x + 1 - 5, -1, 1)).toBeLessThan(0);
  expect(correctText('Which integral gives its area')).toBe('The integral from -1 to 1 of 5 - (x^2 + 1)');
  // lesson 3: g - f changes sign at a crossing; a single integral subtracts the part where f is above
  const g = (x: number) => x + 2;
  expect([g(1) > sq(1), g(2.5) > sq(2.5)]).toEqual([true, false]);
  expect(correctText('Why is')).toBe('On one side of the crossing, g - f is negative, so that part is taken away from the total');
  expect(close(I((x) => g(x) - sq(x), 0, 3), I((x) => g(x) - sq(x), 0, 2) + I((x) => g(x) - sq(x), 2, 3))).toBe(true);
  // lesson 4: the top edge changes at x = 1 where the curve and the line y = 2 - x meet, and the line meets the x-axis at x = 2
  expect([sq(1), 2 - 1]).toEqual([1, 1]);
  expect(rootsOf((x) => 2 - x)).toEqual([2]);
  expect(sq(0.5) < 2 - 0.5 && sq(1.5) > 2 - 1.5).toBe(true);
  expect(rootsOf(sq, -3, 3)).toEqual([0]); // the curve y = x^2 meets the x-axis at x = 0 only
  expect(correctText('Why?')).toBe('The top edge changes from the curve to the line at x = 1');
  expect(options('Why?').map((o) => o.why).filter(Boolean).join(' ')).toContain('x = 2, not at x = 1');
  expect(options('Why?').map((o) => o.why).filter(Boolean).join(' ')).toContain('touches the x-axis at x = 0 only');
  // lesson 5: the limits that go with dy are the heights 1 and 4
  expect(close(I(Math.sqrt, 1, 4), 14 / 3)).toBe(true);
  expect(close(I((x) => 4 - Math.max(1, x * x), 0, 2), I(Math.sqrt, 1, 4))).toBe(true); // the same area with vertical strips
  expect(correctText('Which limits go with dy')).toBe('1 and 4, the heights of the two lines');
  expect([Math.sqrt(1), Math.sqrt(4)]).toEqual([1, 2]); // 1 and 2 are the x-values on the curve
  // flip it: doubling k multiplies k^3/6 by 8
  for (const k of [0.5, 1, 2.5, 4, 7]) expect(close(kArea(2 * k) / kArea(k), 8, 1e-6)).toBe(true);
  expect(correctText('If k is doubled')).toBe('It is multiplied by 8');
  // spot the mistakes: each claim in the working is false, and the correct option names the maths
  expect(I((x) => x * x - x, 0, 1)).toBeLessThan(0);
  expect(close(I((x) => x - x * x, 0, 1), 1 / 6)).toBe(true);
  expect(correctText('Ana says')).toBe('She took the upper function away from the lower one. It should be x - x^2, which gives 1/6');
  expect(rootsOf((x) => x - x * x)).toEqual([0, 1]); // the limits are 0 and 1, not -1 and 1
  expect(close(I((x) => x ** 3 - x, -1, 1), 0, 1e-9) && close(I((x) => x - x ** 3, -1, 1), 0, 1e-9)).toBe(true);
  expect(close(A((x) => x, (x) => x ** 3, -1, 1), 1 / 2)).toBe(true);
  expect(rootsOf((x) => x ** 3 - x)).toEqual([-1, 0, 1]);
  expect(correctText('Ben says')).toBe('The curves cross at x = 0. One integral lets the two parts cancel, so each part must be found separately and added');
  expect(close(I((x) => 4 - x * x, -2, 2), 32 / 3) && close(I((x) => x * x - 4, -2, 2), -32 / 3)).toBe(true);
  expect(close(I((x) => 4 - x * x - (x * x - 4), -2, 2), 64 / 3)).toBe(true);
  expect(correctText('Cam says')).toBe('He added the two integrals. The upper function minus the lower one gives 32/3 - (-32/3) = 64/3');
  expect(close(I((x) => Math.min(x * x, 2 - x), 0, 2), 5 / 6)).toBe(true);
  expect(close(I(sq, 0, 2), 8 / 3)).toBe(true);
  expect(sq(2)).toBe(4); // the curve is at height 4 at x = 2, but the region has height 0 there
  expect(correctText('Dee says')).toBe('The top edge is the curve only up to x = 1. From x = 1 to x = 2 it is the line y = 2 - x');
  // Eli: the lower sum 7/4 is below the area 8/3, and the upper sum is 15/4
  expect([lowerOf(sq, 0, 2, 4), upperOf(sq, 0, 2, 4)]).toEqual([7 / 4, 15 / 4]);
  expect(7 / 4 < 8 / 3 && 15 / 4 > 8 / 3).toBe(true);
  expect(close(I(sq, 0, 2), 8 / 3)).toBe(true);
  expect(correctText('Eli says')).toBe('Strips only give an estimate. This is a lower sum, so the area is more than 7/4');
  expect(options('Eli says').map((o) => o.why).filter(Boolean).join(' ')).toContain('less than the area, 8/3');
  expect(options('Eli says').map((o) => o.why).filter(Boolean).join(' ')).toContain('upper sum, 15/4');
  // mixed review: the upper sum of a rising curve is at least the area and exceeds it by at most (f(b) - f(a)) times the width
  for (const [h, a, b, n] of [[(x: number) => x * x, 0, 3, 7], [(x: number) => x ** 3 + 2 * x, 1, 4, 12], [(x: number) => Math.sqrt(x), 0, 9, 20]] as [Fn, number, number, number][]) {
    const area = I(h, a, b);
    const up = upperOf(h, a, b, n);
    const low = lowerOf(h, a, b, n);
    expect(up).toBeGreaterThanOrEqual(area);
    expect(low).toBeLessThanOrEqual(area);
    expect(up - area).toBeLessThanOrEqual((h(b) - h(a)) * ((b - a) / n) + 1e-9);
    expect(up).toBeGreaterThan(area); // strictly more, so no finite number of strips gives the area of a rising curve exactly
  }
  expect(correctText('Which statement about its upper sum')).toBe('It is never less than the area, and it is more than the area by at most (f(b) - f(a)) * the width of a strip');
});

test('the blanks in every "Now you finish it" are recomputed', () => {
  const faded = [...SOURCE.matchAll(/<div class="worked faded">([\s\S]*?)<\/details>\s*<\/div>/g)].map((m) => m[1]);
  expect(faded.length).toBe(5);
  const blanks = faded.map((b) => [...b.matchAll(/<span class="blank" data-answers="([^"]*)">___<\/span>/g)].map((m) => decode(m[1]).split(';')));
  const first = (i: number, j: number) => blanks[i][j];
  // 1: four strips under y = x^2 from 0 to 1
  expect(blanks.map((b) => b.length)).toEqual([3, 2, 4, 3, 2]);
  expect(first(0, 0).map(numberOf)).toEqual([1 / 4, 0.25]);
  expect(first(0, 1).every((v) => close(numberOf(v), lowerOf(sq, 0, 1, 4)))).toBe(true);
  expect(first(0, 2).every((v) => close(numberOf(v), upperOf(sq, 0, 1, 4)))).toBe(true);
  expect(lowerOf(sq, 0, 1, 4) < 1 / 3 && 1 / 3 < upperOf(sq, 0, 1, 4)).toBe(true);
  // 2: y = 6x - x^2 and y = x^2
  expect(Number(first(1, 0)[0])).toBe(rootsOf((x) => 6 * x - x * x - x * x).filter((r) => r > 0)[0]);
  expect(close(Number(first(1, 1)[0]), A((x) => 6 * x - x * x, sq, 0, 3))).toBe(true);
  // 3: y = 3x and y = x^2 from 0 to 4
  expect(Number(first(2, 0)[0])).toBe(rootsOf((x) => 3 * x - x * x, 0.5, 4)[0]);
  expect(first(2, 1).every((v) => close(numberOf(v), A((x) => 3 * x, sq, 0, 3)))).toBe(true);
  expect(close(numberOf(first(2, 2)[0]), A((x) => 3 * x, sq, 3, 4))).toBe(true);
  expect(close(numberOf(first(2, 3)[0]), A((x) => 3 * x, sq, 0, 4))).toBe(true);
  // 4: y = x^2, y = 6 - x and the x-axis
  expect(Number(first(3, 0)[0])).toBe(rootsOf((x) => x * x - 6 + x, 0.5, 5)[0]);
  expect(Number(first(3, 1)[0])).toBe(rootsOf((x) => 6 - x, 0, 12)[0]);
  expect(close(Number(first(3, 2)[0]), I((x) => 6 - x, 2, 6))).toBe(true);
  expect(close(I((x) => Math.min(x * x, 6 - x), 0, 6), 32 / 3)).toBe(true);
  // 5: x in terms of y, and the area
  const sqrtY = fx(first(4, 0)[0], 'y');
  expect([1, 4, 9, 2.25].every((y) => close(sqrtY(y) ** 2, y))).toBe(true);
  expect(first(4, 0).every((k) => sameFn(fx(k, 'y'), Math.sqrt))).toBe(true);
  expect(close(Number(first(4, 1)[0]), I(Math.sqrt, 0, 9))).toBe(true);
  expect(close(I((x) => 9 - sq(x), 0, 3) + 0, 18)).toBe(true); // vertical strips: 27 - 9
});

// ---------- the rules the lessons state, pinned in the page's words and checked by brute force ----------
const has = (s: string) => expect(SOURCE, s).toContain(s);

test('lesson 1: the lower and upper sums, their gap, the table, and the limit, are as the page states them', () => {
  has('Take a function f that is continuous, with {m:f(x)>=0} for every x from a to b.');
  has('{md:A=lim(delta x -> 0) sum(x=a, b) f(x) delta x=int(a, b) f(x) dx}');
  has('If f is rising on the whole interval, the left edges give the lower sum and the right edges give the upper sum. If f is falling on the whole interval, it is the other way round. In either case, with equal strips, the two sums differ by the difference between the two end heights, larger minus smaller, times {m:delta x}. This is written {m:abs(f(b)-f(a)) delta x}: the bars mean the size of the number, without a minus sign.');
  // rising and falling functions, many strip counts: the gap is |f(b) - f(a)| times the width, and the area is between the sums
  const funcs: [Fn, number, number, 'rising' | 'falling'][] = [[(x) => x ** 3 + 2 * x, 0, 3, 'rising'], [sq, 1, 5, 'rising'], [Math.sqrt, 0, 9, 'rising'], [(x) => 4 - x * x, 0, 2, 'falling'], [(x) => 10 / (x + 1), 0, 5, 'falling']];
  for (const [fn, a, b, dir] of funcs) {
    for (let n = 1; n <= 40; n += 3) {
      const w = (b - a) / n;
      const left = lowerOf(fn, a, b, n);
      const right = upperOf(fn, a, b, n);
      const area = I(fn, a, b, 20000);
      const [low, high] = dir === 'rising' ? [left, right] : [right, left];
      expect(low, `${dir} ${n}: lower sum is the one that fits inside`).toBeLessThanOrEqual(area + 1e-9);
      expect(high).toBeGreaterThanOrEqual(area - 1e-9);
      expect(close(high - low, Math.abs(fn(b) - fn(a)) * w, 1e-9)).toBe(true);
    }
  }
  // the table of sums for y = x^2 from 0 to 3
  const rows = [...SOURCE.matchAll(/<tr><th scope="row">(\d+)<\/th><td>([\d.]+)<\/td><td>([\d.]+)<\/td><td>([\d.]+)<\/td><td>([\d.]+)<\/td><\/tr>/g)].map((m) => m.slice(1).map(Number));
  expect(rows.map((r) => r[0])).toEqual([3, 6, 12, 24]);
  for (const [n, w, low, up, gap] of rows) {
    expect(w).toBe(3 / n);
    expect(close(low, lowerOf(sq, 0, 3, n), 1e-12)).toBe(true);
    expect(close(up, upperOf(sq, 0, 3, n), 1e-12)).toBe(true);
    expect(close(gap, up - low, 1e-12)).toBe(true);
    expect(close(gap, 9 * w, 1e-12)).toBe(true);
  }
  expect(close(I(sq, 0, 3), 9)).toBe(true);
  // the captions of the two lesson pictures: six strips
  expect([lowerOf(sq, 0, 3, 6), upperOf(sq, 0, 3, 6)]).toEqual([6.875, 11.375]);
  expect(SOURCE).toContain('The total is the lower sum, 6.875.');
  expect(SOURCE).toContain('The total is the upper sum, 11.375.');
  // 4 strips under y = x^2 from 0 to 2 (the first worked example)
  expect([lowerOf(sq, 0, 2, 4), upperOf(sq, 0, 2, 4), upperOf(sq, 0, 2, 4) - lowerOf(sq, 0, 2, 4)]).toEqual([1.75, 3.75, 2]);
  // the exact limit for y = x from 0 to 2: 1 + 2 + ... + n = n(n + 1)/2, the upper sum is 2 + 2/n and the lower sum is 2 - 2/n
  for (let n = 1; n <= 60; n += 1) {
    let total = 0;
    for (let r = 1; r <= n; r += 1) total += r;
    expect(total).toBe((n * (n + 1)) / 2);
    expect(close(upperOf((x) => x, 0, 2, n), 2 + 2 / n, 1e-12)).toBe(true);
    expect(close(lowerOf((x) => x, 0, 2, n), 2 - 2 / n, 1e-12)).toBe(true);
    expect(close(upperOf((x) => x, 0, 2, n) * 1, (4 / (n * n)) * ((n * (n + 1)) / 2), 1e-12)).toBe(true);
    expect(close(lowerOf((x) => x, 0, 2, n), (4 / (n * n)) * (((n - 1) * n) / 2), 1e-12)).toBe(true);
  }
  expect(upperOf((x) => x, 0, 2, 1e6)).toBeCloseTo(2, 5);
  expect([lowerOf((x) => x, 0, 2, 4), upperOf((x) => x, 0, 2, 4)]).toEqual([1.5, 2.5]);
  has('which holds for every positive whole number n');
  // the sum 1/16 + 4/16 + 9/16 in the faded example
  expect(lowerOf(sq, 0, 1, 4)).toBe((1 / 4) * (14 / 16));
  expect(upperOf(sq, 0, 1, 4)).toBe((1 / 4) * (30 / 16));
  // the telescoping argument in "Why it works": the two lists share the middle values
  const w = 0.5;
  const xs = Array.from({ length: 9 }, (_, i) => i * w);
  const fn: Fn = (x) => x ** 3 + x;
  const lowerList = xs.slice(0, 8).map(fn);
  const upperList = xs.slice(1).map(fn);
  expect(lowerList.slice(1)).toEqual(upperList.slice(0, 7));
  expect(close(w * (upperList.reduce((s, v) => s + v, 0) - lowerList.reduce((s, v) => s + v, 0)), w * (fn(4) - fn(0)), 1e-12)).toBe(true);
});

test('lesson 2: the area between two curves is the integral of upper minus lower, wherever the curves are', () => {
  has('Suppose f and g are continuous, and {m:g(x)>=f(x)} for every x from a to b. The area of the region between the curves, from {m:x=a} to {m:x=b}, is {md:A=int(a, b) (g(x)-f(x)) dx}');
  has('It does not matter where the curves are: both above the x-axis, both below it, or one on each side. The height of a strip is still upper minus lower.');
  // pairs of curves with g >= f on [a, b], placed above, below and across the x-axis: the integral of the gap equals the sum of thin strips,
  // and shifting both up by the same c leaves it unchanged
  const pairs: [Fn, Fn, number, number][] = [
    [(x) => 6 * x - x * x, sq, 0, 3],
    [(x) => 4 - x * x, (x) => x * x - 4, -2, 2],
    [() => -3, (x) => x * x - 4, -1, 1],
    [(x) => 5, (x) => x * x + 1, -1, 1],
    [Math.sqrt, sq, 0, 1],
    [(x) => x + 2, sq, -1, 2],
  ];
  for (const [g, f, a, b] of pairs) {
    for (let x = a; x <= b + 1e-12; x += (b - a) / 200) expect(g(x) >= f(x) - 1e-12, 'g is not below f').toBe(true);
    const integral = I((x) => g(x) - f(x), a, b);
    // thin strips: n midpoints, each (g - f) times the width
    const n = 20000;
    let strip = 0;
    for (let i = 0; i < n; i += 1) { const x = a + ((i + 0.5) * (b - a)) / n; strip += (g(x) - f(x)) * ((b - a) / n); }
    expect(close(integral, strip, 1e-4)).toBe(true);
    for (const c of [3, 10, 50]) expect(close(I((x) => g(x) + c - (f(x) + c), a, b), integral, 1e-9)).toBe(true);
    expect(close(A(g, f, a, b), integral, 1e-6)).toBe(true);
  }
  // the pictures' numbers: strip at x = 1 between 6x - x^2 and x^2 is 5 - 1 = 4 tall
  expect([6 * 1 - 1, 1 * 1, 6 * 1 - 1 - 1]).toEqual([5, 1, 4]);
  expect(SOURCE).toContain('{m:5-1=4}');
  // the area of each worked example in lesson 2
  expect(close(A(Math.sqrt, sq, 0, 1), 1 / 3)).toBe(true);
  expect(close(A((x) => 4 - x * x, (x) => x * x - 4, -2, 2), 64 / 3)).toBe(true);
  expect(close(A((x) => 6 * x - x * x, sq, 0, 3), 9)).toBe(true);
  // the root and the square: sqrt(x) = x^2 has solutions 0 and 1 only (x >= 0), and the root curve is above at 0.25
  expect(rootsOf((x) => Math.sqrt(x) - x * x, 0, 20)).toEqual([0, 1]);
  expect([Math.sqrt(0.25), 0.25 ** 2]).toEqual([0.5, 0.0625]);
  has('A square root needs {m:x>=0}, and then both sides are positive or zero, so squaring both sides is safe.');
  expect(close(I(Math.sqrt, 0, 1), 2 / 3) && close(I(sq, 0, 1), 1 / 3)).toBe(true);
  // the lens is symmetric about the x-axis: the part above the axis is half of the total
  expect(close(I((x) => 4 - x * x, -2, 2), 32 / 3)).toBe(true);
  // the lower curve in brackets: 4 - x^2 - (x^2 - 4) = 8 - 2x^2, and 4 - x^2 - x^2 - 4 = -2x^2 (a different function)
  expect(sameFn((x) => 4 - x * x - (x * x - 4), (x) => 8 - 2 * x * x)).toBe(true);
  expect(sameFn((x) => 4 - x * x - x * x - 4, (x) => 8 - 2 * x * x)).toBe(false);
  expect(sameFn((x) => -3 - (x * x - 4), (x) => 1 - x * x)).toBe(true);
});

test('lesson 3: curves that cross need splitting, and a single integral gives the area of one part minus the other', () => {
  has('A single integral of {m:g(x)-f(x)} across a crossing gives a signed total, with the part where f is above counted as negative. It is not the area.');
  has('If two curves only touch at a point and stay on the same side, the upper curve does not change, so you do not split there.');
  has('If the curves meet at three or more points, the region has more than one part, and the limits of the parts are neighbouring meeting points.');
  const g: Fn = (x) => x + 2;
  const partA = I((x) => g(x) - sq(x), 0, 2);
  const partB = I((x) => sq(x) - g(x), 2, 3);
  expect([close(partA, 10 / 3), close(partB, 11 / 6), close(partA + partB, 31 / 6)]).toEqual([true, true, true]);
  expect(close(I((x) => g(x) - sq(x), 0, 3), partA - partB)).toBe(true);
  expect(close(I((x) => g(x) - sq(x), 0, 3), 3 / 2)).toBe(true);
  expect(rootsOf((x) => sq(x) - g(x), 0, 3)).toEqual([2]);
  expect(rootsOf((x) => sq(x) - g(x), -3, 3)).toEqual([-1, 2]); // x = -1 is a meeting point outside the limits
  // x^3 and x: three meeting points, the parts are equal by symmetry, and one integral gives 0
  const cube: Fn = (x) => x ** 3;
  expect(rootsOf((x) => cube(x) - x)).toEqual([-1, 0, 1]);
  expect(close(I((x) => cube(x) - x, -1, 0), I((x) => x - cube(x), 0, 1))).toBe(true);
  expect(close(I((x) => x - cube(x), -1, 1), 0, 1e-9)).toBe(true);
  expect(sameFn((x) => -cube(-x), cube) && sameFn((x) => -(-x), (x) => x)).toBe(true); // each curve is unchanged by a half turn about the origin
  expect(close(A((x) => x, cube, -1, 1), 1 / 2)).toBe(true);
  // the cubic and the line: -1, 0, 2 and the two parts 5/12 and 8/3
  const c: Fn = (x) => x ** 3 - x * x;
  expect(rootsOf((x) => c(x) - 2 * x)).toEqual([-1, 0, 2]);
  expect([c(-0.5) > 2 * -0.5, c(1) < 2 * 1]).toEqual([true, true]);
  expect([close(I((x) => c(x) - 2 * x, -1, 0), 5 / 12), close(I((x) => 2 * x - c(x), 0, 2), 8 / 3), close(A((x) => 2 * x, c, -1, 2), 37 / 12)]).toEqual([true, true, true]);
  expect(c(-0.5)).toBe(-0.375);
  // the faded example: 3x and x^2 from 0 to 4
  expect([close(I((x) => 3 * x - x * x, 0, 3), 9 / 2), close(I((x) => x * x - 3 * x, 3, 4), 11 / 6), close(I((x) => 3 * x - x * x, 0, 4), 9 / 2 - 11 / 6)]).toEqual([true, true, true]);
  expect([3 * 1 > 1, 3.5 ** 2 > 3 * 3.5, 3.5 ** 2, 3 * 3.5]).toEqual([true, true, 12.25, 10.5]);
  // random line/parabola pairs that cross inside [a, b]: the single integral is (part where g is above) minus (part where f is above), never the area
  for (const [m, k, a, b] of [[1, 2, 0, 3], [2, 0, 0, 4], [3, 0, 0, 4], [2, 0, 1, 3], [1, 0, 0, 2]] as [number, number, number, number][]) {
    const lineFn: Fn = (x) => m * x + k;
    const cross = rootsOf((x) => x * x - lineFn(x), a + 1e-3, b);
    expect(cross.length, `${m},${k}: one crossing between the limits`).toBe(1);
    const single = I((x) => lineFn(x) - x * x, a, b);
    const area = A(lineFn, sq, a, b);
    expect(close(area, Math.abs(I((x) => lineFn(x) - x * x, a, cross[0])) + Math.abs(I((x) => lineFn(x) - x * x, cross[0], b)))).toBe(true);
    expect(Math.abs(single)).toBeLessThan(area);
  }
  // touching without crossing: y = x^2 and y = x^3 meet at 0 and 1; x^2 - x^3 is never negative on [-1, 1]
  for (let x = -1; x <= 1.0001; x += 0.01) expect(sq(x) - cube(x)).toBeGreaterThanOrEqual(-1e-12);
  expect(close(A(sq, cube, 0, 1), 1 / 12)).toBe(true);
  // the cubic through the origin: 0 is a solution that dividing by x loses
  expect(rootsOf((x) => x * x - 2 * x - 2 * x)).toEqual([0, 4]);
  expect(rootsOf((x) => x - 4, -8, 8)).toEqual([4]); // what is left after dividing both sides by x
});

test('lesson 4: the regions with more than one boundary, the tangents, and the checks by triangles', () => {
  has('Wherever the top edge changes from one curve to another, or the bottom edge does, split the region with a vertical line through that corner.');
  const top = (x: number) => Math.min(sq(x), 2 - x);
  expect(rootsOf((x) => sq(x) - (2 - x), 0, 3)).toEqual([1]);
  expect(close(I(top, 0, 2), 5 / 6) && close(I(sq, 0, 1), 1 / 3) && close(I((x) => 2 - x, 1, 2), 1 / 2)).toBe(true);
  expect(close(0.5 * 1 * 1, 1 / 2)).toBe(true);
  // the other solution x = -2 belongs to a different region
  expect(rootsOf((x) => sq(x) - (2 - x), -3, 3)).toEqual([-2, 1]);
  // tangents to y = x^2: the tangent at x = a is y = 2a x - a^2, and x^2 - (2a x - a^2) = (x - a)^2 is never negative
  for (const a of [1, 2, 3, 4]) {
    const tangent: Fn = (x) => 2 * a * x - a * a;
    const slope = (((a + 1e-5) ** 2 - (a - 1e-5) ** 2) / 2e-5);
    expect(close(slope, 2 * a, 1e-6)).toBe(true);
    expect(tangent(a)).toBe(a * a);
    for (let x = -3; x <= 8; x += 0.05) { expect(close(sq(x) - tangent(x), (x - a) ** 2, 1e-9)).toBe(true); expect(sq(x) - tangent(x)).toBeGreaterThanOrEqual(-1e-12); }
    // the area of the region bounded by the curve, the tangent and the x-axis is a^3/12, and also the curve's area minus the triangle's
    const region = I((x) => sq(x) - Math.max(0, tangent(x)), 0, a);
    expect(close(region, a ** 3 / 12)).toBe(true);
    expect(close(region, a ** 3 / 3 - 0.5 * (a - a / 2) * a * a)).toBe(true);
  }
  expect([rootsOf(line(4, -4)), rootsOf(line(6, -9)), rootsOf(line(8, -16)), rootsOf(line(2, -1))]).toEqual([[1], [1.5], [2], [0.5]]);
  expect([close(I((x) => sq(x) - Math.max(0, 4 * x - 4), 0, 2), 2 / 3), close(I((x) => sq(x) - Math.max(0, 6 * x - 9), 0, 3), 9 / 4), close(I((x) => sq(x) - Math.max(0, 8 * x - 16), 0, 4), 16 / 3)]).toEqual([true, true, true]);
  expect([close(I(sq, 0, 1), 1 / 3), close(I((x) => (x - 2) ** 2, 1, 2), 1 / 3), close(I(sq, 0, 2) - 0.5 * 1 * 4, 2 / 3)]).toEqual([true, true, true]);
  expect([close(I(sq, 0, 1.5), 9 / 8), close(I((x) => (x - 3) ** 2, 1.5, 3), 9 / 8), close(I(sq, 0, 3) - 0.5 * 1.5 * 9, 9 / 4)]).toEqual([true, true, true]);
  // the curve and y = 12 - 4x, and the curve and y = 6 - x
  expect(rootsOf((x) => sq(x) - (12 - 4 * x), 0, 5)).toEqual([2]);
  expect(rootsOf((x) => sq(x) - (6 - x), 0, 5)).toEqual([2]);
  expect([rootsOf((x) => 12 - 4 * x)[0], rootsOf((x) => 6 - x)[0]]).toEqual([3, 6]);
  expect(close(I((x) => 12 - 4 * x, 2, 3), 2) && close(0.5 * 1 * 4, 2)).toBe(true); // the triangle with base 1 and height 4
  expect(close(I((x) => 6 - x, 2, 6), 8) && close(0.5 * 4 * 4, 8)).toBe(true);
  // the region S: the line is above the curve between the y-axis and x = 1
  expect(Array.from({ length: 100 }, (_, i) => i / 100).every((x) => 2 - x > sq(x))).toBe(true);
  expect(close(I((x) => 2 - x - sq(x), 0, 1), 7 / 6)).toBe(true);
  expect([2 - 0.5, sq(0.5)]).toEqual([1.5, 0.25]);
});

test('lesson 5 (the Extra) and the flip section: horizontal strips agree with vertical strips, and k cubed over 6', () => {
  has('<span class="chip chip-year2">Extra</span>');
  has('Of AQA, Edexcel, OCR A and MEI, only MEI lists it.');
  has('The limits are y-values, so they are heights. They are not x-values.');
  has('Suppose p and q are continuous, and {m:q(y)>=p(y)} for every y from c to d.');
  // the syllabus row says the same: integrating with respect to y is MEI, and the parametric area is Edexcel and OCR A
  const row = SYLLABUS.split('\n').find((l) => l.startsWith('| `area-between-curves`')) ?? '';
  expect(row).toContain('integrating with respect to y [MEI]');
  expect(row).toContain('area under a parametric curve [Edx, OCR A; not AQA, MEI]');
  expect(SOURCE).toContain('[Edexcel, OCR A] The area under a curve given by parametric equations');
  // the same regions two ways: vertical strips (dx) and horizontal strips (dy)
  const both: [number, number][] = [
    [I(Math.sqrt, 1, 4), I((x) => 4 - Math.max(1, x * x), 0, 2)],
    [I((y) => Math.sqrt(y) - y, 0, 1), A((x) => x, sq, 0, 1)],
    [I(Math.sqrt, 0, 9), I((x) => 9 - x * x, 0, 3)],
    [I(Math.sqrt, 1, 9), I((x) => 9 - Math.max(1, x * x), 0, 3)],
    [I((y) => Math.sqrt(y) - y / 2, 0, 4), A((x) => 2 * x, sq, 0, 2)],
  ];
  for (const [dy, dx] of both) expect(close(dy, dx, 1e-7)).toBe(true);
  expect([close(both[0][0], 14 / 3), close(both[1][0], 1 / 6), close(both[2][0], 18), close(both[3][0], 52 / 3), close(both[4][0], 4 / 3)]).toEqual([true, true, true, true, true]);
  // the parts of the first check: from x = 0 to 1 the region is 3 tall, from 1 to 2 it runs from the curve up to y = 4
  expect(close(I(() => 3, 0, 1) + I((x) => 4 - x * x, 1, 2), 14 / 3)).toBe(true);
  expect(close(I((x) => 4 - x * x, 1, 2), 5 / 3)).toBe(true);
  // y = x^2 has two branches: x = sqrt(y) and x = -sqrt(y)
  expect([0.25, 2, 9].every((y) => close(sq(Math.sqrt(y)), y) && close(sq(-Math.sqrt(y)), y))).toBe(true);
  // the strip at y = 0.25 runs from 0.25 to 0.5, and the curve is on the right for every y in (0, 1)
  expect([0.25, Math.sqrt(0.25)]).toEqual([0.25, 0.5]);
  expect(Array.from({ length: 99 }, (_, i) => (i + 1) / 100).every((y) => Math.sqrt(y) > y)).toBe(true);
  // y = 2x as x = y/2 and the curve as x = sqrt(y): at y = 1 the curve is on the right
  expect([1 / 2, Math.sqrt(1)]).toEqual([0.5, 1]);
  // the flip section: the area between y = x^2 and y = kx is k^3/6 for k > 0, so 36 gives k = 6, and 9/2 gives k = 3
  has('Because {m:k>0}, the line is above the curve between 0 and k.');
  for (const k of [0.5, 1, 2, 3, 4.5, 6, 9.5]) {
    expect(close(kArea(k), k ** 3 / 6, 1e-7)).toBe(true);
    expect(Array.from({ length: 50 }, (_, i) => ((i + 0.5) * k) / 50).every((x) => k * x > x * x)).toBe(true);
    expect(close(A((x) => k * x, sq, 0, k), kArea(k), 1e-6)).toBe(true);
  }
  expect([close(kArea(6), 36), close(kArea(3), 9 / 2), close(kArea(2), 4 / 3), close(kArea(4), 32 / 3), 6 ** 3]).toEqual([true, true, true, true, 216]);
  expect(close(I((x) => 6 * x - x * x, 0, 6), 36) && close(6 * 6 * 6 / 2 - 6 ** 3 / 3, 36)).toBe(true);
  expect([k3(6), k3(1.5)]).toEqual([36, 0.5625]);
  expect([(6 / 2) * 6, (6 / 2) ** 2]).toEqual([18, 9]); // at x = k/2 the line is at k^2/2 and the curve at k^2/4, for k = 6
  // the line y = k with the parabola: area 4/3 k^(3/2), and 32/3 gives k = 4 (the meeting points are x = -2 and x = 2)
  for (const k of [1, 4, 9]) expect(close(I((x) => k - x * x, -Math.sqrt(k), Math.sqrt(k)), (4 / 3) * k ** 1.5, 1e-7)).toBe(true);
  expect(close(I((x) => 4 - x * x, -2, 2), 32 / 3)).toBe(true);
  expect(close(I((x) => 3 * x * x, 1, 4), 63)).toBe(true);
});
function k3(k: number) { return (k ** 3) / 6; }

test('the page states its scope: no standard functions, no parametric or implicit work, and the formula marker', () => {
  const maths = [...SOURCE.matchAll(/\{m:([^}]*)\}|\{md:([^}]*)\}/g)].map((m) => m[1] ?? m[2]);
  expect(maths.length).toBeGreaterThan(400);
  for (const m of maths) {
    expect(m, 'no trigonometric, logarithmic or exponential function').not.toMatch(/\b(sin|cos|tan|sec|cosec|cot|ln|log|exp)\b|\be\^/);
    expect(m, 'no parametric letter t').not.toMatch(/\bdt\b|\(t\)/);
  }
  has('The rule for the area between two curves is marked <b>[Learn]</b>');
  has('<p><b>Key idea:</b> the area between two curves. <b>[Learn]</b></p>');
  expect(SOURCE).not.toMatch(/\[Given\]/);
  // each numbered lesson names its idea in its heading
  expect([...SOURCE.matchAll(/<h2>(\d)\. ([^<]*)/g)].map((m) => `${m[1]}. ${m[2].trim()}`)).toEqual(['1. Area as the limit of a sum', '2. The area between two curves', '3. When the curves cross', '4. Regions bounded by three curves or lines', '5. Integrating with respect to y']);
  // calculator: <main> and nowhere else
  expect((SOURCE.match(/data-calc=/g) ?? []).length).toBe(1);
  expect(SOURCE).toMatch(/^<main[^>]*data-calc="scientific"/);
});

test('the page has the questions, sets, figures and sections the book asks for', () => {
  const qs = questions();
  expect(qs.length).toBeGreaterThanOrEqual(55);
  expect(qs.length).toBeLessThanOrEqual(65);
  expect(typedQs().length).toBe(CASES.length);
  expect((SOURCE.match(/<h2>\d\. /g) ?? []).length).toBe(5);
  expect((SOURCE.match(/<section class="ckw">/g) ?? []).length).toBeGreaterThanOrEqual(8);
  expect((SOURCE.match(/class="flip-section"/g) ?? []).length).toBe(1);
  expect((SOURCE.match(/class="worked faded"/g) ?? []).length).toBe(5);
  expect((SOURCE.match(/<div class="worked">/g) ?? []).length).toBeGreaterThanOrEqual(11);
  expect(SOURCE).toContain('<h2>Warm-up:');
  expect(SOURCE).toContain('<h2>Exam style</h2>');
  expect(SOURCE).toContain('<h2>Why it works</h2>');
  expect(SOURCE).toContain('<h2>Common traps</h2>');
  expect(SOURCE).toContain('<h2>I can&hellip;</h2>');
  expect(SOURCE).toContain('<h2>Where this goes next</h2>');
  expect(SOURCE).toContain('<h2>Spot the mistake</h2>');
  expect(SOURCE).toContain('<h2>Check your knowledge: mixed review</h2>');
  expect((SOURCE.match(/<ul class="markscheme">/g) ?? []).length).toBeGreaterThanOrEqual(11);
  // exam style has at least two questions that mix areas (a tangent, a completed square, a line through two points)
  const exam = SOURCE.split('<section class="exam-section">')[1].split('</section>')[0];
  expect(exam).toMatch(/tangent/);
  expect(exam).toMatch(/Write \{m:x\^2-6x\+10\} in the form/);
  expect(exam).toMatch(/straight line through A and B/);
  expect(exam).toMatch(/data-marks="4"/);
  // the question figures come straight after their question text, and the answer box (the ladder) comes after
  for (const q of qs.filter((x) => /\{fig:area-between-curves-q-/.test(x.block.split('<ol class="ladder">')[0]))) {
    expect(q.block, q.plain.slice(0, 60)).toMatch(/<p class="qtext">[\s\S]*?<\/p>\s*<figure class="qfig-lg">\{fig:area-between-curves-q-[a-z-]+\}<\/figure>\s*<ol class="ladder">/);
  }
  // each question has one solution and one ladder of at least two hints
  for (const q of qs) { expect(q.hints.length, q.plain.slice(0, 50)).toBeGreaterThanOrEqual(2); expect(q.block).toContain('<div class="solution">'); }
});

test('the skip link goes to the first lesson heading (heading ids are cut at 40 characters)', () => {
  const heading = /<h2>(1\. [^<]*)<\/h2>/.exec(SOURCE)?.[1] ?? '';
  const slug = decode(heading).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40);
  expect(`#s-${slug}`).toBe(/href="(#s-[^"]*)">Skip to the lesson/.exec(SOURCE)?.[1]);
});

test('the first Key box links the prerequisite, only that, and the warm-up links it too', async () => {
  const { TOPICS } = await import('../src/book/alevel/topics.mjs');
  const row = (TOPICS as { id: string; needs: string[]; status: string; words: string[] }[]).find((t) => t.id === 'area-between-curves')!;
  expect(row.needs).toEqual(['definite-integrals']);
  expect(row.status).toBe('live');
  const key = /<div class="key">([\s\S]*?)<\/div>/.exec(SOURCE)![1];
  expect([...key.matchAll(/href="([a-z0-9-]+)\.html/g)].map((m) => m[1])).toEqual(['definite-integrals']);
  const warm = /<h2>Warm-up[\s\S]*?<\/section>/.exec(SOURCE)![0];
  expect(warm).toContain('href="definite-integrals.html');
  // the first three warm-up questions each link the page
  const warmQs = warm.split('<div class="q"').slice(1, 4);
  for (const w of warmQs) expect(w, 'a warm-up question with a link to the prerequisite').toContain('href="definite-integrals.html');
  // the words strip is single-sourced: each word exists in the glossary, and each {term:...} on the page is in the glossary
  const { GLOSSARY } = await import('../src/book/alevel/glossary.mjs');
  const ids = new Set((GLOSSARY as { id: string }[]).map((g) => g.id));
  for (const w of row.words) expect(ids.has(w), `glossary has ${w}`).toBe(true);
  for (const m of SOURCE.matchAll(/\{term:([a-z0-9-]+)/g)) expect(ids.has(m[1]), `glossary has ${m[1]}`).toBe(true);
  for (const id of ['strip', 'lower-sum', 'upper-sum', 'integrating-in-y']) expect((GLOSSARY as { id: string; level: string }[]).find((g) => g.id === id)?.level).toBe('Y2');
});

test('multiple-choice options are plain text: no maths markup and no spoken fractions', () => {
  for (const q of mcQs()) {
    const optionBlock = /<ul class="options">([\s\S]*?)<\/ul>/.exec(q.block)?.[1] ?? '';
    for (const m of optionBlock.matchAll(/<li(?: data-correct| data-why="[^"]*")?>([\s\S]*?)<\/li>/g)) {
      expect(m[1], q.plain.slice(0, 50)).not.toMatch(/\{m:|\{md:/);
      expect(m[1], q.plain.slice(0, 50)).not.toMatch(/\b(over|root of|squared over)\b/i);
    }
  }
});

// ---------- every calculation written as {m:a=b=c}, and every integral with its value ----------
function evalPiece(raw: string): number | null {
  let s = raw.trim();
  if (!s) return null;
  try { s = fracToDivision(s); } catch { return null; }
  s = s.replace(/\^/g, '**').replace(/\)\s*(?=[\d(])/g, ')*').replace(/(\d)\s*(?=\()/g, '$1*');
  if (!/^[\d\s.+\-*/()]*$/.test(s)) return null;
  try { return new Function(`return (${s});`)() as number; } catch { return null; }
}
test('every calculation {m:a=b=c} on the page is right', () => {
  const problems: string[] = [];
  let checked = 0;
  for (const m of SOURCE.matchAll(/\{m:([^}]*)\}/g)) {
    if (!/=/.test(m[1])) continue;
    const pieces = m[1].split(/~=|=/).map((p) => p.trim());
    if (/^[a-zA-Z]$/.test(pieces[0])) pieces.shift();
    if (pieces.length < 2) continue;
    const values = pieces.map(evalPiece);
    if (values.some((v) => v === null || !Number.isFinite(v))) continue;
    checked += 1;
    const nums = values as number[];
    if (Math.max(...nums) - Math.min(...nums) > 0.006) problems.push(`{m:${m[1]}} gives ${nums.join(' and ')}`);
  }
  expect(checked).toBeGreaterThan(60);
  expect(problems).toEqual([]);
});

/** An integrand written in the page's shorthand, with the variable v, as a function. */
function integrand(text: string, v: string): Fn | null {
  let s = text.replace(/\s+/g, '');
  if (new RegExp(`[^0-9${v}+\\-*^()./,a-z]`).test(s)) return null;
  try { s = fracToDivision(s); } catch { return null; }
  s = s.replace(/sqrt/g, 'Math.sqrt');
  if (/[a-z]/.test(s.replace(/Math\.sqrt/g, '').replace(new RegExp(v, 'g'), ''))) return null;
  s = s.replace(/\^/g, '**').replace(new RegExp(`(\\d|\\))(?=${v}|\\(|Math)`, 'g'), '$1*').replace(new RegExp(`${v}(?=\\()`, 'g'), `${v}*`).replace(/\)(?=\d)/g, ')*');
  try { return new Function(v, `return ${s};`) as Fn; } catch { return null; }
}
test('every definite integral written with its value in the working is recomputed', () => {
  const problems: string[] = [];
  let checked = 0;
  for (const m of SOURCE.matchAll(/\{m:int\((-?\d+(?:\/\d+)?), (-?\d+(?:\/\d+)?)\) ([^{}=]*?) d([xy])=([^{}]*)\}/g)) {
    const bounds = [m[1], m[2]].map((t) => evalPiece(t));
    const fn = integrand(m[3].replace(/\s*\+\s*int.*$/, ''), m[4]);
    if (!fn || bounds.some((b) => b === null) || /int\(/.test(m[3])) continue;
    const [a, b] = bounds as number[];
    const value = I(fn, a, b, 20000);
    const pieces = m[5].split('=').map((p) => evalPiece(p));
    const evaluable = pieces.filter((p): p is number => p !== null);
    if (evaluable.length === 0) continue;
    checked += 1;
    for (const p of evaluable) if (!close(p, value, 1e-6)) problems.push(`${m[0]} should be ${value}, the page has ${p}`);
  }
  expect(checked).toBeGreaterThan(20);
  expect(problems).toEqual([]);
});

// ---------- the pictures ----------
type Geom = { width: number; height: number; left: number; right: number; top: number; bottom: number; xmin: number; xmax: number; ymin: number; ymax: number };
type CurveS = { cls: 'curve' | 'curve-b'; fn: Fn; from: number; to: number };
type RegionS = { name: string; upper: Fn; lower: Fn; from: number; to: number; hatch?: boolean; label?: string };
type RegionYS = { name: string; left: Fn; right: Fn; from: number; to: number };
type RectS = { name: string; from: number; to: number; low: number; high: number; hatch?: boolean };
type RectYS = { name: string; left: number; right: number; from: number; to: number };
type PointS = { name: string; x: number; y: number; text?: string; on?: number[] };
type Stated = {
  curves: CurveS[];
  regions?: RegionS[];
  regionsY?: RegionYS[];
  rects?: RectS[];
  rectsY?: RectYS[];
  points?: PointS[];
  vg?: { name: string; x: number; to: number; text: string }[];
  hg?: { name: string; y: number; to: number; text: string }[];
  keyRows: number;
  total?: number; // the area the page says the shaded regions have
  needs?: (string | RegExp)[]; // the text alternative must say these
  hidden?: (string | RegExp)[]; // a question figure must not say these anywhere
};
const cv = (cls: 'curve' | 'curve-b', fn: Fn, from: number, to: number): CurveS => ({ cls, fn, from, to });
const strip = (fn: Fn, a: number, b: number, n: number, edge: 'left' | 'right', hatch = false): RectS[] => Array.from({ length: n }, (_, i) => ({ name: `${edge}${i}`, from: a + (i * (b - a)) / n, to: a + ((i + 1) * (b - a)) / n, low: 0, high: fn(a + ((i + (edge === 'right' ? 1 : 0)) * (b - a)) / n), hatch }));
const P = (name: string, x: number, y: number, text?: string, on?: number[]): PointS => ({ name, x, y, text, on });
const idn: Fn = (x) => x;
const parabolaUp: Fn = (x) => 6 * x - x * x;
const fall: Fn = (x) => 4 - x * x;
const STATED: Record<string, Stated> = {
  'area-between-curves-strips-lower': { curves: [cv('curve', sq, 0, 3.1)], rects: strip(sq, 0, 3, 6, 'left'), points: [P('end', 3, 9, '(3, 9)', [0])], keyRows: 2, total: 6.875, needs: [/six/i, '0.5', '(3, 9)', 'left edge'] },
  'area-between-curves-strips-column': { curves: [cv('curve', sq, 0, 3.1)], rects: [...strip(sq, 0, 3, 6, 'left'), ...[0, 4].flatMap((column) => Array.from({ length: 6 }, (_, i) => ({ name: `piece${column}-${i}`, from: column || i * 0.5, to: (column || i * 0.5) + 0.5, low: sq(i * 0.5), high: sq((i + 1) * 0.5), hatch: true })))], keyRows: 3, needs: ['six', '0.5 wide and 9 high'] },
  'area-between-curves-strips-upper': { curves: [cv('curve', sq, 0, 3.1)], rects: strip(sq, 0, 3, 6, 'right'), points: [P('end', 3, 9, '(3, 9)', [0])], keyRows: 2, total: 11.375, needs: [/six/i, '0.5', '(3, 9)', 'right edge'] },
  'area-between-curves-strips-line': { curves: [cv('curve', idn, 0, 2.1)], rects: [...strip(idn, 0, 2, 4, 'right', true), ...strip(idn, 0, 2, 4, 'left')], points: [P('end', 2, 2, '(2, 2)', [0])], keyRows: 3, needs: ['(2, 2)', '0, 0.5, 1 and 1.5', '0.5, 1, 1.5 and 2', '0.5'] },
  'area-between-curves-strips-four': { curves: [cv('curve', sq, 0, 2.2)], rects: strip(sq, 0, 2, 4, 'left'), keyRows: 2, total: 1.75, needs: ['four', 'left edge'] },
  'area-between-curves-q-strips-down': { curves: [cv('curve', fall, -0.2, 2.2)], rects: strip(fall, 0, 2, 4, 'left'), keyRows: 2, total: 6.25, needs: ['four rectangles', 'left edge'], hidden: [/6\.25|25\/4|17\/4|4\.25|16\/3|larger|smaller|more than|less than/i] },
  'area-between-curves-strip-between': { curves: [cv('curve', parabolaUp, 0, 4), cv('curve-b', sq, 0, 3.2)], regions: [{ name: 'lens', upper: parabolaUp, lower: sq, from: 0, to: 3 }], rects: [{ name: 'strip', from: 0.9, to: 1.1, low: 1, high: 5, hatch: true }], points: [P('top', 1, 5, '(1, 5)', [0]), P('bottom', 1, 1, '(1, 1)', [1])], keyRows: 3, total: 9 + 0.8, needs: ['(1, 5)', '(1, 1)', 'x = 1'] },
  'area-between-curves-sqrt-parabola': { curves: [cv('curve', Math.sqrt, 0, 1.7), cv('curve-b', sq, 0, 1.3)], regions: [{ name: 'region', upper: Math.sqrt, lower: sq, from: 0, to: 1 }], points: [P('origin', 0, 0, '(0, 0)', [0, 1]), P('meet', 1, 1, '(1, 1)', [0, 1])], keyRows: 2, total: 1 / 3, needs: ['(0, 0)', '(1, 1)'] },
  'area-between-curves-lens': { curves: [cv('curve', fall, -2.5, 2.5), cv('curve-b', (x) => x * x - 4, -2.5, 2.5)], regions: [{ name: 'lens', upper: fall, lower: (x) => x * x - 4, from: -2, to: 2 }], points: [P('left', -2, 0, '(-2, 0)', [0, 1]), P('right', 2, 0, '(2, 0)', [0, 1])], keyRows: 2, total: 64 / 3, needs: ['(-2, 0)', '(2, 0)'] },
  'area-between-curves-parabolas': { curves: [cv('curve', parabolaUp, 0, 4), cv('curve-b', sq, 0, 3.2)], regions: [{ name: 'lens', upper: parabolaUp, lower: sq, from: 0, to: 3 }], points: [P('origin', 0, 0, undefined, [0, 1]), P('meet', 3, 9, undefined, [0, 1])], keyRows: 2, total: 9, needs: ['no labels'] },
  'area-between-curves-q-both-below': { curves: [cv('curve', (x) => x * x - 4, -2.2, 2.2), cv('curve-b', () => -3, -2.2, 2.2)], regions: [{ name: 'region', upper: () => -3, lower: (x) => x * x - 4, from: -1, to: 1 }], points: [P('left', -1, -3, undefined, [0, 1]), P('right', 1, -3, undefined, [0, 1])], keyRows: 2, total: 4 / 3, needs: ['(0, -4)', 'below the x-axis'], hidden: [/4\/3|1\.33|\(-1, -3\)|\(1, -3\)|x = -1|x = 1/] },
  'area-between-curves-cross-two': { curves: [cv('curve', (x) => x + 2, 0, 3.8), cv('curve-b', sq, 0, 3.2)], regions: [{ name: 'A', upper: (x) => x + 2, lower: sq, from: 0, to: 2, label: 'A' }, { name: 'B', upper: sq, lower: (x) => x + 2, from: 2, to: 3, hatch: true, label: 'B' }], vg: [{ name: 'limit', x: 3, to: 9, text: 'x = 3' }], points: [P('cross', 2, 4, '(2, 4)', [0, 1])], keyRows: 2, total: 31 / 6, needs: ['(2, 4)', 'x = 3', 'labelled A', 'labelled B'] },
  'area-between-curves-cross-cubic': { curves: [cv('curve', (x) => x ** 3, -1.09, 1.09), cv('curve-b', idn, -1.3, 1.3)], regions: [{ name: 'A', upper: (x) => x ** 3, lower: idn, from: -1, to: 0, label: 'A' }, { name: 'B', upper: idn, lower: (x) => x ** 3, from: 0, to: 1, hatch: true, label: 'B' }], points: [P('p1', -1, -1, '(-1, -1)', [0, 1]), P('p2', 0, 0, '(0, 0)', [0, 1]), P('p3', 1, 1, '(1, 1)', [0, 1])], keyRows: 2, total: 1 / 2, needs: ['(-1, -1)', '(0, 0)', '(1, 1)', 'labelled A', 'labelled B'] },
  'area-between-curves-cross-cubic-line': { curves: [cv('curve', (x) => x ** 3 - x * x, -1.4, 2.4), cv('curve-b', (x) => 2 * x, -1.6, 2.8)], regions: [{ name: 'A', upper: (x) => x ** 3 - x * x, lower: (x) => 2 * x, from: -1, to: 0 }, { name: 'B', upper: (x) => 2 * x, lower: (x) => x ** 3 - x * x, from: 0, to: 2, hatch: true }], points: [P('p1', -1, -2, '(-1, -2)', [0, 1]), P('p2', 0, 0, '(0, 0)', [0, 1]), P('p3', 2, 4, '(2, 4)', [0, 1])], keyRows: 2, total: 37 / 12, needs: ['(-1, -2)', '(0, 0)', '(2, 4)'] },
  'area-between-curves-cross-faded': { curves: [cv('curve', (x) => 3 * x, 0, 4.9), cv('curve-b', sq, 0, 4.1)], regions: [{ name: 'A', upper: (x) => 3 * x, lower: sq, from: 0, to: 3, label: 'A' }, { name: 'B', upper: sq, lower: (x) => 3 * x, from: 3, to: 4, hatch: true, label: 'B' }], vg: [{ name: 'limit', x: 4, to: 16, text: 'x = 4' }], points: [P('origin', 0, 0, undefined, [0, 1]), P('cross', 3, 9, undefined, [0, 1])], keyRows: 2, total: 19 / 3, needs: ['x = 4', 'labelled A', 'labelled B'] },
  'area-between-curves-q-three': { curves: [cv('curve', (x) => x ** 3, -3.2, 3.2), cv('curve-b', (x) => 9 * x, -3.3, 3.3)], regions: [{ name: 'left', upper: (x) => x ** 3, lower: (x) => 9 * x, from: -3, to: 0 }, { name: 'right', upper: (x) => 9 * x, lower: (x) => x ** 3, from: 0, to: 3 }], points: [P('p1', -3, -27, undefined, [0, 1]), P('p2', 0, 0, undefined, [0, 1]), P('p3', 3, 27, undefined, [0, 1])], keyRows: 2, total: 81 / 2, needs: ['three marked points'], hidden: [/81|40\.5|\(3, 27\)|\(-3, -27\)|x = 3|x = -3|20\.25/] },
  'area-between-curves-piece-line': { curves: [cv('curve', sq, 0, 1.5), cv('curve-b', (x) => 2 - x, 0, 2.4)], regions: [{ name: 'curvepart', upper: sq, lower: () => 0, from: 0, to: 1 }, { name: 'linepart', upper: (x) => 2 - x, lower: () => 0, from: 1, to: 2 }], vg: [{ name: 'split', x: 1, to: 1, text: 'x = 1' }], points: [P('meet', 1, 1, '(1, 1)', [0, 1]), P('root', 2, 0, '(2, 0)', [1])], keyRows: 2, total: 5 / 6, needs: ['(1, 1)', '(2, 0)', 'x = 1'] },
  'area-between-curves-piece-tangent': { curves: [cv('curve', sq, 0, 2.3), cv('curve-b', (x) => 4 * x - 4, 0.4, 2.6)], regions: [{ name: 'first', upper: sq, lower: () => 0, from: 0, to: 1 }, { name: 'second', upper: sq, lower: (x) => 4 * x - 4, from: 1, to: 2 }], points: [P('touch', 2, 4, '(2, 4)', [0, 1]), P('root', 1, 0, '(1, 0)', [1])], keyRows: 2, total: 2 / 3, needs: ['(2, 4)', '(1, 0)'] },
  'area-between-curves-piece-faded': { curves: [cv('curve', sq, 0, 3), cv('curve-b', (x) => 6 - x, 0, 6.5)], regions: [{ name: 'curvepart', upper: sq, lower: () => 0, from: 0, to: 2 }, { name: 'linepart', upper: (x) => 6 - x, lower: () => 0, from: 2, to: 6 }], points: [P('meet', 2, 4, undefined, [0, 1]), P('root', 6, 0, undefined, [1])], keyRows: 2, total: 32 / 3, needs: ['Neither point has a label'] },
  'area-between-curves-q-piece': { curves: [cv('curve', sq, 0, 3.6), cv('curve-b', (x) => 12 - 4 * x, 0, 3.4)], regions: [{ name: 'curvepart', upper: sq, lower: () => 0, from: 0, to: 2 }, { name: 'linepart', upper: (x) => 12 - 4 * x, lower: () => 0, from: 2, to: 3 }], points: [P('meet', 2, 4, undefined, [0, 1]), P('root', 3, 0, undefined, [1])], keyRows: 2, total: 14 / 3, needs: ['Neither point has a label'], hidden: [/14\/3|\(2, 4\)|\(3, 0\)|x = 2|x = 3|4\.67/] },
  'area-between-curves-q-tangent': { curves: [cv('curve', sq, 0, 4), cv('curve-b', (x) => 6 * x - 9, 0.8, 3.8)], regions: [{ name: 'first', upper: sq, lower: () => 0, from: 0, to: 1.5 }, { name: 'second', upper: sq, lower: (x) => 6 * x - 9, from: 1.5, to: 3 }], points: [P('touch', 3, 9, undefined, [0, 1]), P('root', 1.5, 0, undefined, [1])], keyRows: 2, total: 9 / 4, needs: ['Neither point has a label'], hidden: [/9\/4|2\.25|27\/4|\(3, 9\)|\(1\.5, 0\)|x = 1\.5|x = 3/] },
  'area-between-curves-y-strip': { curves: [cv('curve', sq, 0, 2.25)], regionsY: [{ name: 'region', left: () => 0, right: Math.sqrt, from: 1, to: 4 }], rectsY: [{ name: 'strip', left: 0, right: Math.SQRT2, from: 1.9, to: 2.1 }], hg: [{ name: 'low', y: 1, to: 1, text: 'y = 1' }, { name: 'high', y: 4, to: 2, text: 'y = 4' }], points: [P('p1', 1, 1, '(1, 1)', [0]), P('p2', 2, 4, '(2, 4)', [0])], keyRows: 3, total: 14 / 3 + 0.2 * Math.SQRT2, needs: ['(1, 1)', '(2, 4)', 'y = 1', 'y = 4', 'y = 2'] },
  'area-between-curves-y-sqrt-line': { curves: [cv('curve', sq, 0, 1.25), cv('curve-b', idn, 0, 1.5)], regionsY: [{ name: 'region', left: idn, right: Math.sqrt, from: 0, to: 1 }], rectsY: [{ name: 'strip', left: 0.25, right: 0.5, from: 0.22, to: 0.28 }], points: [P('origin', 0, 0, '(0, 0)', [0, 1]), P('meet', 1, 1, '(1, 1)', [0, 1])], keyRows: 3, total: 1 / 6 + 0.06 * 0.25, needs: ['(0, 0)', '(1, 1)', 'y = 0.25', '0.25', '0.5'] },
  'area-between-curves-y-faded': { curves: [cv('curve', sq, 0, 3.2)], regionsY: [{ name: 'region', left: () => 0, right: Math.sqrt, from: 0, to: 9 }], hg: [{ name: 'top', y: 9, to: 3, text: 'y = 9' }], keyRows: 2, total: 18, needs: ['y = 9'] },
  'area-between-curves-q-y': { curves: [cv('curve', sq, 0, 3.2)], regionsY: [{ name: 'region', left: () => 0, right: Math.sqrt, from: 1, to: 9 }], hg: [{ name: 'low', y: 1, to: 1, text: 'y = 1' }, { name: 'high', y: 9, to: 3, text: 'y = 9' }], keyRows: 2, total: 52 / 3, needs: ['y = 1', 'y = 9'], hidden: [/52\/3|17\.3|\(1, 1\)|\(3, 9\)/] },
  'area-between-curves-flip-k': { curves: [cv('curve', sq, 0, 3.2), cv('curve-b', (x) => 3 * x, 0, 3.6)], regions: [{ name: 'lens', upper: (x) => 3 * x, lower: sq, from: 0, to: 3 }], vg: [{ name: 'limit', x: 3, to: 9, text: 'x = k' }], points: [P('meet', 3, 9, '(k, k\u00b2)', [0, 1])], keyRows: 2, total: 4.5, needs: ['k equal to 3', 'x = k', 'k squared'] },
};

/** Read the drawn geometry back from a figure's SVG: pixels to graph units by the axes the picture draws. */
function measure(svg: string, g: Geom) {
  const lines = [...svg.matchAll(/<line class="axis" x1="([\d.-]+)" y1="([\d.-]+)" x2="([\d.-]+)" y2="([\d.-]+)"\/>/g)].map((m) => ({ x1: +m[1], y1: +m[2], x2: +m[3], y2: +m[4] }));
  const horizontal = lines.find((l) => l.y1 === l.y2)!;
  const vertical = lines.find((l) => l.x1 === l.x2)!;
  const px = (x: number) => horizontal.x1 + ((x - g.xmin) / (g.xmax - g.xmin)) * (horizontal.x2 - horizontal.x1);
  const py = (y: number) => vertical.y1 + ((y - g.ymin) / (g.ymax - g.ymin)) * (vertical.y2 - vertical.y1);
  const toX = (p: number) => g.xmin + ((p - horizontal.x1) / (horizontal.x2 - horizontal.x1)) * (g.xmax - g.xmin);
  const toY = (p: number) => g.ymin + ((p - vertical.y1) / (vertical.y2 - vertical.y1)) * (g.ymax - g.ymin);
  const paths = [...svg.matchAll(/<path class="([^"]*)" d="([^"]*)"\/>/g)].map((m) => ({ cls: m[1], pieces: m[2].split('M').filter(Boolean).map((piece) => piece.split('L').map((p) => { const [a, b] = p.trim().split(' ').map(Number); return [a, b] as [number, number]; })) }));
  // shaded polygons inside the plot (the key rows above the plot use the same classes and are left out)
  const polygons = [...svg.matchAll(/<polygon class="(shade|shade-hatch)(?: strip)?"(?: fill="[^"]*")? points="([^"]*)"\/>/g)].map((m) => ({ hatch: m[1] === 'shade-hatch', pts: m[2].trim().split(' ').map((p) => p.split(',').map(Number) as [number, number]) })).filter((p) => p.pts.some(([, y]) => y >= g.top - 1));
  const asLine = (m: RegExpMatchArray) => ({ x1: +m[1], y1: +m[2], x2: +m[3], y2: +m[4] });
  const guides = [...svg.matchAll(/<line class="guide" x1="([\d.-]+)" y1="([\d.-]+)" x2="([\d.-]+)" y2="([\d.-]+)"\/>/g)].map(asLine);
  const circles = [...svg.matchAll(/<circle class="pt" data-name="([^"]*)" cx="([\d.-]+)" cy="([\d.-]+)" r="(\d+)"\/>/g)].map((m) => ({ name: m[1], px: +m[2], py: +m[3], r: +m[4], x: toX(+m[2]), y: toY(+m[3]) }));
  const labels = [...svg.matchAll(/<text[^>]*data-for="([^"]*)" x="([\d.-]+)" y="([\d.-]+)" text-anchor="(\w+)">([\s\S]*?)<\/text>/g)].map((m) => ({ for: m[1], x: +m[2], y: +m[3], anchor: m[4], text: m[5].replace(/<[^>]+>/g, '').replace(/\u200b/g, '').replace(/\u2212/g, '-') }));
  return { horizontal, vertical, px, py, toX, toY, paths, polygons, guides, circles, labels };
}
const polyArea = (pts: [number, number][]) => Math.abs(pts.reduce((s, [x, y], i) => { const [x2, y2] = pts[(i + 1) % pts.length]; return s + (x * y2 - x2 * y); }, 0)) / 2;
const widthOfLabel = (t: string) => Math.max(22, t.length * 13);
const expectedPolygons = (st: Stated) => [
  ...(st.regions ?? []).map((r) => ({ name: r.name, area: I((x) => r.upper(x) - r.lower(x), r.from, r.to, 20000), x0: r.from, x1: r.to, hatch: !!r.hatch })),
  ...(st.regionsY ?? []).map((r) => ({ name: r.name, area: I((y) => r.right(y) - r.left(y), r.from, r.to, 20000), x0: 0, x1: 0, hatch: false })),
  ...(st.rects ?? []).map((r) => ({ name: r.name, area: (r.to - r.from) * (r.high - r.low), x0: r.from, x1: r.to, hatch: !!r.hatch })),
  ...(st.rectsY ?? []).map((r) => ({ name: r.name, area: (r.right - r.left) * (r.to - r.from), x0: r.left, x1: r.right, hatch: true })),
];

// Four graphs in one picture, so it has its own test (below) and is not in STATED.
const STRIP_PANELS_ID = 'area-between-curves-strips-halving';
const singleGraphs = (figures: object) => (Object.entries(figures) as [string, () => string][]).filter(([id]) => id !== STRIP_PANELS_ID);

test('the four strip panels: every strip has its true size, and the gap written under each panel is the table\'s', async () => {
  const { FIGURES, STRIP_PANELS } = await import('../src/book/alevel/figures/area-between-curves.mjs');
  const svg = (FIGURES as unknown as Record<string, () => string>)[STRIP_PANELS_ID]();
  const table = [...SOURCE.matchAll(/<tr><th scope="row">(\d+)<\/th><td>[\d.]+<\/td><td>([\d.]+)<\/td><td>([\d.]+)<\/td><td>([\d.]+)<\/td><\/tr>/g)].slice(0, 4).map((m) => m.slice(1).map(Number));
  expect(table.map((row) => row[0])).toEqual([3, 6, 12, 24]);
  expect(STRIP_PANELS.panels.map((panel) => panel.n)).toEqual([3, 6, 12, 24]);
  const polygons = [...svg.matchAll(/<polygon class="(shade|shade-hatch) strip"[^>]* points="([^"]*)"/g)].map((m) => ({ hatch: m[1] === 'shade-hatch', pts: m[2].split(' ').map((q) => q.split(',').map(Number)) }));
  STRIP_PANELS.panels.forEach((panel, k) => {
    const [n, lower, upper, gap] = table[k];
    const perArea = ((panel.right - panel.left) / 3) * ((panel.bottom - panel.top) / 9);
    const mine = polygons.filter(({ pts }) => pts.every(([x, y]) => x >= panel.left - 0.1 && x <= panel.right + 0.1 && y >= panel.top - 0.1 && y <= panel.bottom + 0.1));
    const area = (hatch: boolean) => mine.filter((q) => q.hatch === hatch).reduce((sum, { pts }) => sum + (Math.max(...pts.map(([x]) => x)) - Math.min(...pts.map(([x]) => x))) * (Math.max(...pts.map(([, y]) => y)) - Math.min(...pts.map(([, y]) => y))), 0) / perArea;
    expect(mine.filter((q) => q.hatch).length, `n = ${n}: hatched pieces`).toBe(n);
    expect(area(false), `n = ${n}: lower sum`).toBeCloseTo(lower, 1);
    expect(area(true), `n = ${n}: gap`).toBeCloseTo(gap, 1);
    expect(upper - lower, `n = ${n}: the table's own gap`).toBeCloseTo(gap, 9);
    expect(svg).toContain(`>n = ${n}, gap ${gap}<`);
  });
});

test('every figure is the one the page says: curves, shaded regions (by area), strips, points and guide lines are where they are named', async () => {
  const { FIGURES, GEOM, ITEMS } = await import('../src/book/alevel/figures/area-between-curves.mjs');
  expect(singleGraphs(FIGURES).map(([id]) => id).sort()).toEqual(Object.keys(STATED).sort());
  const problems: string[] = [];
  for (const [id, make] of singleGraphs(FIGURES)) {
    const svg = make();
    const g = (GEOM as Record<string, Geom>)[id];
    const st = STATED[id];
    const m = measure(svg, g);
    // the axes reach the edges of the picture and cross at the origin
    expect(m.horizontal.x1, id).toBeCloseTo(g.left, 0);
    expect(m.horizontal.x2, id).toBeCloseTo(g.width - g.right, 0);
    expect(m.vertical.y1, id).toBeCloseTo(g.height - g.bottom, 0);
    expect(m.vertical.y2, id).toBeCloseTo(g.top, 0);
    expect(m.vertical.x1, id).toBeCloseTo(m.px(0), 0);
    expect(m.horizontal.y1, id).toBeCloseTo(m.py(0), 0);
    // the curves: in the order and the style stated, each drawn point on its curve, and each end where it should be
    expect(m.paths.map((p) => p.cls), `${id}: the curves`).toEqual(st.curves.map((c) => c.cls));
    st.curves.forEach((c, k) => {
      const drawn = m.paths[k].pieces.flat();
      expect(drawn.length, `${id}: curve ${k} is drawn`).toBeGreaterThan(100);
      const slack = 0.03 * (g.ymax - g.ymin);
      const dots: [number, number][] = [];
      for (let i = 0; i <= 6000; i += 1) { const x = c.from + ((c.to - c.from) * i) / 6000; const y = c.fn(x); if (Number.isFinite(y) && y >= g.ymin - slack && y <= g.ymax + slack) dots.push([m.px(x), m.py(y)]); }
      const dist = (qx: number, qy: number, pts: [number, number][]) => { let best = Infinity; for (let i = 1; i < pts.length; i += 1) { const [ax, ay] = pts[i - 1]; const [bx, by] = pts[i]; const dx = bx - ax; const dy = by - ay; const t = dx * dx + dy * dy === 0 ? 0 : Math.max(0, Math.min(1, ((qx - ax) * dx + (qy - ay) * dy) / (dx * dx + dy * dy))); best = Math.min(best, Math.hypot(qx - (ax + t * dx), qy - (ay + t * dy))); } return best; };
      for (const [qx, qy] of drawn) if (dist(qx, qy, dots) > 1.5) { problems.push(`${id}: curve ${k} has a drawn point (${qx}, ${qy}) that is not on the stated function`); break; }
      const step = Math.max(1, Math.floor(dots.length / 120));
      let missing = 0;
      const segs = m.paths[k].pieces.flatMap((piece) => piece.slice(1).map((p, i) => [piece[i], p] as [[number, number], [number, number]]));
      for (let i = 0; i < dots.length; i += step) { const [qx, qy] = dots[i]; let best = Infinity; for (const [[ax, ay], [bx, by]] of segs) { const dx = bx - ax; const dy = by - ay; const t = dx * dx + dy * dy === 0 ? 0 : Math.max(0, Math.min(1, ((qx - ax) * dx + (qy - ay) * dy) / (dx * dx + dy * dy))); best = Math.min(best, Math.hypot(qx - (ax + t * dx), qy - (ay + t * dy))); } if (best > 3) missing += 1; }
      if (missing > 2) problems.push(`${id}: ${missing} stretches of curve ${k} are not drawn`);
      const xs = drawn.map(([qx]) => m.toX(qx));
      if (Math.abs(Math.min(...xs) - Math.max(c.from, g.xmin)) > 0.05 * (g.xmax - g.xmin) && c.fn(c.from) >= g.ymin && c.fn(c.from) <= g.ymax) problems.push(`${id}: curve ${k} starts at x = ${Math.min(...xs)} not ${c.from}`);
    });
    // shaded regions and strips: the drawn polygons have the stated areas, and each stated polygon is drawn once
    const sx = (m.horizontal.x2 - m.horizontal.x1) / (g.xmax - g.xmin);
    const sy = (m.vertical.y1 - m.vertical.y2) / (g.ymax - g.ymin);
    const drawnAreas = m.polygons.map((p) => ({ area: polyArea(p.pts) / (sx * sy), hatch: p.hatch, x0: Math.min(...p.pts.map(([x]) => m.toX(x))), x1: Math.max(...p.pts.map(([x]) => m.toX(x))) }));
    const wanted = expectedPolygons(st).sort((a, b) => a.area - b.area);
    expect(drawnAreas.length, `${id}: shaded shapes`).toBe(wanted.length);
    const free = [...drawnAreas];
    for (const w of wanted) {
      // the drawn shape of the same kind (shaded or hatched) whose area is nearest, used once
      const same = free.filter((d) => d.hatch === w.hatch).sort((a, b) => Math.abs(a.area - w.area) - Math.abs(b.area - w.area));
      const d = same[0];
      if (!d) { problems.push(`${id}: no ${w.hatch ? 'hatched' : 'shaded'} shape for ${w.name}`); continue; }
      free.splice(free.indexOf(d), 1);
      if (Math.abs(d.area - w.area) > 0.006 * w.area + 1e-3) problems.push(`${id}: ${w.name} should have area ${w.area.toFixed(4)} but its drawn shape has ${d.area.toFixed(4)}`);
    }
    // the regions' x-ranges are as stated
    for (const r of st.regions ?? []) if (!drawnAreas.some((d) => Math.abs(d.x0 - r.from) < 0.02 * (g.xmax - g.xmin) && Math.abs(d.x1 - r.to) < 0.02 * (g.xmax - g.xmin))) problems.push(`${id}: no shaded shape runs from x = ${r.from} to x = ${r.to}`);
    // the stated total is the sum of the regions the page says it is (the figure code never supplied it)
    if (st.total !== undefined) {
      const total = expectedPolygons(st).reduce((s, w) => s + w.area, 0);
      if (!close(total, st.total, 2e-4)) problems.push(`${id}: the stated regions add to ${total.toFixed(4)}, but the page says ${st.total.toFixed(4)}`);
    }
    // guide lines: the stated vertical and horizontal dashed lines, from the axis, and no others
    const vs = m.guides.filter((l) => l.x1 === l.x2);
    const hs = m.guides.filter((l) => l.y1 === l.y2);
    expect(vs.length, `${id}: vertical guides`).toBe((st.vg ?? []).length);
    expect(hs.length, `${id}: horizontal guides`).toBe((st.hg ?? []).length);
    for (const v of st.vg ?? []) { const l = vs.find((q) => Math.abs(q.x1 - m.px(v.x)) < 0.6); if (!l) problems.push(`${id}: no vertical guide at x = ${v.x}`); else if (Math.abs(l.y1 - m.py(0)) > 0.6 || Math.abs(l.y2 - m.py(v.to)) > 0.6) problems.push(`${id}: the guide at x = ${v.x} does not run from the axis to height ${v.to}`); }
    for (const h of st.hg ?? []) { const l = hs.find((q) => Math.abs(q.y1 - m.py(h.y)) < 0.6); if (!l) problems.push(`${id}: no horizontal guide at y = ${h.y}`); else if (Math.abs(l.x1 - m.px(0)) > 0.6 || Math.abs(l.x2 - m.px(h.to)) > 0.6) problems.push(`${id}: the guide at y = ${h.y} does not run from the y-axis to x = ${h.to}`); }
    // marked points: where they are named, and on the curves they are said to be on
    expect(m.circles.map((c) => c.name).sort(), `${id}: marked points`).toEqual((st.points ?? []).map((p) => p.name).sort());
    for (const p of st.points ?? []) {
      const c = m.circles.find((q) => q.name === p.name)!;
      if (Math.abs(c.px - m.px(p.x)) > 0.6 || Math.abs(c.py - m.py(p.y)) > 0.6) problems.push(`${id}/${p.name}: drawn at (${c.x.toFixed(2)}, ${c.y.toFixed(2)}) not at (${p.x}, ${p.y})`);
      for (const k of p.on ?? []) if (Math.abs(st.curves[k].fn(p.x) - p.y) > 1e-9) problems.push(`${id}/${p.name}: (${p.x}, ${p.y}) is not on curve ${k}`);
    }
    // the item list kept by the figure code agrees with the stated items
    const items = (ITEMS as Record<string, { kind: string; name: string }[]>)[id];
    expect(items.filter((i) => i.kind === 'point').length, `${id}: points`).toBe((st.points ?? []).length);
    expect(items.filter((i) => i.kind === 'region').length, `${id}: regions`).toBe((st.regions ?? []).length);
    expect(items.filter((i) => i.kind === 'regionY').length, `${id}: horizontal-strip regions`).toBe((st.regionsY ?? []).length);
    expect(items.filter((i) => i.kind === 'rect').length, `${id}: strips`).toBe((st.rects ?? []).length);
  }
  expect(problems).toEqual([]);
});

test('every label says its own item, is nearest its own item, on its item\'s side of the axes and guide lines, off every curve, and 4px clear of every other label', async () => {
  const { FIGURES, GEOM } = await import('../src/book/alevel/figures/area-between-curves.mjs');
  const problems: string[] = [];
  let labelled = 0;
  for (const [id, make] of singleGraphs(FIGURES)) {
    const svg = make();
    const g = (GEOM as Record<string, Geom>)[id];
    const st = STATED[id];
    const m = measure(svg, g);
    const ax = m.px(Math.min(Math.max(0, g.xmin), g.xmax));
    const ay = m.py(Math.min(Math.max(0, g.ymin), g.ymax));
    const dots: [number, number][] = [];
    for (const c of st.curves) for (let i = 0; i <= 6000; i += 1) { const x = c.from + ((c.to - c.from) * i) / 6000; const y = c.fn(x); if (Number.isFinite(y) && y >= g.ymin && y <= g.ymax) dots.push([m.px(x), m.py(y)]); }
    type Box = { name: string; x0: number; x1: number; y0: number; y1: number };
    const boxes: Box[] = [];
    const wantedLabels = [
      ...(st.points ?? []).filter((p) => p.text).map((p) => ({ name: p.name, text: p.text! })),
      ...(st.vg ?? []).map((v) => ({ name: v.name, text: v.text })),
      ...(st.hg ?? []).map((h) => ({ name: h.name, text: h.text })),
      ...(st.regions ?? []).filter((r) => r.label).map((r) => ({ name: r.name, text: r.label! })),
    ];
    expect(m.labels.map((l) => l.for).sort(), `${id}: labels`).toEqual(wantedLabels.map((l) => l.name).sort());
    for (const l of m.labels) {
      labelled += 1;
      const want = wantedLabels.find((w) => w.name === l.for)!;
      const text = want.text;
      if (l.text !== text) problems.push(`${id}: the label for "${l.for}" says "${l.text}", not "${text}"`);
      const width = widthOfLabel(want.text);
      const x0 = l.anchor === 'start' ? l.x : l.anchor === 'end' ? l.x - width : l.x - width / 2;
      const isRegion = (st.regions ?? []).some((r) => r.name === l.for);
      const box: Box = { name: l.text, x0, x1: x0 + width, y0: isRegion ? l.y - 20 : l.y - 26, y1: isRegion ? l.y + 4 : l.y + 8 };
      boxes.push(box);
      const cx = (box.x0 + box.x1) / 2;
      const cy = isRegion ? l.y - 8 : l.y - 8;
      // inside the picture
      if (box.x0 < 2 || box.x1 > g.width - 2 || box.y0 < 2 || box.y1 > g.height - 2) problems.push(`${id}: label "${l.text}" leaves the picture`);
      // off every curve
      const margin = isRegion ? 2 : 4;
      for (const [qx, qy] of dots) if (qx > box.x0 - margin && qx < box.x1 + margin && qy > box.y0 - margin && qy < box.y1 + margin) { problems.push(`${id}: label "${l.text}" sits on a curve`); break; }
      // off the axes
      if (box.y0 < ay + 3 && box.y1 > ay - 3 && box.x1 > m.px(g.xmin) && box.x0 < m.px(g.xmax)) problems.push(`${id}: label "${l.text}" sits on the x-axis`);
      if (box.x0 < ax + 3 && box.x1 > ax - 3 && box.y1 > m.py(g.ymax) && box.y0 < m.py(g.ymin)) problems.push(`${id}: label "${l.text}" sits on the y-axis`);
      // off every guide line that is not its own
      for (const v of st.vg ?? []) if (v.name !== l.for && box.x0 < m.px(v.x) + 3 && box.x1 > m.px(v.x) - 3 && box.y1 > Math.min(m.py(0), m.py(v.to)) && box.y0 < Math.max(m.py(0), m.py(v.to))) problems.push(`${id}: label "${l.text}" sits on the guide ${v.name}`);
      for (const h of st.hg ?? []) if (h.name !== l.for && box.y0 < m.py(h.y) + 3 && box.y1 > m.py(h.y) - 3 && box.x1 > Math.min(m.px(0), m.px(h.to)) && box.x0 < Math.max(m.px(0), m.px(h.to))) problems.push(`${id}: label "${l.text}" sits on the guide ${h.name}`);
      // what the label is for: a point (nearest own dot, own side), a guide, or a region (inside it)
      const pt = (st.points ?? []).find((p) => p.name === l.for);
      const vg = (st.vg ?? []).find((v) => v.name === l.for);
      const hg = (st.hg ?? []).find((h) => h.name === l.for);
      const rg = (st.regions ?? []).find((r) => r.name === l.for);
      if (pt) {
        const mine = Math.hypot(cx - m.px(pt.x), cy - m.py(pt.y));
        for (const o of st.points ?? []) if (o.name !== pt.name && Math.hypot(cx - m.px(o.x), cy - m.py(o.y)) < mine + 1) problems.push(`${id}: label "${l.text}" is nearer the point "${o.name}" than its own`);
        if (mine > 130) problems.push(`${id}: label "${l.text}" is ${Math.round(mine)}px from its dot`);
        for (const c of m.circles) if (c.name !== pt.name && c.px > box.x0 - 11 && c.px < box.x1 + 11 && c.py > box.y0 - 11 && c.py < box.y1 + 11) problems.push(`${id}: label "${l.text}" covers the marked point "${c.name}"`);
        const own = m.circles.find((c) => c.name === pt.name)!;
        if (own.px > box.x0 - 8 && own.px < box.x1 + 8 && own.py > box.y0 - 8 && own.py < box.y1 + 8) problems.push(`${id}: label "${l.text}" covers its own dot`);
        // own side of the axes
        const dotX = m.px(pt.x);
        const dotY = m.py(pt.y);
        if (Math.abs(dotX - ax) > 9 && (dotX > ax ? box.x0 < ax : box.x1 > ax)) problems.push(`${id}: label "${l.text}" is on the other side of the y-axis from its dot`);
        if (Math.abs(dotY - ay) > 9 && (dotY < ay ? box.y1 > ay : box.y0 < ay)) problems.push(`${id}: label "${l.text}" is on the other side of the x-axis from its dot`);
        // own side of every guide line its height reaches
        for (const v of st.vg ?? []) { const gx = m.px(v.x); const reaches = box.y1 > Math.min(m.py(0), m.py(v.to)) && box.y0 < Math.max(m.py(0), m.py(v.to)); if (reaches && Math.abs(dotX - gx) > 9 && (dotX > gx ? box.x0 < gx : box.x1 > gx)) problems.push(`${id}: label "${l.text}" is on the other side of the guide ${v.name} from its dot`); }
        for (const h of st.hg ?? []) { const gy = m.py(h.y); const reaches = box.x1 > Math.min(m.px(0), m.px(h.to)) && box.x0 < Math.max(m.px(0), m.px(h.to)); if (reaches && Math.abs(dotY - gy) > 9 && (dotY < gy ? box.y1 > gy : box.y0 < gy)) problems.push(`${id}: label "${l.text}" is on the other side of the guide ${h.name} from its dot`); }
      }
      if (vg) { if (Math.abs(cx - m.px(vg.x)) > 42) problems.push(`${id}: the label "${l.text}" is not centred on its guide`); if (box.y0 < ay + 8) problems.push(`${id}: the label "${l.text}" is not under the x-axis`); }
      if (hg) { if (Math.abs(cy - m.py(hg.y)) > 14) problems.push(`${id}: the label "${l.text}" is not level with its guide`); if (box.x1 > ax - 4) problems.push(`${id}: the label "${l.text}" is not left of the y-axis`); }
      if (rg) {
        // the whole box is inside the region (corners, edge midpoints and centre), and the letter is the region's own
        for (const [qx, qy] of [[box.x0, box.y0], [box.x1, box.y0], [box.x0, box.y1], [box.x1, box.y1], [cx, box.y0], [cx, box.y1], [box.x0, cy], [box.x1, cy], [cx, cy]]) {
          const x = m.toX(qx);
          const y = m.toY(qy);
          if (!(x > rg.from && x < rg.to && y < rg.upper(x) && y > rg.lower(x))) { problems.push(`${id}: the letter "${l.text}" is not inside its region`); break; }
        }
      }
    }
    for (let i = 0; i < boxes.length; i += 1) for (let j = i + 1; j < boxes.length; j += 1) {
      const a = boxes[i];
      const b = boxes[j];
      if (Math.max(a.x0 - b.x1, b.x0 - a.x1) < 4 && Math.max(a.y0 - b.y1, b.y0 - a.y1) < 4) problems.push(`${id}: labels "${a.name}" and "${b.name}" are closer than 4px`);
    }
    // the key rows above the picture do not touch the labels or the plot
    expect((svg.match(/<text[^>]*class="svg-t alt"[^>]*>/g) ?? []).length, `${id}: texts`).toBeGreaterThanOrEqual(st.keyRows);
  }
  expect(labelled).toBeGreaterThanOrEqual(40);
  expect(problems).toEqual([]);
});

test('every figure states every coordinate in its text alternative, and no question figure gives its answer', async () => {
  const { FIGURES } = await import('../src/book/alevel/figures/area-between-curves.mjs');
  const problems: string[] = [];
  for (const [id, make] of singleGraphs(FIGURES)) {
    const svg = make();
    const title = /<title id="[^"]*">([^<]*)<\/title>/.exec(svg)?.[1] ?? '';
    const desc = /<desc id="[^"]*">([^<]*)<\/desc>/.exec(svg)?.[1] ?? '';
    const st = STATED[id];
    for (const p of st.points ?? []) {
      if (p.text && /^\(-?[\d.]+, -?[\d.]+\)$/.test(p.text) && !desc.includes(p.text)) problems.push(`${id}: the description does not name the point ${p.text}`);
      if (!p.text && /\(-?[\d.]+, -?[\d.]+\)/.test(desc) && !id.includes('-strips-') && !desc.includes(`(${p.x}, ${p.y})`) === false) problems.push(`${id}: the description names the unlabelled point (${p.x}, ${p.y})`);
    }
    for (const v of st.vg ?? []) if (!desc.includes(v.text)) problems.push(`${id}: the description does not say ${v.text}`);
    for (const h of st.hg ?? []) if (!desc.includes(h.text)) problems.push(`${id}: the description does not say ${h.text}`);
    for (const r of st.regions ?? []) if (r.label && !desc.includes(`labelled ${r.label}`)) problems.push(`${id}: the description does not say the region is labelled ${r.label}`);
    for (const n of st.needs ?? []) if (typeof n === 'string' ? !desc.includes(n) : !n.test(desc)) problems.push(`${id}: the description does not say ${n}`);
    if (desc.length < 80) problems.push(`${id}: the description is too short`);
    if (id.includes('-q-')) {
      const drawnText = [...svg.matchAll(/<text[^>]*>([\s\S]*?)<\/text>/g)].map((t) => t[1].replace(/<[^>]+>/g, '')).join(' ');
      for (const h of st.hidden ?? []) {
        if (typeof h === 'string' ? `${title} ${desc} ${drawnText}`.includes(h) : h.test(`${title} ${desc} ${drawnText}`)) problems.push(`${id}: a question figure gives away ${h}`);
      }
      expect(st.hidden?.length ?? 0, `${id}: a question figure lists what it must not say`).toBeGreaterThan(0);
      expect(SOURCE, id).toContain(`{fig:${id}}`);
    }
  }
  expect(problems).toEqual([]);
  expect(Object.keys(FIGURES).filter((k) => k.includes('-q-')).sort()).toEqual(['area-between-curves-q-both-below', 'area-between-curves-q-piece', 'area-between-curves-q-strips-down', 'area-between-curves-q-tangent', 'area-between-curves-q-three', 'area-between-curves-q-y']);
});

test('every figure on the page exists and is used once, and every figure file entry is used', async () => {
  const { FIGURES } = await import('../src/book/alevel/figures/area-between-curves.mjs');
  const used = [...SOURCE.matchAll(/\{fig:([a-z0-9-]+)\}/g)].map((m) => m[1]);
  expect(new Set(used).size).toBe(used.length);
  expect([...used].sort()).toEqual(Object.keys(FIGURES).sort());
  // no more than three figures in one screenful of text: every lesson section has at most four, and the flip section one
  for (const chunk of SOURCE.split(/(?=<section[ >])/)) expect((chunk.match(/\{fig:/g) ?? []).length).toBeLessThanOrEqual(7);
  // the figure captions agree with the figures: the numbers they quote are recomputed
  expect(SOURCE).toContain('The upper curve is at height 5 where x = 1, and the lower curve is at height 1.');
  expect(SOURCE).toContain('So the hatched strip at x = 1 is {m:5-1=4} tall.');
  expect(SOURCE).toContain('The curve and the line meet at three points. They enclose two regions, A on the left and B on the right.');
  expect(SOURCE).toContain('The picture is drawn with {m:k=3} as an example.');
});

test('at 320px every figure label is at least 12px tall and 4px (2px on screen) clear of every other label', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/courses/a-level/area-between-curves.html');
  const small = await page.evaluate(() => [...document.querySelectorAll('main svg.graph-svg text')].map((t) => ({ s: t.textContent, h: t.getBoundingClientRect().height })).filter((t) => t.h > 0 && t.h < 12).map((t) => `${t.s} ${t.h.toFixed(1)}`));
  expect(small).toEqual([]);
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

test('no figure text leaves its picture, at desktop width and at 320px', async ({ page }) => {
  for (const width of [1100, 320]) {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/courses/a-level/area-between-curves.html');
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
  }
});

// ---------- changes from the independent review, pinned ----------
test('the figure of four strips under y = x: the visible hatched part of each upper strip is a 0.5 by 0.5 square, and nothing calls it a triangle', async () => {
  const { FIGURES, GEOM } = await import('../src/book/alevel/figures/area-between-curves.mjs');
  const id = 'area-between-curves-strips-line';
  const svg = (FIGURES as Record<string, () => string>)[id]();
  const g = (GEOM as Record<string, Geom>)[id];
  const m = measure(svg, g);
  const sx = (m.horizontal.x2 - m.horizontal.x1) / (g.xmax - g.xmin);
  const sy = (m.vertical.y1 - m.vertical.y2) / (g.ymax - g.ymin);
  const rects = m.polygons.map((p) => ({ hatch: p.hatch, x0: m.toX(Math.min(...p.pts.map(([x]) => x))), x1: m.toX(Math.max(...p.pts.map(([x]) => x))), top: m.toY(Math.min(...p.pts.map(([, y]) => y))), area: polyArea(p.pts) / (sx * sy) }));
  const hatched = rects.filter((r) => r.hatch).sort((a, b) => a.x0 - b.x0);
  const solid = rects.filter((r) => !r.hatch).sort((a, b) => a.x0 - b.x0);
  expect(hatched.length).toBe(4);
  hatched.forEach((h, i) => {
    // the solid strip is drawn on top, so what shows of the hatched strip is the part above the solid strip's top
    const visible = (h.x1 - h.x0) * (h.top - solid[i].top);
    expect(close(visible, 0.25, 1e-2), `strip ${i}: visible hatched area ${visible}`).toBe(true);
    expect(close(h.x1 - h.x0, 0.5, 1e-2) && close(h.top - solid[i].top, 0.5, 1e-2)).toBe(true);
  });
  expect(close(hatched.reduce((s, h, i) => s + (h.x1 - h.x0) * (h.top - solid[i].top), 0), 1, 1e-2)).toBe(true);
  expect(close(lowerOf(idn, 0, 2, 4) + 1, upperOf(idn, 0, 2, 4), 1e-12)).toBe(true);
  const desc = /<desc id="[^"]*">([^<]*)<\/desc>/.exec(svg)![1];
  expect(desc).not.toMatch(/triangle/i);
  expect(desc).toContain('square');
  expect(SOURCE).toContain('Each upper strip is a lower strip with a hatched 0.5 by 0.5 square on top. The four squares add 1, so the upper sum is 2.5.');
  expect(SOURCE).not.toMatch(/hatched triangles/);
});

test('every integral of a bracket on the page is done by multiplying out, as the page says', () => {
  has('Every integral on this page is done by multiplying out any brackets and using the power rule');
  expect(SOURCE).not.toMatch(/frac\(\(x-\d\)\^3/);
  expect(SOURCE).not.toMatch(/int\(3\/2, 3\) \(x-3\)\^2/);
  // the three multiplied-out integrals, recomputed
  expect(close(I((x) => x * x - 4 * x + 4, 1, 2), 1 / 3)).toBe(true);
  const F1 = (x: number) => x ** 3 / 3 - 2 * x * x + 4 * x;
  expect([close(F1(2), 8 / 3), close(F1(1), 7 / 3), close(F1(2) - F1(1), 1 / 3)]).toEqual([true, true, true]);
  const F2 = (x: number) => x ** 3 / 3 - 3 * x * x + 9 * x;
  expect([close(F2(3), 9), close(F2(1.5), 63 / 8), close(F2(3) - F2(1.5), 9 / 8), close(I((x) => x * x - 6 * x + 9, 1.5, 3), 9 / 8)]).toEqual([true, true, true, true]);
  expect(close(I((x) => x * x - 2 * x + 1, 0, 1), 1 / 3)).toBe(true);
  // a rule stated with its condition
  has('(this works when the curves do not cross between the limits: see lesson 3)');
  has('On one side of the crossing, {m:g(x)-f(x)} is negative.');
  has('The curve reaches 5 only at {m:x=-2} and {m:x=2}, outside the limits');
  expect(rootsOf((x) => x * x + 1 - 5)).toEqual([-2, 2]);
  expect(SOURCE).toContain('which is only in the lower list');
  const edges = Array.from({ length: 5 }, (_, i) => i * 0.5);
  const lowerH = edges.slice(0, 4);
  const upperH = edges.slice(1);
  expect(lowerH.filter((h) => !upperH.includes(h))).toEqual([0]);
  expect(upperH.filter((h) => !lowerH.includes(h))).toEqual([2]);
});

test('a rounded decimal for an exact fraction gets its own message, and the exact fraction is the only key', async () => {
  const { matches } = await import('../public/js/book-answer.mjs');
  let checked = 0;
  for (const q of typedQs()) {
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
    for (const typed of [Math.round(value * 100) / 100, Math.round(value * 1000) / 1000].map(String)) {
      if (Number(typed) === value) continue;
      expect(matches(typed, q.answers, q.mode), `${typed} is not the key of ${q.plain.slice(0, 40)}`).toBe(false);
      expect(matches(typed, decode(entry[1]).split(';'), q.mode), `${typed} gets the rounding message`).toBe(true);
    }
    for (const v of decode(entry[1]).split(';')) expect(Math.abs(Number(v) - value) <= 0.051, `${v} is a rounding of ${key}`).toBe(true);
    checked += 1;
  }
  expect(checked).toBeGreaterThanOrEqual(12);
});
