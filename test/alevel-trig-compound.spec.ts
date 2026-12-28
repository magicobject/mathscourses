import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test, expect } from './support/fixtures';
import { unbracketedTrigSnippets } from './support/trig-brackets';
import * as push from './support/push-it';

// Checks for the Addition formulae, double angles and the R-form page that a general test cannot make:
//   - every typed key is RECOMPUTED here from the question's own numbers (equations are solved by scanning the interval for
//     every root, so a missing solution is caught; a pole of tan is never a root), and rounded the way the question says;
//   - every wrong-answer value is recomputed from the slip its message names, and the message is checked for that slip;
//   - every multiple-choice key is decided from the maths, never from the option's wording;
//   - every blank in a "Now you finish it" is recomputed, and never printed in its own step or the next one;
//   - the rules the lessons state (the addition formulae and the conditions of the tangent ones, the double-angle forms,
//     the identities, the four R-forms, the range of a wave and when an equation has no solution) are checked against a
//     brute-force scan, with the condition each rule needs;
//   - every drawn curve is read back from the SVG path and compared with the function the page says it is, every marked
//     point, segment and guide line is where it is named, every label is nearest its own item, no label sits on a curve,
//     labels keep 4px apart, and no SVG text leaves the picture.
const ROOT = join(__dirname, '..');
const SOURCE = readFileSync(join(ROOT, 'src', 'pages', 'courses', 'a-level', 'trig-compound.html'), 'utf8');
const DEG = String.fromCharCode(0xb0);
const THETA = String.fromCharCode(0x3b8);
const ALPHA = String.fromCharCode(0x3b1);
const MINUS = String.fromCharCode(0x2212);
const ROOTSIGN = String.fromCharCode(0x221a);

const close = (a: number, b: number, tol = 1e-9) => Math.abs(a - b) <= tol * Math.max(1, Math.abs(b));
const typedList = (xs: number[]) => [...xs].sort((a, b) => a - b).map((v) => String(v + 0)).join(' or ');

// ---------- trigonometry in degrees, written here and not taken from the figure code ----------
const RAD = Math.PI / 180;
const S = (d: number) => Math.sin(d * RAD);
const C = (d: number) => Math.cos(d * RAD);
const T = (d: number) => Math.tan(d * RAD);
const SEC = (d: number) => 1 / C(d);
const CSC = (d: number) => 1 / S(d);
const COT = (d: number) => C(d) / S(d);
const asinD = (x: number) => Math.asin(x) / RAD;
const acosD = (x: number) => Math.acos(x) / RAD;
const atanD = (x: number) => Math.atan(x) / RAD;
const r1 = (v: number) => Math.round(v * 10) / 10 + 0;
const t3 = (v: number) => Math.round(v * 1000) / 1000 + 0;
const clean = (v: number) => Math.round(v * 1e9) / 1e9 + 0;
const cleanStr = (v: number) => String(clean(v));
const WIDE = Array.from({ length: 721 }, (_, i) => i - 360);
const ANGLES = [-200, -75, -10, 20, 33, 47, 60, 123, 200, 301, 410];

type Fn = (x: number) => number;
/** Every x in [lo, hi] where f(x) = 0, by scanning (a pole of tan is not a solution). */
function sols(f: Fn, lo: number, hi: number): number[] {
  const out: number[] = [];
  const step = 0.005;
  let px = lo;
  let py = f(lo);
  if (Math.abs(py) < 1e-9) out.push(lo);
  const n = Math.round((hi - lo) / step);
  for (let i = 1; i <= n; i += 1) {
    const x = lo + i * step;
    const y = f(x);
    if (Math.abs(y) < 1e-9) out.push(x);
    else if (Number.isFinite(y) && Number.isFinite(py) && Math.sign(y) !== Math.sign(py) && Math.abs(py) > 1e-9) {
      let a = px;
      let b = x;
      for (let k = 0; k < 60; k += 1) { const m = (a + b) / 2; if (Math.sign(f(m)) === Math.sign(f(a))) a = m; else b = m; }
      const r = (a + b) / 2;
      if (Math.abs(f(r)) < 1e-6) out.push(r);
    }
    px = x;
    py = y;
  }
  // a touching root (a repeated factor) makes f tiny over a short stretch: one root per stretch, where |f| is least
  const clusters: number[][] = [];
  for (const v of out.sort((a, b) => a - b)) {
    const last = clusters[clusters.length - 1];
    if (last && v - last[last.length - 1] < 0.2) last.push(v); else clusters.push([v]);
  }
  return clusters.map((c) => c.reduce((best, v) => (Math.abs(f(v)) < Math.abs(f(best)) ? v : best)));
}
/** The solutions rounded to 1 decimal place, refusing a value too close to a rounding boundary to be safe. */
function sols1(f: Fn, lo: number, hi: number): number[] {
  return sols(f, lo, hi).map((v) => {
    const frac = Math.abs(v * 10 - Math.floor(v * 10) - 0.5);
    if (frac < 0.01) throw new Error(`the solution ${v} is too close to a rounding boundary`);
    return r1(v);
  });
}
/** Exact solutions (whole numbers or halves): rounded to 4 places, and required to be exact. */
function solsExact(f: Fn, lo: number, hi: number): number[] {
  return sols(f, lo, hi).map((v) => { const r = Math.round(v * 1e4) / 1e4; if (Math.abs(r - v) > 1e-3) throw new Error(`${v} is not an exact angle`); return r + 0; });
}
/** The greatest value of f over [lo, hi], and where it first happens, by a fine scan. */
function peak(f: Fn, lo: number, hi: number, step = 0.001): { value: number; at: number } {
  let best = { value: -Infinity, at: lo };
  for (let x = lo; x <= hi + 1e-9; x += step) { const y = f(x); if (y > best.value + 1e-12) best = { value: y, at: x }; }
  return best;
}
const trough = (f: Fn, lo: number, hi: number, step = 0.001) => { const p = peak((x) => -f(x), lo, hi, step); return { value: -p.value, at: p.at }; };

// ---------- reading the page's questions ----------
const ENTITIES: Record<string, string> = { lt: '<', gt: '>', amp: '&', quot: '"', minus: '-', ldquo: '"', rdquo: '"', rsquo: "'", nbsp: ' ', times: '*', sup2: '^2', sup1: '1', hellip: '...', middot: '.', deg: DEG, le: '<=', ge: '>=', theta: THETA, alpha: ALPHA, radic: ROOTSIGN };
const decode = (t: string) => t.replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n))).replace(/&([a-z0-9]+);/gi, (m, n) => ENTITIES[n] ?? m);
// a "<" inside {m:...} is maths (a<=x), not a tag: protect it before the tags are removed
const plain = (h: string) => decode(h.replace(/\{m:([^}]*)\}/g, (_, t: string) => t.replace(/</g, '&lt;')).replace(/<[^>]+>/g, '').replace(/\{m:/g, '').replace(/\}/g, '')).replace(/\s+/g, ' ').trim();

/** A typed number, a root, a fraction or a product of these (2sqrt(5)/5, -sqrt3/2, (1/3)sqrt(3)) as a number. */
function evalNum(raw: string): number {
  let s = raw.replace(/\s+/g, '').replace(/deg|\u00b0/g, '').replace(new RegExp(ROOTSIGN, 'g'), 'sqrt').replace(new RegExp(MINUS, 'g'), '-');
  s = s.replace(/sqrt\(([^()]*)\)/g, 'Math.sqrt($1)').replace(/sqrt(\d+(?:\.\d+)?)/g, 'Math.sqrt($1)');
  s = s.replace(/(\d|\))(?=Math|\()/g, '$1*');
  if (!/^[\d.+\-*/()Math.sqrtPI]*$/.test(s)) throw new Error(`cannot read "${raw}" (${s})`);
  try { return Function(`"use strict"; return (${s})`)() as number; } catch { throw new Error(`cannot read "${raw}" (${s})`); }
}
/** The numbers in a typed answer: a list ("30 or 150", "5,36.9") or one value. */
function valuesOf(t: string): number[] {
  const s = /,/.test(t) ? t.trim().replace(/^\((.*)\)$/, '$1') : t.trim();
  const parts = /\b(?:or|and)\b/.test(s) ? s.split(/\s*\b(?:or|and)\b\s*/) : /^[^(),]+(?:,[^(),]+)+$/.test(s) ? s.split(/\s*,\s*/) : [s];
  return parts.map(evalNum);
}
/** Whether two typed answers have the same value(s), to the tolerance given. A list is compared in order when `ordered`. */
function sameValue(x: string, y: string, tol = 1e-9, ordered = false): boolean {
  const a = valuesOf(x);
  const b = valuesOf(y);
  if (!ordered) { a.sort((p, q) => p - q); b.sort((p, q) => p - q); }
  return a.length === b.length && a.every((v, i) => close(v, b[i], tol));
}

// an algebra key such as cos^2(x) or 2cosx+sinx, evaluated at a value of x in degrees. The letters A and B stand for x.
function evalTrig(expr: string, x: number): number {
  const fns = 'sin|cos|tan|sec|cosec|cot';
  const s = expr.replace(/\s+/g, '').replace(/[AB]/g, 'x')
    .replace(new RegExp(`x(?=(?:${fns}))`, 'g'), 'x*')
    .replace(new RegExp(`\\((${fns})x\\)`, 'g'), '(F_$1(x))')
    .replace(new RegExp(`(?<![A-Za-z_])(${fns})\\^(\\d)(?:\\(x\\)|x)`, 'g'), '(F_$1(x))**$2')
    .replace(new RegExp(`(?<![A-Za-z_])(${fns})(?:\\(x\\)|x)`, 'g'), 'F_$1(x)')
    .replace(/\^/g, '**')
    .replace(/(\d|\))(?=F_|\()/g, '$1*')
    .replace(/\)(?=\d)/g, ')*');
  const F = { F_sin: S, F_cos: C, F_tan: T, F_sec: SEC, F_cosec: CSC, F_cot: COT };
  if (!/^[\dF_a-z.+\-*/()]*$/.test(s)) throw new Error(`cannot read "${expr}" (${s})`);
  return Function('x', ...Object.keys(F), `"use strict"; return (${s})`)(x, ...Object.values(F)) as number;
}

type Wrong = { values: string[]; text: string; claimed: boolean };
type Question = { plain: string; mode: string; answers: string[]; wrongs: Wrong[]; hints: string[]; block: string };
function questions(): Question[] {
  return SOURCE.split(/(?=<div class="q")/).filter((b) => b.startsWith('<div class="q"')).map((block) => {
    const attrs = /^<div class="q"([^>]*)>/.exec(block)?.[1] ?? '';
    const answers = decode(/data-answers="([^"]*)"/.exec(attrs)?.[1] ?? '').split(';').map((x) => x.trim()).filter(Boolean);
    const wrongList = /<ul class="wrong">([\s\S]*?)<\/ul>/.exec(block)?.[1] ?? '';
    const wrongs = [...wrongList.matchAll(/<li data-if="([^"]*)">([\s\S]*?)<\/li>/g)].map((m) => ({ values: decode(m[1]).split(';').map((x) => x.trim()).filter(Boolean), text: m[2], claimed: false }));
    const hints = [...(/<ol class="ladder">([\s\S]*?)<\/ol>/.exec(block)?.[1] ?? '').matchAll(/<li>([\s\S]*?)<\/li>/g)].map((m) => plain(m[1]));
    return { plain: plain(/<p class="qtext">([\s\S]*?)<\/p>/.exec(block)?.[1] ?? ''), mode: /data-mode="([^"]*)"/.exec(attrs)?.[1] ?? 'value', answers, wrongs, hints, block };
  });
}

type Slip = { value: string; says: RegExp; fn?: (x: number) => number };
/** A typed key is a number or a list ("answer"), or an expression whose value at several x is a target ("target"). */
type Check = { find: string; answer?: string; ordered?: boolean; target?: (x: number) => number; at?: number[]; slips?: Slip[] };

const list1 = (f: Fn, lo: number, hi: number) => typedList(sols1(f, lo, hi));
const listX = (f: Fn, lo: number, hi: number) => typedList(solsExact(f, lo, hi));
const AT = [10, 33, 71, 123, 250, 301];
const SQ2 = Math.SQRT2;
const SQ3 = Math.sqrt(3);
const SQ6 = Math.sqrt(6);

// the unknown of each question of the page: the key is recomputed from the question's own numbers
const CHECKS: Check[] = [
  // ----- warm-up and recap -----
  { find: 'cot(theta)=frac(5, 12). Find cosec(theta)', answer: cleanStr(Math.sqrt(1 + (5 / 12) ** 2)), slips: [{ value: cleanStr(1 + (5 / 12) ** 2), says: /That is cosec\^2\(theta\)/ }, { value: cleanStr(1 + 5 / 12), says: /worked out 1\+cot\(theta\).*squares/ }] },
  { find: 'Solve sin(x)=0.5 for', answer: listX((x) => S(x) - 0.5, 0, 360), slips: [{ value: '30', says: /one solution/ }, { value: typedList([30, 360 - 30]), says: /360deg-30deg.*pair for cosine/ }] },
  { find: 'cos(theta)=frac(5, 13). Find sin(theta)', answer: cleanStr(Math.sqrt(1 - (5 / 13) ** 2)), slips: [{ value: cleanStr(1 - (5 / 13) ** 2), says: /That is sin\^2\(theta\)/ }, { value: cleanStr(1 - 5 / 13), says: /worked out 1-cos\(theta\).*squares/ }] },
  { find: 'exact value of tan(60deg)', answer: String(T(60)), slips: [{ value: '1.732', says: /decimal value/ }, { value: String(S(60)), says: /That is sin\(60deg\)/ }] },
  { find: 'frac(sqrt(2), 2)*frac(sqrt(3), 2)', answer: String(SQ6 / 4), slips: [{ value: String(Math.sqrt(5) / 4), says: /added the numbers under the roots.*sqrt\(2\)\*sqrt\(3\)=sqrt\(6\)/ }] },
  // ----- 1. the addition formulae -----
  { find: 'exact value of sin(15deg)', answer: String(S(15)), slips: [{ value: String(S(75)), says: /plus between the two products.*sin\(A-B\).*minus/ }, { value: '0.259', says: /decimal value/ }] },
  { find: 'exact value of cos(105deg)', answer: String(C(105)), slips: [{ value: String(C(15)), says: /plus between the two products.*cos\(A\+B\).*minus/ }, { value: String(-C(105)), says: /size but not the sign.*quadrant 2/ }] },
  { find: 'exact value of tan(75deg)', answer: String(T(75)), slips: [{ value: '1', says: /1-tan\(A\) tan\(B\).*minus.*plus/ }, { value: '3.73', says: /decimal value/ }] },
  { find: 'sin(A)=frac(4, 5) and cos(B)=frac(5, 13)', answer: String(Math.sqrt(1 - 0.64) * (5 / 13) - 0.8 * Math.sqrt(1 - (5 / 13) ** 2)), slips: [{ value: String(Math.sqrt(1 - 0.64) * (5 / 13) + 0.8 * Math.sqrt(1 - (5 / 13) ** 2)), says: /added the products.*cos\(A\+B\).*minus/ }, { value: String(33 / 65), says: /size but not the sign.*negative/ }] },
  { find: 'tan(A)=frac(1, 2) and tan(B)=frac(1, 3)', answer: String((1 / 2 + 1 / 3) / (1 - 1 / 6)), slips: [{ value: String((1 / 2 + 1 / 3) / (1 + 1 / 6)), says: /plus in the denominator.*1-tan\(A\) tan\(B\)/ }, { value: String(1 / 2 + 1 / 3), says: /numerator of the fraction.*Divide it/ }] },
  // ----- 2. where the formulae come from -----
  { find: 'OP makes an angle of 150deg', answer: String(Math.sqrt(2 - 2 * C(150 - 30))), slips: [{ value: String(2 - 2 * C(150 - 30)), says: /That is PQ\^2.*square root/ }, { value: String(Math.sqrt(2 - 2 * C(150 + 30))), says: /150deg\+30deg.*difference/ }, { value: '1.732', says: /decimal value/ }] },
  { find: 'Put A=90deg in cos(A-B)', target: (x) => C(90 - x), at: AT, slips: [{ value: '-sinB', fn: (x) => -S(x), says: /formula for cos\(A\+B\), which has a minus.*cos\(A-B\) has a plus/ }] },
  { find: 'cos(A) cos(B)=0.3 and sin(A) sin(B)=0.2', answer: cleanStr(0.3 - 0.2), slips: [{ value: cleanStr(0.3 + 0.2), says: /That is cos\(A-B\).*cos\(A\+B\).*minus/ }] },
  // ----- 3. the double-angle formulae -----
  { find: 'cos(A)=frac(7, 25). Find sin(2A)', answer: String(2 * Math.sqrt(1 - (7 / 25) ** 2) * (7 / 25)), slips: [{ value: String(2 * Math.sqrt(1 - (7 / 25) ** 2)), says: /That is 2 sin\(A\).*multiply by cos\(A\)/ }, { value: String(2 * (7 / 25) ** 2 - 1), says: /That is cos\(2A\)/ }] },
  { find: 'exact value of cos^2(15deg)-sin^2(15deg)', answer: String(C(15) ** 2 - S(15) ** 2), slips: [{ value: String(C(15) ** 2 + S(15) ** 2), says: /cos\^2\(15deg\)\+sin\^2\(15deg\), which is 1/ }, { value: '0.866', says: /decimal value/ }] },
  { find: 'tan(A)=frac(1, 3), find tan(2A)', answer: String(2 * (1 / 3) / (1 - (1 / 3) ** 2)), slips: [{ value: String(2 / 3), says: /numerator of the fraction/ }, { value: String(2 * (1 / 3) / (1 + (1 / 3) ** 2)), says: /plus in the denominator.*1-tan\^2\(A\)/ }] },
  { find: 'cos(2A)=-frac(41, 841). Find cos(A)', answer: String(Math.sqrt((1 - 41 / 841) / 2)), slips: [{ value: String((1 - 41 / 841) / 2), says: /That is cos\^2\(A\)/ }, { value: String(Math.sqrt((1 + 41 / 841) / 2)), says: /That is sin\(A\)/ }] },
  { find: 'The angle A is obtuse and sin(A)=frac(15, 17)', answer: String(2 * (15 / 17) * -Math.sqrt(1 - (15 / 17) ** 2)), slips: [{ value: String(2 * (15 / 17) * Math.sqrt(1 - (15 / 17) ** 2)), says: /size but not the sign.*cos\(A\).*negative/ }] },
  // ----- 4. proving identities and simplifying -----
  { find: 'find the exact value of sin^2(15deg)', answer: String(S(15) ** 2), slips: [{ value: String(C(15) ** 2), says: /That is cos\^2\(15deg\).*minus/ }, { value: '0.067', says: /decimal value/ }] },
  { find: 'find sin(3x) when sin(x)=frac(1, 2)', answer: cleanStr(3 * 0.5 - 4 * 0.5 ** 3), slips: [{ value: cleanStr(3 * 0.5), says: /left out the second term/ }] },
  { find: 'Simplify frac(sin(2x), sin(x))', target: (x) => S(2 * x) / S(x), at: AT, slips: [{ value: '2', fn: () => 2, says: /wrote sin\(2x\) as 2 sin\(x\), which is not true/ }, { value: 'cosx', fn: (x) => C(x), says: /left out the 2/ }] },
  { find: 'tan(15deg)+cot(15deg)', answer: cleanStr(T(15) + COT(15)), slips: [{ value: String(t3(2 * CSC(15))), says: /You found 2 cosec\(15deg\).*cosec\(2x\)/ }] },
  { find: 'Simplify frac(cos(2x), cos(x)-sin(x))', target: (x) => C(2 * x) / (C(x) - S(x)), at: AT, slips: [{ value: 'cosx-sinx', fn: (x) => C(x) - S(x), says: /factor that cancels/ }] },
  // ----- 5. solving equations -----
  { find: 'Solve sin(2x)=cos(x) for', answer: listX((x) => S(2 * x) - C(x), 0, 360), slips: [{ value: typedList(solsExact((x) => 2 * S(x) - 1, 0, 360)), says: /divided both sides by cos\(x\).*90deg.*270deg/ }] },
  { find: 'Solve cos(2x)+5 cos(x)+3=0', answer: listX((x) => C(2 * x) + 5 * C(x) + 3, 0, 360), slips: [{ value: '120', says: /one solution.*quadrant 3/ }] },
  { find: 'Solve cos(x-60deg)=sin(x)', answer: listX((x) => C(x - 60) - S(x), 0, 360), slips: [{ value: typedList(solsExact((x) => T(x) - (2 - SQ3), 0, 360)), says: /tan\(x\) upside down.*larger one/ }] },
  { find: 'Solve 2+5 cos(2x)=1 for', answer: list1((x) => 2 + 5 * C(2 * x) - 1, 0, 360), slips: [{ value: typedList(sols1((x) => 2 + 5 * C(2 * x) - 1, 0, 180)), says: /interval 0deg<=2x<=360deg.*twice as long/ }] },
  { find: 'How many solutions does sin(2x)=2 cos(x) have', answer: String(sols((x) => S(2 * x) - 2 * C(x), 0, 360).length), slips: [{ value: '3', says: /counted 90deg twice.*counts once/ }, { value: String(sols((x) => S(x) - 1, 0, 360).length), says: /after dividing by cos\(x\).*loses/ }] },
  // ----- 6. the R-form -----
  { find: '8 cos(theta)+15 sin(theta)=R cos(theta-alpha), with R>0 and 0deg<alpha<90deg. Find R', answer: String(Math.hypot(8, 15)), slips: [{ value: '23', says: /added the two numbers.*square each number/ }, { value: String(r1(Math.sqrt(8 + 15))), says: /You found sqrt\(8\+15\)/ }] },
  { find: '8 cos(theta)+15 sin(theta)=R cos(theta-alpha), with R>0 and 0deg<alpha<90deg. Find alpha', answer: String(r1(atanD(15 / 8))), slips: [{ value: String(r1(atanD(8 / 15))), says: /tan\(alpha\) upside down.*15.*numerator/ }] },
  { find: '3 sin(theta)-3 cos(theta)=R sin(theta-alpha), with R>0 and 0deg<alpha<90deg. Find the exact value of R', answer: String(Math.hypot(3, 3)), slips: [{ value: '6', says: /added the two numbers/ }, { value: '4.24', says: /decimal value/ }] },
  { find: '12 cos(theta)-5 sin(theta)=R cos(theta+alpha)', answer: String(r1(atanD(5 / 12))), slips: [{ value: String(r1(atanD(12 / 5))), says: /tan\(alpha\) upside down.*5.*numerator/ }] },
  { find: 'Use the right-hand side to find the value of 3 sin(20deg)+4 cos(20deg)', answer: String(Math.round((3 * S(20) + 4 * C(20)) * 100) / 100), slips: [{ value: String(t3(5 * S(20))), says: /left out the 53\.13deg inside the bracket/ }] },
  // ----- 7. using the R-form -----
  { find: 'greatest value of 12 sin(x)+5 cos(x)', answer: cleanStr(Math.round(peak((x) => 12 * S(x) + 5 * C(x), 0, 360).value * 1e6) / 1e6), slips: [{ value: '17', says: /added the two numbers.*square each number/ }] },
  { find: 'least value of 6 cos(x)-8 sin(x)', answer: cleanStr(Math.round(trough((x) => 6 * C(x) - 8 * S(x), 0, 360).value * 1e6) / 1e6), slips: [{ value: '10', says: /That is the greatest value.*-R/ }, { value: '-14', says: /added the two numbers/ }] },
  { find: '20 cos(x)+21 sin(x)=29 cos(x-alpha). Find the smallest value of x', answer: String(r1(peak((x) => 20 * C(x) + 21 * S(x), 0, 360).at)), slips: [{ value: String(r1(atanD(20 / 21))), says: /tan\(alpha\) upside down.*21.*numerator/ }] },
  { find: 'Solve sin(x)+cos(x)=1 for', answer: listX((x) => S(x) + C(x) - 1, 0, 360), slips: [{ value: '0 or 90', says: /misses a solution.*360deg/ }] },
  { find: 'How many solutions does 5 cos(x)+12 sin(x)=14 have', answer: String(sols((x) => 5 * C(x) + 12 * S(x) - 14, 0, 360).length), slips: [{ value: '2', says: /frac\(14, 13\), which is more than 1.*no solutions/ }] },
  { find: 'Find the greatest value of frac(1, 25+8 sin(x)+15 cos(x))', answer: String(1 / (25 + trough((x) => 8 * S(x) + 15 * C(x), 0, 360).value)), slips: [{ value: String(1 / (25 + Math.hypot(8, 15))), says: /greatest value of the denominator.*least/ }, { value: String(1 / (25 - (8 + 15))), says: /added 8 and 15.*square each number/ }] },
  { find: 'Find the greatest value of H', answer: cleanStr(Math.round(peak((t) => 10 + 6 * S(15 * t) + 8 * C(15 * t), 0, 24).value * 1e6) / 1e6), slips: [{ value: '24', says: /added all three numbers.*sqrt\(6\^2\+8\^2\)/ }] },
  // ----- flip it -----
  { find: 'cos(50deg)cos(10deg)-sin(50deg)sin(10deg)', answer: cleanStr(C(50) * C(10) - S(50) * S(10)), slips: [{ value: String(t3(C(40))), says: /That is cos\(40deg\).*cos\(A\+B\).*50deg\+10deg/ }] },
  { find: 'sin(80deg)cos(20deg)-cos(80deg)sin(20deg)', answer: String(S(80) * C(20) - C(80) * S(20)), slips: [{ value: String(t3(S(100))), says: /That is sin\(100deg\).*sin\(A-B\).*80deg-20deg/ }, { value: '0.866', says: /decimal value/ }] },
  { find: 'frac(tan(50deg)-tan(20deg), 1+tan(50deg)tan(20deg))', answer: String((T(50) - T(20)) / (1 + T(50) * T(20))), slips: [{ value: String(t3(T(70))), says: /That is tan\(70deg\).*tan\(A-B\).*50deg-20deg/ }] },
  // ----- mixed review -----
  { find: 'Given that tan(A)=4, find cos(2A)', answer: String(2 / (1 + 4 ** 2) - 1), slips: [{ value: String(1 / (1 + 4 ** 2)), says: /That is cos\^2\(A\)/ }, { value: String(1 - 2 / (1 + 4 ** 2)), says: /size but not the sign.*negative/ }] },
  { find: 'Solve sin(2x)=tan(x) for', answer: listX((x) => (Math.abs(C(x)) < 1e-6 ? NaN : S(2 * x) - T(x)), 0, 180), slips: [{ value: '45 or 135', says: /divided by sin\(x\).*sin\(x\)=0.*0deg.*180deg/ }] },
  { find: 'tan(theta)=frac(1, 2), find tan(theta+45deg)', answer: String((0.5 + 1) / (1 - 0.5)), slips: [{ value: String((0.5 + 1) / (1 + 0.5)), says: /plus in the denominator.*1-tan\(A\) tan\(B\)/ }] },
  { find: 'cos(2 sin^(-1)(frac(8, 17)))', answer: String(C(2 * asinD(8 / 17))), slips: [{ value: String(C(asinD(8 / 17))), says: /That is cos\(alpha\).*double-angle/ }] },
  // ----- exam style -----
  { find: 'has gradient 3 and the line L_2 has gradient frac(1, 2)', answer: cleanStr(atanD(3) - atanD(1 / 2)), slips: [{ value: cleanStr(T(atanD(3) - atanD(1 / 2))), says: /That is tan\(A-B\).*inverse tangent/ }, { value: String(r1(atanD(3))), says: /angle that L_1 makes/ }, { value: String(r1(atanD(1 / 2))), says: /angle that L_2 makes/ }] },
  { find: 'Given that cos(x)=frac(1, 3), find the exact value of cos(3x)', answer: String(C(3 * acosD(1 / 3))), slips: [{ value: String((2 * (1 / 3) ** 2 - 1) * (1 / 3)), says: /found only cos\(2x\) cos\(x\).*-sin\(2x\) sin\(x\)/ }, { value: String(23 / 27), says: /size but not the sign.*cos\(2x\) cos\(x\).*negative.*subtracts/ }] },
  { find: 'Write 40 sin(theta)+9 cos(theta) in the form R sin(theta+alpha)', answer: `${Math.hypot(40, 9)},${r1(atanD(9 / 40))}`, ordered: true, slips: [{ value: `${Math.hypot(40, 9)},${r1(atanD(40 / 9))}`, says: /tan\(alpha\) upside down.*9.*numerator/ }, { value: `${40 + 9},${r1(atanD(9 / 40))}`, says: /added the two numbers for R/ }] },
  { find: 'Hence solve 40 sin(theta)+9 cos(theta)=9', answer: list1((x) => 40 * S(x) + 9 * C(x) - 9, 0, 360), slips: [{ value: '154.6', says: /one solution.*two more/ }, { value: '0 or 154.6', says: /missed a solution.*360deg/ }] },
  { find: 'Find the exact greatest value of frac(1, 60+40 sin(theta)+9 cos(theta))', answer: String(1 / (60 + trough((x) => 40 * S(x) + 9 * C(x), 0, 360).value)), slips: [{ value: String(1 / (60 + 41)), says: /greatest value of the denominator.*least/ }, { value: String(t3(1 / 19)), says: /decimal value.*fraction/ }] },
  { find: 'Write 1+cos(2x) in terms of cos(x) only', target: (x) => 1 + C(2 * x), at: AT, slips: [{ value: 'cos^2x', fn: (x) => C(x) ** 2, says: /half of the answer.*2 in front/ }, { value: '2cos^2x-1', fn: (x) => 2 * C(x) ** 2 - 1, says: /That is cos\(2x\)/ }] },
  { find: 'Hence find the exact value of frac(sin(30deg), 1+cos(30deg))', answer: String(S(30) / (1 + C(30))), slips: [{ value: '0.268', says: /decimal value/ }, { value: String((1 + C(30)) / S(30)), says: /turned upside down.*less than 1/ }] },
  { find: 'Find the greatest depth of the water', answer: cleanStr(Math.round(peak((t) => 9 + 5 * S(30 * t) + 12 * C(30 * t), 0, 12).value * 1e6) / 1e6), slips: [{ value: '26', says: /added all three numbers.*sqrt\(5\^2\+12\^2\)/ }, { value: '13', says: /amplitude R.*the 9/ }] },
  { find: 'Find the first time after midnight', answer: String(Math.round(peak((t) => 9 + 5 * S(30 * t) + 12 * C(30 * t), 0, 12).at * 100) / 100), slips: [{ value: String(Math.round(((90 - atanD(5 / 12)) / 30) * 100) / 100), says: /You used tan\(alpha\)=frac\(5, 12\).*12/ }] },
  { find: 'Solve 4 cos(2x)+2 cos(x)+1=0', answer: list1((x) => 4 * C(2 * x) + 2 * C(x) + 1, 0, 360), slips: [{ value: '60 or 300', says: /only cos\(x\)=frac\(1, 2\).*cos\(x\)=-frac\(3, 4\)/ }, { value: '138.6 or 221.4', says: /only cos\(x\)=-frac\(3, 4\).*cos\(x\)=frac\(1, 2\)/ }] },
  { find: 'Find the exact value of sin(2 cos^(-1)(frac(1, 3)))', answer: String(S(2 * acosD(1 / 3))), slips: [{ value: String(S(acosD(1 / 3))), says: /That is sin\(alpha\).*double-angle/ }, { value: '0.629', says: /decimal value/ }] },
];

test('every typed key is recomputed, and every wrong-answer value is tied to the slip its message names', async () => {
  const { matches } = await import('../public/js/book-answer.mjs');
  const qs = questions();
  const problems: string[] = [];
  const checked = new Set<Question>();
  for (const c of CHECKS) {
    const found = qs.filter((q) => (c.find.startsWith('^') ? q.plain.startsWith(c.find.slice(1)) : q.plain.includes(c.find)));
    if (found.length !== 1) { problems.push(`"${c.find}" matches ${found.length} questions`); continue; }
    const q = found[0];
    checked.add(q);
    if (c.target) {
      // an algebra key: its value at several x is the recomputed target
      for (const k of q.answers) for (const x of c.at!) if (!close(evalTrig(k, x), c.target(x), 1e-9)) problems.push(`${c.find}: key "${k}" at x=${x} is ${evalTrig(k, x)}, not ${c.target(x)}`);
      for (const s of c.slips ?? []) {
        const li = q.wrongs.find((w) => w.values.some((v) => v === s.value));
        if (!li) { problems.push(`${c.find}: no wrong-answer entry lists "${s.value}"`); continue; }
        li.claimed = true;
        if (!s.says.test(plain(li.text))) problems.push(`${c.find}: the message for "${s.value}" does not name the slip ${s.says}: ${plain(li.text).slice(0, 110)}`);
        for (const v of li.values) {
          if (!c.at!.every((x) => close(evalTrig(v, x), s.fn!(x), 1e-9))) problems.push(`${c.find}: "${v}" is not the slip value ${s.value}`);
          if (c.at!.every((x) => close(evalTrig(v, x), c.target!(x), 1e-9))) problems.push(`${c.find}: the slip "${v}" is also right`);
          if (matches(v, q.answers, q.mode)) problems.push(`${c.find}: the slip "${v}" is accepted as a right answer`);
        }
      }
      for (const w of q.wrongs) if (!w.claimed) problems.push(`${c.find}: wrong-answer entry "${w.values.join(' | ')}" has no recomputed slip`);
      continue;
    }
    if (q.mode !== 'exact' && !matches(c.answer!, q.answers, q.mode)) problems.push(`${c.find}: the key does not accept the recomputed answer "${c.answer}" (keys: ${q.answers.join(' | ')})`);
    for (const k of q.answers) if (!sameValue(k, c.answer!, 1e-9, c.ordered)) problems.push(`${c.find}: key "${k}" is not the recomputed answer "${c.answer}"`);
    for (const s of c.slips ?? []) {
      const li = q.wrongs.find((w) => w.values.some((v) => { try { return sameValue(v, s.value, 0.01, c.ordered); } catch { return false; } }));
      if (!li) { problems.push(`${c.find}: no wrong-answer entry accepts the slip value "${s.value}" (entries: ${q.wrongs.map((w) => w.values.join(' | ')).join(' / ')})`); continue; }
      li.claimed = true;
      if (!s.says.test(plain(li.text))) problems.push(`${c.find}: the message for "${s.value}" does not name the slip ${s.says}: ${plain(li.text).slice(0, 110)}`);
      if (matches(s.value, q.answers, q.mode)) problems.push(`${c.find}: the slip value "${s.value}" is also a right answer`);
      for (const v of li.values) {
        if (!sameValue(v, s.value, 0.01, c.ordered)) problems.push(`${c.find}: "${v}" is listed with the slip but is not the slip value "${s.value}"`);
        if (matches(v, q.answers, q.mode)) problems.push(`${c.find}: the listed slip "${v}" is accepted as a right answer`);
        if (!matches(v, li.values, q.mode)) problems.push(`${c.find}: "${v}" does not match its own entry`);
      }
    }
    for (const w of q.wrongs) if (!w.claimed) problems.push(`${c.find}: wrong-answer entry "${w.values.join(' | ')}" has no recomputed slip`);
  }
  // the two "Push it!" questions are recomputed in their own test at the end of this file
  const typed = qs.filter((q) => q.answers.length > 0 && !isPushIt(q.block));
  for (const q of typed) if (!checked.has(q)) problems.push(`no recomputed key for: ${q.plain.slice(0, 70)}`);
  expect(CHECKS.length).toBe(typed.length);
  expect(problems).toEqual([]);
});

test('no hint gives the answer, and a "Type it like" example is never the key', async () => {
  const { matches } = await import('../public/js/book-answer.mjs');
  const problems: string[] = [];
  for (const q of questions()) {
    if (q.answers.length === 0) continue;
    // a hint that names a key number as a whole word gives the answer away (small whole numbers are too common in the working to test)
    const keyNumbers = new Set(q.answers.flatMap((a) => { try { return valuesOf(a); } catch { return []; } }).filter((v) => !Number.isInteger(v) || Math.abs(v) >= 10).map((v) => String(v)));
    for (const h of q.hints) {
      for (const n of keyNumbers) if (new RegExp(`(^|[^\\d.])${n.replace('.', '\\.').replace('-', '-?')}($|[^\\d.])`).test(h)) problems.push(`a hint of "${q.plain.slice(0, 50)}" names the key value ${n}: ${h}`);
      // a hint never writes the key out as a typed answer either
      for (const a of q.answers) if (a.length > 3 && h.includes(a)) problems.push(`a hint of "${q.plain.slice(0, 50)}" contains the key "${a}"`);
    }
    const m = /(?:Type|type) (?:it|them|your answers?|only) like (.*?)\.?$/.exec(q.plain);
    if (m && matches(m[1], q.answers, q.mode)) problems.push(`"${m[1]}" is the key of: ${q.plain.slice(0, 60)}`);
  }
  expect(problems).toEqual([]);
});

// ---------- multiple-choice keys, decided from the maths ----------
const options = (find: string) => {
  const q = questions().find((x) => x.plain.includes(find));
  expect(q, find).toBeTruthy();
  return [...(q as Question).block.matchAll(/<li( data-correct| data-why="([^"]*)")?>([\s\S]*?)<\/li>/g)].filter((m) => m[1]).map((m) => ({ correct: m[1] === ' data-correct', why: decode(m[2] ?? ''), text: plain(m[3]) }));
};
const correctText = (find: string) => options(find).find((o) => o.correct)?.text;
const whyOf = (find: string, startsWith: string) => options(find).find((o) => o.text.startsWith(startsWith))?.why ?? '';
const ABS = [[20, 35], [75, 30], [120, 47], [200, 33], [310, 100], [-40, 65], [88, 12]];

test('multiple-choice keys: each correct option is the one the maths gives, and each reason quotes right numbers', () => {
  // sin(A - B) = sinA cosB - cosA sinB; the + version is sin(A + B); sin(A) - sin(B) fails at 90 and 30 (0.87 against 0.5)
  for (const [a, b] of ABS) {
    expect(S(a - b)).toBeCloseTo(S(a) * C(b) - C(a) * S(b), 12);
    expect(close(S(a - b), S(a) * C(b) + C(a) * S(b), 1e-9), `${a},${b}`).toBe(false);
  }
  expect(correctText('Which of these is equal to sin(A-B)')).toBe('sin(A) cos(B) - cos(A) sin(B)');
  expect(S(90 - 30)).toBeCloseTo(0.866, 3);
  expect(S(90) - S(30)).toBeCloseTo(0.5, 12);
  expect(whyOf('Which of these is equal to sin(A-B)', 'sin(A) cos(B) +')).toContain('This is sin(A + B)');
  expect(whyOf('Which of these is equal to sin(A-B)', 'sin(A) - sin(B)')).toContain(`Then sin(A - B) = sin(60${DEG}) = 0.87, but sin(A) - sin(B) = 1 - 0.5 = 0.5`);
  // the distance formula: PQ^2 = 2 - 2(cosA cosB + sinA sinB); cos^2(A) + cos^2(B) is not 1 in general
  for (const [a, b] of ABS) {
    const pq2 = (C(a) - C(b)) ** 2 + (S(a) - S(b)) ** 2;
    expect(pq2).toBeCloseTo(2 - 2 * (C(a) * C(b) + S(a) * S(b)), 12);
    expect(C(a) ** 2 + S(a) ** 2 + C(b) ** 2 + S(b) ** 2).toBeCloseTo(2, 12);
  }
  expect(close(C(20) ** 2 + C(35) ** 2, 1)).toBe(false);
  expect(correctText('why does PQ^2=')).toBe('cos&sup2;(A) + sin&sup2;(A) = 1 and cos&sup2;(B) + sin&sup2;(B) = 1, and the middle terms combine'.replace(/&sup2;/g, '^2'));
  // dividing the bottom by cosA cosB gives 1 - tanA tanB; the other two are different numbers
  for (const [a, b] of ABS.filter(([a2, b2]) => Math.abs(C(a2) * C(b2)) > 1e-6)) {
    expect((C(a) * C(b) - S(a) * S(b)) / (C(a) * C(b))).toBeCloseTo(1 - T(a) * T(b), 9);
    expect(close(1 - T(a) * T(b), 1 + T(a) * T(b), 1e-6)).toBe(false);
    expect(close(1 - T(a) * T(b), 1 - T(a) / T(b), 1e-6)).toBe(false);
  }
  expect(correctText('What does the denominator')).toBe('1 - tan(A) tan(B)');
  // cos(2A) = 1 - 2 sin^2(A); 2 sin^2(A) - 1 is -1 at A = 0; 2 cos(A) - 1 is 0 at A = 60 but cos(120) = -0.5
  for (const a of ANGLES) { expect(C(2 * a)).toBeCloseTo(1 - 2 * S(a) ** 2, 12); }
  expect(2 * S(0) ** 2 - 1).toBe(-1);
  expect(C(0)).toBe(1);
  expect(2 * C(60) - 1).toBeCloseTo(0, 12);
  expect(C(120)).toBeCloseTo(-0.5, 12);
  expect(correctText('Which of these is a correct expression for cos(2A)')).toBe('1 - 2 sin^2(A)');
  // sin2x/(1+cos2x) = tan(x) where cos(x) is not 0; at 45 it is 1 and sin(45) = 0.71; at 30 it is 0.58 and cot(30) = 1.73
  for (const a of ANGLES.filter((v) => Math.abs(C(v)) > 1e-6 && Math.abs(1 + C(2 * v)) > 1e-6)) expect(S(2 * a) / (1 + C(2 * a))).toBeCloseTo(T(a), 8);
  expect(S(90) / (1 + C(90))).toBeCloseTo(1, 12);
  expect(S(45)).toBeCloseTo(0.71, 2);
  expect(S(60) / (1 + C(60))).toBeCloseTo(0.58, 2);
  expect(COT(30)).toBeCloseTo(1.73, 2);
  expect(correctText('which is equal to frac(sin(2x), 1+cos(2x))')).toBe('tan(x)');
  // safe first step: factorising keeps all five solutions; dividing by sin(x) leaves only two
  expect(solsExact((x) => S(2 * x) - S(x), 0, 360)).toEqual([0, 60, 180, 300, 360]);
  expect(solsExact((x) => 2 * C(x) - 1, 0, 360)).toEqual([60, 300]);
  expect(correctText('safe first step for solving sin(2x)=sin(x)')).toBe('Write 2 sin(x) cos(x) - sin(x) = 0 and factorise');
  // sin^-1(sin(2x)) is 2x only when 2x is inside -90..90
  const insideRange = WIDE.filter((v) => close(asinD(S(2 * v)), 2 * v, 1e-9));
  expect(Math.max(...insideRange.map((v) => 2 * v))).toBeCloseTo(90, 9);
  expect(Math.min(...insideRange.map((v) => 2 * v))).toBeCloseTo(-90, 9);
  expect(insideRange.length).toBeLessThan(WIDE.length / 3);
  // R sin(theta + alpha) = R cos(alpha) sin(theta) + R sin(alpha) cos(theta); the minus version is R sin(theta - alpha); the cos-cos version is R cos(theta - alpha)
  for (const th of ANGLES) for (const al of [20, 53.13, 77]) {
    expect(S(th + al)).toBeCloseTo(C(al) * S(th) + S(al) * C(th), 12);
    expect(close(S(th + al), C(al) * S(th) - S(al) * C(th), 1e-6)).toBe(false);
    expect(C(th - al)).toBeCloseTo(C(al) * C(th) + S(al) * S(th), 12);
  }
  expect(correctText('Which of these is R sin(theta+alpha) written out')).toBe(`R cos(${ALPHA}) sin(${THETA}) + R sin(${ALPHA}) cos(${THETA})`);
  // sin(x) + cos(x) = 1.5 has no solution (greatest value root 2 = 1.41); the other two have
  expect(Math.SQRT2).toBeLessThan(1.5);
  expect(sols((x) => S(x) + C(x) - 1.5, 0, 360)).toEqual([]);
  expect(solsExact((x) => S(x) + C(x) - 1, 0, 360)).toEqual([0, 90, 360]);
  expect(solsExact((x) => S(2 * x) + 1, 0, 360)).toEqual([135, 315]);
  expect(correctText('Which of these equations has no solutions')).toBe('sin(x) + cos(x) = 1.5');
  // Ana: sin(60) + sin(30) = (root 3 + 1)/2 = 1.37 > 1, and sin(90) = 1
  expect((SQ3 + 1) / 2).toBeCloseTo(S(60) + S(30), 12);
  expect(t3((SQ3 + 1) / 2)).toBe(1.366);
  expect(S(90)).toBe(1);
  expect(correctText('Ana says')).toBe(`sin(A + B) is not sin(A) + sin(B): the answer is more than 1, but sin(90${DEG}) = 1`);
  // Ben: cos(75) = (root 6 - root 2)/4 = 0.259; his value 0.966 is sin(75)
  expect((SQ6 - SQ2) / 4).toBeCloseTo(C(75), 12);
  expect(t3(C(75))).toBe(0.259);
  expect(t3(S(75))).toBe(0.966);
  expect(correctText('Ben says')).toBe(`cos(A + B) has a minus between the products, so the value is (${ROOTSIGN}6 - ${ROOTSIGN}2)/4`);
  // Cam: sin(80) = 0.985, but 2 sin(40) = 1.29 (more than 1)
  expect(t3(S(80))).toBe(0.985);
  expect(Math.round(2 * S(40) * 100) / 100).toBe(1.29);
  expect(S(80)).toBeCloseTo(2 * S(40) * C(40), 12);
  expect(correctText('Cam says')).toBe(`sin(2A) = 2 sin(A) cos(A). Also 2 sin(40${DEG}) = 1.29, which is more than 1`);
  // Dee: dividing by sin(x) loses 0, 180, 360
  expect(correctText('Dee says')).toBe(`Dividing by sin(x) lost the solutions where sin(x) = 0: x = 0${DEG}, 180${DEG} and 360${DEG}`);
  expect(sols(S, 0, 360).map((v) => Math.round(v))).toEqual([0, 180, 360]);
  expect(whyOf('Dee says', 'cos(x) = 1/2')).toContain('60 degrees and 300 degrees');
  // Eli: R sin(theta + alpha) with R cos(alpha) = 3 and R sin(alpha) = 4 gives tan(alpha) = 4/3, alpha = 53.1; his 5 sin(theta + 36.9) is 4 sin + 3 cos
  expect(r1(atanD(4 / 3))).toBe(53.1);
  expect(r1(atanD(3 / 4))).toBe(36.9);
  for (const th of ANGLES) expect(5 * S(th + atanD(3 / 4))).toBeCloseTo(4 * S(th) + 3 * C(th), 9);
  for (const th of ANGLES) expect(5 * S(th + atanD(4 / 3))).toBeCloseTo(3 * S(th) + 4 * C(th), 9);
  expect(correctText('Eli says')).toBe(`R sin(${ALPHA}) is the number in front of cos(${THETA}), which is 4, so tan(${ALPHA}) = 4/3 and ${ALPHA} = 53.1${DEG}`);
});

test('the blanks in every "Now you finish it" are recomputed', () => {
  const blanks = [...SOURCE.matchAll(/class="blank" data-answers="([^"]*)"/g)].map((m) => decode(m[1]).split(';'));
  // the surd blanks, written in every accepted way, all have the value of the exact answer
  const expected: (number | ((x: number) => number))[] = [
    // 1. cos(75) = cos45 cos30 - sin45 sin30
    C(45) * C(30), S(45) * S(30), C(75),
    // 2. the chord between the points at 130 and 40: the angle between them, its cosine, and PQ^2
    130 - 40, C(130 - 40), 2 - 2 * C(130 - 40),
    // 3. cos(2A) = 1 - 2 sin^2(A) with sin(A) = 1/3
    (1 / 3) ** 2, 1 - 2 * (1 / 3) ** 2,
    // 4. 1 + tan^2(x) = sec^2(x); 2 tan(x) cos^2(x) = 2 sin(x) cos(x); sin(2x)
    (x) => 1 + T(x) ** 2, (x) => 2 * T(x) * C(x) ** 2, (x) => 2 * x,
    // 5. sin(2x) - 3 sin(x) = sin(x) (2 cos(x) - 3); the cosine is never more than 1; the first positive root of sin(x) is 180
    (x) => 2 * C(x) - 3, Math.max(...WIDE.map(C)), solsExact(S, 1, 359)[0],
    // 6. 7 cos + 24 sin: R, tan(alpha), alpha
    Math.hypot(7, 24), 24 / 7, r1(atanD(24 / 7)),
    // 7. 13 cos(x - 67.4) = 6.5: the cosine, the second angle, the second solution
    6.5 / 13, -acosD(6.5 / 13), r1(atanD(12 / 5) - acosD(0.5)),
  ];
  expect(blanks.length).toBe(expected.length);
  const forms: Record<number, 'trig' | 'angle'> = { 8: 'trig', 9: 'trig', 10: 'angle', 11: 'trig' };
  blanks.forEach((keys, i) => {
    const want = expected[i];
    for (const k of keys) {
      if (typeof want === 'function') {
        for (const x of AT) {
          if (forms[i] === 'angle') expect(S(evalTrigNum(k, x)), `blank ${i} "${k}" at ${x}`).toBeCloseTo(S(2 * x), 9);
          else expect(evalTrig(k, x), `blank ${i} "${k}" at ${x}`).toBeCloseTo(want(x), 9);
        }
      } else {
        expect(evalNum(k), `blank ${i} "${k}"`).toBeCloseTo(want, 6);
      }
    }
  });
  // the data behind the blanks
  expect(solsExact(S, 1, 359)).toEqual([180]);
  expect(C(90)).toBeCloseTo(0, 12);
  expect(Math.sqrt(2 - 2 * C(90))).toBeCloseTo(SQ2, 12);
  expect(r1(67.38 - 60)).toBe(7.4);
  expect(solsExact((x) => C(x - 67.4) - 0.5, 0, 360)).toEqual([7.4, 127.4]); // with 67.4 as given, the roots are 7.4 and 127.4
  expect(sols((x) => C(x - atanD(12 / 5)) - 0.5, 0, 360).map(r1)).toEqual([7.4, 127.4]);
});
/** The value of a typed expression in x such as 2x. */
function evalTrigNum(expr: string, x: number): number {
  const s = expr.replace(/\s+/g, '').replace(/(\d)x/g, '$1*x');
  if (!/^[\dx.+\-*/()]*$/.test(s)) throw new Error(`cannot read "${expr}"`);
  return Function('x', `"use strict"; return (${s})`)(x) as number;
}

test('no blank in a "Now you finish it" is printed in its own step or the step after it', () => {
  const problems: string[] = [];
  for (const box of SOURCE.split('<div class="worked faded">').slice(1)) {
    const body = box.split('</details>')[0];
    const steps = [...(/<ol class="steps">([\s\S]*?)<\/ol>/.exec(body)?.[1] ?? '').matchAll(/<li>([\s\S]*?)<\/li>/g)].map((m) => m[1]);
    steps.forEach((step, i) => {
      for (const b of step.matchAll(/class="blank" data-answers="([^"]*)"/g)) {
        const token = decode(b[1]).split(';')[0];
        // only a value that could be read straight off the page is tested: a letter, a small whole number or a bare expression is too common to be a giveaway
        if (!/^-?\d+(?:\.\d+)?(?:\/\d+)?$/.test(token) || (Number.isInteger(Number(token)) && Math.abs(Number(token)) < 10)) continue;
        const bare = token.replace(/^-/, '');
        for (const j of [i, i + 1]) {
          const text = plain((steps[j] ?? '').replace(/<span class="blank"[^>]*>___<\/span>/g, ' _ '));
          const re = new RegExp(`(?<![\\d.])${token.startsWith('-') ? '-\\s?' : ''}${bare.replace(/[./]/g, '\\$&')}(?![\\d])`);
          if (re.test(text)) problems.push(`the blank ${token} is printed in step ${j + 1}: ${text.slice(0, 90)}`);
        }
      }
    });
  }
  expect(problems).toEqual([]);
  // the surd blanks of the cos(75) box: the products and the answer are not in the steps
  const box = SOURCE.split('<div class="worked faded">')[1].split('</details>')[0];
  const stepsText = /<ol class="steps">([\s\S]*?)<\/ol>/.exec(box)![1].replace(/<span class="blank"[^>]*>___<\/span>/g, ' _ ');
  expect(stepsText).not.toMatch(/frac\(sqrt\(6\), 4\)|frac\(sqrt\(2\), 4\)|sqrt\(6\)-sqrt\(2\)/);
});

// ---------- the rules the lessons state, checked against a brute-force scan, with the condition each needs ----------
const GRID = Array.from({ length: 73 }, (_, i) => -360 + i * 10 + (i % 2) * 3); // -360 ... 360, in steps of about 10, with odd offsets
const exists = (d: number) => Math.abs(C(d)) > 1e-6; // tan(d) exists

test('lesson 1: the six addition formulae hold, the tangent ones where the page says, and the worked values are right', () => {
  let tangentPairs = 0;
  const bad: string[] = [];
  const eq = (label: string, x: number, y: number) => { if (!close(x, y, 1e-6)) bad.push(`${label}: ${x} is not ${y}`); };
  for (const a of GRID) for (const b of GRID) {
    eq(`sin(${a}+${b})`, S(a + b), S(a) * C(b) + C(a) * S(b));
    eq(`sin(${a}-${b})`, S(a - b), S(a) * C(b) - C(a) * S(b));
    eq(`cos(${a}+${b})`, C(a + b), C(a) * C(b) - S(a) * S(b));
    eq(`cos(${a}-${b})`, C(a - b), C(a) * C(b) + S(a) * S(b));
    // tan(A + B): true when tan(A), tan(B) and tan(A + B) all exist (then the bottom is never 0)
    if (exists(a) && exists(b) && exists(a + b)) {
      tangentPairs += 1;
      if (Math.abs(1 - T(a) * T(b)) < 1e-6) bad.push(`denominator of tan(${a}+${b}) is 0`);
      eq(`tan(${a}+${b})`, T(a + b), (T(a) + T(b)) / (1 - T(a) * T(b)));
    }
    if (exists(a) && exists(b) && exists(a - b)) {
      if (Math.abs(1 + T(a) * T(b)) < 1e-6) bad.push(`denominator of tan(${a}-${b}) is 0`);
      eq(`tan(${a}-${b})`, T(a - b), (T(a) - T(b)) / (1 + T(a) * T(b)));
    }
  }
  expect(bad.slice(0, 5)).toEqual([]);
  expect(tangentPairs).toBeGreaterThan(2000);
  // when A + B is 90 + 180n the tangent of the sum does not exist, and the bottom of the formula is 0: this is why the page needs the condition
  expect(exists(45) && exists(45) && !exists(90)).toBe(true);
  expect(1 - T(45) * T(45)).toBeCloseTo(0, 9);
  // the sign pattern the page states: sine keeps the sign, cosine reverses it, tangent keeps it on the top and reverses it on the bottom
  expect(S(75)).toBeCloseTo(S(45) * C(30) + C(45) * S(30), 12);
  expect(close(C(75), C(45) * C(30) + S(45) * S(30), 1e-6)).toBe(false);
  // the opening test: sin(30 + 30) is not sin(30) + sin(30)
  expect(t3(S(60))).toBe(0.866);
  expect(S(30) + S(30)).toBeCloseTo(1, 12);
  // exact values
  expect(S(75)).toBeCloseTo((SQ6 + SQ2) / 4, 12);
  expect(t3(S(75))).toBe(0.966);
  expect(C(75)).toBeCloseTo((SQ6 - SQ2) / 4, 12);
  expect(t3(C(75))).toBe(0.259);
  expect(T(15)).toBeCloseTo(2 - SQ3, 12);
  expect(t3(T(15))).toBe(0.268);
  expect(T(75)).toBeCloseTo(2 + SQ3, 12);
  expect(S(15)).toBeCloseTo((SQ6 - SQ2) / 4, 12);
  expect(C(105)).toBeCloseTo((SQ2 - SQ6) / 4, 12);
  expect(C(105)).toBeLessThan(0);
  expect((SQ3 - 1) ** 2).toBeCloseTo(4 - 2 * SQ3, 12);
  expect(((SQ3 - 1) ** 2) / 2).toBeCloseTo(2 - SQ3, 12);
  expect(((SQ3 + 1) ** 2) / 2).toBeCloseTo(2 + SQ3, 12);
  expect(1 / SQ3).toBeCloseTo(T(30), 12);
  expect((1 - 1 / SQ3) / (1 + 1 / SQ3)).toBeCloseTo((SQ3 - 1) / (SQ3 + 1), 12);
  // the worked example with triangles: sin(A) = 3/5 and cos(B) = 5/13, both acute
  const A = asinD(3 / 5);
  const B = acosD(5 / 13);
  expect(C(A)).toBeCloseTo(4 / 5, 12);
  expect(S(B)).toBeCloseTo(12 / 13, 12);
  expect(S(A + B)).toBeCloseTo(63 / 65, 12);
  expect(3 / 5 * 5 / 13 + 4 / 5 * 12 / 13).toBeCloseTo(63 / 65, 12);
  expect(15 / 65 + 48 / 65).toBeCloseTo(63 / 65, 12);
  expect([r1(A), r1(B), r1(A + B)]).toEqual([36.9, 67.4, 104.3]);
  expect(t3(S(104.3))).toBe(0.969);
  expect(t3(63 / 65)).toBe(0.969);
  // the cos(A + B) check question: sin(A) = 4/5, cos(B) = 5/13
  expect(C(asinD(4 / 5) + acosD(5 / 13))).toBeCloseTo(-33 / 65, 12);
  // tan(A) = 1/2, tan(B) = 1/3 gives A + B = 45
  expect(atanD(1 / 2) + atanD(1 / 3)).toBeCloseTo(45, 9);
  const text = plain(SOURCE);
  expect(text).toContain('The four sine and cosine formulae are true for all angles A and B. The two tangent formulae are true when tan(A), tan(B) and the tangent of the combined angle all exist. That means none of A, B, A+B (or A-B) is 90deg+180deg*n, where n is a whole number.');
  expect(text).toContain('In the sine formulae the sign in the middle matches the sign in the bracket. In the cosine formulae it is the opposite sign. In the tangent formulae the numerator matches the bracket and the denominator is the opposite.');
});

test('lesson 2: every step of the proof is right, and the other five formulae follow from the first', () => {
  for (const a of GRID.filter((_, i) => i % 2 === 0)) for (const b of GRID.filter((_, i) => i % 5 === 0)) {
    // step 2: PQ^2 from the distance formula
    const pq2 = (C(a) - C(b)) ** 2 + (S(a) - S(b)) ** 2;
    expect(pq2).toBeCloseTo(2 - 2 * (C(a) * C(b) + S(a) * S(b)), 9);
    // steps 3 and 4: turning the picture by B moves P to the point at the angle A - B and Q to (1, 0); the distance does not change
    const px = C(a) * C(-b) - S(a) * S(-b);
    const py = S(a) * C(-b) + C(a) * S(-b);
    expect(px).toBeCloseTo(C(a - b), 9);
    expect(py).toBeCloseTo(S(a - b), 9);
    expect((px - 1) ** 2 + py ** 2).toBeCloseTo(pq2, 9);
    expect((C(a - b) - 1) ** 2 + S(a - b) ** 2).toBeCloseTo(2 - 2 * C(a - b), 9);
    // the facts used to get the others
    expect(C(-b)).toBeCloseTo(C(b), 12);
    expect(S(-b)).toBeCloseTo(-S(b), 12);
    expect(C(90 - a)).toBeCloseTo(S(a), 12);
    expect(S(90 - a)).toBeCloseTo(C(a), 12);
    // cos(A + B) from cos(A - (-B)); sin(A + B) = cos((90 - A) - B)
    expect(C(a + b)).toBeCloseTo(C(a) * C(-b) + S(a) * S(-b), 9);
    expect(S(a + b)).toBeCloseTo(C(90 - a - b), 9);
    expect(C(90 - a - b)).toBeCloseTo(C(90 - a) * C(b) + S(90 - a) * S(b), 9);
    // sin(A - B) from sin(A + (-B))
    expect(S(a - b)).toBeCloseTo(S(a) * C(-b) + C(a) * S(-b), 9);
    // tan: dividing by cos(A) cos(B), which is not 0
    if (Math.abs(C(a) * C(b)) > 1e-6 && Math.abs(C(a + b)) > 1e-6) {
      expect((S(a + b) / (C(a) * C(b))) / (C(a + b) / (C(a) * C(b)))).toBeCloseTo((T(a) + T(b)) / (1 - T(a) * T(b)), 6);
      expect(S(a) * C(b) / (C(a) * C(b))).toBeCloseTo(T(a), 9);
      expect(C(a) * S(b) / (C(a) * C(b))).toBeCloseTo(T(b), 9);
    }
  }
  // the picture: P at 70 and Q at 20
  expect(C(70)).toBeCloseTo(0.342, 3);
  expect(S(70)).toBeCloseTo(0.94, 2);
  // the wrong formula in the worked check: at A = 90, B = 30, the left side is 1/2 and the wrong right side is -1/2
  expect(C(90 - 30)).toBeCloseTo(0.5, 12);
  expect(C(90) * C(30) - S(90) * S(30)).toBeCloseTo(-0.5, 12);
  expect(C(90) * C(30) + S(90) * S(30)).toBeCloseTo(0.5, 12);
  // the faded chord: the points at 130 and 40 are sqrt(2) apart, and OPQ is a right-angled triangle with two sides 1
  expect(Math.hypot(C(130) - C(40), S(130) - S(40))).toBeCloseTo(SQ2, 12);
  expect(Math.hypot(C(150) - C(30), S(150) - S(30))).toBeCloseTo(SQ3, 12);
  expect(2 - 2 * C(180)).toBe(4);
  const text = plain(SOURCE);
  expect(text).toContain('The picture has A and B between 0deg and 90deg, but steps 1 to 6 use only coordinates and a turn, so they work for any angles A and B.');
  expect(text).toContain('The boards ask you to understand a geometrical proof of the addition formulae. MEI exams give you the starting point of the proof.');
});

test('lesson 3: the double-angle formulae hold, with the conditions the page gives, and the worked values are right', () => {
  for (const a of GRID) {
    expect(S(2 * a)).toBeCloseTo(2 * S(a) * C(a), 12);
    expect(C(2 * a)).toBeCloseTo(C(a) ** 2 - S(a) ** 2, 12);
    expect(C(2 * a)).toBeCloseTo(2 * C(a) ** 2 - 1, 12);
    expect(C(2 * a)).toBeCloseTo(1 - 2 * S(a) ** 2, 12);
    // tan(2A) where tan(A) and tan(2A) both exist
    if (exists(a) && exists(2 * a)) {
      expect(1 - T(a) ** 2).not.toBeCloseTo(0, 6);
      expect(T(2 * a)).toBeCloseTo(2 * T(a) / (1 - T(a) ** 2), 6);
    }
  }
  // tan(A) does not exist at 90 + 180n and tan(2A) does not exist at 45 + 90n
  for (const n of [-3, -2, -1, 0, 1, 2, 3]) {
    expect(Math.abs(C(90 + 180 * n))).toBeLessThan(1e-12);
    expect(Math.abs(C(2 * (45 + 90 * n)))).toBeLessThan(1e-12);
  }
  expect(1 - T(45) ** 2).toBeCloseTo(0, 9);
  // sin(2A) is not 2 sin(A) and cos(2A) is not 2 cos(A): counterexamples
  expect(close(S(80), 2 * S(40), 1e-6)).toBe(false);
  expect(close(C(120), 2 * C(60), 1e-6)).toBe(false);
  // the figure and the first worked example: cos(A) = 4/5, sin(A) = 3/5 gives 24/25, 7/25, 24/7
  const A = acosD(4 / 5);
  expect(S(A)).toBeCloseTo(3 / 5, 12);
  expect(S(2 * A)).toBeCloseTo(24 / 25, 12);
  expect(C(2 * A)).toBeCloseTo(7 / 25, 12);
  expect(T(2 * A)).toBeCloseTo(24 / 7, 12);
  expect(2 * 3 / 5 * 4 / 5).toBeCloseTo(24 / 25, 12);
  expect(2 * 16 / 25 - 1).toBeCloseTo(7 / 25, 12);
  expect(5 * C(2 * A)).toBeCloseTo(1.4, 12);
  expect(5 * S(2 * A)).toBeCloseTo(4.8, 12);
  // the second worked example
  expect(2 * S(15) * C(15)).toBeCloseTo(0.5, 12);
  expect(C(22.5) ** 2 - S(22.5) ** 2).toBeCloseTo(SQ2 / 2, 12);
  // the obtuse example: sin(A) = 5/13, A obtuse
  const O = 180 - asinD(5 / 13);
  expect(O).toBeGreaterThan(90);
  expect(C(O)).toBeCloseTo(-12 / 13, 12);
  expect(S(2 * O)).toBeCloseTo(-120 / 169, 12);
  expect(C(2 * O)).toBeCloseTo(119 / 169, 12);
  expect(S(2 * O)).toBeLessThan(0);
  expect(2 * 5 / 13 * (-12 / 13)).toBeCloseTo(-120 / 169, 12);
  expect(1 - 2 * 25 / 169).toBeCloseTo(119 / 169, 12);
  // the faded example: sin(A) = 1/3 gives cos(2A) = 7/9 whichever quadrant A is in
  for (const a of [asinD(1 / 3), 180 - asinD(1 / 3)]) expect(C(2 * a)).toBeCloseTo(7 / 9, 12);
  const text = plain(SOURCE);
  expect(text).toContain('tan(2A)=frac(2 tan(A), 1-tan^2(A)), true when tan(A) and tan(2A) both exist. That means A is not 90deg+180deg*n and not 45deg+90deg*n, where n is a whole number.');
  expect(text).toContain('The sine and the three forms of the cosine are true for all angles A.');
});

test('lesson 4: the identities hold where the page says, and the proofs and worked values are right', () => {
  const notMultipleOf90 = GRID.filter((a) => Math.abs(S(2 * a)) > 1e-6);
  expect(notMultipleOf90.length).toBeGreaterThan(50);
  for (const x of GRID) {
    expect(1 + C(2 * x)).toBeCloseTo(2 * C(x) ** 2, 12);
    expect(1 - C(2 * x)).toBeCloseTo(2 * S(x) ** 2, 12);
    expect(S(3 * x)).toBeCloseTo(3 * S(x) - 4 * S(x) ** 3, 9);
    expect(S(3 * x)).toBeCloseTo(S(2 * x) * C(x) + C(2 * x) * S(x), 9);
    expect(S(2 * x) * C(x) + C(2 * x) * S(x)).toBeCloseTo(2 * S(x) * C(x) ** 2 + (1 - 2 * S(x) ** 2) * S(x), 9);
  }
  for (const x of notMultipleOf90) {
    // (1 - cos(2x))/sin(2x) = tan(x), where sin(2x) is not 0
    expect((1 - C(2 * x)) / S(2 * x)).toBeCloseTo(T(x), 6);
    // tan(x) + cot(x) = 2 cosec(2x), where both sides exist
    expect(T(x) + COT(x)).toBeCloseTo(2 * CSC(2 * x), 6);
    expect(S(x) ** 2 + C(x) ** 2).toBeCloseTo(1, 12);
    // 2 tan(x) / (1 + tan^2(x)) = sin(2x), where tan(x) exists
    expect(2 * T(x) / (1 + T(x) ** 2)).toBeCloseTo(S(2 * x), 9);
    expect(1 + T(x) ** 2).toBeCloseTo(SEC(x) ** 2, 6);
  }
  for (const x of GRID.filter((v) => Math.abs(C(v) - S(v)) > 1e-6)) expect(C(2 * x) / (C(x) - S(x))).toBeCloseTo(C(x) + S(x), 9);
  for (const x of GRID.filter((v) => Math.abs(S(v)) > 1e-6)) expect(S(2 * x) / S(x)).toBeCloseTo(2 * C(x), 9);
  // sin(2x) / (1 + cos(2x)) is not defined where 1 + cos(2x) = 0 (x = 90 + 180n); the identity is tan(x) elsewhere
  expect(Math.abs(1 + C(180))).toBeLessThan(1e-12);
  // tan(x) + cot(x) is not defined at multiples of 90, so the proof leaves them out
  expect(Math.abs(S(0))).toBeLessThan(1e-12);
  expect(Math.abs(C(90))).toBeLessThan(1e-12);
  // worked and check values
  expect(S(15) ** 2).toBeCloseTo((2 - SQ3) / 4, 12);
  expect(t3(S(15) ** 2)).toBe(0.067);
  expect(3 * 0.5 - 4 * 0.5 ** 3).toBeCloseTo(1, 12);
  expect(S(90)).toBe(1);
  expect(T(15) + COT(15)).toBeCloseTo(4, 12);
  expect(2 * CSC(30)).toBeCloseTo(4, 12);
  expect((2 - SQ3) + (2 + SQ3)).toBeCloseTo(4, 12);
  expect(t3(2 * CSC(15))).toBe(7.727);
  expect(2 * 0.577 / (1 + 0.333)).toBeCloseTo(S(60), 2);
  expect(t3(S(60))).toBe(0.866);
  const text = plain(SOURCE);
  expect(text).toContain('Two forms of cos(2x) give 1+cos(2x)=2 cos^2(x) and 1-cos(2x)=2 sin^2(x). Both are true for all x.');
  expect(text).toContain('When you cancel or divide, the identity holds only where the factor you cancelled is not 0. Say which values are left out.');
});

test('lesson 5: every equation has exactly the solutions the page gives, and dividing by sin(x) or cos(x) loses some', () => {
  expect(solsExact((x) => S(2 * x) - S(x), 0, 360)).toEqual([0, 60, 180, 300, 360]);
  expect(solsExact((x) => S(x), 0, 360)).toEqual([0, 180, 360]);
  expect(solsExact((x) => 2 * C(x) - 1, 0, 360)).toEqual([60, 300]);
  expect(solsExact((x) => S(2 * x) - C(x), 0, 360)).toEqual([30, 90, 150, 270]);
  expect(solsExact((x) => 2 * S(x) - 1, 0, 360)).toEqual([30, 150]);
  expect(solsExact(C, 0, 360)).toEqual([90, 270]);
  // cos(2x) + 3 sin(x) = 2 and the quadratic 2s^2 - 3s + 1 = (2s - 1)(s - 1)
  expect(solsExact((x) => C(2 * x) + 3 * S(x) - 2, 0, 360).filter((v, i, all) => i === 0 || v - all[i - 1] > 1)).toEqual([30, 90, 150]);
  for (const s of [-2, -0.5, 0, 0.5, 1, 3]) expect(2 * s * s - 3 * s + 1).toBeCloseTo((2 * s - 1) * (s - 1), 12);
  for (const x of GRID) expect(C(2 * x) + 3 * S(x) - 2).toBeCloseTo(-(2 * S(x) ** 2 - 3 * S(x) + 1), 9);
  // sin(x + 60) = cos(x): 15 and 195, and cos(x) = 0 is not a solution (so dividing by cos(x) is safe)
  expect(solsExact((x) => S(x + 60) - C(x), 0, 360)).toEqual([15, 195]);
  for (const x of [90, 270]) expect(close(S(x + 60), C(x), 1e-6)).toBe(false);
  expect(T(15)).toBeCloseTo((1 - SQ3 / 2) / (1 / 2), 12);
  // cos(x - 60) = sin(x): 75 and 255, tan(x) = 2 + sqrt 3
  expect(solsExact((x) => C(x - 60) - S(x), 0, 360)).toEqual([75, 255]);
  expect(T(75)).toBeCloseTo((1 / 2) / (1 - SQ3 / 2), 12);
  for (const x of [90, 270]) expect(close(C(x - 60), S(x), 1e-6)).toBe(false);
  // 3 + 5 cos(2x) = 1: the interval for 2x is 0 to 720 and has four solutions of cos(2x) = -0.4
  const twoX = sols((u) => C(u) + 0.4, 0, 720).map((v) => Math.round(v * 10) / 10);
  expect(twoX).toEqual([113.6, 246.4, 473.6, 606.4]);
  expect(twoX.map((v) => v / 2)).toEqual([56.8, 123.2, 236.8, 303.2]);
  // the check question 2 + 5 cos(2x) = 1 has cos(2x) = -0.2 and four solutions in 0..360
  expect(sols((u) => C(u) + 0.2, 0, 720).map((v) => Math.round(v * 10) / 10)).toEqual([101.5, 258.5, 461.5, 618.5]);
  // sin(2x) = 2 cos(x) has 2 solutions (90 is a solution of both factors, so 3 would be a double count), and dividing by cos(x) leaves 1
  expect(solsExact((x) => S(2 * x) - 2 * C(x), 0, 360)).toEqual([90, 270]);
  expect(solsExact((x) => S(x) - 1, 0, 360)).toEqual([90]);
  expect(solsExact((x) => S(2 * x) - C(x), 0, 360)).toEqual([30, 90, 150, 270]);
  expect(sols((u) => C(u) + 0.4, 0, 360).length).toBe(2);
  expect(r1(acosD(-0.4))).toBe(113.6);
  expect(r1(360 - acosD(-0.4))).toBe(246.4);
  // 4 cos(2x) + ... and the other quadratics solved in this lesson
  expect(solsExact((x) => C(2 * x) + 5 * C(x) + 3, 0, 360)).toEqual([120, 240]);
  for (const c of [-2, -0.5, 0, 1]) expect(2 * c * c + 5 * c + 2).toBeCloseTo((2 * c + 1) * (c + 2), 12);
  expect(sols((x) => C(x) + 2, 0, 360)).toEqual([]);
  // sin(2x) = 3 sin(x) has only 0, 180, 360, because cos(x) = 3/2 is impossible
  expect(solsExact((x) => S(2 * x) - 3 * S(x), 0, 360)).toEqual([0, 180, 360]);
  expect(sols((x) => C(x) - 1.5, 0, 360)).toEqual([]);
  for (const x of GRID) expect(S(2 * x) - 3 * S(x)).toBeCloseTo(S(x) * (2 * C(x) - 3), 12);
  expect(Math.max(...WIDE.map(C))).toBeLessThanOrEqual(1);
  // dividing by sin(x) leaves 2 solutions of the 5, and dividing by cos(x) leaves 2 of the 4
  expect(sols((x) => 2 * C(x) - 1, 0, 360).length).toBe(2);
  expect(sols((x) => 2 * S(x) - 1, 0, 360).length).toBe(2);
  // the interval for 2x is twice as long
  expect(sols((x) => 3 + 5 * C(2 * x) - 1, 0, 180).length).toBe(2);
  expect(sols((x) => 3 + 5 * C(2 * x) - 1, 0, 360).length).toBe(4);
  // sin(2x) = tan(x) on 0..180: 0, 45, 135, 180
  expect(solsExact((x) => (Math.abs(C(x)) < 1e-6 ? NaN : S(2 * x) - T(x)), 0, 180)).toEqual([0, 45, 135, 180]);
  const text = plain(SOURCE);
  expect(text).toContain('Move everything to one side and factorise. Do not divide by sin(x) or cos(x). A division loses the solutions where that function is 0. Divide only after you have checked that the function is not 0 at any solution.');
  expect(text).toContain('If the equation has 2x, the interval for 2x is twice as long. Find every value of 2x in that longer interval, then divide each by 2.');
});

test('lesson 6: the four R-forms are right for positive a and b, with R and alpha as the page gives them', () => {
  for (let a = 1; a <= 9; a += 1) for (let b = 1; b <= 9; b += 1) {
    const R = Math.sqrt(a * a + b * b);
    const al = atanD(b / a);
    // R cos(alpha) = a, R sin(alpha) = b, and alpha is acute
    expect(R * C(al)).toBeCloseTo(a, 9);
    expect(R * S(al)).toBeCloseTo(b, 9);
    expect(al).toBeGreaterThan(0);
    expect(al).toBeLessThan(90);
    for (const th of ANGLES) {
      expect(R * S(th + al)).toBeCloseTo(a * S(th) + b * C(th), 9);
      expect(R * S(th - al)).toBeCloseTo(a * S(th) - b * C(th), 9);
      expect(R * C(th - al)).toBeCloseTo(a * C(th) + b * S(th), 9);
      expect(R * C(th + al)).toBeCloseTo(a * C(th) - b * S(th), 9);
    }
    // R^2 = a^2 + b^2 from squaring and adding, and tan(alpha) = b/a from dividing
    expect((R * C(al)) ** 2 + (R * S(al)) ** 2).toBeCloseTo(R * R, 9);
    expect(S(al) / C(al)).toBeCloseTo(b / a, 9);
  }
  // both numbers negative: take out -1 first
  for (const th of ANGLES) expect(-3 * S(th) - 4 * C(th)).toBeCloseTo(-(5 * S(th + atanD(4 / 3))), 9);
  // the worked examples
  expect(Math.hypot(3, 4)).toBe(5);
  expect(r1(atanD(4 / 3))).toBe(53.1);
  for (const th of ANGLES) expect(3 * S(th) + 4 * C(th)).toBeCloseTo(5 * S(th + atanD(4 / 3)), 9);
  expect(Math.abs(5 * C(53.1) - 3)).toBeLessThan(0.005);
  expect(Math.abs(5 * S(53.1) - 4)).toBeLessThan(0.005);
  expect(Math.hypot(5, 12)).toBe(13);
  expect(r1(atanD(12 / 5))).toBe(67.4);
  for (const th of ANGLES) expect(5 * C(th) - 12 * S(th)).toBeCloseTo(13 * C(th + atanD(12 / 5)), 9);
  expect(Math.hypot(2, 2)).toBeCloseTo(2 * SQ2, 12);
  expect(Math.sqrt(8)).toBeCloseTo(2 * SQ2, 12);
  for (const th of ANGLES) expect(2 * S(th) - 2 * C(th)).toBeCloseTo(2 * SQ2 * S(th - 45), 9);
  expect(2 * SQ2 * S(45)).toBeCloseTo(2, 12);
  // the faded example: 7 cos + 24 sin = 25 cos(theta - 73.7), checked at 0
  expect(Math.hypot(7, 24)).toBe(25);
  expect(r1(atanD(24 / 7))).toBe(73.7);
  expect(Math.round(25 * C(73.7) * 10) / 10).toBe(7);
  // the R-form check question and its wrong slips
  expect(Math.hypot(8, 15)).toBe(17);
  expect(r1(atanD(15 / 8))).toBe(61.9);
  expect(Math.hypot(6, 8)).toBe(10);
  expect(r1(atanD(8 / 6))).toBe(53.1);
  expect(Math.hypot(3, 3)).toBeCloseTo(3 * SQ2, 12);
  expect(Math.sqrt(18)).toBeCloseTo(3 * SQ2, 12);
  // the wave is R sin(theta + alpha): moved to the left by alpha, and R tall
  const { value: top } = peak((x) => 3 * S(x) + 4 * C(x), 0, 360);
  expect(top).toBeCloseTo(5, 6);
  expect(5 * S(20 + 53.13)).toBeCloseTo(3 * S(20) + 4 * C(20), 3);
  expect(Math.round((3 * S(20) + 4 * C(20)) * 100) / 100).toBe(4.78);
  expect(t3(3 * S(20))).toBe(1.026);
  expect(t3(4 * C(20))).toBe(3.759);
  const text = plain(SOURCE);
  expect(text).toContain('In each form, R cos(alpha) is the number in front of the function the form names');
  expect(text).toContain('Then R=sqrt(a^2+b^2) and tan(alpha)=frac(b, a), with R>0 and 0deg<alpha<90deg.');
  expect(text).toContain('If both numbers in front are negative, take out a factor of -1 first: -3 sin(theta)-4 cos(theta)=-(3 sin(theta)+4 cos(theta))=-5 sin(theta+53.1deg). If only the first is negative, swap the order: -3 sin(theta)+4 cos(theta)=4 cos(theta)-3 sin(theta), which matches the form R cos(theta+alpha).');
});

test('lesson 7: the range of a wave, when an equation has solutions, and the shifted interval, found by scanning', () => {
  for (const [a, b] of [[3, 4], [12, 5], [8, 15], [1, 1], [6, 8], [5, 12]]) {
    const R = Math.hypot(a, b);
    const f = (x: number) => a * S(x) + b * C(x);
    const hi = peak(f, 0, 360);
    const lo = trough(f, 0, 360);
    // the wave takes every value from -R to R, and no other value
    expect(hi.value).toBeCloseTo(R, 5);
    expect(lo.value).toBeCloseTo(-R, 5);
    for (const x of WIDE) expect(Math.abs(f(x))).toBeLessThanOrEqual(R + 1e-9);
    // an equation f(x) = c has a solution in 0..360 exactly when |c| <= R (checked either side of R)
    for (const c of [0, 0.3 * R, 0.6 * R, R - 0.01, -(R - 0.01)]) expect(sols((x) => f(x) - c, 0, 360).length, `${a},${b} = ${c}`).toBeGreaterThan(0);
    for (const c of [R + 0.01, -(R + 0.01), R + 1]) expect(sols((x) => f(x) - c, 0, 360).length, `${a},${b} = ${c}`).toBe(0);
    // solving with the R-form: cos(x - alpha) = c/R, in the interval shifted by alpha, then add alpha
    const al = atanD(a / b); // a sin + b cos = R cos(x - beta) with R cos(beta) = b, R sin(beta) = a
    for (const c of [-0.7 * R, 0.3 * R, 0.9 * R]) {
      const base = acosD(c / R);
      const found: number[] = [];
      for (let k = -2; k <= 2; k += 1) for (const s of [1, -1]) {
        const x = s * base + al + 360 * k;
        if (x >= -1e-9 && x <= 360 + 1e-9) found.push(Math.round(x * 1e6) / 1e6);
      }
      const direct = sols((x) => f(x) - c, 0, 360).map((v) => Math.round(v * 1e3) / 1e3).sort((p, q) => p - q);
      const viaR = [...new Set(found)].sort((p, q) => p - q);
      expect(viaR.length, `${a},${b} = ${c}`).toBe(direct.length);
      viaR.forEach((v, i) => expect(Math.abs(v - direct[i])).toBeLessThan(0.01));
    }
  }
  // greatest and least of 3 sin(x) + 4 cos(x): at 36.87 and 216.87
  const wv = (x: number) => 3 * S(x) + 4 * C(x);
  expect(peak(wv, 0, 360).at).toBeCloseTo(36.87, 2);
  expect(trough(wv, 0, 360).at).toBeCloseTo(216.87, 2);
  expect(r1(90 - atanD(4 / 3))).toBe(36.9);
  expect(r1(270 - atanD(4 / 3))).toBe(216.9);
  expect(wv(0)).toBe(4);
  expect(sols(wv, 0, 360).map((v) => Math.round(v * 10) / 10)).toEqual([126.9, 306.9]);
  // 3 sin(x) + 4 cos(x) = 2: sin(x + 53.13) = 0.4 and the interval for x + 53.13
  const w = sols((x) => wv(x) - 2, 0, 360);
  expect(w.map((v) => Math.round(v * 10) / 10)).toEqual([103.3, 330.4]);
  expect(r1(asinD(0.4))).toBe(23.6);
  expect(Math.round(asinD(0.4) * 100) / 100).toBe(23.58);
  expect(Math.round((180 - asinD(0.4)) * 100) / 100).toBe(156.42);
  expect(Math.round((360 + asinD(0.4)) * 100) / 100).toBe(383.58);
  expect(Math.round(atanD(4 / 3) * 100) / 100).toBe(53.13);
  expect(Math.round((360 + atanD(4 / 3)) * 100) / 100).toBe(413.13);
  expect(asinD(0.4)).toBeLessThan(atanD(4 / 3)); // below the interval, so the calculator value is not used
  // harbour: H = 8 + 3 sin(30t) + 4 cos(30t), greatest 13 at t = 1.23, least 3
  const H = (t: number) => 8 + 3 * S(30 * t) + 4 * C(30 * t);
  expect(peak(H, 0, 12).value).toBeCloseTo(13, 5);
  expect(trough(H, 0, 12).value).toBeCloseTo(3, 5);
  expect(Math.round(peak(H, 0, 12).at * 100) / 100).toBe(1.23);
  expect(Math.round(((90 - atanD(4 / 3)) / 30) * 100) / 100).toBe(1.23);
  expect(Math.round(0.229 * 60)).toBe(14);
  expect(30 * 12).toBe(360);
  // the faded example: 5 cos(x) + 12 sin(x) = 6.5 has x = 7.4 and 127.4 in 0..360; the angle 300 would give x = 367.4
  expect(sols((x) => 5 * C(x) + 12 * S(x) - 6.5, 0, 360).map(r1)).toEqual([7.4, 127.4]);
  expect(r1(67.4 + 300)).toBe(367.4);
  expect(r1(360 - 67.4)).toBe(292.6);
  // 1/(12 + 4 sin + 3 cos): the bottom is never less than 7, so the greatest value is 1/7
  expect(trough((x) => 12 + 4 * S(x) + 3 * C(x), 0, 360).value).toBeCloseTo(7, 6);
  expect(peak((x) => 1 / (12 + 4 * S(x) + 3 * C(x)), 0, 360).value).toBeCloseTo(1 / 7, 8);
  // sin(x) + cos(x) = 1 reaches the ends of the interval
  expect(solsExact((x) => S(x) + C(x) - 1, 0, 360)).toEqual([0, 90, 360]);
  // 4 sin + 3 cos = 3: 0, 106.3 and 360
  expect(list1((x) => 4 * S(x) + 3 * C(x) - 3, 0, 360)).toBe('0 or 106.3 or 360');
  expect(list1((x) => 40 * S(x) + 9 * C(x) - 9, 0, 360)).toBe('0 or 154.6 or 360');
  expect(trough((x) => 40 * S(x) + 9 * C(x), 0, 360).value).toBeCloseTo(-41, 6);
  expect(Math.hypot(40, 9)).toBe(41);
  expect(r1(atanD(9 / 40))).toBe(12.7);
  expect(r1(atanD(3 / 4))).toBe(36.9);
  expect(Math.round(atanD(3 / 4) * 100) / 100).toBe(36.87);
  expect(Math.round((180 - asinD(0.6)) * 100) / 100).toBe(143.13);
  expect(Math.round((360 + asinD(0.6)) * 100) / 100).toBe(396.87);
  expect(r1(143.13 - 36.87)).toBe(106.3);
  const text = plain(SOURCE);
  expect(text).toContain('So a sin(theta)+b cos(theta) takes every value from -sqrt(a^2+b^2) to sqrt(a^2+b^2), and no value outside.');
  expect(text).toContain('This has solutions only when -R<=c<=R.');
  expect(text).toContain('For 0deg<=theta<=360deg, it is -alpha<=theta-alpha<=360deg-alpha.');
  expect(text).toContain('is where the denominator is least. This works only when the denominator is always positive.');
});

test('every calculation {m:a=b=c} on the page is right', () => {
  const frac = (s: string): string => {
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
      if (comma < 0 || end < 0) return '';
      out = `${out.slice(0, i)}((${out.slice(i + 5, comma)})/(${out.slice(comma + 1, end)}))${out.slice(end + 1)}`;
    }
  };
  const evalPiece = (raw: string): number | null => {
    let s = raw.trim();
    if (!s) return null;
    s = frac(s);
    s = s.replace(/sqrt\(/g, 'Math.sqrt(').replace(/\^/g, '**').replace(/\)\s*(?=[\d(M])/g, ')*').replace(/(\d)\s*(?=\(|M)/g, '$1*');
    if (!/^[\d\s.+\-*/()Math.sqrt]*$/.test(s)) return null;
    try { return new Function(`return (${s});`)() as number; } catch { return null; }
  };
  const problems: string[] = [];
  let checked = 0;
  for (const m of SOURCE.matchAll(/\{m:([^}]*)\}/g)) {
    if (!/=/.test(m[1])) continue;
    const pieces = m[1].split(/~=|=/).map((p) => p.trim());
    if (/^[a-z]$/.test(pieces[0])) pieces.shift(); // "y=frac(6, 2)=3": the name of the unknown is not a number
    if (pieces.length < 2) continue;
    const values = pieces.map(evalPiece);
    if (values.some((v) => v === null || !Number.isFinite(v))) continue;
    checked += 1;
    const nums = values as number[];
    if (Math.max(...nums) - Math.min(...nums) > 0.006) problems.push(`{m:${m[1]}} gives ${nums.join(' and ')}`);
  }
  expect(checked).toBeGreaterThan(12);
  expect(problems).toEqual([]);
});

test('every calculator value, exact value and rounded value the page quotes is right', () => {
  // [how it is written on the page, the true value, the value the page quotes, the decimal places it is quoted to]
  const quotes: [string, number, number, number][] = [
    ['sin(60deg)=0.866', S(60), 0.866, 3], ['sin(75deg)=0.966', S(75), 0.966, 3], ['tan(15deg)=0.268', T(15), 0.268, 3],
    ['0.259 to 3 decimal places', C(75), 0.259, 3], ['A=36.9deg', asinD(3 / 5), 36.9, 1], ['B=67.4deg', acosD(5 / 13), 67.4, 1], ['A+B=104.3deg', asinD(3 / 5) + acosD(5 / 13), 104.3, 1], ['alpha=53.1deg', atanD(4 / 3), 53.1, 1],
    ['alpha=67.4deg', atanD(12 / 5), 67.4, 1], ['61.9deg', atanD(15 / 8), 61.9, 1], ['alpha=22.6deg', atanD(5 / 12), 22.6, 1], ['alpha=46.4deg', atanD(21 / 20), 46.4, 1], ['alpha=12.7deg', atanD(9 / 40), 12.7, 1], ['12.68deg', atanD(9 / 40), 12.68, 2], ['167.32deg', 180 - atanD(9 / 40), 167.32, 2], ['372.68deg', 360 + atanD(9 / 40), 372.68, 2], ['154.64deg', 180 - 2 * atanD(9 / 40), 154.64, 2], ['154.6deg', 180 - 2 * atanD(9 / 40), 154.6, 1],
    ['113.6deg', acosD(-0.4), 113.6, 1], ['246.4deg', 360 - acosD(-0.4), 246.4, 1], ['473.6deg', 360 + acosD(-0.4), 473.6, 1], ['606.4deg', 720 - acosD(-0.4), 606.4, 1],
    ['23.578deg', asinD(0.4), 23.578, 3], ['156.422deg', 180 - asinD(0.4), 156.422, 3], ['383.578deg', 360 + asinD(0.4), 383.578, 3], ['53.130deg', atanD(4 / 3), 53.13, 3], ['103.292deg', 180 - asinD(0.4) - atanD(4 / 3), 103.292, 3], ['330.448deg', 360 + asinD(0.4) - atanD(4 / 3), 330.448, 3],
    ['101.5deg', acosD(-0.2), 101.5, 1], ['258.5deg', 360 - acosD(-0.2), 258.5, 1], ['461.5deg', 360 + acosD(-0.2), 461.5, 1], ['618.5deg', 720 - acosD(-0.2), 618.5, 1], ['67.38deg', atanD(12 / 5), 67.38, 2], ['frac(22.62, 30)', 90 - atanD(12 / 5), 22.62, 2], ['0.754', (90 - atanD(12 / 5)) / 30, 0.754, 3],
    ['53.13deg', atanD(4 / 3), 53.13, 2], ['36.87deg', atanD(3 / 4), 36.87, 2], 
    ['216.87deg', 270 - atanD(4 / 3), 216.87, 2], ['103.3deg', 180 - asinD(0.4) - atanD(4 / 3), 103.3, 1], ['330.4deg', 360 + asinD(0.4) - atanD(4 / 3), 330.4, 1],
    ['138.6deg', acosD(-0.75), 138.6, 1], ['221.4deg', 360 - acosD(-0.75), 221.4, 1],
    ['73.7deg', atanD(24 / 7), 73.7, 1], ['36.9deg', atanD(3 / 4), 36.9, 1], ['1.0261+3.7588=4.7849', 3 * S(20) + 4 * C(20), 4.7849, 3],
  ];
  for (const [name, v, quoted, places] of quotes) {
    expect(SOURCE.includes(name), name).toBe(true);
    expect(Math.abs(v - quoted), name).toBeLessThanOrEqual(0.5 * 10 ** -places + 1e-9);
  }
  // numbers quoted in a sentence
  expect(t3(S(104.3))).toBe(0.969);
  expect(Math.round(((SQ3 + 1) / 2) * 100) / 100).toBe(1.37);
  expect(Math.round(2 * S(40) * 100) / 100).toBe(1.29);
  expect(t3(S(80))).toBe(0.985);
  expect(t3(S(45))).toBe(0.707);
  expect(Math.round(S(45) * 100) / 100).toBe(0.71);
  expect(Math.round(S(60) / (1 + C(60)) * 100) / 100).toBe(0.58);
  expect(Math.round(COT(30) * 100) / 100).toBe(1.73);
  expect(Math.round(S(60) * 100) / 100).toBe(0.87);
  expect(Math.round(S(300) * 100) / 100).toBe(-0.87);
  expect(Math.round(Math.SQRT2 * 100) / 100).toBe(1.41);
  expect(Math.hypot(5, 12)).toBe(13);
  // exact values that the page writes out
  expect(S(45)).toBeCloseTo(SQ2 / 2, 12);
  expect(C(30)).toBeCloseTo(SQ3 / 2, 12);
  expect(SQ2 / 2 * SQ3 / 2).toBeCloseTo(SQ6 / 4, 12);
  expect(SQ2 / 2 * 1 / 2).toBeCloseTo(SQ2 / 4, 12);
  expect(Math.sqrt(1 - 0.64)).toBeCloseTo(0.6, 12);
  expect(130 - 40).toBe(90);
});

// ---------- the pictures ----------
type Geom = { width: number; height: number; left: number; right: number; top: number; bottom: number; xmin: number; xmax: number; ymin: number; ymax: number };
type Fx = (x: number) => number;
type Pt = [number, number];
/** What each picture is meant to show, written here from the page's own numbers (not read from the figure code). */
type Stated = {
  curves: { cls: string; f: Fx; from: number; to: number }[];
  points: Record<string, Pt>;
  labels: Record<string, string>; // what each marked point, guide line, segment and tag is labelled
  desc: Record<string, string>; // what the text alternative says for each marked point (the coordinates)
  on: Record<string, number[]>;
  hlines?: Record<string, number>;
  vlines?: Record<string, number>; // a dashed line right up the picture, with its own label
  dashed?: { a: Pt; b: Pt }[]; // short dashed guides with no label
  segs?: Record<string, { a: Pt; b: Pt }>;
  tags?: Record<string, Pt>;
  equal?: boolean; // the same scale on both axes
  vertices?: string[]; // coordinates the text alternative must state
  meets?: boolean; // every marked point on a guide line is a solution of curve = guide, and none is missing
};
const A1 = Math.atan2(3, 4);
const B1 = Math.atan2(12, 5);
const AL = Math.atan2(4, 3);
const arcFn = (r: number): Fx => (x) => Math.sqrt(Math.max(0, r * r - x * x));
const wave: Fx = (x) => 3 * S(x) + 4 * C(x);
const waveQ: Fx = (x) => 40 * S(x) + 9 * C(x);
const diff2: Fx = (x) => S(2 * x) - S(x);
const T1 = atanD(3 / 4);
const T2 = 180 + T1;
const SOLVE1 = 180 - asinD(0.4) - atanD(4 / 3);
const SOLVE2 = 360 + asinD(0.4) - atanD(4 / 3);
const UA = 70 * RAD;
const UB = 20 * RAD;
const ID = 'trig-compound';
const STATED: Record<string, Stated> = {
  [`${ID}-triangles`]: {
    curves: [{ cls: 'curve-b', f: arcFn(3.4), from: 3.4 * Math.cos(A1), to: 3.4 }],
    points: {}, on: {}, desc: {},
    labels: { adjA: '4', oppA: '3', hypA: '5', adjB: '5', oppB: '12', hypB: '13', ta: 'A', tb: 'B' },
    segs: {
      adjA: { a: [0, 0], b: [4, 0] }, oppA: { a: [4, 0], b: [4, 3] }, hypA: { a: [0, 0], b: [4, 3] },
      adjB: { a: [6, 0], b: [11, 0] }, oppB: { a: [11, 0], b: [11, 12] }, hypB: { a: [6, 0], b: [11, 12] },
    },
    tags: { ta: [2.6 * Math.cos(A1 / 2), 2.6 * Math.sin(A1 / 2)], tb: [6 + 2.4 * Math.cos(B1 / 2), 2.4 * Math.sin(B1 / 2)] },
    equal: true, vertices: ['(4, 0)', '(4, 3)', '(6, 0)', '(11, 0)', '(11, 12)'],
  },
  [`${ID}-circle`]: {
    curves: [{ cls: 'curve', f: arcFn(1), from: Math.cos(100 * RAD), to: 1 }, { cls: 'curve-b', f: arcFn(0.3), from: 0.3 * Math.cos(UA), to: 0.3 * Math.cos(UB) }],
    points: { p: [Math.cos(UA), Math.sin(UA)], q: [Math.cos(UB), Math.sin(UB)] }, on: { p: [0], q: [0] },
    labels: { p: 'P', q: 'Q', pq: 'PQ', ang: 'A - B', cp: '(cos(A), sin(A))', cq: '(cos(B), sin(B))' }, desc: { p: 'The point P', q: 'The point Q' },
    segs: {
      op: { a: [0, 0], b: [Math.cos(UA), Math.sin(UA)] }, oq: { a: [0, 0], b: [Math.cos(UB), Math.sin(UB)] },
      pq: { a: [Math.cos(UA), Math.sin(UA)], b: [Math.cos(UB), Math.sin(UB)] },
    },
    tags: { ang: [0.5 * Math.cos((UA + UB) / 2), 0.5 * Math.sin((UA + UB) / 2)], cp: [0.74, 1.08], cq: [1.5, Math.sin(UB)] }, equal: true,
    vertices: ['(cos(A), sin(A))', '(cos(B), sin(B))'],
  },
  [`${ID}-circle-turned`]: {
    curves: [
      { cls: 'curve', f: arcFn(1), from: Math.cos(100 * RAD), to: 1 },
      { cls: 'curve-b', f: arcFn(0.3), from: 0.3 * Math.cos(UA - UB), to: 0.3 },
      { cls: 'curve-c', f: arcFn(1.12), from: 1.12 * Math.cos(UB), to: 1.12 * Math.cos(0.02) },
    ],
    points: { p: [Math.cos(UA - UB), Math.sin(UA - UB)], q: [1, 0] }, on: { p: [0], q: [0] },
    labels: { p: 'P', q: 'Q', pqt: 'PQ', ang: 'A - B', cp: '(cos(A - B), sin(A - B))', cq: '(1, 0)', by: 'turn by B' }, desc: { p: 'The point P', q: 'The point Q' },
    segs: {
      op: { a: [0, 0], b: [Math.cos(UA - UB), Math.sin(UA - UB)] }, oq: { a: [0, 0], b: [1, 0] },
      pq: { a: [Math.cos(UA - UB), Math.sin(UA - UB)], b: [1, 0] },
    },
    tags: { ang: [0.52 * Math.cos(23 * RAD), 0.52 * Math.sin(23 * RAD)], cp: [1.34, 0.86], cq: [1.13, -0.17], by: [1.48, 0.24], pqt: [0.73, 0.42] }, equal: true,
    vertices: ['(cos(A - B), sin(A - B))', '(1, 0)'],
  },
  [`${ID}-double`]: {
    curves: [
      { cls: 'curve', f: arcFn(5), from: 5 * Math.cos(2 * A1), to: 5 },
      { cls: 'curve-b', f: arcFn(1), from: Math.cos(A1), to: 1 },
      { cls: 'curve-c', f: arcFn(1.9), from: 1.9 * Math.cos(2 * A1), to: 1.9 },
    ],
    points: { p: [4, 3], r: [5 * Math.cos(2 * A1), 5 * Math.sin(2 * A1)] }, on: { p: [0], r: [0] },
    labels: { p: '(4, 3)', r: '(1.4, 4.8)', ta: 'A', t2a: '2A' }, desc: { p: '(4, 3)', r: '(1.4, 4.8)' },
    segs: { op: { a: [0, 0], b: [4, 3] }, or: { a: [0, 0], b: [5 * Math.cos(2 * A1), 5 * Math.sin(2 * A1)] } },
    tags: { ta: [1.5 * Math.cos(A1 / 2), 1.5 * Math.sin(A1 / 2)], t2a: [2.6 * Math.cos(0.32), 2.6 * Math.sin(0.32)] }, equal: true,
  },
  [`${ID}-solve`]: {
    curves: [{ cls: 'curve', f: diff2, from: 0, to: 360 }],
    points: { m0: [0, 0], m60: [60, 0], m180: [180, 0], m300: [300, 0], m360: [360, 0] }, on: { m0: [0], m60: [0], m180: [0], m300: [0], m360: [0] },
    labels: { m0: `0${DEG}`, m60: `60${DEG}`, m180: `180${DEG}`, m300: `300${DEG}`, m360: `360${DEG}` },
    desc: { m0: `(0${DEG}, 0)`, m60: `(60${DEG}, 0)`, m180: `(180${DEG}, 0)`, m300: `(300${DEG}, 0)`, m360: `(360${DEG}, 0)` },
  },
  [`${ID}-r-triangle`]: {
    curves: [{ cls: 'curve-b', f: arcFn(0.9), from: 0.9 * Math.cos(AL), to: 0.9 }],
    points: {}, on: {}, desc: {}, labels: { adj: '3', opp: '4', hyp: 'R = 5', ta: ALPHA },
    segs: { adj: { a: [0, 0], b: [3, 0] }, opp: { a: [3, 0], b: [3, 4] }, hyp: { a: [0, 0], b: [3, 4] } },
    tags: { ta: [1.45 * Math.cos(AL / 2), 1.45 * Math.sin(AL / 2)] }, equal: true, vertices: ['(3, 0)', '(3, 4)'],
  },
  [`${ID}-wave`]: {
    curves: [{ cls: 'curve', f: wave, from: 0, to: 360 }],
    points: { max: [T1, 5], min: [T2, -5], cut: [0, 4] }, on: { max: [0], min: [0], cut: [0] },
    labels: { max: `(36.9${DEG}, 5)`, min: `(216.9${DEG}, -5)`, cut: `(0${DEG}, 4)`, top: 'y = 5', bottom: 'y = -5' },
    desc: { max: `(36.9${DEG}, 5)`, min: `(216.9${DEG}, -5)`, cut: `(0${DEG}, 4)` }, hlines: { top: 5, bottom: -5 }, meets: true,
  },
  // lesson 6: at x = 30 the parts are 3 sin(30) = 1.5 and 4 cos(30) = 3.46, and their sum is 4.96 (the key says so; the dots carry no label)
  [`${ID}-sum`]: {
    curves: [{ cls: 'curve', f: wave, from: 0, to: 360 }, { cls: 'curve-b', f: (x) => 3 * S(x), from: 0, to: 360 }, { cls: 'curve-c', f: (x) => 4 * C(x), from: 0, to: 360 }],
    points: { sum: [30, wave(30)], cos: [30, 4 * C(30)], sin: [30, 1.5] }, on: { sum: [0], cos: [2], sin: [1] },
    labels: { v: `x = 30${DEG}` }, desc: { sum: `(30${DEG}, 4.96)`, cos: `(30${DEG}, 3.46)`, sin: `(30${DEG}, 1.5)` }, vlines: { v: 30 },
  },
  // lesson 6: 5 sin(x + 53.13) peaks at 36.87 and falls through zero at 126.87; sin(x) does so at 180
  [`${ID}-shift`]: {
    curves: [{ cls: 'curve', f: (x) => 5 * S(x + atanD(4 / 3)), from: 0, to: 360 }, { cls: 'curve-b', f: S, from: 0, to: 360 }],
    points: { h5: [90 - atanD(4 / 3), 5], h1: [90, 1] }, on: { h5: [0], h1: [1] },
    labels: { h5: '5', h1: '1', move: `53.1${DEG}` }, desc: { h5: `(36.9${DEG}, 5)`, h1: `(90${DEG}, 1)` },
    segs: { move: { a: [180, 2.4], b: [180 - atanD(4 / 3), 2.4] } },
    dashed: [{ a: [180 - atanD(4 / 3), 0], b: [180 - atanD(4 / 3), 2.4] }, { a: [180, 0], b: [180, 2.4] }],
  },
  [`${ID}-wave-solve`]: {
    curves: [{ cls: 'curve', f: wave, from: 0, to: 360 }],
    points: { s1: [SOLVE1, 2], s2: [SOLVE2, 2] }, on: { s1: [0], s2: [0] },
    labels: { s1: `103.3${DEG}`, s2: `330.4${DEG}`, k: 'y = 2' }, desc: { s1: `(103.3${DEG}, 2)`, s2: `(330.4${DEG}, 2)` }, hlines: { k: 2 }, meets: true,
  },
  [`${ID}-q-wave`]: {
    curves: [{ cls: 'curve', f: waveQ, from: 0, to: 360 }], points: {}, on: {}, labels: { k: 'y = 9' }, desc: {}, hlines: { k: 9 },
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
    pieces: m[2].split('M').filter(Boolean).map((piece) => piece.split('L').map((p) => { const [a, b] = p.trim().split(' ').map(Number); return [toX(a), toY(b)] as [number, number]; })),
  }));
  // a line inside the plot (the key rows above the plot use the same classes and are left out)
  const inPlot = (l: { y1: number; y2: number }) => l.y1 >= g.top - 1 && l.y2 >= g.top - 1;
  const asLine = (m: RegExpMatchArray) => ({ x1: +m[1], y1: +m[2], x2: +m[3], y2: +m[4] });
  const guides = [...svg.matchAll(/<line class="guide" x1="([\d.-]+)" y1="([\d.-]+)" x2="([\d.-]+)" y2="([\d.-]+)"\/>/g)].map(asLine).filter(inPlot);
  const segLines = [...svg.matchAll(/<line class="line" x1="([\d.-]+)" y1="([\d.-]+)" x2="([\d.-]+)" y2="([\d.-]+)"\/>/g)].map(asLine).filter(inPlot);
  const circles = [...svg.matchAll(/<circle class="pt" data-name="([^"]*)" cx="([\d.-]+)" cy="([\d.-]+)" r="7"\/>/g)].map((m) => ({ name: m[1], px: +m[2], py: +m[3], x: toX(+m[2]), y: toY(+m[3]) }));
  const labels = [...svg.matchAll(/<text[^>]*data-for="([^"]*)" x="([\d.-]+)" y="([\d.-]+)" text-anchor="(\w+)">([\s\S]*?)<\/text>/g)].map((m) => ({ for: m[1], x: +m[2], y: +m[3], anchor: m[4], text: m[5].replace(/<[^>]+>/g, '').replace(/\u200b/g, '').replace(new RegExp(MINUS, 'g'), '-') }));
  return { horizontal, vertical, px, py, toX, toY, paths, guides, segLines, circles, labels };
}
const norm = (s: string) => s.replace(new RegExp(MINUS, 'g'), '-');

test('every curve is read back from its drawn path and is the function the page says it is', async () => {
  const { FIGURES, GEOM } = await import('../src/book/alevel/figures/trig-compound.mjs');
  expect(Object.keys(FIGURES).sort()).toEqual(Object.keys(STATED).sort());
  const problems: string[] = [];
  let points = 0;
  for (const [id, make] of Object.entries(FIGURES) as [string, () => string][]) {
    const svg = make();
    const g = (GEOM as Record<string, Geom>)[id];
    const st = STATED[id];
    const m = measure(svg, g);
    // the axes reach the edges of the picture, and they cross at the origin
    expect(m.horizontal.x1, id).toBeCloseTo(g.left, 0);
    expect(m.horizontal.x2, id).toBeCloseTo(g.width - g.right, 0);
    expect(m.vertical.y1, id).toBeCloseTo(g.height - g.bottom, 0);
    expect(m.vertical.y2, id).toBeCloseTo(g.top, 0);
    expect(m.vertical.x1, id).toBeCloseTo(m.px(0), 0);
    expect(m.horizontal.y1, id).toBeCloseTo(m.py(0), 0);
    // a picture with the same scale on both axes: one unit is the same length across and up
    const sx = (g.width - g.left - g.right) / (g.xmax - g.xmin);
    const sy = (g.height - g.top - g.bottom) / (g.ymax - g.ymin);
    if (st.equal) expect(Math.abs(sx - sy), `${id}: equal scale`).toBeLessThan(0.5);
    expect(m.paths.map((p) => p.cls), `${id}: the curves, in order`).toEqual(st.curves.map((c) => c.cls));
    m.paths.forEach((p, i) => {
      const tol = 0.012 * (g.ymax - g.ymin);
      const c = st.curves[i];
      let n = 0;
      for (const piece of p.pieces) for (const [x, y] of piece) {
        n += 1;
        if (Math.abs(y - c.f(x)) > tol) problems.push(`${id}: curve ${i} is at (${x.toFixed(2)}, ${y.toFixed(2)}) but the function gives ${c.f(x).toFixed(2)}`);
        if (x < c.from - 0.5 * (g.xmax - g.xmin) / 400) problems.push(`${id}: curve ${i} starts before x = ${c.from}`);
        if (x > c.to + 0.5 * (g.xmax - g.xmin) / 400) problems.push(`${id}: curve ${i} runs past x = ${c.to}`);
      }
      if (n < 100) problems.push(`${id}: curve ${i} has only ${n} points`);
      // the curve fills its interval: wherever the function is inside the picture, a drawn point is within two samples of it
      const xs = p.pieces.flat().map(([x]) => x);
      for (let k = 0; k <= 2000; k += 1) {
        const x = c.from + ((c.to - c.from) * k) / 2000;
        const y = c.f(x);
        if (!Number.isFinite(y) || y < g.ymin || y > g.ymax) continue;
        if (!xs.some((v) => Math.abs(v - x) < 2.5 * (c.to - c.from) / 360)) { problems.push(`${id}: curve ${i} is not drawn near x = ${x.toFixed(2)}`); break; }
      }
    });
    // marked points: where the table says, and on the curves the table says
    expect(m.circles.map((c) => c.name).sort(), `${id}: marked points`).toEqual(Object.keys(st.points).sort());
    for (const c of m.circles) {
      points += 1;
      const [wx, wy] = st.points[c.name];
      if (Math.abs(c.px - m.px(wx)) > 0.6 || Math.abs(c.py - m.py(wy)) > 0.6) problems.push(`${id}/${c.name}: drawn at (${c.x.toFixed(2)}, ${c.y.toFixed(2)}) not at (${wx}, ${wy})`);
      for (const k of st.on[c.name]) if (Math.abs(st.curves[k].f(wx) - wy) > 1e-9) problems.push(`${id}/${c.name}: (${wx}, ${wy}) is not on curve ${k}`);
    }
    // horizontal guide lines (right-hand sides): across the whole picture, at the value named. Vertical ones are only where stated
    const vertical = Object.values(st.vlines ?? {}).map((x): { a: Pt; b: Pt } => ({ a: [x, g.ymin], b: [x, g.ymax] }));
    for (const { a, b } of [...vertical, ...(st.dashed ?? [])]) {
      if (!m.guides.some((v) => Math.abs(v.x1 - m.px(a[0])) < 0.6 && Math.abs(v.y1 - m.py(a[1])) < 0.6 && Math.abs(v.x2 - m.px(b[0])) < 0.6 && Math.abs(v.y2 - m.py(b[1])) < 0.6)) problems.push(`${id}: no dashed line from (${a}) to (${b})`);
    }
    const hs = m.guides.filter((l) => l.y1 === l.y2);
    expect(hs.length, `${id}: horizontal guide lines`).toBe(Object.keys(st.hlines ?? {}).length);
    expect(m.guides.length, `${id}: guide lines`).toBe(hs.length + vertical.length + (st.dashed ?? []).length);
    for (const y of Object.values(st.hlines ?? {})) {
      const l = hs.find((v) => Math.abs(v.y1 - m.py(y)) < 0.6);
      if (!l) problems.push(`${id}: no horizontal guide line at y = ${y}`); else if (Math.abs(l.x1 - m.px(g.xmin)) > 0.6 || Math.abs(l.x2 - m.px(g.xmax)) > 0.6) problems.push(`${id}: the guide at y = ${y} does not cross the picture`);
    }
    // every point on a horizontal guide line really is a solution of (curve = guide height), and none is missing
    if (st.meets) {
      for (const [name, k] of Object.entries(st.hlines ?? {})) {
        const onLine = Object.entries(st.points).filter(([, p]) => Math.abs(p[1] - k) < 5e-4).map(([n]) => n);
        const meets = sols((x) => st.curves[0].f(x) - k, st.curves[0].from, st.curves[0].to);
        const markedX = onLine.map((n) => st.points[n][0]).sort((a, b) => a - b);
        if (markedX.length !== meets.length || markedX.some((v, i) => Math.abs(v - meets[i]) > 0.01)) problems.push(`${id}: the marked points on ${name} are ${markedX}, but the curve meets the line at ${meets}`);
      }
    }
    // the five meeting points of sin(2x) and sin(x) are all of them
    if (id === `${ID}-solve`) {
      const all = sols(diff2, 0, 360).map((v) => Math.round(v * 1e3) / 1e3);
      const marked = Object.values(st.points).map((p) => p[0]).sort((a, b) => a - b);
      if (JSON.stringify(all) !== JSON.stringify(marked)) problems.push(`${id}: the curves meet at ${all}, but the marked points are at ${marked}`);
    }
    // segments: a solid line from a to b
    expect(m.segLines.length, `${id}: segments`).toBe(Object.keys(st.segs ?? {}).length);
    for (const s of Object.values(st.segs ?? {})) {
      const l = m.segLines.find((v) => (Math.abs(v.x1 - m.px(s.a[0])) < 0.6 && Math.abs(v.y1 - m.py(s.a[1])) < 0.6 && Math.abs(v.x2 - m.px(s.b[0])) < 0.6 && Math.abs(v.y2 - m.py(s.b[1])) < 0.6));
      if (!l) problems.push(`${id}: no segment from (${s.a}) to (${s.b})`);
    }
  }
  expect(points).toBeGreaterThanOrEqual(12);
  expect(problems).toEqual([]);
});

test('the triangles are 3-4-5 and 5-12-13, and the circle pictures are on the circles they say', async () => {
  const { FIGURES } = await import('../src/book/alevel/figures/trig-compound.mjs');
  const F = FIGURES as Record<string, () => string>;
  const descOf = (id: string) => /<desc id="[^"]*">([^<]*)<\/desc>/.exec(F[`${ID}-${id}`]())?.[1] ?? '';
  expect([Math.hypot(4, 3), Math.hypot(5, 12), Math.hypot(3, 4)]).toEqual([5, 13, 5]);
  const tri = F[`${ID}-triangles`]();
  for (const row of ['sin(A) = 3/5, cos(A) = 4/5', 'cos(B) = 5/13, sin(B) = 12/13']) expect(tri).toContain(row);
  expect([C(A1 / RAD), S(A1 / RAD)].map((v) => Math.round(v * 1e9) / 1e9)).toEqual([0.8, 0.6]);
  expect([C(B1 / RAD), S(B1 / RAD)].map((v) => Math.round(v * 1e9) / 1e9)).toEqual([0.384615385, 0.923076923]);
  expect(5 / 13).toBeCloseTo(0.384615385, 9);
  expect(12 / 13).toBeCloseTo(0.923076923, 9);
  // the double-angle picture: the point at the angle 2A on the circle of radius 5 is (1.4, 4.8)
  const dbl = F[`${ID}-double`]();
  for (const row of ['cos(A) = 4/5, sin(A) = 3/5', 'cos(2A) = 7/25, sin(2A) = 24/25']) expect(dbl).toContain(row);
  expect(5 * C(2 * A1 / RAD)).toBeCloseTo(1.4, 12);
  expect(5 * S(2 * A1 / RAD)).toBeCloseTo(4.8, 12);
  expect(Math.hypot(1.4, 4.8)).toBeCloseTo(5, 12);
  expect(Math.hypot(4, 3)).toBe(5);
  expect(descOf('double')).toContain('radius 5');
  // the unit-circle picture: P at 70 and Q at 20 on a circle of radius 1, and the angle between them is 50
  const ang = (70 - 20);
  expect(Math.hypot(C(70) - C(20), S(70) - S(20))).toBeCloseTo(Math.sqrt(2 - 2 * C(ang)), 12);
  expect(descOf('circle')).toContain(`A is 70${DEG} and B is 20${DEG}`);
  // the R-triangle: R cos(alpha) = 3 and R sin(alpha) = 4
  const rt = F[`${ID}-r-triangle`]();
  for (const row of [`R cos(${ALPHA}) = 3`, `R sin(${ALPHA}) = 4`]) expect(rt).toContain(row);
  expect(5 * C(atanD(4 / 3))).toBeCloseTo(3, 12);
  expect(5 * S(atanD(4 / 3))).toBeCloseTo(4, 12);
  expect(descOf('wave')).toContain('(36.9');
  expect(wave(T1)).toBeCloseTo(5, 12);
  expect(wave(T2)).toBeCloseTo(-5, 12);
  expect(wave(0)).toBe(4);
  expect(wave(SOLVE1)).toBeCloseTo(2, 12);
  expect(wave(SOLVE2)).toBeCloseTo(2, 12);
});

test('every label says its own point, and is nearest its own item and 4px clear of every other label', async () => {
  const { FIGURES, GEOM } = await import('../src/book/alevel/figures/trig-compound.mjs');
  const problems: string[] = [];
  let labelled = 0;
  for (const [id, make] of Object.entries(FIGURES) as [string, () => string][]) {
    const svg = make();
    const g = (GEOM as Record<string, Geom>)[id];
    const st = STATED[id];
    const m = measure(svg, g);
    const dist = (a: Pt, b: Pt, qx: number, qy: number) => {
      const [ax, ay, bx, by] = [m.px(a[0]), m.py(a[1]), m.px(b[0]), m.py(b[1])];
      const t = Math.max(0, Math.min(1, ((qx - ax) * (bx - ax) + (qy - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2)));
      return Math.hypot(qx - (ax + t * (bx - ax)), qy - (ay + t * (by - ay)));
    };
    const items: { name: string; point: boolean; at: (px: number, py: number) => number }[] = [
      ...m.circles.map((c) => ({ name: c.name, point: true, at: (qx: number, qy: number) => Math.hypot(qx - c.px, qy - c.py) })),
      ...Object.keys(st.hlines ?? {}).map((name) => ({ name, point: false, at: (_qx: number, qy: number) => Math.abs(qy - m.py(st.hlines![name])) })),
      ...Object.entries(st.segs ?? {}).map(([name, s]) => ({ name, point: false, at: (qx: number, qy: number) => dist(s.a, s.b, qx, qy) })),
      ...Object.keys(st.vlines ?? {}).map((name) => ({ name, point: false, at: (qx: number) => Math.abs(qx - m.px(st.vlines![name])) })),
      ...Object.entries(st.tags ?? {}).map(([name, p]) => ({ name, point: false, at: (qx: number, qy: number) => Math.hypot(qx - m.px(p[0]), qy - m.py(p[1])) })),
    ];
    const boxes: { name: string; x0: number; x1: number; y0: number; y1: number }[] = [];
    for (const l of m.labels) {
      labelled += 1;
      const width = l.text.length * 13;
      const cx = l.x + (l.anchor === 'start' ? width / 2 : l.anchor === 'end' ? -width / 2 : 0);
      const cy = l.y - 8;
      const own = items.find((it) => it.name === l.for);
      if (!own) { problems.push(`${id}: label "${l.text}" names no item "${l.for}"`); continue; }
      const mine = own.at(cx, cy);
      // a point's label must not look like it belongs to another marked point; any other label must not look like it belongs to anything else
      const rivals = own.point ? items.filter((it) => it !== own && it.point) : items.filter((it) => it !== own);
      for (const other of rivals) if (other.at(cx, cy) < mine) problems.push(`${id}: label "${l.text}" is ${Math.round(other.at(cx, cy))}px from "${other.name}" but ${Math.round(mine)}px from its own "${own.name}"`);
      // a label near its own dot: at most 30px from the dot to the edge of its box
      if (own.point) {
        const box0 = { x0: cx - width / 2, x1: cx + width / 2, y0: l.y - 26, y1: l.y + 8 };
        const c = m.circles.find((v) => v.name === own.name)!;
        const gap = Math.hypot(Math.max(box0.x0 - c.px, 0, c.px - box0.x1), Math.max(box0.y0 - c.py, 0, c.py - box0.y1));
        if (gap > 30) problems.push(`${id}: label "${l.text}" is ${Math.round(gap)}px from its dot`);
      }
      // what the label says
      if (norm(l.text) !== norm(st.labels[l.for])) problems.push(`${id}: the label "${l.text}" is not "${st.labels[l.for]}" for "${l.for}"`);
      // a label never sits on a curve or a segment: their drawn points stay out of the label's box
      const box = { name: l.text, x0: cx - width / 2, x1: cx + width / 2, y0: l.y - 26, y1: l.y + 8 };
      boxes.push(box);
      for (const [k, c] of st.curves.entries()) {
        for (let i = 0; i <= 6000; i += 1) {
          const x = g.xmin + ((g.xmax - g.xmin) * i) / 6000;
          if (x < c.from || x > c.to) continue;
          const y = c.f(x);
          if (!Number.isFinite(y) || y < g.ymin || y > g.ymax) continue;
          const qx = m.px(x);
          const qy = m.py(y);
          if (qx > box.x0 - 4 && qx < box.x1 + 4 && qy > box.y0 - 4 && qy < box.y1 + 4) { problems.push(`${id}: label "${l.text}" sits on curve ${k} near x=${x.toFixed(2)}`); break; }
        }
      }
      for (const s of Object.values(st.segs ?? {})) {
        for (let i = 0; i <= 100; i += 1) {
          const qx = m.px(s.a[0] + ((s.b[0] - s.a[0]) * i) / 100);
          const qy = m.py(s.a[1] + ((s.b[1] - s.a[1]) * i) / 100);
          if (qx > box.x0 - 3 && qx < box.x1 + 3 && qy > box.y0 - 3 && qy < box.y1 + 3) { problems.push(`${id}: label "${l.text}" sits on a segment`); break; }
        }
      }
      // and never on another marked point
      for (const c of m.circles) if (c.name !== l.for && c.px > box.x0 - 11 && c.px < box.x1 + 11 && c.py > box.y0 - 11 && c.py < box.y1 + 11) problems.push(`${id}: label "${l.text}" covers the marked point "${c.name}"`);
    }
    for (let i = 0; i < boxes.length; i += 1) {
      for (let j = i + 1; j < boxes.length; j += 1) {
        const a = boxes[i];
        const b = boxes[j];
        const gapX = Math.max(a.x0 - b.x1, b.x0 - a.x1);
        const gapY = Math.max(a.y0 - b.y1, b.y0 - a.y1);
        if (gapX < 4 && gapY < 4) problems.push(`${id}: labels "${a.name}" and "${b.name}" are closer than 4px`);
      }
    }
    // every marked point, guide line, tag and labelled segment has a label, and no label is left over
    const labelledNames = Object.keys(st.labels);
    for (const name of labelledNames) if (!m.labels.some((l) => l.for === name)) problems.push(`${id}: "${name}" has no label`);
    expect(m.labels.length, `${id}: number of labels`).toBe(labelledNames.length);
  }
  expect(labelled).toBeGreaterThan(30);
  expect(problems).toEqual([]);
});

test('every figure states every marked coordinate and guide line in its text alternative, and a question figure does not give the answer', async () => {
  const { FIGURES, ITEMS } = await import('../src/book/alevel/figures/trig-compound.mjs');
  type Item = { kind: string; x?: number; y?: number; text?: string; name: string };
  const problems: string[] = [];
  for (const [id, make] of Object.entries(FIGURES) as [string, () => string][]) {
    const svg = make();
    const title = /<title id="[^"]*">([^<]*)<\/title>/.exec(svg)?.[1] ?? '';
    const desc = /<desc id="[^"]*">([^<]*)<\/desc>/.exec(svg)?.[1] ?? '';
    const st = STATED[id];
    for (const it of (ITEMS as Record<string, Item[]>)[id]) {
      if (it.kind === 'point' && !desc.includes(st.desc[it.name])) problems.push(`${id}: the description does not name the point ${st.desc[it.name]}`);
      if (it.kind === 'hline' && !desc.includes(norm(st.labels[it.name]))) problems.push(`${id}: the description does not name ${st.labels[it.name]}`);
    }
    for (const v of st.vertices ?? []) if (!desc.includes(v)) problems.push(`${id}: the description does not state the corner ${v}`);
    if (desc.length < 80) problems.push(`${id}: the description is too short`);
    if (id.includes('-q-')) {
      expect(SOURCE, id).toContain(`{fig:${id}}`);
      expect(`${title} ${desc}`, id).not.toMatch(/154|answer|solution|12\.7|41 sin|starts at height/i);
    }
  }
  // a figure with a key says every key row in its text alternative (the picture shows the facts the page uses)
  expect(Object.keys(FIGURES).filter((k) => k.includes('-q-')).sort()).toEqual([`${ID}-q-wave`]);
  expect(problems).toEqual([]);
});

test('at 320px every figure label is at least 12px tall', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/courses/a-level/trig-compound.html');
  const small = await page.evaluate(() => [...document.querySelectorAll('main svg.graph-svg text')].map((t) => ({ s: t.textContent, h: t.getBoundingClientRect().height })).filter((t) => t.h > 0 && t.h < 12).map((t) => t.s + ' ' + t.h.toFixed(1)));
  expect(small).toEqual([]);
});

test('at 320px every figure label is clear of every other label', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/courses/a-level/trig-compound.html');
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
  const { FIGURES } = await import('../src/book/alevel/figures/trig-compound.mjs');
  const used = [...SOURCE.matchAll(/\{fig:([a-z0-9-]+)\}/g)].map((m) => m[1]);
  expect(new Set(used).size).toBe(used.length);
  expect([...used].sort()).toEqual(Object.keys(FIGURES).sort());
});

test('no figure text leaves its picture', async ({ page }) => {
  await page.goto('/courses/a-level/trig-compound.html');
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

// ---------- the page's shape and wording ----------
test('the page keeps to its scope: no calculus, no radians beyond a bridge, no half-angle t formulae', () => {
  const text = plain(SOURCE.replace(/<!--[\s\S]*?-->/g, ' ').replace(/<p class="where-use">[\s\S]*?<\/p>/, ' ')
    .replace(/<h2>Where this goes next<\/h2>\s*<p>[\s\S]*?<\/p>/, ' '));
  expect(text.match(/differentiat|derivative|integrat|integral|maclaurin|hyperbolic|complex number|fourier|sum-to-product|factor formulae/i)?.[0]).toBeUndefined();
  // the page is in degrees: radians are named only to say the formulae still work
  expect((plain(SOURCE).match(/radian/gi) ?? []).length).toBeLessThanOrEqual(4);
  expect(text).toContain('Angles are in degrees on this page. Later you will meet another unit for angles, the radian, in the topic Radians, arcs and sectors. The formulae are the same there.');
  expect(plain(SOURCE)).not.toMatch(/\bpi\b|[0-9]pi|\bpi\//);
});

test('the page has seven numbered lessons in order, each with a Key idea, worked examples and a faded example', () => {
  const lessons = SOURCE.split('<section').filter((sec) => /<h2>\d+\./.test(sec));
  expect(lessons.length).toBe(7);
  expect(lessons.map((sec) => /<h2>(\d)\./.exec(sec)![1]).join('')).toBe('1234567');
  for (const sec of lessons) {
    const name = /<h2>([^<]*)<\/h2>/.exec(sec)?.[1];
    expect(sec, `${name}: a Key idea box`).toContain('class="key"');
    expect((sec.match(/class="worked"/g) ?? []).length, `${name}: worked examples`).toBeGreaterThanOrEqual(2);
    expect(sec, `${name}: a faded example`).toContain('class="worked faded"');
  }
  expect(SOURCE.startsWith('<main class="book strand-al-trigonometry" data-book-page="topic" data-topic="trig-compound" data-calc="scientific">')).toBe(true);
  expect((SOURCE.match(/data-calc=/g) ?? []).length).toBe(1);
});

test('the skip link goes to the first lesson heading (heading ids are cut at 40 characters)', () => {
  const first = /<h2>(1\.[^<]*)<\/h2>/.exec(SOURCE)![1];
  const id = `s-${plain(first).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40)}`;
  expect(SOURCE).toContain(`href="#${id}"`);
});

test('the page has at least 55 questions, one ladder and one solution on each, mixed-area exam questions, and a "Where this goes next" paragraph', () => {
  const qs = questions();
  expect(qs.length).toBeGreaterThanOrEqual(55);
  for (const q of qs) {
    expect(q.block.match(/<ol class="ladder">/g)?.length ?? 0, q.plain.slice(0, 50)).toBeGreaterThanOrEqual(1);
    expect(q.block, q.plain.slice(0, 50)).toContain('class="solution"');
  }
  const exam = /<section class="exam-section">([\s\S]*?)<\/section>/.exec(SOURCE)![1];
  expect((exam.match(/<div class="q"/g) ?? []).length).toBeGreaterThanOrEqual(8);
  // at least two mixed-area questions: coordinate geometry (the gradients of two lines), quadratics (a quadratic in cos(x)), inverse functions (cos^-1), modelling (the harbour)
  expect(exam).toContain('has gradient 3 and the line');
  expect(exam).toContain('4 cos(2x)+2 cos(x)+1=0');
  expect(exam).toContain('cos^(-1)(frac(1, 3))');
  expect(exam).toContain('The depth of water in a harbour');
  expect(SOURCE).toMatch(/<h2>Where this goes next<\/h2>\s*<p>[\s\S]*Further Pure and at university[\s\S]*<\/p>/);
  expect((SOURCE.match(/<section class="ckw">/g) ?? []).length).toBeGreaterThanOrEqual(6);
  expect((SOURCE.match(/<section class="flip-section">/g) ?? []).length).toBe(1);
  // spot the mistake, mixed review and the common traps are all there
  for (const heading of ['Spot the mistake', 'Check your knowledge: mixed review', 'Exam style', 'Why it works', 'Common traps']) expect(SOURCE).toContain(`<h2>${heading}</h2>`);
});

test('the page builds on Reciprocal and inverse trigonometric functions, links it in the first Key box and the warm-up, and the title and words match the topic graph', async () => {
  const { TOPICS } = await import('../src/book/alevel/topics.mjs');
  const { GLOSSARY } = await import('../src/book/alevel/glossary.mjs');
  const t = (TOPICS as { id: string; title: string; needs: string[]; words: string[]; status: string; year: number }[]).find((x) => x.id === 'trig-compound')!;
  expect(t.status).toBe('live');
  expect(t.year).toBe(2);
  expect(t.needs).toEqual(['trig-reciprocal-inverse']);
  expect(t.title).toBe('Addition formulae, double angles and the R-form');
  expect(SOURCE).toContain('<h1>Addition formulae, double angles and the R-form</h1>');
  const key = /<div class="key">([\s\S]*?)<\/div>/.exec(SOURCE)![1];
  for (const need of t.needs) expect(key, `the first Key box links ${need}`).toContain(`href="${need}.html"`);
  const warm = /<h2>Warm-up[\s\S]*?<\/section>/.exec(SOURCE)![0];
  for (const need of t.needs) expect(warm, `the warm-up links ${need}`).toContain(`href="${need}.html`);
  // every direct need has a warm-up question that sends the student to its page (a question whose hint links it)
  for (const need of t.needs) expect(warm.split('<div class="q"').some((b) => /<ol class="ladder">[\s\S]*<\/ol>/.exec(b)?.[0].includes(`href="${need}.html`)), `a warm-up hint links ${need}`).toBe(true);
  // the words strip and every {term:} are in the glossary, and the new terms are Year 2
  const ids = new Set((GLOSSARY as { id: string }[]).map((g) => g.id));
  for (const w of t.words) expect(ids.has(w), `the word ${w}`).toBe(true);
  for (const m of SOURCE.matchAll(/\{term:([a-z0-9-]+)(?:\|[^}]*)?\}/g)) expect(ids.has(m[1]), `{term:${m[1]}}`).toBe(true);
  for (const id of ['addition-formulae', 'double-angle-formulae', 'r-form', 'proving-an-identity']) {
    const g = (GLOSSARY as { id: string; level: string; strand: string; def: string }[]).find((x) => x.id === id)!;
    expect(g.level).toBe('Y2');
    expect(g.strand).toBe('al-trigonometry');
    expect(g.def).not.toContain('{m:');
    expect(t.words, id).toContain(id);
  }
  expect(t.words.length).toBeGreaterThan(8);
});

test('multiple-choice options are plain text: no maths markup and no spoken fractions or roots', () => {
  for (const ul of SOURCE.matchAll(/<ul class="options">([\s\S]*?)<\/ul>/g)) {
    expect(ul[1]).not.toMatch(/\{m:|\{md:/);
    expect(plain(ul[1])).not.toMatch(/\bover\b|\broot \d/i);
    // the reason for each option is plain text too
    for (const why of ul[1].matchAll(/data-why="([^"]*)"/g)) expect(decode(why[1])).not.toMatch(/\bover\b|\broot \d|\{m:/i);
  }
  // every multiple-choice question has three options and exactly one key
  for (const q of questions().filter((x) => /data-type="mc"/.test(x.block.slice(0, 80)))) {
    const items = [...q.block.matchAll(/<li( data-correct| data-why="[^"]*")?>/g)].filter((m) => m[1]);
    expect(items.length, q.plain.slice(0, 40)).toBe(3);
    expect(items.filter((m) => m[1] === ' data-correct').length, q.plain.slice(0, 40)).toBe(1);
  }
});

test('the formulae are marked Given or Learn, and the page says what the markers mean', () => {
  const text = plain(SOURCE);
  expect(text).toContain('A formula marked [Learn] is not on the exam formula sheet, so you must remember it.');
  expect(text).toContain('A formula marked [Given] is printed in the formula booklet.');
  expect(text).toContain('The OCR and MEI formula booklets print the addition formulae, so they are [Given] there. The AQA and Edexcel lists of formulae you must learn leave them out, so check your own board\'s booklet and learn them if it does not print them.');
  for (const label of ['Key idea: the addition formulae. [Given]', 'Key idea: the double-angle formulae. [Learn]', 'Key idea: proving an identity. [Learn]', 'Key idea: the R-form. [Learn]']) expect(text, label).toContain(label);
  expect((SOURCE.match(/Proof you should understand and be able to follow\./g) ?? []).length).toBe(2);
  expect(SOURCE).not.toContain('Proof you should be able to write');
});

test('the lessons never use the words "just", "simply", "obviously" or "easy", and there is no audio or embed', () => {
  const text = plain(SOURCE.replace(/<!--[\s\S]*?-->/g, ' '));
  expect(text.match(/\b(just|simply|obviously|clearly|easy|easily|csc)\b/i)?.[0]).toBeUndefined();
  expect(SOURCE).not.toMatch(/data-say|Listen|<iframe/);
  // data-why reasons too
  for (const m of SOURCE.matchAll(/data-why="([^"]*)"/g)) expect(m[1]).not.toMatch(/\b(just|simply|obviously|clearly|easy|easily)\b/i);
});

// The typed strings below are what a student types, so they keep their unbracketed spellings on purpose.
test('the ways a student types an answer are accepted, and a wrong one is not', async () => {
  const { matches } = await import('../public/js/book-answer.mjs');
  const yes = (typed: string[], key: string[], mode: string) => { for (const t of typed) expect(matches(t, key, mode), `"${t}" for ${key[0]}`).toBe(true); };
  const no = (typed: string[], key: string[], mode: string) => { for (const t of typed) expect(matches(t, key, mode), `"${t}" must not match ${key[0]}`).toBe(false); };
  const keyOf = (find: string) => { const q = questions().find((x) => x.plain.includes(find))!; return { key: q.answers, mode: q.mode }; };
  // a list of angles: every usual way of writing it, but never fewer angles or a wrong one
  const a = keyOf('Solve sin(2x)=cos(x) for');
  yes(['30 or 90 or 150 or 270', '270 or 30 or 90 or 150', '30, 90, 150, 270', '30,90,150,270', '30 90 150 270', 'x=30 or x=90 or x=150 or x=270', '30\u00b0, 90\u00b0, 150\u00b0, 270\u00b0', '270 and 150 and 90 and 30'], a.key, a.mode);
  no(['30 or 90 or 150', '30 or 150', '30 or 90 or 150 or 271', '30 or 90 or 150 or 270 or 300', ''], a.key, a.mode);
  // a list that includes the ends of the interval
  const b = keyOf('Solve sin(x)+cos(x)=1 for');
  yes(['0 or 90 or 360', '0, 90, 360', '360 or 90 or 0', 'x=0, x=90, x=360'], b.key, b.mode);
  no(['90 or 360', '0 or 90', '0 or 90 or 180'], b.key, b.mode);
  // rounded angles
  const c = keyOf('Solve 2+5 cos(2x)=1 for');
  yes(['50.8 or 129.2 or 230.8 or 309.2', '50.8, 129.2, 230.8, 309.2', '309.2\u00b0 or 230.8\u00b0 or 129.2\u00b0 or 50.8\u00b0'], c.key, c.mode);
  no(['50.8 or 129.2', '50.7 or 129.2 or 230.8 or 309.2', '51 or 129 or 231 or 309'], c.key, c.mode);
  // a surd with a minus: every usual way of typing it
  const d = keyOf('exact value of sin(15deg)');
  yes(['(sqrt(6)-sqrt(2))/4', '(sqrt6-sqrt2)/4', '(\u221a6\u2212\u221a2)/4', 'sqrt(6)/4-sqrt(2)/4', ' (SQRT(6)-SQRT(2))/4 ', '(sqrt(6) - sqrt(2)) / 4'], d.key, d.mode);
  no(['(sqrt(6)+sqrt(2))/4', '0.259', '(sqrt(6)-sqrt(2))/2', 'sqrt(6)-sqrt(2)', '(sqrt(2)-sqrt(6))/4'], d.key, d.mode);
  // the same sum in either order
  const e = keyOf('exact value of tan(75deg)');
  yes(['2+sqrt(3)', '2+sqrt3', '2+\u221a3', 'sqrt(3)+2', 'sqrt3+2', '\u221a3+2'], e.key, e.mode);
  no(['2-sqrt(3)', '3.73', 'sqrt(3)', '1+sqrt(3)'], e.key, e.mode);
  const f = keyOf('exact value of frac(sin(30deg), 1+cos(30deg))');
  yes(['2-sqrt(3)', '2-sqrt3', '2\u2212\u221a3', '-sqrt(3)+2'], f.key, f.mode);
  no(['2+sqrt(3)', '0.268', '1/2'], f.key, f.mode);
  // a product of a number and a root over a number
  const g = keyOf('Find the exact value of sin(2 cos^(-1)(frac(1, 3)))');
  yes(['4sqrt(2)/9', '4sqrt2/9', '4\u221a2/9', '(4sqrt(2))/9', '(4/9)sqrt(2)', '4 sqrt(2) / 9'], g.key, g.mode);
  no(['0.63', '8/9', 'sqrt(2)/9', '2sqrt(2)/3', '4sqrt(2)/3'], g.key, g.mode);
  // exact fractions: a decimal that is not exact is not the answer
  const h = keyOf('sin(A)=frac(4, 5) and cos(B)=frac(5, 13)');
  yes(['-33/65', '-66/130', '\u221233/65'], h.key, h.mode);
  no(['33/65', '-0.5', '-0.508', '-0.51'], h.key, h.mode);
  const i = keyOf('Find the exact greatest value of frac(1, 60+40 sin(theta)+9 cos(theta))');
  yes(['1/19', '2/38', '0.0526315789473'], i.key, i.mode);
  no(['0.053', '0.05', '19', '1/101'], i.key, i.mode);
  // a pair, in order
  const j = keyOf('Write 40 sin(theta)+9 cos(theta) in the form R sin(theta+alpha)');
  yes(['41,12.7', '41, 12.7', '(41, 12.7)', '(41,12.7)', '41 12.7', '41, 12.7deg', '41.0, 12.7'], j.key, j.mode);
  no(['12.7, 41', '41, 12.6', '41', '49, 12.7', '41, 77.3'], j.key, j.mode);
  // an algebra answer written in the equivalent ways
  const k = keyOf('Simplify frac(sin(2x), sin(x))');
  yes(['2cosx', '2cos(x)', '2cos x', '2 cos x', 'cosx*2', 'cos(x)*2', '2*cos(x)', 'COS(X)*2'], k.key, k.mode);
  no(['2sinx', 'cosx', '2', '2cos2x'], k.key, k.mode);
  const l = keyOf('Simplify frac(cos(2x), cos(x)-sin(x))');
  yes(['cosx+sinx', 'sinx+cosx', 'cos(x)+sin(x)', 'cos x + sin x', 'sin(x)+cos(x)'], l.key, l.mode);
  no(['cosx-sinx', 'cosx', 'sinx+cosx+1', '1'], l.key, l.mode);
  const m = keyOf('Write 1+cos(2x) in terms of cos(x) only');
  yes(['2cos^2x', '2cos^2(x)', '2(cosx)^2', '2 cos^2 x', '2cos\u00b2x', '2COS^2X'], m.key, m.mode);
  no(['cos^2x', '2cos^2x-1', '2cosx', '2cos2x'], m.key, m.mode);
  const n = keyOf('Put A=90deg in cos(A-B)');
  yes(['sinB', 'sin B', 'sin(B)', 'SINB', 'sin b'], n.key, n.mode);
  no(['cosB', '-sinB', 'sin 2B', 'sinA'], n.key, n.mode);
  // a count, a number of degrees and a rounded value
  const o = keyOf('How many solutions does 5 cos(x)+12 sin(x)=14 have');
  yes(["0", "0.0"], o.key, o.mode);
  no(['2', '1', 'none'], o.key, o.mode);
  const p = keyOf('has gradient 3 and the line L_2');
  yes(['45', '45\u00b0', '45 degrees', '45deg', '45.0'], p.key, p.mode);
  no(['1', '26.6', '71.6', '44.9'], p.key, p.mode);
  const q = keyOf('Use the right-hand side to find the value of 3 sin(20deg)');
  yes(['4.78', '4.780', '4.78\u00b0'.replace('\u00b0', '')], q.key, q.mode);
  no(['4.8', '4.784', '4.7', '1.71'], q.key, q.mode);
  const r = keyOf('Find the first time after midnight');
  yes(['0.75', '0.750', '0.75 hours'], r.key, r.mode);
  no(['0.7', '0.754', '2.25', '0.76'], r.key, r.mode);
  const s = keyOf('Find the greatest depth of the water');
  yes(['22', '22 m', '22 metres', '22.0', '22m'], s.key, s.mode);
  no(['26', '13', '21', '22.5'], s.key, s.mode);
  // a negative answer
  const u = keyOf('Given that tan(A)=4, find cos(2A)');
  yes(['-15/17', '-0.88235294117', '\u221215/17', '-30/34'], u.key, u.mode);
  no(['15/17', '1/17', '-0.88', '-8/17'], u.key, u.mode);
});

test('a slip message that says positive or negative names a product whose sign it gets right, and no check question repeats a worked example', () => {
  // cos(3x) = cos(2x) cos(x) - sin(2x) sin(x) with cos(x) = 1/3: the first product is -7/27 (negative) and the second is 16/27
  const c = 1 / 3;
  const first = (2 * c * c - 1) * c;
  const second = 2 * (1 - c * c) * c;
  expect(first).toBeCloseTo(-7 / 27, 12);
  expect(second).toBeCloseTo(16 / 27, 12);
  expect(first - second).toBeCloseTo(-23 / 27, 12);
  const q = questions().find((x) => x.plain.includes('find the exact value of cos(3x)'))!;
  const msg = plain(q.wrongs.find((w) => w.values.includes('23/27'))!.text);
  expect(msg).toContain('The first product, cos(2x) cos(x), is -frac(7, 27), which is negative, and the formula then subtracts frac(16, 27), so the answer is negative.');
  expect(msg).not.toMatch(/both products are positive/i);
  // every other message that names a sign is a size-but-not-the-sign slip: the key and the slip value differ only in sign
  for (const qq of questions()) {
    for (const w of qq.wrongs) {
      if (!/size but not the sign/.test(plain(w.text)) || qq.answers.length === 0) continue;
      let key: number[] = [];
      try { key = valuesOf(qq.answers[0]); } catch { continue; }
      for (const v of w.values) {
        let val: number[] = [];
        try { val = valuesOf(v); } catch { continue; }
        if (val.length === 1 && key.length === 1 && Math.abs(Math.abs(val[0]) - Math.abs(key[0])) > 1e-6 * Math.max(1, Math.abs(key[0])) && Math.abs(val[0]) > 1e-9) throw new Error(`"${v}" is not the key with its sign changed: ${qq.plain.slice(0, 60)}`);
      }
    }
  }
  // no non-whole number or fraction that is the key of a check or exam question appears in the steps of a worked example
  const workedText = [...SOURCE.matchAll(/<div class="worked">([\s\S]*?)<\/div>/g)].map((m) => plain(m[1])).join(' ');
  const problems: string[] = [];
  const sections = SOURCE.split(/(?=<section)/).filter((sec) => /class="ckw"|class="exam-section"/.test(sec.slice(0, 40)) && !/Warm-up/.test(sec));
  for (const sec of sections) {
    const qs = [...sec.matchAll(/<div class="q"[^>]*data-answers="([^"]*)"/g)].map((m) => decode(m[1]).split(';')[0]);
    for (const k of qs) {
      let vals: number[] = [];
      try { vals = valuesOf(k); } catch { continue; }
      for (const [i, v] of vals.entries()) {
        const written = /\//.test(k) ? k.split(/\s+or\s+|,/)[i]?.trim() : String(Math.abs(v));
        if (!written) continue;
        const frac = /^(-?)(\d+)\/(\d+)$/.exec(written);
        const forms = frac ? (written === '1/2' || written === '-1/2' ? [] : [`frac(${frac[2]}, ${frac[3]})`]) : Number.isInteger(v) ? [] : [String(Math.abs(v))];
        for (const f of forms) if (new RegExp(`(?<![\\d.])${f.replace(/[().]/g, '\\$&')}(?![\\d])`).test(workedText)) problems.push(`the key ${k} (${f}) of a check or exam question is in a worked example`);
      }
    }
  }
  expect(problems).toEqual([]);
});

test('every fraction in an exam mark scheme is in the question or its solution, no two questions in a block repeat an equation, and a question figure shows the crossings clearly', async () => {
  const exam = /<section class="exam-section">([\s\S]*?)<\/section>/.exec(SOURCE)![1];
  const problems: string[] = [];
  for (const block of exam.split(/(?=<div class="q")/).filter((b) => b.startsWith('<div class="q"'))) {
    const mark = /<ul class="markscheme">([\s\S]*?)<\/ul>/.exec(block)?.[1] ?? '';
    const rest = block.replace(/<ul class="markscheme">[\s\S]*?<\/ul>/, '');
    for (const m of mark.matchAll(/frac\((\d+), (\d+)\)/g)) if (!rest.includes(m[0])) problems.push(`mark scheme has ${m[0]} but the question and solution do not: ${plain(block).slice(0, 50)}`);
  }
  // no two questions in a section have the same equation in their text
  for (const sec of SOURCE.split(/(?=<section)/)) {
    const seen = new Map<string, string>();
    for (const q of questions().filter((x) => sec.includes(x.block.slice(0, 200)))) {
      const eq = [...q.plain.matchAll(/[A-Za-z0-9+\-*^()., ]+=[A-Za-z0-9+\-*^()., ]+/g)].map((m) => m[0].replace(/\s+/g, '')).filter((e) => e.length > 5);
      for (const e of eq) { if (seen.has(e) && /^\d|^sin|^cos|^tan/.test(e) && !/Rcos\(|Rsin\(/.test(e)) problems.push(`two questions in one section share "${e}": ${seen.get(e)} and ${q.plain.slice(0, 40)}`); seen.set(e, q.plain.slice(0, 40)); }
    }
  }
  // the question figure: between neighbouring crossings the curve is at least 20px from the line
  const { FIGURES, GEOM } = await import('../src/book/alevel/figures/trig-compound.mjs');
  const g = (GEOM as Record<string, Geom>)[`${ID}-q-wave`];
  (FIGURES as Record<string, () => string>)[`${ID}-q-wave`]();
  const st = STATED[`${ID}-q-wave`];
  const g2 = (GEOM as Record<string, Geom>)[`${ID}-q-wave`];
  const pxPerUnit = (g2.height - g2.top - g2.bottom) / (g2.ymax - g2.ymin);
  const line = st.hlines!.k;
  const roots = [0, ...sols((x) => st.curves[0].f(x) - line, 0.5, 359.5), 360];
  for (let i = 0; i + 1 < roots.length; i += 1) {
    let far = 0;
    for (let x = roots[i]; x <= roots[i + 1]; x += 0.5) far = Math.max(far, Math.abs(st.curves[0].f(x) - line));
    if (far * pxPerUnit < 20 && roots[i + 1] - roots[i] > 20) problems.push(`the curve is only ${(far * pxPerUnit).toFixed(1)}px from the line between ${roots[i]} and ${roots[i + 1]}`);
  }
  expect(roots.length).toBe(3); // the ends, 0 and 360, and the one crossing between them
  expect(problems).toEqual([]);
});

// Spec 3.3 (B1-B5, docs/specs/improvements/a-level/trig-identities.md): write each sin, cos, tan, sec, cosec and cot with
// its angle in brackets, so 3 sin(x) cos(x) is never misread. The data-answers and data-if values are the typed answers a
// student may enter, not shown maths, so they are left out here; they are pinned by the tests above and must not change.
test('every sin, cos, tan, sec, cosec and cot on the page and in its figures takes its angle in brackets', async () => {
  const { FIGURES } = await import('../src/book/alevel/figures/trig-compound.mjs');
  const figures = FIGURES as Record<string, () => string>;
  const figureText = Object.keys(figures).map((id) => figures[id]());
  const shownSource = SOURCE.replace(/data-(?:answers|if)="[^"]*"/g, '');
  expect([...unbracketedTrigSnippets(shownSource), ...figureText.flatMap(unbracketedTrigSnippets)]).toEqual([]);
});

// ---------- "Push it!": the two questions that end the page, each recomputed here (test/support/push-it.ts compares) ----------
const isPushIt = push.isPushItQuestion('trig-compound.html');

test('"Push it!": cos 20 cos 40 cos 80 = 1/8, and the only whole-number tangents of a triangle are 1, 2 and 3', async () => {
  const degrees = (angle: number) => (angle * Math.PI) / 180;
  const product = Math.cos(degrees(20)) * Math.cos(degrees(40)) * Math.cos(degrees(80));
  // the three angles add up to 180 degrees, with whole-number tangents p <= q <= r up to 300
  const triples: number[][] = [];
  for (let p = 1; p <= 300; p += 1) for (let q = p; q <= 300; q += 1) {
    // tan(C) = -tan(A + B) = (p + q)/(pq - 1), which must be a whole number r >= q
    if (p * q === 1) continue;
    const r = (p + q) / (p * q - 1);
    if (Number.isInteger(r) && r >= q) triples.push([p, q, r]);
  }
  expect(triples).toHaveLength(1);
  expect(triples[0].reduce((sum, t) => sum + Math.atan(t), 0)).toBeCloseTo(Math.PI, 12);
  expect(3 * 45).toBe(135); // three angles with tangent 1
  expect(180 - 2 * 45).toBe(90); // two of them leave 90 degrees, which has no tangent
  await push.expectPushIt('trig-compound.html', [
    { find: 'Find the exact value of cos(20deg) cos(40deg) cos(80deg)', key: push.number(product, 1e-12), accept: ['1/8', '0.125'], reject: ['1/4', '1/2', '1/16', '0.13'], slips: [
      { typed: '1/4', is: push.typedAs('the product with one or two factors of 1/2 lost', (typed) => [2, 4].some((lost) => Math.abs(push.typedValue(typed) - product * lost) < 1e-12)), says: /You have lost a factor/ }] },
    { find: 'The tangents of the three angles of a triangle are all positive whole numbers', key: push.numbersInAnyOrder(triples[0]), accept: ['1,2,3', '1, 2, 3', '1 or 2 or 3'], reject: ['1,1,1', '1,2', '2,3,4', '1,1,2'], slips: [
      { typed: '1,1,1', is: push.numbersInAnyOrder([1, 1, 1]), says: /Three of those add up to 135deg/ },
      { typed: '1,1,2', is: push.numbersInAnyOrder([1, 1, 2]), says: /tan\(90deg\) does not exist/ }] },
  ]);
});
