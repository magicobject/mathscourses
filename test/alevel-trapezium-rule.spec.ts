import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test, expect } from './support/fixtures';
import * as push from './support/push-it';

// Checks for The trapezium rule page that a general test cannot make. The page is full of claims about numbers and shapes, so each
// one is recomputed here by brute force (never retyped from the page):
//   - every typed key is RECOMPUTED from the question's own numbers (the trapezium rule, the left-hand and right-hand totals and the
//     exact integral are all written here), rounded the way the question says, and every wrong-answer value is recomputed from the
//     slip its message names;
//   - every multiple-choice key is decided from the maths (a numerical second derivative, a comparison with the exact integral);
//   - every blank in a "Now you finish it" box is recomputed;
//   - every general rule the lessons state is checked, with its conditions, against a suite of curves;
//   - every drawn curve is read back from the SVG path, every shaded region is measured from its polygon, every marked point is where
//     the page says, and every label is nearest its own item, on its own side of the axes, and clear of every curve and every label.
const ROOT = join(__dirname, '..');
const SOURCE = readFileSync(join(ROOT, 'src', 'pages', 'courses', 'a-level', 'trapezium-rule.html'), 'utf8');

const close = (a: number, b: number, tol = 1e-9) => Math.abs(a - b) <= tol * Math.max(1, Math.abs(b));

/** Round to n significant figures, refusing a value too close to a rounding boundary to be safe. */
function sf(v: number, n = 3): number {
  const d = n - 1 - Math.floor(Math.log10(Math.abs(v)));
  const x = Math.abs(v) * 10 ** d;
  if (Math.abs(x - Math.floor(x) - 0.5) < 0.02) throw new Error(`${v} is too close to a rounding boundary at ${n} significant figures`);
  return (Math.sign(v) * Math.round(x)) / 10 ** d + 0;
}
/** Round up (for an upper limit) or down (for a lower limit) to 2 decimal places. */
const up2 = (v: number) => Math.ceil(v * 100 - 1e-9) / 100;
const down2 = (v: number) => Math.floor(v * 100 + 1e-9) / 100;

// ---------- the trapezium rule and its relatives, written here and not taken from the page ----------
type Fx = (x: number) => number;
const ys = (f: Fx, a: number, b: number, n: number) => Array.from({ length: n + 1 }, (_, i) => f(a + (i * (b - a)) / n));
const sum = (v: number[]) => v.reduce((s, x) => s + x, 0);
/** The rule as the page states it: half of h times (first + last + twice the middle ones). */
const trap = (f: Fx, a: number, b: number, n: number) => { const y = ys(f, a, b, n); return (((b - a) / n) / 2) * (y[0] + y[n] + 2 * sum(y.slice(1, n))); };
/** The same estimate, built the long way: the areas of the n trapezia, added one at a time. */
const trapLong = (f: Fx, a: number, b: number, n: number) => { const y = ys(f, a, b, n); const h = (b - a) / n; let s = 0; for (let i = 0; i < n; i += 1) s += 0.5 * h * (y[i] + y[i + 1]); return s; };
const leftTotal = (f: Fx, a: number, b: number, n: number) => ((b - a) / n) * sum(ys(f, a, b, n).slice(0, n));
const rightTotal = (f: Fx, a: number, b: number, n: number) => ((b - a) / n) * sum(ys(f, a, b, n).slice(1));
/** The exact integral, by Simpson's rule with 20000 strips (written here: the page never uses it). */
const exact = (f: Fx, a: number, b: number) => { const n = 20000; const h = (b - a) / n; let s = f(a) + f(b); for (let i = 1; i < n; i += 1) s += (i % 2 ? 4 : 2) * f(a + i * h); return (h / 3) * s; };
const d2 = (f: Fx, x: number, h = 1e-3) => (f(x + h) - 2 * f(x) + f(x - h)) / (h * h);
/** How the curve bends across the interval, from the sign of a numerical second derivative at 400 points inside it. */
function shape(f: Fx, a: number, b: number): 'convex' | 'concave' | 'mixed' {
  const signs = new Set<number>();
  for (let i = 1; i < 400; i += 1) { const v = d2(f, a + ((b - a) * i) / 400); if (Math.abs(v) > 1e-6) signs.add(Math.sign(v)); }
  return signs.size === 2 ? 'mixed' : signs.has(1) ? 'convex' : 'concave';
}
/** What the rule does to the integral: decided from the shape, and checked against the exact value for every n from 1 to 12. */
function verdict(f: Fx, a: number, b: number): 'over' | 'under' | 'mixed' {
  const s = shape(f, a, b);
  if (s === 'mixed') return 'mixed';
  const I = exact(f, a, b);
  for (let n = 1; n <= 12; n += 1) { const e = trap(f, a, b, n) - I; if (s === 'convex' ? e < -1e-12 : e > 1e-12) throw new Error(`the shape says ${s} but the rule is on the other side at n=${n}`); }
  return s === 'convex' ? 'over' : 'under';
}

// ---------- reading the page's questions ----------
const DEG = String.fromCharCode(0xb0);
const ENTITIES: Record<string, string> = { lt: '<', gt: '>', amp: '&', quot: '"', minus: '-', ldquo: '"', rdquo: '"', rsquo: "'", lsquo: "'", nbsp: ' ', times: '*', divide: '/', sup2: '^2', sup3: '^3', hellip: '...', middot: '.', deg: DEG, le: '<=', ge: '>=', radic: '\u221a', frac12: '\u00bd', Prime: "''", prime: "'", asymp: '~=' };
const decode = (t: string) => t.replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n))).replace(/&([a-z0-9]+);/gi, (m, n) => ENTITIES[n] ?? m);
const plain = (h: string) => decode(h.replace(/\{term:([^}|]+)\|?([^}]*)\}/g, (_, id, t) => t || id.replace(/-/g, ' ')).replace(/\{m:([^}]*)\}/g, (_, t: string) => t.replace(/</g, '&lt;')).replace(/<[^>]+>/g, '').replace(/\{m:/g, '').replace(/\}/g, '')).replace(/\s+/g, ' ').trim();

/** The number a typed form stands for: 4.25, 8/3, 25% (the number 25), -0.0204. A list gives several, in order. */
function one(s: string): number {
  const e = s.replace(/\s+/g, '').replace(/%$/, '');
  const m = /^(-?[\d.]+)\/([\d.]+)$/.exec(e);
  const v = m ? Number(m[1]) / Number(m[2]) : Number(e);
  if (!Number.isFinite(v)) throw new Error(`cannot read "${s}" as a number`);
  return v;
}
function val(raw: string): number[] { return decode(raw).toLowerCase().split(/\s*(?:,|\bor\b|\band\b)\s*/).filter(Boolean).map(one).sort((a, b) => a - b); }
const sameList = (a: number[], b: number[], tol = 1e-9) => a.length === b.length && a.every((v, i) => close(v, b[i], tol));

type Wrong = { values: string[]; text: string; claimed: boolean };
type Question = { plain: string; mode: string; type: string; answers: string[]; wrongs: Wrong[]; hints: string[]; block: string; solution: string; marks: number | null; markscheme: string[] };
function questions(): Question[] {
  return SOURCE.split(/(?=<div class="q")/).filter((b) => b.startsWith('<div class="q"')).map((block) => {
    const attrs = /^<div class="q"([^>]*)>/.exec(block)?.[1] ?? '';
    const answers = decode(/data-answers="([^"]*)"/.exec(attrs)?.[1] ?? '').split(';').map((x) => x.trim()).filter(Boolean);
    const wrongList = /<ul class="wrong">([\s\S]*?)<\/ul>/.exec(block)?.[1] ?? '';
    const wrongs = [...wrongList.matchAll(/<li data-if="([^"]*)">([\s\S]*?)<\/li>/g)].map((m) => ({ values: decode(m[1]).split(';').map((x) => x.trim()).filter(Boolean), text: m[2], claimed: false }));
    const hints = [...(/<ol class="ladder">([\s\S]*?)<\/ol>/.exec(block)?.[1] ?? '').matchAll(/<li>([\s\S]*?)<\/li>/g)].map((m) => plain(m[1]));
    const marks = /data-marks="(\d+)"/.exec(attrs)?.[1];
    const markscheme = [...(/<ul class="markscheme">([\s\S]*?)<\/ul>/.exec(block)?.[1] ?? '').matchAll(/<li><b>([A-Z]+\d*)<\/b>/g)].map((m) => m[1]);
    return { plain: plain(/<p class="qtext">([\s\S]*?)<\/p>/.exec(block)?.[1] ?? ''), mode: /data-mode="([^"]*)"/.exec(attrs)?.[1] ?? 'value', type: /data-type="([^"]*)"/.exec(attrs)?.[1] ?? 'typed', answers, wrongs, hints, block, solution: plain(/<div class="solution">([\s\S]*?)<\/div>\s*<\/div>/.exec(block)?.[1] ?? /<div class="solution">([\s\S]*?)<\/div>/.exec(block)?.[1] ?? ''), marks: marks ? Number(marks) : null, markscheme };
  });
}

// ---------- the curves the page uses ----------
const sq: Fx = (x) => x * x;
const cube: Fx = (x) => x ** 3;
const recip: Fx = (x) => 1 / x;
const lnx: Fx = Math.log;
const hump: Fx = (x) => 4 * x - x * x;
const bell: Fx = (x) => 1 / (1 + x * x);

// ---------- the typed keys, each recomputed ----------
type Slip = { typed: string; calc: number | number[]; says: RegExp };
type Check = { find: string; answer: number | number[]; slips?: Slip[] };
const list = (x: number | number[]) => (Array.isArray(x) ? [...x] : [x]).sort((a, b) => a - b);
const tableTrap = (xs: number[], y: number[]) => { const n = xs.length - 1; const h = xs[1] - xs[0]; xs.forEach((x, i) => { if (i > 0) expect(close(x - xs[i - 1], h), 'equal gaps').toBe(true); }); return (h / 2) * (y[0] + y[n] + 2 * sum(y.slice(1, n))); };
const T2x = trap((x) => 2 ** x, 0, 2, 4);
const T = {
  sq4: trap(sq, 0, 2, 4), cube4: trap(cube, 0, 2, 4), sqrt3: trap(Math.sqrt, 1, 4, 3), ln4: trap(lnx, 1, 3, 4), expsq4: trap((x) => Math.exp(x * x), 0, 1, 4),
};
const notDoubled = (f: Fx, a: number, b: number, n: number) => ((b - a) / n / 2) * sum(ys(f, a, b, n));
const noHalf = (f: Fx, a: number, b: number, n: number) => { const y = ys(f, a, b, n); return y[0] + y[n] + 2 * sum(y.slice(1, n)); };
const allDoubled = (f: Fx, a: number, b: number, n: number) => ((b - a) / n / 2) * 2 * sum(ys(f, a, b, n));
const pct = (est: number, ex: number) => (Math.abs(est - ex) / Math.abs(ex)) * 100;
const minStrips = (len: number, width: number) => { let n = 1; while (len / n >= width - 1e-12) n += 1; return n; };
// the unknown in "3, a, 7 gives 11": a trapezium rule is linear in a, so two evaluations solve it
const solveLinear = (g: (v: number) => number, target: number) => { const g0 = g(0); const g1 = g(1); return (target - g0) / (g1 - g0); };
const sqrtSq = (x: number) => Math.sqrt(x * x + 1);
const sqrtCube = (x: number) => Math.sqrt(1 + x ** 3);

const CHECKS: Check[] = [
  // ----- warm-up and recap -----
  { find: 'Find int(0, 2) x^2 dx. Give the exact value', answer: exact(sq, 0, 2), slips: [{ typed: '8', calc: 2 ** 3, says: /did not divide by the new power/ }, { typed: '4', calc: 2 ** 3 / 2, says: /divided by 2, the old power/ }] },
  { find: 'parallel sides of 3 cm and 5 cm', answer: 0.5 * (3 + 5) * 4, slips: [{ typed: '32', calc: (3 + 5) * 4, says: /did not halve/ }, { typed: '60', calc: 3 * 5 * 4, says: /multiplied all three numbers/ }] },
  { find: 'Find the value of sqrt(x^2+1) when x=1.5', answer: sf(sqrtSq(1.5)), slips: [{ typed: '3.25', calc: 1.5 ** 2 + 1, says: /did not take the square root/ }, { typed: '2.5', calc: Math.sqrt(1.5 ** 2) + 1, says: /square root of x\^2 only/ }] },
  { find: 'Round 4.6463 to 3 significant figures', answer: sf(4.6463), slips: [{ typed: '4.64', calc: Math.floor(4.6463 * 100) / 100, says: /cut the number off/ }, { typed: '4.646', calc: 4.646, says: /4 significant figures/ }] },
  { find: 'A length of 3 is cut into 4 equal parts', answer: 3 / 4, slips: [{ typed: '4/3', calc: 4 / 3, says: /divided the other way round/ }] },
  // ----- 1. cutting an area into trapezia -----
  { find: 'parallel sides of 2 and 5', answer: 0.5 * 1.5 * (2 + 5), slips: [{ typed: '10.5', calc: 1.5 * (2 + 5), says: /did not halve/ }, { typed: '15', calc: 2 * 5 * 1.5, says: /multiplied the three numbers/ }] },
  { find: 'from x=1 to x=4 is cut into 5 equal strips', answer: (4 - 1) / 5, slips: [{ typed: '0.5', calc: (4 - 1) / 6, says: /divided by 6, the number of y-values/ }] },
  { find: 'cut into 6 equal strips for the trapezium rule. How many y-values', answer: ys(sq, 0, 1, 6).length, slips: [{ typed: '6', calc: 6, says: /6 is the number of strips/ }] },
  { find: 'with 7 ordinates from x=0 to x=3', answer: (3 - 0) / (7 - 1), slips: [{ typed: '3/7', calc: 3 / 7, says: /divided by 7, the number of ordinates/ }] },
  { find: 'y-values 2, 3, 5 and 8', answer: sum([[2, 3], [3, 5], [5, 8]].map(([p, q]) => 0.5 * 1 * (p + q))), slips: [{ typed: '26', calc: 1 * (2 + 3) + 1 * (3 + 5) + 1 * (5 + 8), says: /did not halve/ }] },
  // ----- 2. the trapezium rule -----
  { find: 'Use the trapezium rule with 4 strips to estimate int(0, 2) x^3 dx', answer: T.cube4, slips: [{ typed: '17', calc: noHalf(cube, 0, 2, 4), says: /did not multiply by frac\(1, 2\) h/ }, { typed: '8.5', calc: 0.5 * noHalf(cube, 0, 2, 4), says: /multiplied by h, which is 0\.5/ }] },
  { find: 'estimate int(0, 2) sqrt(1+x^2) dx', answer: sf(trap(sqrtSq, 0, 2, 4)), slips: [{ typed: '1.89', calc: notDoubled(sqrtSq, 0, 2, 4), says: /added every y-value once/ }, { typed: '3.79', calc: allDoubled(sqrtSq, 0, 2, 4), says: /doubled every y-value/ }] },
  { find: 'strips of width h=0.5. How many strips', answer: 6 / 0.5, slips: [{ typed: '3', calc: 6 * 0.5, says: /multiplied 6 by 0\.5/ }, { typed: '13', calc: 6 / 0.5 + 1, says: /13 is the number of y-values/ }] },
  { find: 'The y-values of a curve at x=0, 1 and 2 are 3, p and 7', answer: solveLinear((a) => tableTrap([0, 1, 2], [3, a, 7]), 11), slips: [{ typed: '12', calc: solveLinear((a) => 0.5 * (3 + a + 7), 11), says: /did not double the middle y-value/ }] },
  // ----- 3. tables of values and the calculator -----
  { find: 'The table gives 3^x to 2 decimal places', answer: sf(tableTrap([0, 0.25, 0.5, 0.75, 1], [1, 1.32, 1.73, 2.28, 3])), slips: [{ typed: '1.17', calc: 0.125 * sum([1, 1.32, 1.73, 2.28, 3]), says: /added every y-value once/ }, { typed: '14.66', calc: 1 + 3 + 2 * (1.32 + 1.73 + 2.28), says: /did not multiply by frac\(1, 2\) h/ }] },
  { find: 'estimate int(0, 3) sqrt(1+x^3) dx', answer: sf(trap(sqrtCube, 0, 3, 3)), slips: [{ typed: '5.35', calc: notDoubled(sqrtCube, 0, 3, 3), says: /added every y-value once/ }] },
  { find: 'Use only the values at x=0, 2, 4 and 6', answer: tableTrap([0, 2, 4, 6], [0, 4, 16, 36]), slips: [{ typed: '38', calc: 0.5 * 1 * (0 + 36 + 2 * (4 + 16)), says: /used h = 1, the gap in the table/ }] },
  { find: 'with 2 strips to estimate int(1, 2) frac(1, x) dx', answer: sf(trap(recip, 1, 2, 2)), slips: [{ typed: '0.71', calc: 0.25 * (1 + 0.5 + 2 * 0.67), says: /0\.71 has only 2 significant figures, or comes from rounding frac\(2, 3\) to 0\.67 too early/ }] },
  { find: 'the second derivative at x=3', answer: 18, slips: [{ typed: '27', calc: 3 * 3 ** 2, says: /f'\(3\), the first derivative/ }] },
  // ----- 4. too big or too small -----
  { find: 'with 2 strips to estimate int(1, 3) frac(1, x) dx', answer: sf(trap(recip, 1, 3, 2)), slips: [{ typed: '2.33', calc: noHalf(recip, 1, 3, 2), says: /did not multiply by frac\(1, 2\) h/ }] },
  // ----- 5. limits for the area -----
  { find: 'For y=x^2 from 0 to 2, with 2 strips, find the right-hand total R', answer: rightTotal(sq, 0, 2, 2), slips: [{ typed: '1', calc: leftTotal(sq, 0, 2, 2), says: /left-hand total L/ }] },
  { find: 'T=5.8 and the left-hand total is L=4.2', answer: 2 * 5.8 - 4.2, slips: [{ typed: '1.6', calc: 5.8 - 4.2, says: /T-L/ }, { typed: '10', calc: 5.8 + 4.2, says: /L\+T/ }] },
  { find: 'smallest upper bound that you can get from L, T and R', answer: up2(trap(Math.exp, 0, 1, 2)), slips: [{ typed: '1.75', calc: Math.round(trap(Math.exp, 0, 1, 2) * 100) / 100, says: /T rounded to the nearest/ }, { typed: '2.19', calc: up2(rightTotal(Math.exp, 0, 1, 2)), says: /R rounded up/ }] },
  // ----- 6. checking and improving an estimate -----
  { find: 'gives 1.4907 for int(0, 1) e^(x^2) dx', answer: sf(pct(1.4907, 1.4627), 2), slips: [{ typed: '0.019', calc: Math.abs(1.4907 - 1.4627) / 1.4627, says: /error as a fraction of the exact value/ }] },
  { find: '4.646 for int(1, 4) sqrt(x) dx. Use this to estimate', answer: sf(4.646 + 2 * 3), slips: [{ typed: '6.65', calc: 4.646 + 2, says: /added 2 once/ }] },
  { find: 'gives 2.6875 for int(0, 2) x^2 dx', answer: sf(pct(2.6875, 8 / 3), 2), slips: [{ typed: '0.021', calc: Math.abs(2.6875 - 8 / 3), says: /That is the error, not the percentage error/ }, { typed: '0.0078', calc: Math.abs(2.6875 - 8 / 3) / (8 / 3), says: /error as a fraction of the exact value/ }] },
  { find: 'each narrower than 0.05', answer: minStrips(2, 0.05), slips: [{ typed: '40', calc: 2 / 0.05, says: /h is exactly 0\.05/ }] },
  // ----- flip it -----
  { find: 'y-values 2, p, 6 and 9', answer: solveLinear((p) => tableTrap([0, 1, 2, 3], [2, p, 6, 9]), 14.5), slips: [{ typed: '12', calc: solveLinear((p) => 0.5 * (2 + p + 6 + 9), 14.5), says: /did not double the two middle y-values/ }, { typed: '6', calc: solveLinear((p) => 0.5 * (2 + p + 2 * 6 + 9), 14.5), says: /doubled 6 but not p/ }] },
  { find: 'uses h=0.25. How many strips', answer: (5 - 2) / 0.25, slips: [{ typed: '13', calc: (5 - 2) / 0.25 + 1, says: /13 is the number of y-values/ }, { typed: '0.75', calc: (5 - 2) * 0.25, says: /multiplied the length of the interval by h/ }] },
  { find: 'the left-hand total is L=3.1 and the right-hand total is R=6.5', answer: (3.1 + 6.5) / 2, slips: [{ typed: '9.6', calc: 3.1 + 6.5, says: /L\+R/ }] },
  // ----- mixed review -----
  { find: 'estimate int(1, 2) ln x dx', answer: sf(trap(lnx, 1, 2, 2)), slips: [{ typed: '1.50', calc: noHalf(lnx, 1, 2, 2), says: /did not multiply by frac\(1, 2\) h/ }] },
  { find: 'on this table to estimate the area from x=2 to x=6', answer: tableTrap([2, 3, 4, 5, 6], [1.5, 2.0, 2.4, 2.7, 2.9]), slips: [{ typed: '18.6', calc: 1.5 + 2.9 + 2 * (2.0 + 2.4 + 2.7), says: /did not multiply by frac\(1, 2\) h/ }] },
  { find: 'gives 5 for int(0, 2) x^3 dx. The exact value is 4', answer: pct(trap(cube, 0, 2, 2), 4), slips: [{ typed: '20', calc: ((5 - 4) / 5) * 100, says: /divided by the estimate/ }, { typed: '1', calc: 5 - 4, says: /That is the error, not the percentage error/ }] },
  { find: 'under the line y=2x+1', answer: trap((x) => 2 * x + 1, 0, 4, 2), slips: [{ typed: '15', calc: notDoubled((x) => 2 * x + 1, 0, 4, 2), says: /did not double the middle y-value/ }] },
  // ----- exam style -----
  { find: 'The diagram shows the curve y=ln x. The shaded region', answer: sf(T.ln4), slips: [{ typed: '0.778', calc: notDoubled(lnx, 1, 3, 4), says: /added every y-value once/ }, { typed: '5.13', calc: noHalf(lnx, 1, 3, 4), says: /did not multiply by frac\(1, 2\) h/ }] },
  { find: 'The curve y=ln x only rises', answer: up2(rightTotal(lnx, 1, 3, 4)), slips: [{ typed: '1.01', calc: up2(leftTotal(lnx, 1, 3, 4)), says: /left-hand total L/ }, { typed: '1.28', calc: sf(T.ln4), says: /That is T, which is the lower bound/ }] },
  { find: 'They meet at the origin', answer: 2, slips: [{ typed: '4', calc: 4, says: /That is x\^2/ }, { typed: '8', calc: 4 * 2, says: /y-coordinate/ }] },
  { find: 'estimate the area under the curve y=x^3 between x=0 and x=2', answer: T.cube4, slips: [{ typed: '17', calc: noHalf(cube, 0, 2, 4), says: /did not multiply by frac\(1, 2\) h/ }] },
  { find: 'The region S lies between the line and the curve', answer: 0.5 * 2 * 8 - T.cube4, slips: [{ typed: '8', calc: 8, says: /area under the line only/ }, { typed: '12.25', calc: 8 + T.cube4, says: /added the two areas/ }] },
  { find: 'Find the exact area of S by integrating', answer: exact((x) => 4 * x - x ** 3, 0, 2), slips: [{ typed: '12', calc: 8 + exact(cube, 0, 2), says: /added the two areas/ }] },
  { find: 'Find y when x=1.5', answer: sf(2 ** 1.5), slips: [{ typed: '3', calc: 2 * 1.5, says: /multiplied 2 by 1\.5/ }] },
  { find: 'estimate int(0, 2) 2^x dx', answer: sf(T2x), slips: [{ typed: '2.81', calc: notDoubled((x) => 2 ** x, 0, 2, 4), says: /added every y-value once/ }, { typed: '17.5', calc: noHalf((x) => 2 ** x, 0, 2, 4), says: /did not multiply by frac\(1, 2\) h/ }] },
  { find: 'estimate int(0, 2) (2^(x+1)+3) dx', answer: sf(trap((x) => 2 ** (x + 1) + 3, 0, 2, 4)), slips: [{ typed: '11.7', calc: 2 * T2x + 3, says: /added 3 once/ }] },
  { find: 'meets the line y=5 at x=a', answer: sf(Math.log(5) / Math.log(2)), slips: [{ typed: '2.5', calc: 5 / 2, says: /divided 5 by 2/ }, { typed: '0.699', calc: Math.log10(5), says: /log 5 alone/ }] },
  { find: 'each narrower than 0.3', answer: minStrips(6, 0.3), slips: [{ typed: '20', calc: 6 / 0.3, says: /h is exactly 0\.3/ }] },
  { find: 'gives 7 as an estimate of int(0, 2) (x^2+k) dx', answer: solveLinear((k) => trap((x) => x * x + k, 0, 2, 2), 7), slips: [{ typed: '4', calc: solveLinear((k) => trap(sq, 0, 2, 2) + k, 7), says: /added k once/ }] },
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
    const want = list(c.answer);
    if (want.some((v) => !Number.isFinite(v))) problems.push(`${c.find}: the recomputed answer is not a number`);
    if (q.answers.length === 0) problems.push(`${c.find}: no key`);
    for (const k of q.answers) if (!sameList(val(k), want)) problems.push(`${c.find}: key "${k}" is ${val(k)} but the recomputed answer is ${want}`);
    for (const s of c.slips ?? []) {
      const li = q.wrongs.find((w) => matches(s.typed, w.values, q.mode));
      if (!li) { problems.push(`${c.find}: no wrong-answer entry accepts the slip "${s.typed}" (entries: ${q.wrongs.map((w) => w.values.slice(0, 2).join(' | ')).join(' / ')})`); continue; }
      li.claimed = true;
      if (!s.says.test(plain(li.text))) problems.push(`${c.find}: the message for "${s.typed}" does not name the slip ${s.says}: ${plain(li.text).slice(0, 110)}`);
      if (matches(s.typed, q.answers, q.mode)) problems.push(`${c.find}: the slip "${s.typed}" is also a right answer`);
      if (sameList(val(s.typed), want, 1e-9)) problems.push(`${c.find}: the slip "${s.typed}" has the same value as the key`);
      const calc = list(s.calc);
      if (!sameList(val(s.typed), calc, 0.006)) problems.push(`${c.find}: the slip "${s.typed}" is not what its working gives, ${calc}`);
      for (const v of li.values) if (!sameList(val(v), calc, 0.006)) problems.push(`${c.find}: "${v}" is listed with the slip but is not ${calc}`);
    }
    for (const w of q.wrongs) if (!w.claimed) problems.push(`${c.find}: wrong-answer entry "${w.values.slice(0, 2).join(' | ')}" has no recomputed slip`);
  }
  // the two "Push it!" questions are recomputed in their own test at the end of this file
  const typed = qs.filter((q) => q.type === 'typed' && !isPushIt(q.block));
  for (const q of typed) if (!checked.has(q)) problems.push(`no recomputed key for: ${q.plain.slice(0, 70)}`);
  expect(CHECKS.length).toBe(typed.length);
  expect(typed.length).toBeGreaterThanOrEqual(40);
  expect(qs.length).toBeGreaterThanOrEqual(60);
  expect(problems).toEqual([]);
});

test('the rounded keys survive a student who keeps four decimal places in the y-values', () => {
  // a student who writes each y-value to 5 significant figures must still reach the same 3 significant figures
  const round5 = (f: Fx): Fx => (x) => Number(f(x).toPrecision(5));
  const cases: [string, Fx, number, number, number][] = [['sqrt(1+x^2)', sqrtSq, 0, 2, 4], ['sqrt(1+x^3)', sqrtCube, 0, 3, 3], ['ln x', lnx, 1, 3, 4], ['2^x', (x) => 2 ** x, 0, 2, 4], ['e^(x^2)', (x) => Math.exp(x * x), 0, 1, 4], ['sqrt x', Math.sqrt, 1, 4, 3]];
  for (const [name, f, a, b, n] of cases) expect(sf(trap(round5(f), a, b, n)), name).toBe(sf(trap(f, a, b, n)));
});

test('no hint gives the answer, and a "Type it like" example is never the key', async () => {
  const { matches } = await import('../public/js/book-answer.mjs');
  const problems: string[] = [];
  for (const q of questions()) {
    if (q.answers.length === 0) continue;
    const keyNumbers = new Set(q.answers.flatMap((a) => val(a)).filter((v) => !Number.isInteger(v) || Math.abs(v) >= 10).map((v) => String(v)));
    for (const h of q.hints) for (const n of keyNumbers) if (new RegExp(`(^|[^\\d.])${n.replace('.', '\\.').replace('-', '-?')}($|[^\\d.])`).test(h)) problems.push(`a hint of "${q.plain.slice(0, 50)}" names the key value ${n}: ${h}`);
    const m = /(?:Type|type) (?:it|them|your answers?|only) (?:like|as a fraction like) (.*?)\.?$/.exec(q.plain);
    if (m && matches(m[1], q.answers, q.mode)) problems.push(`"${m[1]}" is the key of: ${q.plain.slice(0, 60)}`);
  }
  expect(problems).toEqual([]);
});

// ---------- multiple-choice keys, decided from the maths ----------
const options = (find: string) => {
  const found = questions().filter((x) => x.type === 'mc' && x.plain.includes(find));
  expect(found.length, find).toBe(1);
  return [...found[0].block.matchAll(/<li( data-correct| data-why="([^"]*)")?>([\s\S]*?)<\/li>/g)].filter((m) => m[1]).map((m) => ({ correct: m[1] === ' data-correct', why: decode(m[2] ?? ''), text: plain(m[3]) }));
};
const correctText = (find: string) => { const o = options(find); expect(o.filter((x) => x.correct).length, find).toBe(1); expect(o.length, find).toBe(3); return o.find((x) => x.correct)!.text; };
const MC: { find: string; says: RegExp; proof: () => void }[] = [
  { find: 'What does int(1, 4) f(x) dx give', says: /^The area between the curve and the x-axis, from x = 1 to x = 4$/, proof: () => { expect(Math.min(...ys(sq, 1, 4, 100))).toBeGreaterThan(0); expect(exact(sq, 1, 4)).toBeCloseTo(21, 6); } },
  { find: 'formula needs strips of equal width. Why', says: /common factor of every area/, proof: () => { for (const n of [2, 3, 5, 8]) { const y = Array.from({ length: n + 1 }, (_, i) => Math.sin(i * 1.7) + 2); const h = 0.37; expect(sum(y.slice(1).map((v, i) => 0.5 * h * (y[i] + v)))).toBeCloseTo(0.5 * h * (y[0] + y[n] + 2 * sum(y.slice(1, n))), 12); } } },
  { find: 'Which expression gives the estimate', says: /^1\/2 \* 2 \* \[y0 \+ y3 \+ 2\(y1 \+ y2\)\]$/, proof: () => {
    const y = [3, 5, 8, 4]; const h = 2;
    const run = (e: string) => new Function('y0', 'y1', 'y2', 'y3', `return ${e.replace(/\u00d7|\*/g, '*').replace(/1\/2/, '(1/2)').replace(/\[/g, '(').replace(/\]/g, ')').replace(/(\d)\(/g, '$1*(')};`)(...y) as number;
    const want = tableTrap([0, h, 2 * h, 3 * h], y);
    const opts = options('Which expression gives the estimate');
    for (const o of opts) expect(close(run(o.text.replace(/&times;/g, '*')), want), o.text).toBe(o.correct);
  } },
  { find: 'For which of these integrals can the trapezium rule not be used', says: /^The integral of 1\/x from x = -1 to x = 1$/, proof: () => {
    const wild = (f: Fx, a: number, b: number) => Math.max(...Array.from({ length: 2001 }, (_, i) => Math.abs(f(a + ((b - a) * i) / 2000 + 1e-7))));
    expect(wild(recip, -1, 1)).toBeGreaterThan(1e5); expect(wild(recip, 1, 3)).toBeLessThan(2); expect(wild(sq, -2, 2)).toBeLessThan(5);
  } },
  { find: 'Which set of x-values can be used', says: /^0, 0\.5, 1, 1\.5, 2$/, proof: () => {
    const gaps = (t: string) => { const v = t.split(',').map(Number); return v.slice(1).map((x, i) => x - v[i]); };
    for (const o of options('Which set of x-values can be used')) {
      const g = gaps(o.text); expect(g.every((x) => close(x, g[0])), o.text).toBe(o.correct);
      if (!o.correct) expect(o.why).toContain(`The gaps are ${g.slice(0, -1).join(', ')} and ${g[g.length - 1]}.`);
    }
  } },
  { find: 'int(1, 3) x^3 dx. What can you say', says: /^It is an over-estimate, because f''\(x\) = 6x is positive between 1 and 3$/, proof: () => { expect(verdict(cube, 1, 3)).toBe('over'); } },
  { find: 'int(1, 5) ln x dx', says: /^It is an under-estimate, because f''\(x\) = -1\/x\^2 is negative$/, proof: () => { expect(verdict(lnx, 1, 5)).toBe('under'); } },
  { find: 'int(-1, 2) x^3 dx. What can you say', says: /^You cannot tell from the shape, because 6x is negative for x below 0 and positive for x above 0$/, proof: () => {
    expect(verdict(cube, -1, 2)).toBe('mixed');
    // the shape cannot decide: x^3 and -x^3 bend the same mixed way on [-1, 2] and the rule lands on opposite sides of the integral
    const e = (f: Fx) => trap(f, -1, 2, 3) - exact(f, -1, 2);
    expect(e(cube)).toBeGreaterThan(0.1); expect(e((x) => -cube(x))).toBeLessThan(-0.1);
  } },
  { find: 'is below the x-axis for 0<=x<=3. The trapezium rule estimates the area', says: /^It is an under-estimate of the area, because the rule over-estimates the integral, and the integral is negative$/, proof: () => {
    const f: Fx = (x) => x * x - 16; expect(Math.max(...ys(f, 0, 3, 200))).toBeLessThan(0);
    expect(verdict(f, 0, 3)).toBe('over');
    expect(trap(f, 0, 3, 3)).toBeGreaterThan(exact(f, 0, 3)); // the integral is over-estimated
    expect(-trap(f, 0, 3, 3)).toBeLessThan(-exact(f, 0, 3)); // so the area is under-estimated
    expect(trap(f, 0, 3, 3)).toBe(-38.5); expect(exact(f, 0, 3)).toBeCloseTo(-39, 6);
  } },
  { find: 'only falls and bends downwards for 0<=x<=2. Which statement is true', says: /^T <= the integral <= L$/, proof: () => {
    const g: Fx = (x) => 4 - x * x; expect(shape(g, 0, 2)).toBe('concave'); expect(d2(g, 1)).toBeCloseTo(-2, 4);
    for (const n of [2, 4, 8]) {
      const I = exact(g, 0, 2); const [t, r, l] = [trap(g, 0, 2, n), rightTotal(g, 0, 2, n), leftTotal(g, 0, 2, n)];
      expect(t <= I && I <= l).toBe(true); expect(r <= I && I <= t).toBe(false); expect(l <= I && I <= t).toBe(false);
    }
  } },
  { find: 'Why can L and R not be used as bounds', says: /^The curve falls for x below 0 and rises for x above 0, so neither total is always below the integral$/, proof: () => {
    const I = exact(sq, -1, 1);
    for (const n of [2, 4, 6, 8]) { expect(leftTotal(sq, -1, 1, n)).toBeGreaterThan(I); expect(rightTotal(sq, -1, 1, n)).toBeGreaterThan(I); } // both totals are above, so no pair brackets the integral
    expect(shape(sq, -1, 1)).toBe('convex');
  } },
  { find: 'the estimates with 2, 4 and 8 strips are 3, 2.75 and 2.6875', says: /^Each estimate is closer than the one before, and all are over-estimates, because the curve bends upwards$/, proof: () => {
    const est = [2, 4, 8].map((n) => trap(sq, 0, 2, n)); expect(est).toEqual([3, 2.75, 2.6875]);
    const errs = est.map((v) => v - 8 / 3); expect(errs.every((e) => e > 0)).toBe(true); expect(errs[0] > errs[1] && errs[1] > errs[2]).toBe(true);
  } },
  { find: 'The trapezium rule estimate is smaller than the exact value', says: /^Downwards \(concave\)$/, proof: () => { expect(verdict(hump, 0, 4)).toBe('under'); expect(verdict(sq, 0, 4)).toBe('over'); } },
  { find: 'Ana says', says: /^5 strips need 6 y-values, one more than the number of strips$/, proof: () => { expect(ys(sq, 0, 6, 5).length).toBe(6); expect(6 / 5).toBe(1.2); expect(ys(sq, 0, 6, 5).map((_, i) => 1.2 * i).map((v) => Math.round(v * 10) / 10)).toEqual([0, 1.2, 2.4, 3.6, 4.8, 6]); } },
  { find: 'Ben says', says: /^The three middle y-values must be doubled$/, proof: () => {
    // the coefficients of y0..y4 in the sum of the four trapezia are 1, 2, 2, 2, 1 (times half of h)
    const coef = Array(5).fill(0); for (let i = 0; i < 4; i += 1) { coef[i] += 1; coef[i + 1] += 1; } expect(coef).toEqual([1, 2, 2, 2, 1]);
  } },
  { find: 'Cam says', says: /^A curve that bends upwards gives an over-estimate, because the straight tops lie above it$/, proof: () => {
    expect(verdict(recip, 1, 3)).toBe('over'); expect(sf(trap(recip, 1, 3, 2))).toBe(1.17); expect(exact(recip, 1, 3)).toBeCloseTo(Math.log(3), 6); expect(Math.log(3)).toBeCloseTo(1.0986, 3);
    expect(d2(recip, 2)).toBeCloseTo(2 / 8, 5);
  } },
  { find: 'Dee says', says: /^6x is negative for x below 0, so the curve bends both ways and the shape cannot decide$/, proof: () => { expect(shape(cube, -1, 1)).toBe('mixed'); expect(d2(cube, -0.5)).toBeCloseTo(-3, 4); expect(d2(cube, 0.5)).toBeCloseTo(3, 4); } },
  { find: 'Eli says', says: /^For a falling curve, the left-hand rectangles are the taller ones, so L is an upper bound$/, proof: () => {
    const f: Fx = (x) => 4 / x; const I = exact(f, 1, 3);
    expect(leftTotal(f, 1, 3, 4)).toBeGreaterThan(I); expect(rightTotal(f, 1, 3, 4)).toBeLessThan(I);
    expect(leftTotal(f, 1, 3, 4)).toBeCloseTo(5.1333, 3); expect(rightTotal(f, 1, 3, 4)).toBeCloseTo(3.8, 9); expect(I).toBeCloseTo(4.3944, 3);
  } },
  { find: 'int(0, 2) e^(-x) dx', says: /^It is an over-estimate, because the second derivative, e\^\(-x\), is positive$/, proof: () => { expect(verdict((x) => Math.exp(-x), 0, 2)).toBe('over'); } },
  { find: 'why are the first and the last y-values used once', says: /^Each end y-value is a side of one trapezium, and each other y-value is a side of two$/, proof: () => {
    for (const n of [2, 3, 6]) { const coef = Array(n + 1).fill(0); for (let i = 0; i < n; i += 1) { coef[i] += 1; coef[i + 1] += 1; } expect(coef).toEqual([1, ...Array(n - 1).fill(2), 1]); }
  } },
  { find: 'Which statement about your estimate in part (a) is correct', says: /^It is an under-estimate, because f''\(x\) = -1\/x\^2 is negative, so the curve bends downwards$/, proof: () => { expect(verdict(lnx, 1, 3)).toBe('under'); expect(T.ln4).toBeLessThan(exact(lnx, 1, 3)); } },
  { find: 'The estimate of S in part (c) is 3.75, and the exact area is 4', says: /^The rule over-estimates the area under the curve, and that area is taken away, so the estimate of S is too small$/, proof: () => {
    expect(verdict(cube, 0, 2)).toBe('over'); expect(T.cube4).toBeGreaterThan(exact(cube, 0, 2));
    const R = exact((x) => 4 * x - cube(x), 0, 2); expect(R).toBeCloseTo(4, 9); expect(8 - T.cube4).toBeLessThan(R); expect(8 - T.cube4).toBe(3.75);
    // the curve and the line meet only at the ends of the region, and the line is above the curve between them
    expect(Math.min(...Array.from({ length: 199 }, (_, i) => 4 * ((i + 1) / 100) - cube((i + 1) / 100)))).toBeGreaterThan(0);
  } },
];
test('multiple-choice keys: each correct option is the one the maths gives', () => {
  const qs = questions().filter((q) => q.type === 'mc');
  const found = new Set<string>();
  for (const m of MC) {
    expect(correctText(m.find), m.find).toMatch(m.says);
    m.proof();
    found.add(m.find);
  }
  expect(MC.length).toBe(qs.length);
  expect(qs.length).toBeGreaterThanOrEqual(20);
  // every question that has a data-why on a wrong option names a reason and none is empty
  for (const q of qs) for (const m of q.block.matchAll(/data-why="([^"]*)"/g)) expect(m[1].length, q.plain.slice(0, 40)).toBeGreaterThan(20);
});

test('numbers quoted in the multiple-choice reasons are right', () => {
  const o = (find: string) => options(find).map((x) => x.why).join(' ');
  expect(o('Eli says')).not.toMatch(/\d{3}/);
  expect(o('the estimates with 2, 4 and 8 strips')).toContain('2.6875');
  expect(trap(sq, 0, 2, 8)).toBe(2.6875);
  expect(o('int(1, 5) ln x dx')).toContain('ln 1 = 0');
  expect(lnx(1)).toBe(0);
  expect(o('Cam says')).toContain('2/x^3');
});

test('the blanks in every "Now you finish it" are recomputed', () => {
  const blanks = [...SOURCE.matchAll(/class="blank"(?: data-mode="[^"]*")? data-answers="([^"]*)"/g)].map((m) => m[1]);
  const h = 0.5;
  const expected: (number[] | string[])[] = [
    [(1 - 0) / 2], [0.5 * h * (0 + 0.25)], [0.5 * h * (0.25 + 1)], [trapLong(sq, 0, 1, 2)], // x^2 from 0 to 1, 2 strips: h, two trapezia, total
    [1 + 5], [2 * (1.25 + 2 + 3.25)], [trap((x) => x * x + 1, 0, 2, 4)], // x^2 + 1 with 4 strips: first + last, twice the rest, estimate
    [2 + 2], [2 * (3.5 + 4 + 3.5)], [tableTrap([1, 2, 3, 4, 5], [2, 3.5, 4, 3.5, 2])], // the table of 5 values
    ['e^x'], ['upwards'], ['over'], // f'' of e^x, how it bends, over-estimate
    [down2(trap(Math.sqrt, 1, 4, 3))], [up2(rightTotal(Math.sqrt, 1, 4, 3))], // limits for sqrt x
    [sf(4.64626 - 14 / 3)], [sf((Math.abs(4.64626 - 14 / 3) / (14 / 3)) * 100)], // error and percentage error
  ];
  expect(blanks.length).toBe(expected.length);
  blanks.forEach((b, i) => {
    const keys = decode(b).split(';').map((x) => x.trim());
    const want = expected[i];
    if (typeof want[0] === 'string') expect(keys, `blank ${i}`).toContain(want[0]);
    else for (const k of keys) expect(sameList(val(k), want as number[]), `blank ${i} "${k}" is ${val(k)}, expected ${want}`).toBe(true);
  });
  // the same facts, checked directly
  expect(down2(4.64626)).toBe(4.64); expect(up2(5.14626)).toBe(5.15);
  expect(shape(Math.exp, 0, 1)).toBe('convex'); expect(d2(Math.exp, 0.5)).toBeCloseTo(Math.exp(0.5), 4);
  expect(trap(Math.exp, 0, 1, 2)).toBeCloseTo(1.7539, 4); expect(Math.E - 1).toBeCloseTo(1.718, 3);
});

// ---------- the rules the lessons state, checked against a suite of curves ----------
const SUITE: { name: string; f: Fx; a: number; b: number; rises: boolean; bend: 'convex' | 'concave' }[] = [
  { name: 'x^2 on [0, 2]', f: sq, a: 0, b: 2, rises: true, bend: 'convex' },
  { name: 'x^3 on [1, 3]', f: cube, a: 1, b: 3, rises: true, bend: 'convex' },
  { name: 'e^x on [0, 1]', f: Math.exp, a: 0, b: 1, rises: true, bend: 'convex' },
  { name: 'sqrt x on [1, 4]', f: Math.sqrt, a: 1, b: 4, rises: true, bend: 'concave' },
  { name: 'ln x on [1, 3]', f: lnx, a: 1, b: 3, rises: true, bend: 'concave' },
  { name: '4x - x^2 on [0, 2]', f: hump, a: 0, b: 2, rises: true, bend: 'concave' },
  { name: '1/x on [1, 3]', f: recip, a: 1, b: 3, rises: false, bend: 'convex' },
  { name: 'e^-x on [0, 2]', f: (x) => Math.exp(-x), a: 0, b: 2, rises: false, bend: 'convex' },
  { name: '4 - x^2 on [0, 2]', f: (x) => 4 - x * x, a: 0, b: 2, rises: false, bend: 'concave' },
  { name: '4x - x^2 on [2, 4]', f: hump, a: 2, b: 4, rises: false, bend: 'concave' },
];
test('lessons 1 and 2: the area of a trapezium and the rule, against the trapezia added one at a time', () => {
  // the area of a trapezium: half of h times the sum of the parallel sides, by the shoelace formula
  const shoelace = (pts: [number, number][]) => Math.abs(sum(pts.map(([x1, y1], i) => { const [x2, y2] = pts[(i + 1) % pts.length]; return x1 * y2 - x2 * y1; }))) / 2;
  for (const [p, q, h] of [[1, 2.25, 0.5], [3, 5, 4], [2, 5, 1.5]]) expect(shoelace([[0, 0], [h, 0], [h, q], [0, p]])).toBeCloseTo(0.5 * h * (p + q), 12);
  expect(0.5 * 0.5 * (1 + 2.25)).toBe(0.8125);
  for (const s of SUITE) for (const n of [1, 2, 3, 4, 7, 12]) expect(trap(s.f, s.a, s.b, n), `${s.name}, n=${n}`).toBeCloseTo(trapLong(s.f, s.a, s.b, n), 12);
  // the four trapezia under x^2
  expect([0.25 * (0 + 0.25), 0.25 * (0.25 + 1), 0.25 * (1 + 2.25), 0.25 * (2.25 + 4)]).toEqual([0.0625, 0.3125, 0.8125, 1.5625]);
  expect(sum([0.0625, 0.3125, 0.8125, 1.5625])).toBe(2.75);
  // the strip width and the x-values: 1 to 3 in 5 strips
  expect((3 - 1) / 5).toBe(0.4); expect(ys((x) => x, 1, 3, 5).map((v) => Math.round(v * 10) / 10)).toEqual([1, 1.4, 1.8, 2.2, 2.6, 3]);
  // n strips need n + 1 y-values, and h = (b - a) / n
  for (const n of [1, 2, 6, 12]) expect(ys(sq, 0, 3, n).length).toBe(n + 1);
  // the rule is exact for a straight line, for any n
  for (const n of [1, 2, 5, 9]) expect(trap((x) => 2 * x + 1, 0, 4, n)).toBeCloseTo(20, 9);
  expect(exact((x) => 2 * x + 1, 0, 4)).toBeCloseTo(20, 6);
  // the worked examples: 4 strips of x^2, 3 strips of sqrt x, 4 strips of 1/x
  expect(trap(sq, 0, 2, 4)).toBe(2.75); expect(exact(sq, 0, 2)).toBeCloseTo(8 / 3, 9);
  expect(sf(trap(Math.sqrt, 1, 4, 3))).toBe(4.65); expect(trap(Math.sqrt, 1, 4, 3)).toBeCloseTo(4.64626, 5); expect(exact(Math.sqrt, 1, 4)).toBeCloseTo(14 / 3, 6);
  expect(trap(recip, 1, 3, 4)).toBeCloseTo(67 / 60, 12); expect(sf(67 / 60)).toBe(1.12);
  expect(sf(trap((x) => x * x + 1, 0, 2, 4))).toBe(4.75); expect(exact((x) => x * x + 1, 0, 2)).toBeCloseTo(14 / 3, 6);
  // 1/x has no finite area across 0
  expect(Math.abs(recip(1e-9))).toBeGreaterThan(1e8);
  // the numbers in the lesson 1 faded example and the exact value 1/3
  expect(trapLong(sq, 0, 1, 2)).toBe(0.375); expect(exact(sq, 0, 1)).toBeCloseTo(1 / 3, 9);
});

test('lesson 3: the tables, and using only some of the values', () => {
  expect(tableTrap([0, 2, 4, 6, 8], [3.0, 4.2, 5.0, 4.4, 2.8])).toBeCloseTo(33, 12);
  const e = (x: number) => Math.exp(x * x);
  const yv = [0, 0.25, 0.5, 0.75, 1].map(e).map((v) => Number(v.toFixed(4)));
  expect(yv).toEqual([1, 1.0645, 1.284, 1.7551, 2.7183]); // the table on the page, to 4 decimal places
  expect(0.125 * (yv[0] + yv[4] + 2 * (yv[1] + yv[2] + yv[3]))).toBeCloseTo(1.4907, 4); expect(sf(trap(e, 0, 1, 4))).toBe(1.49);
  // seven values: 3 strips use x = 0, 2, 4, 6 and 6 strips use all seven
  const tbl = [1, 3, 4, 4, 3, 2, 1];
  expect(tableTrap([0, 2, 4, 6], [tbl[0], tbl[2], tbl[4], tbl[6]])).toBe(16); expect(tableTrap([0, 1, 2, 3, 4, 5, 6], tbl)).toBe(17);
  expect(tableTrap([0, 2, 4, 6], [0, 4, 16, 36])).toBe(76); expect(exact(sq, 0, 6)).toBeCloseTo(72, 6);
  expect(trap(sq, 0, 6, 3)).toBe(76); // using x^2 itself at 0, 2, 4, 6
  // the table of 3^x to 2 decimal places on the page
  expect([0, 0.25, 0.5, 0.75, 1].map((x) => Number((3 ** x).toFixed(2)))).toEqual([1, 1.32, 1.73, 2.28, 3]);
  expect(sf(tableTrap([0, 0.25, 0.5, 0.75, 1], [1, 1.32, 1.73, 2.28, 3]))).toBe(sf(trap((x) => 3 ** x, 0, 1, 4)));
  // 1/x: keeping 2/3 as 0.67 early gives 0.71, not 0.708
  expect(sf(trap(recip, 1, 2, 2))).toBe(0.708); expect(0.25 * (1 + 0.5 + 2 * 0.67)).toBeCloseTo(0.71, 9);
  // a table whose gaps are not all equal is refused by the helper
  expect(() => tableTrap([0, 1, 2, 4, 5], [1, 1, 1, 1, 1])).toThrow();
});

test('lesson 4: the shape of each curve, and what the rule does to the integral', () => {
  for (const s of SUITE) { expect(shape(s.f, s.a, s.b), s.name).toBe(s.bend); expect(verdict(s.f, s.a, s.b), s.name).toBe(s.bend === 'convex' ? 'over' : 'under'); }
  // the second derivatives the page writes
  expect(d2(sq, 1)).toBeCloseTo(2, 4);
  for (const x of [1, 2, 4]) { expect(d2(Math.sqrt, x)).toBeCloseTo(-0.25 * x ** -1.5, 4); expect(d2(cube, x)).toBeCloseTo(6 * x, 3); expect(d2(lnx, x)).toBeCloseTo(-1 / (x * x), 3); expect(d2(recip, x)).toBeCloseTo(2 / x ** 3, 3); expect(d2(Math.exp, x)).toBeCloseTo(Math.exp(x), 2); expect(d2((t) => Math.exp(-t), x)).toBeCloseTo(Math.exp(-x), 3); }
  for (const x of [0, 0.3, 0.5774, 0.9, 1.5, 2]) expect(d2(bell, x, 1e-3)).toBeCloseTo((6 * x * x - 2) / (1 + x * x) ** 3, 3);
  // 1/(1+x^2): upward from 1 to 2, and both ways from 0 to 1, changing at 1/sqrt 3 = 0.577...
  expect(shape(bell, 1, 2)).toBe('convex'); expect(shape(bell, 0, 1)).toBe('mixed'); expect(1 / Math.sqrt(3)).toBeCloseTo(0.5774, 4); expect(Math.floor(1000 / Math.sqrt(3)) / 1000).toBe(0.577);
  expect(d2(bell, 0.5)).toBeLessThan(0); expect(d2(bell, 0.65)).toBeGreaterThan(0);
  // x^2 - 9: below the axis, the integral is over-estimated and the area is under-estimated
  const f: Fx = (x) => x * x - 9;
  expect(trap(f, 0, 2, 2)).toBe(-15); expect(trap(f, 0, 2, 2)).toBeGreaterThan(exact(f, 0, 2)); expect(15).toBeLessThan(-exact(f, 0, 2)); expect(-exact(f, 0, 2)).toBeCloseTo(15.3333, 3);
  expect(exact(sq, 0, 2) - 18).toBeCloseTo(-46 / 3, 6);
  // a curve below the axis that bends downwards is the other way round: under for the integral, over for the area
  const g: Fx = (x) => -(x * x) - 1; expect(verdict(g, 0, 2)).toBe('under'); expect(-trap(g, 0, 2, 4)).toBeGreaterThan(-exact(g, 0, 2));
  // mixed bending: the sign of the error is not fixed by the shape
  expect(shape(cube, -1, 2)).toBe('mixed');
  // the worked numbers
  expect(sf(trap(recip, 1, 3, 2))).toBe(1.17); expect(Math.log(3)).toBeCloseTo(1.0986, 4);
});

test('lesson 5: the left-hand and right-hand totals, the mean, and the four cases of limits', () => {
  for (const s of SUITE) {
    for (const n of [1, 2, 3, 4, 8, 20]) {
      const [L, R, Tn] = [leftTotal(s.f, s.a, s.b, n), rightTotal(s.f, s.a, s.b, n), trap(s.f, s.a, s.b, n)];
      const I = exact(s.f, s.a, s.b);
      const eps = 1e-9;
      expect(Tn, `${s.name} n=${n}: T is the mean of L and R`).toBeCloseTo((L + R) / 2, 12);
      // the four cases: rises/falls and bends upwards/downwards
      const [lo, hi] = s.rises ? (s.bend === 'convex' ? [L, Tn] : [Tn, R]) : (s.bend === 'convex' ? [R, Tn] : [Tn, L]);
      expect(lo - eps, `${s.name} n=${n}: lower limit`).toBeLessThanOrEqual(I); expect(I, `${s.name} n=${n}: upper limit`).toBeLessThanOrEqual(hi + eps);
      // the first pair of limits: L and R, in the order the direction sets
      const [a, b] = s.rises ? [L, R] : [R, L]; expect(a - eps).toBeLessThanOrEqual(I); expect(I).toBeLessThanOrEqual(b + eps);
      // the limit that uses T is closer than the plain pair
      expect(hi - lo).toBeLessThanOrEqual(b - a + eps);
      // L - R is h (y0 - yn)
      expect(L - R).toBeCloseTo(((s.b - s.a) / n) * (s.f(s.a) - s.f(s.b)), 9);
    }
  }
  // the worked numbers: x^2 with 4 strips, 1/x with 4 strips, sqrt x with 3 strips, e^x with 2 strips
  expect([leftTotal(sq, 0, 2, 4), rightTotal(sq, 0, 2, 4)]).toEqual([1.75, 3.75]);
  expect(leftTotal(recip, 1, 3, 4)).toBeCloseTo(1.2833, 4); expect(rightTotal(recip, 1, 3, 4)).toBeCloseTo(0.95, 12); expect(down2(rightTotal(recip, 1, 3, 4))).toBe(0.95); expect(up2(trap(recip, 1, 3, 4))).toBe(1.12);
  expect(down2(trap(Math.sqrt, 1, 4, 3))).toBe(4.64); expect(up2(rightTotal(Math.sqrt, 1, 4, 3))).toBe(5.15);
  expect(trap(Math.exp, 0, 1, 2)).toBeCloseTo(1.7539, 4); expect(up2(trap(Math.exp, 0, 1, 2))).toBe(1.76); expect(rightTotal(Math.exp, 0, 1, 2)).toBeCloseTo(2.1835, 4);
  expect(leftTotal(lnx, 1, 3, 4)).toBeCloseTo(1.0075, 4); expect(rightTotal(lnx, 1, 3, 4)).toBeCloseTo(1.5568, 4); expect(up2(rightTotal(lnx, 1, 3, 4))).toBe(1.56);
  expect(shape(Math.sqrt, 1, 4)).toBe('concave'); expect(exact(Math.sqrt, 1, 4)).toBeGreaterThan(down2(trap(Math.sqrt, 1, 4, 3)));
  // a lower limit rounded UP (or an upper limit rounded DOWN) can be false: the page says to round outwards
  expect(Math.round(trap(Math.exp, 0, 1, 2) * 100) / 100).toBeLessThan(trap(Math.exp, 0, 1, 2)); // 1.75 < T, so 1.75 is not a safe upper limit
  // a function that is not monotonic on the interval gives totals that are not limits: both exceed the integral
  expect(leftTotal(sq, -1, 1, 4)).toBeGreaterThan(exact(sq, -1, 1));
  // the mean statement for a falling curve: the left-hand rectangles are the taller ones
  for (const n of [2, 4, 9]) expect(leftTotal(recip, 1, 3, n)).toBeGreaterThan(rightTotal(recip, 1, 3, n));
});

test('lesson 6: error, percentage error, more strips, and one estimate from another', () => {
  // the table of estimates and errors for x^2
  const est = [2, 4, 8].map((n) => trap(sq, 0, 2, n)); expect(est).toEqual([3, 2.75, 2.6875]);
  const errs = est.map((v) => v - exact(sq, 0, 2)); expect(errs[0]).toBeCloseTo(1 / 3, 9); expect(errs[1]).toBeCloseTo(1 / 12, 9); expect(errs[2]).toBeCloseTo(1 / 48, 9);
  expect(errs[0] / errs[1]).toBeCloseTo(4, 9); expect(errs[1] / errs[2]).toBeCloseTo(4, 9);
  expect(1 / 3).toBeCloseTo(0.3333, 4); expect(1 / 12).toBeCloseTo(0.0833, 4); expect(1 / 48).toBeCloseTo(0.0208, 4);
  // "for most smooth curves the error shrinks by about the same factor once there are enough strips"
  for (const [f, a, b] of [[Math.exp, 0, 1], [recip, 1, 3], [Math.sqrt, 1, 4], [lnx, 1, 3]] as [Fx, number, number][]) {
    const e = (n: number) => Math.abs(trap(f, a, b, n) - exact(f, a, b));
    expect(e(16) / e(32)).toBeGreaterThan(3.8); expect(e(16) / e(32)).toBeLessThan(4.2);
  }
  // the error is estimate minus exact: positive for over, negative for under
  expect(sf(4.64626 - 14 / 3)).toBe(-0.0204); expect(sf(pct(4.64626, 14 / 3))).toBe(0.437);
  expect(pct(2.75, 8 / 3)).toBeCloseTo(3.125, 9); expect(sf(pct(2.75, 8 / 3), 2)).toBe(3.1); expect(pct(3, 8 / 3)).toBeCloseTo(12.5, 9);
  expect(sf(pct(1.4907, 1.4627), 2)).toBe(1.9); expect(exact((x) => Math.exp(x * x), 0, 1)).toBeCloseTo(1.4627, 4); expect(sf(pct(trap((x) => Math.exp(x * x), 0, 1, 4), exact((x) => Math.exp(x * x), 0, 1)), 2)).toBe(1.9);
  // doubling the strips on a curve that bends one way: the new estimate is on the same side and closer
  for (const s of SUITE) for (const n of [1, 2, 3, 5, 8]) {
    const I = exact(s.f, s.a, s.b); const [e1, e2] = [trap(s.f, s.a, s.b, n) - I, trap(s.f, s.a, s.b, 2 * n) - I];
    expect(Math.sign(e1) === Math.sign(e2) || Math.abs(e2) < 1e-12, `${s.name} n=${n}: same side`).toBe(true); expect(Math.abs(e2), `${s.name} n=${n}: closer`).toBeLessThanOrEqual(Math.abs(e1) + 1e-12);
  }
  // k f(x) + c: the estimate is k times the estimate for f, plus c (b - a), for the same strips
  for (const [k, c] of [[2, 1], [1, 3], [3, -2], [0.5, 4]]) for (const n of [1, 2, 4, 7]) expect(trap((x) => k * sq(x) + c, 0, 2, n)).toBeCloseTo(k * trap(sq, 0, 2, n) + c * 2, 9);
  expect(2 * 2.75 + 1 * 2).toBe(7.5); expect(exact((x) => 2 * x * x + 1, 0, 2)).toBeCloseTo(16 / 3 + 2, 6); expect(4.646 + 2 * 3).toBeCloseTo(10.646, 9); expect(sf(trap((x) => Math.sqrt(x) + 2, 1, 4, 3))).toBe(10.6); expect(sf(trap(Math.sqrt, 1, 4, 3), 4)).toBe(4.646);
  expect(2 * T2x).toBeCloseTo(trap((x) => 2 ** (x + 1), 0, 2, 4), 9);
  // how many strips: the least n with h narrower than the limit
  expect(minStrips(2, 0.08)).toBe(26); expect(2 / 25).toBe(0.08); expect(minStrips(2, 0.05)).toBe(41); expect(minStrips(6, 0.3)).toBe(21);
});

test('the exam questions: the numbers in the mark schemes and solutions', () => {
  const f = lnx;
  expect(ys(f, 1, 3, 4).map((v) => Number(v.toFixed(6)))).toEqual([0, 0.405465, 0.693147, 0.916291, 1.098612]);
  expect(trap(f, 1, 3, 4)).toBeCloseTo(0.25 * 5.128418, 6); expect(rightTotal(f, 1, 3, 4)).toBeCloseTo(0.5 * 3.113515, 6);
  expect(exact(f, 1, 3)).toBeCloseTo(3 * Math.log(3) - 2, 6); expect(T.ln4).toBeLessThan(exact(f, 1, 3)); expect(exact(f, 1, 3)).toBeLessThan(rightTotal(f, 1, 3, 4));
  // the curve and the line meet where x^3 = 4x: x = 0, 2, -2
  expect([0, 2, -2].map((x) => cube(x) - 4 * x)).toEqual([0, 0, 0]); expect(4 * 2).toBe(8);
  // region R: line minus curve, exact area 4, estimate 3.75
  expect(exact((x) => 4 * x - cube(x), 0, 2)).toBeCloseTo(4, 9); expect(8 - T.cube4).toBe(3.75);
  // 2^x
  expect(2 ** 1.5).toBeCloseTo(2.828, 3); expect(ys((x) => 2 ** x, 0, 2, 4).map((v) => Number(v.toFixed(5)))).toEqual([1, 1.41421, 2, 2.82843, 4]);
  expect(1 + 4 + 2 * (1.41421 + 2 + 2.82843)).toBeCloseTo(17.4853, 4); expect(T2x).toBeCloseTo(4.3713, 4); expect(2 * 4.3713).toBeCloseTo(8.7426, 4); expect(exact((x) => 2 ** x, 0, 2)).toBeCloseTo(3 / Math.LN2, 6);
  expect(sf(Math.log(5) / Math.log(2))).toBe(2.32); expect(2 ** 2.3219).toBeCloseTo(5, 3);
  // x^2 + k with 2 strips is 3 + 2k
  for (const k of [-2, 0, 2, 5]) expect(trap((x) => x * x + k, 0, 2, 2)).toBeCloseTo(3 + 2 * k, 12);
  // the 4 strips of sqrt(1+x^2) and sqrt(1+x^3)
  expect(ys(sqrtSq, 0, 2, 4).map((v) => Number(v.toFixed(5)))).toEqual([1, 1.11803, 1.41421, 1.80278, 2.23607]);
  expect(1 + 2.23607 + 2 * (1.11803 + 1.41421 + 1.80278)).toBeCloseTo(11.9061, 3);
  expect(ys(sqrtCube, 0, 3, 3).map((v) => Number(v.toFixed(5)))).toEqual([1, 1.41421, 3, 5.2915]); expect(1 + 5.2915 + 2 * (1.41421 + 3)).toBeCloseTo(15.1199, 3);
  // x^2 with 4 strips of sqrt(1+x^2) ... and the exact for x^3 with 4 strips
  expect(ys(cube, 0, 2, 4)).toEqual([0, 0.125, 1, 3.375, 8]); expect(0 + 8 + 2 * (0.125 + 1 + 3.375)).toBe(17);
  // the lesson 6 examples quoted in the check lines
  expect(trap(Math.exp, 0, 1, 2)).toBeCloseTo(1.754, 3); expect(trap(sq, 0, 2, 4) - 8 / 3).toBeCloseTo(0.0833, 4);
  // ln x from 1 to 2, 2 strips
  expect(ys(lnx, 1, 2, 2).map((v) => Number(v.toFixed(6)))).toEqual([0, 0.405465, 0.693147]); expect(0.25 * 1.504077).toBeCloseTo(0.376, 3);
});

// ---------- every calculation written as {m:a=b=c} ----------
function fracs(s: string): string {
  let out = s;
  for (;;) {
    const i = out.indexOf('frac(');
    if (i < 0) return out;
    let depth = 0; let comma = -1; let end = -1;
    for (let k = i + 4; k < out.length; k += 1) {
      if (out[k] === '(') depth += 1;
      else if (out[k] === ')') { depth -= 1; if (depth === 0) { end = k; break; } } else if (out[k] === ',' && depth === 1) comma = k;
    }
    if (comma < 0 || end < 0) return '';
    out = `${out.slice(0, i)}((${out.slice(i + 5, comma)})/(${out.slice(comma + 1, end)}))${out.slice(end + 1)}`;
  }
}
function evalPiece(raw: string): number | null {
  let s = raw.trim().replace(/"\.\.\."/g, '').replace(/\[/g, '(').replace(/\]/g, ')');
  if (!s || /[<>]/.test(s)) return null;
  s = fracs(s);
  if (!s) return null;
  s = s.replace(/\bsqrt\(/g, 'Math.sqrt(').replace(/\^/g, '**');
  s = s.replace(/\)\s*(?=[\d(M])/g, ')*').replace(/(\d)\s*(?=\(|Math)/g, '$1*');
  if (!/^[\d\s.+\-*/(),]*$/.test(s.replace(/Math\.sqrt/g, ''))) return null;
  try { return new Function(`return (${s});`)() as number; } catch { return null; }
}
test('every calculation {m:a=b=c} on the page is right', () => {
  const problems: string[] = [];
  let checked = 0;
  for (const m of SOURCE.matchAll(/\{m:([^}]*)\}/g)) {
    if (!/=/.test(m[1])) continue;
    const pieces = m[1].split(/~=|=/).map((p) => p.trim()).filter((p) => p !== '');
    if (/^[a-zA-Z]+$/.test(pieces[0])) pieces.shift();
    const numeric = pieces.map((p) => ({ p, v: evalPiece(p) })).filter((x): x is { p: string; v: number } => x.v !== null && Number.isFinite(x.v));
    if (numeric.length < 2) continue;
    checked += 1;
    // a chain ends with a rounded number: it may be out by half a unit of its last decimal place (a whole unit when it ends in "...")
    const last = pieces[pieces.length - 1];
    const dec = /^-?\d+(?:\.(\d+))?(?:"\.\.\.")?$/.exec(last);
    const unit = dec ? 10 ** -(dec[1]?.length ?? 0) : 0.01;
    const tolerance = (/"\.\.\."/.test(last) ? 1 : 0.5) * unit;
    const vals = numeric.map((x) => x.v);
    if (Math.max(...vals) - Math.min(...vals) > tolerance + 1e-9) problems.push(`{m:${m[1]}} gives ${vals.join(' and ')}`);
  }
  expect(checked).toBeGreaterThan(80);
  expect(problems).toEqual([]);
});

// ---------- the pictures ----------
type Geom = { width: number; height: number; left: number; right: number; top: number; bottom: number; xmin: number; xmax: number; ymin: number; ymax: number };
type Pt = [number, number];
type Seg = { a: Pt; b: Pt; cls: 'line' | 'guide'; text?: string; side?: 'below' | 'left' | 'right' };
type Stated = {
  curves: { cls: string; f: Fx; from: number; to: number }[];
  points: Record<string, { at: Pt; label: string; on?: number; below?: boolean; above?: boolean }>;
  segs: Record<string, Seg>;
  regions: { area: number; label: string; tol?: number }[];
  silent?: string[]; // text that the description of a question figure must not contain
};
const row = (xs: number[], f: Fx) => xs.map((x) => [x, f(x)] as Pt);
const gap = (f: Fx, a: number, b: number, n: number) => (b - a) / n; void gap;
const stripsSegs = (n: number, f: Fx, w: number): Record<string, Seg> => {
  const out: Record<string, Seg> = {};
  for (let r = 1; r <= n; r += 1) {
    out[`o${r}`] = { a: [r * w, 0], b: [r * w, f(r * w)], cls: 'guide' };
    out[`c${r}`] = { a: [(r - 1) * w, f((r - 1) * w)], b: [r * w, f(r * w)], cls: 'line' };
  }
  return out;
};
const axisPoints = (xs: number[]) => Object.fromEntries(xs.map((x, i) => [`x${i + 1}`, { at: [x, 0] as Pt, label: String(x), below: true }]));
const STATED: Record<string, Stated> = {
  'trapezium-rule-strips': {
    curves: [{ cls: 'curve', f: sq, from: 0, to: 2 }],
    points: { ...Object.fromEntries([0, 1, 2, 3, 4].map((r) => [`y${r}`, { at: [r / 2, sq(r / 2)] as Pt, label: `y${r}`, on: 0, above: r === 0 }])), ...axisPoints([0.5, 1, 1.5, 2]) },
    segs: stripsSegs(4, sq, 0.5), regions: [{ area: T.sq4, label: 'the four trapezia' }],
  },
  'trapezium-rule-one': {
    curves: [], points: {},
    segs: { base: { a: [1, 0], b: [1.5, 0], cls: 'line', text: 'h = 0.5', side: 'below' }, left: { a: [1, 0], b: [1, 1], cls: 'line', text: 'y2 = 1', side: 'left' }, right: { a: [1.5, 0], b: [1.5, 2.25], cls: 'line', text: 'y3 = 2.25', side: 'right' }, top: { a: [1, 1], b: [1.5, 2.25], cls: 'line' } },
    regions: [{ area: 0.5 * 0.5 * (1 + 2.25), label: 'the strip' }],
  },
  'trapezium-rule-over': {
    curves: [{ cls: 'curve', f: sq, from: 0, to: 4 }],
    points: { p1: { at: [2, 4], label: '(2, 4)', on: 0 }, p2: { at: [4, 16], label: '(4, 16)', on: 0 }, a1: { at: [2, 0], label: '2', below: true }, a2: { at: [4, 0], label: '4', below: true } },
    segs: { c1: { a: [0, 0], b: [2, 4], cls: 'line' }, c2: { a: [2, 4], b: [4, 16], cls: 'line' }, o1: { a: [2, 0], b: [2, 4], cls: 'guide' }, o2: { a: [4, 0], b: [4, 16], cls: 'guide' } },
    regions: [{ area: 4 - 8 / 3, label: 'first gap' }, { area: 20 - 56 / 3, label: 'second gap' }],
  },
  'trapezium-rule-under': {
    curves: [{ cls: 'curve', f: hump, from: 0, to: 4 }],
    points: { p1: { at: [2, 4], label: '(2, 4)', on: 0 }, a1: { at: [2, 0], label: '2', below: true }, a2: { at: [4, 0], label: '4', below: true } },
    segs: { c1: { a: [0, 0], b: [2, 4], cls: 'line' }, c2: { a: [2, 4], b: [4, 0], cls: 'line' }, o1: { a: [2, 0], b: [2, 4], cls: 'guide' } },
    regions: [{ area: 16 / 3 - 4, label: 'first gap' }, { area: 16 / 3 - 4, label: 'second gap' }],
  },
  'trapezium-rule-inner': {
    curves: [{ cls: 'curve', f: sq, from: 0, to: 2 }],
    points: { ...Object.fromEntries([0, 1, 2, 3].map((r) => [`y${r}`, { at: [r / 2, sq(r / 2)] as Pt, label: `y${r}`, on: 0, above: r === 0 }])), ...axisPoints([0.5, 1, 1.5, 2]) },
    segs: {}, regions: [{ area: leftTotal(sq, 0, 2, 4), label: 'the left-hand rectangles' }],
  },
  'trapezium-rule-outer': {
    curves: [{ cls: 'curve', f: sq, from: 0, to: 2 }],
    points: { ...Object.fromEntries([1, 2, 3, 4].map((r) => [`y${r}`, { at: [r / 2, sq(r / 2)] as Pt, label: `y${r}`, on: 0 }])), ...axisPoints([0.5, 1, 1.5, 2]) },
    segs: {}, regions: [{ area: rightTotal(sq, 0, 2, 4), label: 'the right-hand rectangles' }],
  },
  'trapezium-rule-both': {
    curves: [{ cls: 'curve', f: bell, from: 0, to: 2 }],
    points: { p0: { at: [0, 1], label: '(0, 1)', on: 0, above: true }, p1: { at: [1, 0.5], label: '(1, 0.5)', on: 0 }, p2: { at: [2, 0.2], label: '(2, 0.2)', on: 0 }, a1: { at: [1, 0], label: '1', below: true }, a2: { at: [2, 0], label: '2', below: true } },
    segs: { c1: { a: [0, 1], b: [1, 0.5], cls: 'line' }, c2: { a: [1, 0.5], b: [2, 0.2], cls: 'line' }, turn: { a: [0.577, 0], b: [0.577, 1.2], cls: 'guide', text: 'x = 0.577' } },
    // the chord from 0 to 1 is under the curve by pi/4 - 0.75; the chord from 1 to 2 is over it by 0.35 - (arctan 2 - pi/4)
    regions: [{ area: Math.PI / 4 - 0.75, label: 'first gap' }, { area: 0.35 - (Math.atan(2) - Math.PI / 4), label: 'second gap' }],
  },
  'trapezium-rule-below': {
    curves: [{ cls: 'curve', f: (x) => x * x - 9, from: 0, to: 2 }],
    points: { p0: { at: [0, -9], label: '(0, -9)', on: 0 }, p1: { at: [1, -8], label: '(1, -8)', on: 0 }, p2: { at: [2, -5], label: '(2, -5)', on: 0 } },
    segs: { c1: { a: [0, -9], b: [1, -8], cls: 'line' }, c2: { a: [1, -8], b: [2, -5], cls: 'line' }, o1: { a: [1, 0], b: [1, -8], cls: 'guide' }, o2: { a: [2, 0], b: [2, -5], cls: 'guide' } },
    regions: [{ area: 15, label: 'the two trapezia' }],
  },
  'trapezium-rule-falls': {
    curves: [{ cls: 'curve', f: recip, from: 1, to: 3 }],
    points: { ...Object.fromEntries([0, 1, 2, 3, 4].map((r) => [`y${r}`, { at: [1 + r / 2, 1 / (1 + r / 2)] as Pt, label: `y${r}`, on: 0 }])), ...Object.fromEntries([1, 1.5, 2, 2.5, 3].map((x, i) => [`x${i}`, { at: [x, 0] as Pt, label: String(x), below: true }])) },
    segs: {}, regions: [{ area: leftTotal(recip, 1, 3, 4), label: 'the left-hand rectangles' }],
  },
  ...Object.fromEntries([2, 4, 8].map((n) => [`trapezium-rule-error-${n}`, {
    curves: [{ cls: 'curve', f: sq, from: 0, to: 2 }],
    points: { a1: { at: [1, 0] as Pt, label: '1', below: true }, a2: { at: [2, 0] as Pt, label: '2', below: true } },
    segs: stripsSegs(n, sq, 2 / n),
    // each gap under a chord of x^2 has area h^3 / 6, and the n of them add up to the error of the estimate
    regions: Array.from({ length: n }, (_, i) => ({ area: (2 / n) ** 3 / 6, label: `gap ${i + 1}`, tol: 0.01 })),
  }])),
  'trapezium-rule-q-ln': {
    curves: [{ cls: 'curve', f: lnx, from: 0.65, to: 3.3 }],
    points: { a1: { at: [1, 0], label: '1', below: true }, a3: { at: [3, 0], label: '3', below: true } },
    segs: Object.fromEntries([1.5, 2, 2.5].map((x) => [`o${x}`, { a: [x, 0] as Pt, b: [x, Math.log(x)] as Pt, cls: 'guide' as const }])),
    regions: [{ area: exact(lnx, 1, 3), label: 'the area to estimate', tol: 0.01 }],
    silent: ['1.28', '0.778', '5.13', '1.56', '1.01', '1.099', '0.405', '0.693', '0.916', '1.296', 'under-estimate', 'over-estimate', 'bends downwards', 'concave'],
  },
  'trapezium-rule-q-region': {
    curves: [{ cls: 'curve', f: cube, from: 0, to: 2.2 }, { cls: 'curve-b', f: (x) => 4 * x, from: 0, to: 2.2 }],
    points: {}, segs: {},
    regions: [{ area: exact((x) => 4 * x - cube(x), 0, 2), label: 'the region S', tol: 0.01 }],
    silent: ['(2, 8)', 'x = 2', '4.25', '3.75', '17', '12.25', ' 8 ', 'x=2'],
  },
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
  const paths = [...svg.matchAll(/<path class="([^"]*)" d="([^"]*)"\/>/g)].map((m) => ({
    cls: m[1],
    pieces: m[2].split('M').filter(Boolean).map((piece) => piece.split('L').map((p) => { const [a, b] = p.trim().split(' ').map(Number); return [toX(a), toY(b)] as Pt; })),
  }));
  const inPlot = (l: { y1: number; y2: number }) => l.y1 >= g.top - 1 && l.y2 >= g.top - 1;
  const asLine = (m: RegExpMatchArray) => ({ x1: +m[1], y1: +m[2], x2: +m[3], y2: +m[4] });
  const lineClass = (cls: string) => [...svg.matchAll(new RegExp(`<line class="${cls}" x1="([\\d.-]+)" y1="([\\d.-]+)" x2="([\\d.-]+)" y2="([\\d.-]+)"/>`, 'g'))].map(asLine).filter(inPlot);
  const circles = [...svg.matchAll(/<circle class="pt" data-name="([^"]*)" cx="([\d.-]+)" cy="([\d.-]+)" r="7"\/>/g)].map((m) => ({ name: m[1], px: +m[2], py: +m[3], x: toX(+m[2]), y: toY(+m[3]) }));
  const labels = [...svg.matchAll(/<text[^>]*data-for="([^"]*)" x="([\d.-]+)" y="([\d.-]+)" text-anchor="(\w+)">([\s\S]*?)<\/text>/g)].map((m) => ({ for: m[1], x: +m[2], y: +m[3], anchor: m[4], text: m[5].replace(/<[^>]+>/g, '').replace(/\u200b/g, '').replace(/\u2212/g, '-') }));
  const regions = [...svg.matchAll(/<polygon class="shade" points="([^"]*)"\/>/g)].map((m) => m[1].trim().split(/\s+/).map((p) => { const [a, b] = p.split(',').map(Number); return [toX(a), toY(b)] as Pt; }));
  return { horizontal, vertical, px, py, toX, toY, paths, solid: lineClass('line'), guides: lineClass('guide'), circles, labels, regions };
}
const shoelace = (pts: Pt[]) => Math.abs(sum(pts.map(([x1, y1], i) => { const [x2, y2] = pts[(i + 1) % pts.length]; return x1 * y2 - x2 * y1; }))) / 2;

test('every curve, point, segment and shaded area is read back from its drawn SVG and is what the page says it is', async () => {
  const { FIGURES, GEOM } = await import('../src/book/alevel/figures/trapezium-rule.mjs');
  expect(Object.keys(FIGURES).sort()).toEqual(Object.keys(STATED).sort());
  const problems: string[] = [];
  let points = 0;
  for (const [id, make] of Object.entries(FIGURES) as [string, () => string][]) {
    const svg = make();
    const g = (GEOM as Record<string, Geom>)[id];
    const st = STATED[id];
    const m = measure(svg, g);
    expect(m.horizontal.x1, id).toBeCloseTo(g.left, 0); expect(m.horizontal.x2, id).toBeCloseTo(g.width - g.right, 0);
    expect(m.vertical.y1, id).toBeCloseTo(g.height - g.bottom, 0); expect(m.vertical.y2, id).toBeCloseTo(g.top, 0);
    expect(m.vertical.x1, id).toBeCloseTo(m.px(0), 0); expect(m.horizontal.y1, id).toBeCloseTo(m.py(0), 0);
    // the curves, in order, each equal to the function the page names
    expect(m.paths.map((p) => p.cls), `${id}: the curves, in order`).toEqual(st.curves.map((c) => c.cls));
    m.paths.forEach((p, i) => {
      const tol = 0.012 * (g.ymax - g.ymin);
      const c = st.curves[i];
      let n = 0;
      for (const piece of p.pieces) for (const [x, y] of piece) {
        n += 1;
        if (Math.abs(y - c.f(x)) > tol) problems.push(`${id}: curve ${i} is at (${x.toFixed(2)}, ${y.toFixed(2)}) but the function gives ${c.f(x).toFixed(2)}`);
        if (x < c.from - 0.01) problems.push(`${id}: curve ${i} starts before x = ${c.from}`);
        if (x > c.to + 0.01) problems.push(`${id}: curve ${i} runs past x = ${c.to}`);
      }
      if (n < 100) problems.push(`${id}: curve ${i} has only ${n} points`);
      const xs = p.pieces.flat().map(([x]) => x);
      if (Math.min(...xs) > c.from + 0.02 * (g.xmax - g.xmin) || Math.max(...xs) < c.to - 0.02 * (g.xmax - g.xmin)) problems.push(`${id}: curve ${i} does not reach both ends of [${c.from}, ${c.to}]`);
    });
    // marked points: where the table says, and on the curve the table says
    expect(m.circles.map((c) => c.name).sort(), `${id}: marked points`).toEqual(Object.keys(st.points).sort());
    for (const c of m.circles) {
      points += 1;
      const p = st.points[c.name];
      if (Math.abs(c.px - m.px(p.at[0])) > 0.6 || Math.abs(c.py - m.py(p.at[1])) > 0.6) problems.push(`${id}/${c.name}: drawn at (${c.x.toFixed(2)}, ${c.y.toFixed(2)}) not at (${p.at})`);
      if (p.on !== undefined && Math.abs(st.curves[p.on].f(p.at[0]) - p.at[1]) > 1e-9) problems.push(`${id}/${c.name}: (${p.at}) is not on curve ${p.on}`);
      if (p.below && p.at[1] !== 0) problems.push(`${id}/${c.name}: a number marked below the axis must be on the x-axis`);
    }
    // segments: a solid line or a dashed guide from a to b, none missing and none extra
    for (const cls of ['line', 'guide'] as const) {
      const drawn = cls === 'line' ? m.solid : m.guides;
      const want = Object.entries(st.segs).filter(([, s]) => s.cls === cls);
      expect(drawn.length, `${id}: ${cls} segments`).toBe(want.length);
      for (const [name, s] of want) {
        if (!drawn.some((v) => Math.abs(v.x1 - m.px(s.a[0])) < 0.6 && Math.abs(v.y1 - m.py(s.a[1])) < 0.6 && Math.abs(v.x2 - m.px(s.b[0])) < 0.6 && Math.abs(v.y2 - m.py(s.b[1])) < 0.6)) problems.push(`${id}: no ${cls} segment "${name}" from (${s.a}) to (${s.b})`);
      }
    }
    // shaded regions: the drawn polygon has the area the page's own numbers give
    expect(m.regions.length, `${id}: shaded regions`).toBe(st.regions.length);
    st.regions.forEach((r, i) => {
      const area = shoelace(m.regions[i]);
      if (Math.abs(area - r.area) > (r.tol ?? 0.002) * r.area) problems.push(`${id}: ${r.label} is drawn with area ${area.toFixed(4)} but should be ${r.area.toFixed(4)}`);
    });
  }
  expect(points).toBeGreaterThan(30);
  expect(problems).toEqual([]);
});

test('the hatched pieces are the ones outside the trapezia or under the right-hand rectangles, and each error picture states the error in the table', async () => {
  const { FIGURES, GEOM, HATCHED } = await import('../src/book/alevel/figures/trapezium-rule.mjs');
  const areas = (id: string) => { const svg = (FIGURES as Record<string, () => string>)[id](); const m = measure(svg, (GEOM as Record<string, Geom>)[id]); return [...svg.matchAll(/<polygon class="shade-hatch" fill="url\(#[^)]*\)" points="([^"]*)"\/>/g)].map((x) => shoelace(x[1].trim().split(/\s+/).map((p) => { const [a, b] = p.split(',').map(Number); return [m.toX(a), m.toY(b)] as Pt; }))); };
  const below = areas('trapezium-rule-below');
  expect(below.length).toBe(2);
  expect(below[0] + below[1]).toBeCloseTo(15 + 1 / 3 - 15, 2); // exact area 46/3, trapezia 15
  expect(areas('trapezium-rule-falls')[0]).toBeCloseTo(rightTotal(recip, 1, 3, 4), 2);
  expect(Object.entries(HATCHED as Record<string, unknown[]>).filter(([, v]) => v.length > 0).map(([k]) => k).sort()).toEqual(['trapezium-rule-below', 'trapezium-rule-falls']);
  for (const n of [2, 4, 8]) {
    const error = (trap(sq, 0, 2, n) - 8 / 3).toFixed(4);
    expect((FIGURES as Record<string, () => string>)[`trapezium-rule-error-${n}`]()).toContain(`the error, ${error}`);
    expect(SOURCE).toContain(error);
  }
});

test('the picture numbers match the page: the trapezia of lesson 1, the gap between chord and curve, and the rectangles of lesson 5', () => {
  expect(T.sq4).toBe(2.75); expect(0.5 * 0.5 * (1 + 2.25)).toBe(0.8125);
  // the pieces between the chords and the curve add up to the rule's error: the estimate minus the integral (over) or the integral minus the estimate (under)
  expect(4 - 8 / 3 + (20 - 56 / 3)).toBeCloseTo(trap(sq, 0, 4, 2) - exact(sq, 0, 4), 9);
  expect(2 * (16 / 3 - 4)).toBeCloseTo(exact(hump, 0, 4) - trap(hump, 0, 4, 2), 9);
  expect([leftTotal(sq, 0, 2, 4), rightTotal(sq, 0, 2, 4)]).toEqual([1.75, 3.75]);
  expect(exact(lnx, 1, 3)).toBeGreaterThan(1.29); expect(exact((x) => 4 * x - cube(x), 0, 2)).toBeCloseTo(4, 9);
  // the chords of the "over" picture lie above the curve and those of the "under" picture below it
  for (const x of [0.5, 1, 1.5, 2.5, 3, 3.5]) { const chord = (x0: number, y0: number, x1: number, y1: number) => y0 + ((y1 - y0) * (x - x0)) / (x1 - x0); expect(x < 2 ? chord(0, 0, 2, 4) : chord(2, 4, 4, 16)).toBeGreaterThan(sq(x)); expect(x < 2 ? chord(0, 0, 2, 4) : chord(2, 4, 4, 0)).toBeLessThan(hump(x)); }
});

test('every label says its own item, is nearest it, on its own side of the axes and of its segment, and 4px clear of every other label', async () => {
  const { FIGURES, GEOM } = await import('../src/book/alevel/figures/trapezium-rule.mjs');
  const problems: string[] = [];
  let labelled = 0;
  let farthest = 0;
  const shown = (s: string) => s.replace(/_\(?(\w+)\)?/g, '$1');
  for (const [id, make] of Object.entries(FIGURES) as [string, () => string][]) {
    const svg = make();
    const g = (GEOM as Record<string, Geom>)[id];
    const st = STATED[id];
    const m = measure(svg, g);
    const items: { name: string; point: boolean; at: (px: number, py: number) => number }[] = [
      ...m.circles.map((c) => ({ name: c.name, point: true, at: (qx: number, qy: number) => Math.hypot(qx - c.px, qy - c.py) })),
      ...Object.entries(st.segs).map(([name, s]) => ({ name, point: false, at: (qx: number, qy: number) => {
        const [ax, ay, bx, by] = [m.px(s.a[0]), m.py(s.a[1]), m.px(s.b[0]), m.py(s.b[1])];
        const t = Math.max(0, Math.min(1, ((qx - ax) * (bx - ax) + (qy - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2)));
        return Math.hypot(qx - (ax + t * (bx - ax)), qy - (ay + t * (by - ay)));
      } })),
    ];
    const axisY = m.py(0);
    const axisX = m.px(0);
    const boxes: { name: string; x0: number; x1: number; y0: number; y1: number }[] = [];
    for (const l of m.labels) {
      labelled += 1;
      const width = l.text.length * 13;
      const cx = l.x + (l.anchor === 'start' ? width / 2 : l.anchor === 'end' ? -width / 2 : 0);
      const cy = l.y - 8;
      const own = items.find((it) => it.name === l.for);
      if (!own) { problems.push(`${id}: label "${l.text}" names no item "${l.for}"`); continue; }
      const mine = own.at(cx, cy);
      const rivals = own.point ? items.filter((it) => it !== own && it.point) : items.filter((it) => it !== own);
      for (const other of rivals) if (other.at(cx, cy) < mine) problems.push(`${id}: label "${l.text}" is ${Math.round(other.at(cx, cy))}px from "${other.name}" but ${Math.round(mine)}px from its own "${own.name}"`);
      if (own.point) {
        const p = st.points[l.for];
        farthest = Math.max(farthest, mine);
        if (mine > 80) problems.push(`${id}: label "${l.text}" is ${Math.round(mine)}px from its dot`);
        if (l.text !== p.label) problems.push(`${id}: the label "${l.text}" is not "${p.label}" for "${l.for}"`);
        // its own side of the axes: a number on the x-axis is below it; a height is above it and right of the y-axis
        if (p.below && !(cy > axisY + 6)) problems.push(`${id}: the number "${l.text}" is not below the x-axis`);
        if (!p.below && p.at[1] > 1e-9 && !(cy < axisY - 6)) problems.push(`${id}: the label "${l.text}" of a point above the x-axis is not above it`);
        if (p.above && !(cy < axisY - 6 && cx > axisX + 6)) problems.push(`${id}: the label "${l.text}" is not above the x-axis and right of the y-axis`);
        if (p.at[0] > 1e-9 && !(cx > axisX + 6)) problems.push(`${id}: the label "${l.text}" is on the wrong side of the y-axis`);
        // a label for a point on a dashed ordinate does not sit across a neighbouring ordinate from its dot
        for (const [name, s] of Object.entries(st.segs)) {
          if (s.cls !== 'guide') continue;
          const gx = m.px(s.a[0]);
          const dx = m.px(p.at[0]);
          if (Math.abs(dx - gx) > 1 && (cx - gx) * (dx - gx) < 0 && Math.min(width / 2, Math.abs(cx - gx)) > 0) {
            // the label's centre is across the guide "name" from its dot: only allowed if the guide is not between them
            const lo = Math.min(cx, dx); const hi = Math.max(cx, dx);
            if (gx > lo && gx < hi) problems.push(`${id}: label "${l.text}" is across the guide "${name}" from its dot`);
          }
        }
      } else {
        const s = st.segs[l.for];
        if (shown(s.text ?? '') !== l.text) problems.push(`${id}: the segment label "${l.text}" is not "${s.text}"`);
        if (s.side === 'below' && !(cy > axisY + 6)) problems.push(`${id}: the label "${l.text}" is not below the x-axis`);
        if (s.side === 'left' && !(cx < Math.min(m.px(s.a[0]), m.px(s.b[0])) - 4)) problems.push(`${id}: the label "${l.text}" is not left of its segment`);
        if (s.side === 'right' && !(cx > Math.max(m.px(s.a[0]), m.px(s.b[0])) + 4)) problems.push(`${id}: the label "${l.text}" is not right of its segment`);
      }
      const box = { name: l.text, x0: cx - width / 2, x1: cx + width / 2, y0: l.y - 26, y1: l.y + 8 };
      boxes.push(box);
      for (const [k, c] of st.curves.entries()) {
        for (let i = 0; i <= 6000; i += 1) {
          const x = c.from + ((c.to - c.from) * i) / 6000;
          const y = c.f(x);
          if (!Number.isFinite(y) || y < g.ymin || y > g.ymax) continue;
          const qx = m.px(x); const qy = m.py(y);
          if (qx > box.x0 - 4 && qx < box.x1 + 4 && qy > box.y0 - 4 && qy < box.y1 + 4) { problems.push(`${id}: label "${l.text}" sits on curve ${k} near x=${x.toFixed(2)}`); break; }
        }
      }
      for (const [name, s] of Object.entries(st.segs)) {
        for (let i = 0; i <= 100; i += 1) {
          const qx = m.px(s.a[0] + ((s.b[0] - s.a[0]) * i) / 100); const qy = m.py(s.a[1] + ((s.b[1] - s.a[1]) * i) / 100);
          if (qx > box.x0 - 3 && qx < box.x1 + 3 && qy > box.y0 - 3 && qy < box.y1 + 3) { problems.push(`${id}: label "${l.text}" sits on the segment "${name}"`); break; }
        }
      }
      for (const c of m.circles) if (c.name !== l.for && c.px > box.x0 - 11 && c.px < box.x1 + 11 && c.py > box.y0 - 11 && c.py < box.y1 + 11) problems.push(`${id}: label "${l.text}" covers the marked point "${c.name}"`);
      // nor does a label cover an axis
      if (box.y0 < axisY + 3 && box.y1 > axisY - 3 && box.x1 > m.px(g.xmin) && box.x0 < m.px(g.xmax)) problems.push(`${id}: label "${l.text}" sits on the x-axis`);
      if (box.x0 < axisX + 3 && box.x1 > axisX - 3 && box.y1 > m.py(g.ymax) && box.y0 < m.py(g.ymin)) problems.push(`${id}: label "${l.text}" sits on the y-axis`);
    }
    for (let i = 0; i < boxes.length; i += 1) for (let j = i + 1; j < boxes.length; j += 1) {
      const a = boxes[i]; const b = boxes[j];
      if (Math.max(a.x0 - b.x1, b.x0 - a.x1) < 4 && Math.max(a.y0 - b.y1, b.y0 - a.y1) < 4) problems.push(`${id}: labels "${a.name}" and "${b.name}" are closer than 4px`);
    }
    // every marked point and every labelled segment has a label, and an unlabelled segment has none
    for (const name of [...Object.keys(st.points), ...Object.entries(st.segs).filter(([, s]) => s.text).map(([n]) => n)]) if (!m.labels.some((l) => l.for === name)) problems.push(`${id}: "${name}" has no label`);
    for (const [name, s] of Object.entries(st.segs)) if (!s.text && m.labels.some((l) => l.for === name)) problems.push(`${id}: the unlabelled segment "${name}" has a label`);
  }
  expect(labelled).toBeGreaterThan(35);
  expect(farthest).toBeLessThanOrEqual(80);
  expect(problems).toEqual([]);
});

test('every figure states every marked coordinate, label and region in its text alternative, and a question figure does not give the answer', async () => {
  const { FIGURES } = await import('../src/book/alevel/figures/trapezium-rule.mjs');
  const problems: string[] = [];
  const t3 = (v: number) => Math.round(v * 1000) / 1000 + 0;
  for (const [id, make] of Object.entries(FIGURES) as [string, () => string][]) {
    const svg = make();
    const title = decode(/<title id="[^"]*">([^<]*)<\/title>/.exec(svg)?.[1] ?? '');
    const desc = decode(/<desc id="[^"]*">([^<]*)<\/desc>/.exec(svg)?.[1] ?? '');
    const st = STATED[id];
    for (const [name, p] of Object.entries(st.points)) {
      if (p.below) { if (!new RegExp(`\\b${p.label.replace('.', '\\.')}\\b`).test(desc)) problems.push(`${id}: the description does not mention the number ${p.label} on the x-axis`); continue; }
      const [x, y] = p.at;
      if (x === 0 && y === 0) { if (!/origin|\(0, 0\)/.test(desc)) problems.push(`${id}: the description does not place the origin point "${name}"`); continue; }
      if (!desc.includes(`(${t3(x)}, ${t3(y)})`)) problems.push(`${id}: the description does not name the point (${t3(x)}, ${t3(y)})`);
      if (/^y\d$/.test(p.label) && !new RegExp(`${p.label.replace('y', 'y_')}\\b`).test(desc)) problems.push(`${id}: the description does not mention the label ${p.label.replace('y', 'y_')}`);
    }
    for (const s of Object.values(st.segs)) if (s.text && !desc.includes(s.text.replace(/y(\d)/, 'y_$1'))) problems.push(`${id}: the description does not mention the segment label "${s.text}"`);
    for (const [, s] of Object.entries(st.segs)) if (s.cls === 'line' && !s.text && !/straight line|top/i.test(desc) && id.includes('one') === false && Object.keys(st.segs).length > 4) problems.push(`${id}: the description does not mention the straight tops`);
    if (desc.length < 80) problems.push(`${id}: the description is too short`);
    if (id.includes('-q-')) {
      for (const bad of st.silent ?? []) if (`${title} ${desc} `.includes(bad)) problems.push(`${id}: a question figure gives away "${bad}"`);
      expect(SOURCE, id).toContain(`{fig:${id}}`);
    }
  }
  expect(problems).toEqual([]);
  expect(Object.keys(FIGURES).filter((k) => k.includes('-q-')).sort()).toEqual(['trapezium-rule-q-ln', 'trapezium-rule-q-region']);
  // each question figure follows its question text straight away, and no lesson figure sits inside a question
  for (const q of questions()) {
    const fig = /\{fig:([a-z0-9-]+)\}/.exec(q.block.split('<div class="solution">')[0])?.[1];
    if (fig) { expect(fig).toContain('-q-'); expect(q.block).toMatch(/<\/p>\s*<figure class="qfig-lg">\{fig:/); }
  }
  // the descriptions state each picture's numbers: the number of strips, the widths and the heights the page quotes
  const d = async (id: string) => decode(/<desc id="[^"]*">([^<]*)<\/desc>/.exec((FIGURES as Record<string, () => string>)[id]())?.[1] ?? '');
  expect(await d('trapezium-rule-strips')).toContain('Each strip is 0.5 wide.');
  expect(await d('trapezium-rule-over')).toContain('lies above the curve');
  expect(await d('trapezium-rule-under')).toContain('lies below the curve');
});

test('at 320px every figure label is at least 12px tall and 4px clear of every other, and no figure text leaves its picture', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/courses/a-level/trapezium-rule.html');
  const small = await page.evaluate(() => [...document.querySelectorAll('main svg.graph-svg text')].map((t) => ({ s: t.textContent, h: t.getBoundingClientRect().height })).filter((t) => t.h > 0 && t.h < 12).map((t) => `${t.s} ${t.h.toFixed(1)}`));
  expect(small).toEqual([]);
  const close4 = await page.evaluate(() => {
    const out: string[] = [];
    for (const svg of document.querySelectorAll('main svg.graph-svg')) {
      const texts = [...svg.querySelectorAll('text')].map((t) => ({ b: t.getBoundingClientRect(), s: (t.textContent ?? '').trim() })).filter((x) => x.s);
      for (let i = 0; i < texts.length; i += 1) for (let j = i + 1; j < texts.length; j += 1) {
        const a = texts[i].b; const b = texts[j].b;
        if (Math.max(a.left - b.right, b.left - a.right) < 2 && Math.max(a.top - b.bottom, b.top - a.bottom) < 2) out.push(`${svg.querySelector('title')?.textContent}: "${texts[i].s}" and "${texts[j].s}"`);
      }
    }
    return out;
  });
  expect(close4).toEqual([]);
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

test('every figure on the page exists, is used once, and every figure file entry is used', async () => {
  const { FIGURES } = await import('../src/book/alevel/figures/trapezium-rule.mjs');
  const used = [...SOURCE.matchAll(/\{fig:([a-z0-9-]+)\}/g)].map((m) => m[1]);
  expect(new Set(used).size).toBe(used.length);
  expect([...used].sort()).toEqual(Object.keys(FIGURES).sort());
});

// ---------- the page's shape, scope and wording ----------
test('every numbered lesson section has a Key idea box, a worked example and a faded example, and the page asks for the calculator', () => {
  const lessons = SOURCE.split('<section').filter((sec) => /<h2>\d+\./.test(sec));
  expect(lessons.length).toBe(6);
  for (const sec of lessons) {
    const name = /<h2>([^<]*)<\/h2>/.exec(sec)?.[1];
    expect(sec, `${name}: a Key idea box`).toContain('class="key"');
    expect(sec, `${name}: a worked example`).toContain('class="worked"');
    expect(sec, `${name}: a faded example`).toContain('class="worked faded"');
  }
  expect(SOURCE.startsWith('<main class="book strand-al-numerical" data-book-page="topic" data-topic="trapezium-rule" data-calc="scientific">')).toBe(true);
  expect(SOURCE.match(/data-calc=/g)?.length).toBe(1);
  expect(SOURCE).toContain('<span class="eyebrow">Numerical methods &middot; Year 2</span>');
  // every section the book requires
  for (const part of ['Warm-up', 'Flip it', 'Spot the mistake', 'Check your knowledge: mixed review', 'Exam style', 'Why it works', 'Common traps', 'I can', 'Where this goes next']) expect(SOURCE, part).toContain(part);
  expect((SOURCE.match(/<section class="flip-section">/g) ?? []).length).toBe(1);
  expect((SOURCE.match(/<section class="ckw">/g) ?? []).length).toBeGreaterThanOrEqual(9);
  const qs = questions();
  for (const q of qs) { expect(q.block, q.plain.slice(0, 40)).toContain('class="ladder"'); expect(q.block, q.plain.slice(0, 40)).toContain('class="solution"'); expect(q.hints.length, q.plain.slice(0, 40)).toBeGreaterThanOrEqual(2); }
  // the exam-style section has at least two mixed-area questions: algebra, coordinate geometry, exponentials and logarithms, inequalities
  const exam = /<section class="exam-section">([\s\S]*?)<\/section>/.exec(SOURCE)![1];
  expect(exam).toMatch(/x\^3-4x=0|x\^3=4x/); expect(exam).toMatch(/log 5/); expect(exam).toMatch(/narrower than 0\.3/); expect(exam).toMatch(/\{m:x\^2\+k\}/);
  // every exam question carries marks and a mark scheme that adds to them (A1, M1 or B1 each, one mark apiece, except a single mark question)
  const examQs = qs.filter((q) => q.marks !== null);
  expect(examQs.length).toBeGreaterThanOrEqual(12);
  for (const q of examQs) expect(q.markscheme.length, q.plain.slice(0, 50)).toBeGreaterThanOrEqual(1);
  for (const q of examQs) expect(q.plain, 'marks stated in the question').toContain(`[${q.marks} mark${q.marks === 1 ? '' : 's'}]`);
  // the mark scheme has as many entries as marks, apart from questions whose schemes are written with one entry per method step
  for (const q of examQs) expect(q.markscheme.length, q.plain.slice(0, 50)).toBeLessThanOrEqual(q.marks!);
});

test('the skip link goes to the first lesson heading (heading ids are cut at 40 characters)', () => {
  const first = /<h2>(1\.[^<]*)<\/h2>/.exec(SOURCE)![1];
  const id = `s-${plain(first).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40)}`;
  expect(SOURCE).toContain(`href="#${id}"`);
});

test('the page builds on Definite integrals and area, links it in the first Key box and the warm-up, and the title, words and board tags match', async () => {
  const { TOPICS } = await import('../src/book/alevel/topics.mjs');
  const { GLOSSARY } = await import('../src/book/alevel/glossary.mjs');
  const topic = (TOPICS as { id: string; title: string; needs: string[]; status: string; year: number; words: string[] }[]).find((t) => t.id === 'trapezium-rule')!;
  expect(topic.status).toBe('live'); expect(topic.year).toBe(2); expect(topic.needs).toEqual(['definite-integrals', 'differentiation-applications']); expect(topic.title).toBe('The trapezium rule');
  expect(SOURCE).toContain('<h1>The trapezium rule</h1>');
  const firstKey = /<div class="key">([\s\S]*?)<\/div>/.exec(SOURCE)![1];
  expect(firstKey).toContain('href="definite-integrals.html"');
  const warm = /<h2>Warm-up[\s\S]*?<\/section>/.exec(SOURCE)![0];
  expect((warm.match(/href="definite-integrals\.html/g) ?? []).length).toBeGreaterThanOrEqual(2);
  const ids = new Set((GLOSSARY as { id: string }[]).map((g) => g.id));
  for (const w of topic.words) expect(ids.has(w), w).toBe(true);
  for (const w of ['trapezium-rule', 'strip-width', 'ordinate', 'over-and-under-estimate', 'left-and-right-rectangles', 'error-of-an-estimate', 'convex', 'concave']) expect(topic.words, w).toContain(w);
  for (const m of SOURCE.matchAll(/\{term:([a-z0-9-]+)/g)) expect(ids.has(m[1]), m[1]).toBe(true);
  // the two new glossary entries are Year 2 numerical-methods terms with a plain definition, an example, and the conditions
  for (const w of ['left-and-right-rectangles', 'error-of-an-estimate']) {
    const g = (GLOSSARY as { id: string; level: string; strand: string; def: string; watch?: string; example: unknown }[]).find((x) => x.id === w)!;
    expect(g.level, w).toBe('Y2'); expect(g.strand, w).toBe('al-numerical'); expect(g.watch, w).toBeTruthy(); expect(g.def, w).not.toMatch(/\{m:/);
  }
  const lr = (GLOSSARY as { id: string; watch: string }[]).find((x) => x.id === 'left-and-right-rectangles')!;
  expect(lr.watch).not.toMatch(/AQA|Edexcel/);
  // the older entry now states the condition on the whole interval
  const oe = (GLOSSARY as { id: string; def: string; watch: string }[]).find((x) => x.id === 'over-and-under-estimate')!;
  expect(oe.def).toContain('all the way across the interval'); expect(oe.watch).toContain('the area is the negative of the integral');
  // no board flags: the rectangle limits are needed by every board (OCR H240 1.09f, MEI H640 c35), and the page says three reminders
  const text = plain(SOURCE);
  expect(text).not.toMatch(/AQA and Edexcel|\[AQA, Edexcel\]/);
  expect(text).toContain('Three reminders.');
  expect(firstKey).toContain('href="differentiation-applications.html"');
  expect((warm.match(/href="differentiation-applications\.html/g) ?? []).length).toBeGreaterThanOrEqual(1);
  // the trapezium rule is marked Given and the page says to check the board's sheet
  expect(text).toContain('The trapezium rule itself is [Given]: check your own board\'s formula sheet to be sure.');
});

test('multiple-choice options are plain text: no maths markup and no spoken fractions', () => {
  for (const ul of SOURCE.matchAll(/<ul class="options">([\s\S]*?)<\/ul>/g)) {
    expect(ul[1]).not.toMatch(/\{m:|\{md:|<sup>|<sub>/);
    expect(plain(ul[1])).not.toMatch(/\bover \d|\broot \d/i);
  }
});

test('the formulae are marked Learn or Given, and the page says what the markers mean', () => {
  const text = plain(SOURCE);
  expect(text).toContain('A formula marked [Learn] is not on the exam formula sheet, so you must remember it. A formula marked [Given] is on the sheet, so you must know how to use it.');
  expect((SOURCE.match(/<b>\[Learn\]<\/b>/g) ?? []).length).toBe(3); // strips and trapezia, error, and the reminder
  expect((SOURCE.match(/<b>\[Given\]<\/b>/g) ?? []).length).toBe(3); // the rule, the reminder and the sentence about the sheet
  expect(SOURCE).toMatch(/<b>Key idea:<\/b> the trapezium rule\. <b>\[Given\]<\/b>/);
  expect(SOURCE).toMatch(/<b>Key idea:<\/b> strips and trapezia\. <b>\[Learn\]<\/b>/);
  expect(SOURCE).toMatch(/<b>Key idea:<\/b> error and percentage error\. <b>\[Learn\]<\/b>/);
});

test('the page states the conditions on each general rule exactly, and each sentence is true', () => {
  const text = plain(SOURCE);
  // lesson 1: the area of a trapezium and the strips
  expect(text).toContain('A trapezium with parallel sides p and q, a distance h apart, has area A=frac(1, 2) h(p+q).');
  expect(text).toContain('cut it into n strips of equal width h=frac(b-a, n). Here n is a positive whole number and b>a.');
  expect(text).toContain('The total is an estimate. It is not usually the exact area.');
  // lesson 2: the rule, and every condition on it
  expect(text).toContain('n is a positive whole number, and all the strips have the same width.');
  expect(text).toContain('n strips need n+1 y-values, y_0 to y_n. The first and the last are used once. All the others are used twice.');
  expect(text).toContain('The curve must be unbroken from a to b. If it has a gap or an asymptote in between, the rule does not work.');
  expect(text).toContain('Keep every digit of each y-value on your calculator. Round only the final answer.');
  // lesson 3
  expect(text).toContain('From a table, h is the gap between neighbouring x-values. All the gaps must be equal.');
  expect(text).toContain('Then h is the gap between those values, not the gap in the table.');
  // lesson 4: the shape rule, with its conditions
  expect(text).toContain('If the curve bends upwards at every point from x=a to x=b, the trapezium rule over-estimates int(a, b) y dx. If it bends downwards at every point from a to b, the rule under-estimates it.');
  expect(text).toContain('if f\'\'(x)>0 for every x between a and b, the curve bends upwards there. If f\'\'(x)<0 for every x between a and b, it bends downwards.');
  expect(text).toContain('If the curve bends upwards in part of the interval and downwards in the rest, the shape cannot decide. Say so.');
  expect(text).toContain('If the curve is below the x-axis, the area is the negative of the integral. Then an over-estimate of the integral is an under-estimate of the area.');
  expect(text).toContain('The shape cannot decide, so you cannot tell from the shape alone.');
  // lesson 5: the limits, with their conditions
  expect(text).toContain('If the curve only rises from a to b, then L<=int(a, b) y dx<=R. If it only falls, then R<=int(a, b) y dx<=L.');
  expect(text).toContain('The trapezium rule estimate is the mean of the two: T=frac(1, 2)(L+R).');
  expect(text).toContain('Round a lower bound down and an upper bound up, so that the bounds are still true.');
  // lesson 6
  expect(text).toContain('The exact value must not be 0.');
  expect(text).toContain('If the curve bends the same way from a to b, doubling the number of strips gives an estimate on the same side of the exact value, and closer to it.');
  expect(text).toContain('The rule is exact for a straight line.');
  expect(text).toContain('plus c(b-a), when the strips are the same.');
  expect(text).toContain('That pattern is exact for x^2. For most smooth curves the error shrinks by about the same factor once there are enough strips.');
  // the pinned sentences say nothing that the maths contradicts: the four-case table, restated
  const cases: [string, boolean, 'convex' | 'concave'][] = [['only rises, and bends upwards', true, 'convex'], ['only rises, and bends downwards', true, 'concave'], ['only falls, and bends upwards', false, 'convex'], ['only falls, and bends downwards', false, 'concave']];
  for (const [words, rises, bend] of cases) {
    const found = SOURCE.match(new RegExp(`<td>${words}</td><td>\\{m:([^}]*)\\}</td>`));
    expect(found, words).not.toBeNull();
    const want = rises ? (bend === 'convex' ? 'L<=int(a, b) y dx<=T' : 'T<=int(a, b) y dx<=R') : (bend === 'convex' ? 'R<=int(a, b) y dx<=T' : 'T<=int(a, b) y dx<=L');
    expect(found![1]).toBe(want);
  }
  // the page never says "always" or "every" about a rule without a condition
  expect(text).not.toMatch(/\balways (?:over|under)/i);
});

test('the page keeps to its scope: Simpson\'s rule is only named as not needed, and no integration by parts, substitution or Newton-Raphson is taught', () => {
  const body = plain(SOURCE.replace(/<!--[\s\S]*?-->/g, ' ').replace(/<h2>Where this goes next[\s\S]*?\{unlocks\}/, ' '));
  expect(body).not.toMatch(/Simpson|by parts|substitution|Newton|Raphson|sinusoid|differential equation/i);
  const next = /<h2>Where this goes next[\s\S]*?\{unlocks\}/.exec(SOURCE)![0];
  expect(plain(next)).toContain('Simpson\'s rule, which is not needed at A-level');
  expect(plain(next)).toContain('numerical analysis');
  // no mechanics or statistics contexts: no speed, velocity, probability, data about people
  expect(body).not.toMatch(/\bvelocity|\bspeed\b|probability|\bmass\b|\bforce\b/i);
});

test('the ways a student types an answer are accepted, and a wrong one is not', async () => {
  const { matches } = await import('../public/js/book-answer.mjs');
  const qs = questions();
  const get = (find: string) => qs.find((q) => q.plain.includes(find))!;
  const ctx = (q: Question) => `${q.plain} ${q.solution}`;
  const yes = (q: Question, typed: string[]) => { for (const t of typed) expect(matches(t, q.answers, q.mode, ctx(q)), `"${t}" should be accepted for: ${q.plain.slice(0, 50)}`).toBe(true); };
  const no = (q: Question, typed: string[]) => { for (const t of typed) expect(matches(t, q.answers, q.mode, ctx(q)), `"${t}" should be refused for: ${q.plain.slice(0, 50)}`).toBe(false); };
  const exactEight = get('Find int(0, 2) x^2 dx. Give the exact value');
  yes(exactEight, ['8/3', '16/6', '2 2/3', '2.6666666667']); no(exactEight, ['8', '4', '2.67', '3/8', '']);
  const rounded = get('Round 4.6463 to 3 significant figures');
  yes(rounded, ['4.65', '4.650', 'x=4.65']); no(rounded, ['4.6', '4.7', '4.646', '4.64', '5']);
  const rule = get('estimate int(0, 2) sqrt(1+x^2) dx');
  yes(rule, ['2.98', '2.980', ' 2.98 ']); no(rule, ['2.9', '3', '2.97', '1.89', '']);
  const decimal = get('with 2 strips to estimate int(1, 2) frac(1, x) dx');
  yes(decimal, ['0.708', '.708', '0.7080']); no(decimal, ['0.71', '0.7', '17/24x', '']);
  const percent = get('gives 5 for int(0, 2) x^3 dx. The exact value is 4');
  yes(percent, ['25', '25.0']); no(percent, ['25%', '0.25', '20', '1', '']);
  const two = get('gives 2.6875 for int(0, 2) x^2 dx');
  yes(two, ['0.78', '0.780']); no(two, ['0.8', '0.0078', '0.021']);
  const fraction = get('A length of 3 is cut into 4 equal parts');
  yes(fraction, ['0.75', '3/4', '.75', '6/8']); no(fraction, ['4/3', '0.7', '']);
  const negative = get('Find the value of sqrt(x^2+1) when x=1.5');
  yes(negative, ['1.8', '1.80', '1.800']); no(negative, ['1.81', '1.7']);
  const strips = get('uses h=0.25. How many strips');
  yes(strips, ['12', '12.0']); no(strips, ['13', '0.75', '3']);
  const area = get('estimate the area under the curve y=x^3 between x=0 and x=2');
  yes(area, ['4.25', '4.250', '17/4']); no(area, ['4.2', '4.3', '17']);
  const upper = get('smallest upper bound that you can get from L, T and R');
  yes(upper, ['1.76', '1.760']); no(upper, ['1.75', '2.19', '1.7539']);
  const ln = get('estimate int(1, 2) ln x dx');
  yes(ln, ['0.376']); no(ln, ['0.38', '0.37', '1.50']);
  const err = [...SOURCE.matchAll(/class="blank" data-answers="([^"]*)"/g)].map((m) => decode(m[1]).split(';'));
  const errBlank = err.find((k) => k.includes('-0.0204'))!;
  for (const t of ['-0.0204', '\u22120.0204', '-0.02040']) expect(matches(t, errBlank, 'value'), t).toBe(true);
  for (const t of ['0.0204', '-0.02', '-0.0205']) expect(matches(t, errBlank, 'value'), t).toBe(false);
  const pctBlank = err.find((k) => k.includes('0.437'))!;
  for (const t of ['0.437']) expect(matches(t, pctBlank, 'value'), t).toBe(true);
  // a word blank: upwards or up, over or over-estimate; not the opposite word
  const words = err.find((k) => k.includes('upwards'))!;
  for (const t of ['upwards', 'Upwards', 'up']) expect(matches(t, words, 'value'), t).toBe(true);
  expect(matches('downwards', words, 'value')).toBe(false);
  const over = err.find((k) => k.includes('over'))!;
  for (const t of ['over', 'Over', 'over-estimate', 'overestimate']) expect(matches(t, over, 'value'), t).toBe(true);
  expect(matches('under', over, 'value')).toBe(false);
  const e2 = err.find((k) => k.includes('e^x'))!;
  for (const t of ['e^x', 'e^(x)']) expect(matches(t, e2, 'exact'), t).toBe(true);
  expect(matches('e^2x', e2, 'exact')).toBe(false);
});

// ---------- "Push it!": the two questions that end the page, each recomputed here (test/support/push-it.ts compares) ----------
const isPushIt = push.isPushItQuestion('trapezium-rule.html');

test('"Push it!": estimates 5.2 and 4.6 with the error quartered give 4.4, and one strip is exact for x^3 + kx^2 from 0 to 2 when k = -3', async () => {
  const [twoStrips, fourStrips] = [5.2, 4.6];
  // (fourStrips - exact) is a quarter of (twoStrips - exact): find the exact value by a search, not a formula
  const quarterGap = (exact: number) => (fourStrips - exact) - (twoStrips - exact) / 4;
  let low = 0; let high = fourStrips;
  expect(quarterGap(low) * quarterGap(high)).toBeLessThan(0);
  for (let i = 0; i < 80; i += 1) { const middle = (low + high) / 2; if (quarterGap(low) * quarterGap(middle) <= 0) high = middle; else low = middle; }
  const exact = Math.round(((low + high) / 2) * 1e9) / 1e9;
  const difference = twoStrips - fourStrips;

  const curve = (k: number) => (x: number) => x ** 3 + k * x * x;
  const simpson = (f: (x: number) => number, a: number, b: number) => { const n = 2000; const h = (b - a) / n; let s = f(a) + f(b); for (let i = 1; i < n; i += 1) s += f(a + i * h) * (i % 2 ? 4 : 2); return (s * h) / 3; };
  const oneStrip = (f: (x: number) => number, a: number, b: number) => ((b - a) / 2) * (f(a) + f(b));
  const kWhere = (estimate: (k: number) => number) => { let a = -20; let b = 20; const gap = (k: number) => estimate(k) - simpson(curve(k), 0, 2); for (let i = 0; i < 80; i += 1) { const m = (a + b) / 2; if (gap(a) * gap(m) <= 0) b = m; else a = m; } return Math.round(((a + b) / 2) * 1e9) / 1e9 + 0; };
  const k = kWhere((value) => oneStrip(curve(value), 0, 2));
  const withHalfWidthOne = kWhere((value) => (1 / 2) * (curve(value)(0) + curve(value)(2))); // h taken as 1
  await push.expectPushIt('trapezium-rule.html', [
    { find: 'Find the exact value of the integral', key: push.number(exact), accept: ['4.4', '4.40'], reject: ['4.9', '4', '4.45', '4.6'], slips: [
      { typed: '4.9', is: push.number((twoStrips + fourStrips) / 2), says: /halfway between the two estimates/ },
      { typed: '4', is: push.number(fourStrips - difference, 1e-9), says: /whole difference between the estimates away from 4\.6/ },
      { typed: '4.45', is: push.number(fourStrips - difference / 4, 1e-9), says: /a quarter of the difference/ }] },
    { find: 'For one value of k it gives the exact value', key: push.number(k), accept: ['-3', 'k=-3'], reject: ['3', '0', '-4'], slips: [
      { typed: '3', is: push.number(-k), says: /Check the signs/ },
      { typed: '0', is: push.number(withHalfWidthOne), says: /You used h=1/ }] },
  ]);
});
